package expo.modules.meditationaudio

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.FileDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.ConcatenatingMediaSource2
import androidx.media3.exoplayer.source.ProgressiveMediaSource
import androidx.media3.exoplayer.source.SilenceMediaSource
import java.io.File
import java.time.Instant
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** Engine → Module event sink. */
interface EngineListener {
  fun onState(state: PlaybackState)
  fun onProgress(fraction: Double)
  fun onFinished(sessionStart: Instant?, writeHealthKit: Boolean)
}

/**
 * Owns the single ExoPlayer that plays a composed meditation session.
 *
 * Implementation note (differs from iOS, same contract): the whole session is a
 * `ConcatenatingMediaSource2` of decrypted chunk files interleaved with
 * `SilenceMediaSource` gaps → ONE composed window. So `player.currentPosition`
 * is the composed position, silence advances in real (wall-clock) time because
 * it is real silent audio, and a `MediaSession` wrapping this player gets a
 * correct whole-session timeline for lock-screen seek/scrub for free.
 *
 * All ExoPlayer access is on the main thread.
 */
@UnstableApi
class MeditationPlaybackEngine(
  context: Context,
  private val cache: EncryptedAudioCache,
  private val listener: EngineListener,
) {
  private val appContext = context.applicationContext
  private val main = Handler(Looper.getMainLooper())
  private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
  // Temp-file deletion lives on its own IO scope so release() cancelling [scope]
  // can't kill an in-flight stop() cleanup (which would leak decrypted temps).
  private val cleanupScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

  private var player: ExoPlayer? = null
  private var timeline: ComposedTimeline? = null
  private var writeHealthKit = true
  private var sessionStart: Instant? = null
  private var tempFiles: List<File> = emptyList()

  private var prepareJob: Job? = null
  private var prepareGeneration = 0

  private var state: PlaybackState = PlaybackState.Idle
  private var preparePromiseResolved = true
  private var onPrepared: ((Throwable?) -> Unit)? = null
  private var finishedEmitted = false

  companion object {
    private const val FADE_MS = 500.0
    private const val PROGRESS_INTERVAL_MS = 100L

    /** Process-wide handle the foreground [PlaybackService] reads in onCreate. */
    @Volatile
    internal var sharedPlayer: Player? = null

    /** Invoked by [PlaybackService] when the OS tears the service down (task swiped). */
    @Volatile
    internal var onServiceStopRequested: (() -> Unit)? = null
  }

  // ── progress polling ────────────────────────────────────────────────────
  private val progressTick = object : Runnable {
    override fun run() {
      val p = player ?: return
      val tl = timeline ?: return
      val pos = p.currentPosition.toDouble()
      val durMs = if (p.duration > 0) p.duration.toDouble() else tl.totalMs
      val fraction = if (durMs > 0) (pos / durMs).coerceIn(0.0, 1.0) else 0.0
      listener.onProgress(fraction)
      applyFade(p, tl, pos)
      main.postDelayed(this, PROGRESS_INTERVAL_MS)
    }
  }

  private fun startProgress() {
    main.removeCallbacks(progressTick)
    main.post(progressTick)
  }

  private fun stopProgress() = main.removeCallbacks(progressTick)

  /** Per-chunk 0.5 s fade-out, ramped at timeline boundaries (matches iOS). */
  private fun applyFade(p: ExoPlayer, tl: ComposedTimeline, pos: Double) {
    val hit = tl.findChunkForTime(pos)
    if (hit.inSilence) {
      p.volume = 1f
      return
    }
    val chunkDur = tl.chunkDurationsMs[hit.chunkIndex]
    val fadeStart = chunkDur - FADE_MS
    val vol = if (chunkDur > FADE_MS && hit.timeInChunkMs >= fadeStart) {
      (1.0 - (hit.timeInChunkMs - fadeStart) / FADE_MS).coerceIn(0.0, 1.0)
    } else {
      1.0
    }
    p.volume = vol.toFloat()
  }

  // ── public API (mirrors the JS contract) ─────────────────────────────────

  fun prepare(
    chunks: List<ChunkRecord>,
    targetDurationMs: Double,
    metadata: MetadataRecord,
    onDone: (Throwable?) -> Unit,
  ) {
    // Supersede any in-flight prepare: cancel its coroutine and bump the
    // generation so a straggler can't mutate shared state or delete the new
    // session's temp files (concurrent-prepare race).
    prepareJob?.cancel()
    val generation = ++prepareGeneration
    prepareJob = scope.launch {
      // Reject an empty session, matching iOS ComposedStrategy `noChunks`. This
      // runs inside scope.launch (main thread) so setState()/sendEvent() are not
      // called from the background AsyncFunction thread.
      if (chunks.isEmpty()) {
        setState(PlaybackState.Error("no chunks"))
        onDone(IllegalArgumentException("no chunks provided"))
        return@launch
      }
      // Settle any in-flight prepare so the previous caller's promise can't leak.
      if (!preparePromiseResolved) {
        onPrepared?.invoke(IllegalStateException("superseded by a new prepare"))
        onPrepared = null
      }
      // Stop any current playback immediately — don't let the previous session keep
      // playing while the new one loads (iOS swaps the engine on prepare).
      stopProgress()
      player?.let {
        it.stop()
        it.clearMediaItems()
      }
      setState(PlaybackState.Loading)
      writeHealthKit = metadata.writeHealthKit
      sessionStart = null
      finishedEmitted = false
      preparePromiseResolved = false
      onPrepared = onDone
      val newTemps = mutableListOf<File>()
      var adopted = false
      try {
        val durations = chunks.map { it.durationMs }
        val silenceMs = WireFormat.computeSilenceMs(durations, targetDurationMs)
        val tl = ComposedTimeline(durations, silenceMs)
        val files = withContext(Dispatchers.IO) { chunks.map { resolveChunkFile(it.url, newTemps) } }
        if (generation != prepareGeneration) return@launch // superseded during download

        // Now that the new set is decrypted, drop the previous session's temps.
        val previousTemps = tempFiles
        tempFiles = newTemps
        adopted = true // newTemps is now tracked; a future prepare/stop will clean it
        withContext(Dispatchers.IO) { previousTemps.forEach { runCatching { it.delete() } } }
        if (generation != prepareGeneration) return@launch

        timeline = tl
        val p = ensurePlayer()
        p.setMediaSource(buildSource(files, durations, silenceMs))
        p.playWhenReady = false
        p.prepare()
        // STATE_READY (or an error) settles onPrepared via the player listener.
      } catch (t: Throwable) {
        if (t is CancellationException) throw t // let a superseded prepare cancel cleanly
        if (generation == prepareGeneration) failPrepare(t)
      } finally {
        // Superseded/cancelled before its temps became the active set → delete
        // them here so partially-decrypted files don't leak to disk.
        if (!adopted && newTemps.isNotEmpty()) {
          cleanupScope.launch { newTemps.forEach { runCatching { it.delete() } } }
        }
      }
    }
  }

  fun play() {
    main.post {
      if (!state.isInteractable) return@post
      val p = player ?: return@post
      p.volume = 1f // start at full volume; applyFade re-shapes per tick (iOS resetVolume parity)
      startForegroundService()
      p.play()
    }
  }

  fun pause() = main.post { player?.pause() }.let {}

  fun stop() {
    main.post {
      stopProgress()
      player?.let {
        it.stop()
        it.clearMediaItems()
      }
      stopForegroundService()
      setState(PlaybackState.Idle)
      listener.onProgress(0.0)
      cleanupTempFiles(synchronous = false)
    }
  }

  fun seek(fraction: Double) {
    main.post {
      if (!state.isInteractable) return@post
      val p = player ?: return@post
      val tl = timeline ?: return@post
      val targetMs = tl.msForFraction(fraction)
      // Mid-silence seek snaps to the next chunk start, matching iOS.
      val hit = tl.findChunkForTime(targetMs)
      val resolvedMs = if (hit.inSilence) tl.chunkStartMs(hit.chunkIndex) else targetMs
      p.seekTo(resolvedMs.toLong())
    }
  }

  fun release() {
    main.post {
      stopProgress()
      stopForegroundService()
      onServiceStopRequested = null
      player?.let {
        it.removeListener(playerListener) // detach first so no callback can sendEvent after destroy
        it.release()
      }
      player = null
      sharedPlayer = null
      cleanupTempFiles(synchronous = true)
      // Cancel the scope here — after teardown, on the main thread — so a player
      // event can't fire during the gap between cancellation and player release.
      scope.coroutineContext[Job]?.cancel()
    }
  }

  // ── internals ─────────────────────────────────────────────────────────────

  private fun ensurePlayer(): ExoPlayer {
    player?.let { return it }
    val p = ExoPlayer.Builder(appContext)
      .setAudioAttributes(
        AudioAttributes.Builder()
          .setUsage(C.USAGE_MEDIA)
          .setContentType(C.AUDIO_CONTENT_TYPE_SPEECH)
          .build(),
        /* handleAudioFocus = */ true,
      )
      .setHandleAudioBecomingNoisy(true) // pause on headphone unplug (iOS route-change parity)
      .build()
    p.addListener(playerListener)
    player = p
    sharedPlayer = p
    onServiceStopRequested = { stop() } // service tells us to fully tear down on task removal
    return p
  }

  @UnstableApi
  private fun buildSource(
    files: List<File>,
    durationsMs: List<Double>,
    silenceMs: Double,
  ): ConcatenatingMediaSource2 {
    val builder = ConcatenatingMediaSource2.Builder()
    val fileFactory = ProgressiveMediaSource.Factory(FileDataSource.Factory())
    for (i in files.indices) {
      val src = fileFactory.createMediaSource(MediaItem.fromUri(Uri.fromFile(files[i])))
      builder.add(src, durationsMs[i].toLong().coerceAtLeast(1L))
      if (i < files.size - 1 && silenceMs > 0.0) {
        builder.add(SilenceMediaSource((silenceMs * 1000).toLong()), silenceMs.toLong().coerceAtLeast(1L))
      }
    }
    return builder.build()
  }

  /** Resolves a chunk URL to a local file, recording decrypted temp files in [temps]. */
  private fun resolveChunkFile(url: String, temps: MutableList<File>): File = when {
    url.startsWith("file://") -> File(Uri.parse(url).path ?: error("bad file url: $url"))
    url.startsWith("/") -> File(url)
    url.startsWith("http://") || url.startsWith("https://") ->
      cache.getPlayableFile(url).also { temps.add(it) }
    else -> File(url)
  }

  private val playerListener = object : Player.Listener {
    override fun onPlaybackStateChanged(playbackState: Int) {
      when (playbackState) {
        Player.STATE_BUFFERING -> {
          // Only the initial buffering counts as "loading"; mid-session rebuffers
          // (e.g. after a seek) must NOT re-emit loading (iOS never does).
          if (!preparePromiseResolved) setState(PlaybackState.Loading)
        }
        Player.STATE_READY -> {
          if (!preparePromiseResolved) {
            preparePromiseResolved = true
            setState(PlaybackState.Ready)
            listener.onProgress(0.0) // baseline 0 before first play (iOS parity)
            onPrepared?.invoke(null)
            onPrepared = null
          }
        }
        Player.STATE_ENDED -> handleEnded()
        Player.STATE_IDLE -> { /* stop() drives the idle state explicitly */ }
      }
    }

    override fun onIsPlayingChanged(isPlaying: Boolean) {
      val p = player
      if (isPlaying) {
        if (sessionStart == null) sessionStart = Instant.now()
        setState(PlaybackState.Playing)
        startProgress()
      } else if (
        state == PlaybackState.Playing &&
        p?.playbackState != Player.STATE_ENDED &&
        p?.playWhenReady == false
      ) {
        // Real user pause — not an end, not a transient buffering stall.
        setState(PlaybackState.Paused)
        stopProgress()
      }
    }

    override fun onPlayerError(error: PlaybackException) {
      stopProgress()
      stopForegroundService()
      val msg = error.message ?: "playback error"
      setState(PlaybackState.Error(msg))
      if (!preparePromiseResolved) {
        preparePromiseResolved = true
        onPrepared?.invoke(error)
        onPrepared = null
      }
    }
  }

  private fun handleEnded() {
    if (finishedEmitted) return
    finishedEmitted = true
    stopProgress()
    listener.onProgress(1.0)
    setState(PlaybackState.Finished)
    listener.onFinished(sessionStart, writeHealthKit)
    stopForegroundService()
  }

  private fun failPrepare(t: Throwable) {
    main.post {
      setState(PlaybackState.Error(t.message ?: "prepare failed"))
      if (!preparePromiseResolved) {
        preparePromiseResolved = true
        onPrepared?.invoke(t)
        onPrepared = null
      }
    }
  }

  private fun setState(next: PlaybackState) {
    if (next == state) return
    state = next
    listener.onState(next)
  }

  private fun startForegroundService() {
    ContextCompat.startForegroundService(appContext, Intent(appContext, PlaybackService::class.java))
  }

  private fun stopForegroundService() {
    runCatching { appContext.stopService(Intent(appContext, PlaybackService::class.java)) }
  }

  private fun cleanupTempFiles(synchronous: Boolean) {
    val temps = tempFiles
    tempFiles = emptyList()
    if (temps.isEmpty()) return
    if (synchronous) {
      temps.forEach { runCatching { it.delete() } }
    } else {
      // cleanupScope, not scope — survives a release() that cancels scope.
      cleanupScope.launch { temps.forEach { runCatching { it.delete() } } }
    }
  }
}
