package expo.modules.meditationaudio

import android.content.Context
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Looping ambient soundscape mixed under the meditation. Mirrors iOS
 * `AmbientPlayer`: infinite loop, default volume 0.25, 1.0 s fade-out on stop,
 * `file://` passthrough, plain (unencrypted) file cache for remote URLs. It does
 * NOT take audio focus — it layers beneath the focus-owning main engine.
 *
 * All ExoPlayer access is confined to the main thread (ExoPlayer's app thread).
 */
class AmbientPlayer(context: Context) {
  private val appContext = context.applicationContext
  private val main = Handler(Looper.getMainLooper())
  private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
  private var player: ExoPlayer? = null
  private var fadeToken = 0
  private val cacheDir = File(appContext.cacheDir, "ambient").apply { mkdirs() }

  var volume: Float = 0.25f
    set(value) {
      val v = value.coerceIn(0f, 1f)
      field = v
      main.post { player?.volume = v }
    }

  fun play(url: String) {
    val token = ++fadeToken // cancel any in-flight fade/build
    scope.launch {
      releaseInternal() // stop any current ambient immediately (main thread)
      // Download/cache off the main thread — HttpURLConnection on the main looper
      // throws NetworkOnMainThreadException.
      val local = withContext(Dispatchers.IO) { resolveLocal(url) }
      if (local == null || token != fadeToken) return@launch
      val p = ExoPlayer.Builder(appContext)
        .setAudioAttributes(
          AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
            .build(),
          /* handleAudioFocus = */ false,
        )
        .build()
      p.repeatMode = Player.REPEAT_MODE_ONE
      p.volume = volume
      p.setMediaItem(MediaItem.fromUri(Uri.fromFile(local)))
      p.prepare()
      p.playWhenReady = true
      player = p
    }
  }

  /** 1.0 s linear fade then release, matching iOS. */
  fun stop() {
    main.post {
      val p = player ?: return@post
      val token = ++fadeToken
      val start = p.volume
      val steps = 10
      for (i in 1..steps) {
        main.postDelayed({
          if (token == fadeToken) p.volume = start * (1f - i / steps.toFloat())
        }, i * 100L)
      }
      main.postDelayed({ if (token == fadeToken) releaseInternal() }, 1_000L)
    }
  }

  fun pause() = main.post { player?.pause() }.let {}
  fun resume() = main.post { player?.play() }.let {}

  fun release() {
    fadeToken++
    main.post { releaseInternal() }
    scope.coroutineContext[Job]?.cancel()
  }

  private fun releaseInternal() {
    player?.let {
      it.stop()
      it.release()
    }
    player = null
  }

  private fun resolveLocal(url: String): File? {
    if (url.startsWith("file://")) return File(Uri.parse(url).path ?: return null)
    if (url.startsWith("/")) return File(url)
    val name = cacheKey(url)
    val cached = File(cacheDir, name)
    if (cached.exists()) return cached
    return try {
      val bytes = download(url)
      val tmp = File(cacheDir, "$name.tmp")
      tmp.writeBytes(bytes)
      if (tmp.renameTo(cached) || cached.exists()) cached else null
    } catch (e: Exception) {
      cached.delete()
      null
    }
  }

  private fun cacheKey(url: String): String =
    MessageDigest.getInstance("SHA-256")
      .digest(url.toByteArray(Charsets.UTF_8))
      .joinToString("") { "%02x".format(it) }

  private fun download(url: String): ByteArray {
    val conn = (URL(url).openConnection() as HttpURLConnection).apply {
      connectTimeout = 30_000
      readTimeout = 30_000
      requestMethod = "GET"
      instanceFollowRedirects = true
    }
    try {
      if (conn.responseCode !in 200..299) throw CacheException("ambient HTTP ${conn.responseCode}")
      return conn.inputStream.use { it.readBytes() }
    } finally {
      conn.disconnect()
    }
  }
}
