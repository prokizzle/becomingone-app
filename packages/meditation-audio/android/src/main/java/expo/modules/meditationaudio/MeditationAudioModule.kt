package expo.modules.meditationaudio

import android.content.Context
import android.content.Intent
import androidx.health.connect.client.PermissionController
import androidx.media3.common.util.UnstableApi
import expo.modules.kotlin.Promise
import expo.modules.kotlin.activityresult.AppContextActivityResultContract
import expo.modules.kotlin.activityresult.AppContextActivityResultLauncher
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.time.Instant
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/**
 * Android implementation of the `MeditationAudio` native module. Mirrors the iOS
 * `MeditationAudioModule` contract exactly: same function names / sync-vs-async
 * split, same `progress` / `state` / `finished` events with the same payloads.
 */
@UnstableApi
class MeditationAudioModule : Module(), EngineListener {
  private var engine: MeditationPlaybackEngine? = null
  private var ambient: AmbientPlayer? = null
  private var health: HealthConnectWriter? = null
  private val moduleScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)

  // Health Connect permission UI launcher, registered via RegisterActivityContracts.
  private var healthLauncher: AppContextActivityResultLauncher<HashSet<String>, Set<String>>? = null

  override fun definition() = ModuleDefinition {
    Name("MeditationAudio")
    Events("progress", "state", "finished")

    OnCreate {
      val ctx: Context = appContext.reactContext
        ?: appContext.currentActivity
        ?: throw IllegalStateException("MeditationAudio: no React/Activity context")
      val cache = EncryptedAudioCache(ctx)
      engine = MeditationPlaybackEngine(ctx, cache, this@MeditationAudioModule)
      ambient = AmbientPlayer(ctx)
      health = HealthConnectWriter(ctx)
    }

    // registerForActivityResult is a suspend @MainThread call — it must run in
    // this DSL block (receiver: AppContextActivityResultCaller), not OnCreate.
    RegisterActivityContracts {
      healthLauncher = registerForActivityResult(HealthPermissionContract()) { _, _ -> }
    }

    OnDestroy {
      engine?.release()
      ambient?.release()
    }

    AsyncFunction("prepare") { chunks: List<ChunkRecord>, targetDurationMs: Double, metadata: MetadataRecord, promise: Promise ->
      val e = engine
      if (e == null) {
        promise.reject("ERR_ENGINE", "engine not initialised", null)
        return@AsyncFunction
      }
      e.prepare(chunks, targetDurationMs, metadata) { err ->
        if (err == null) promise.resolve(null)
        else promise.reject("ERR_PREPARE", err.message ?: "prepare failed", err as? Exception)
      }
    }

    AsyncFunction("play") { promise: Promise ->
      engine?.play()
      promise.resolve(null)
    }

    Function("pause") { engine?.pause() }

    AsyncFunction("stop") { promise: Promise ->
      engine?.stop()
      promise.resolve(null)
    }

    // Synchronous in JS — fraction clamped/snapped engine-side. No-op when not interactable.
    Function("seek") { progress: Double -> engine?.seek(progress) }

    AsyncFunction("startAmbient") { url: String, volume: Double, promise: Promise ->
      ambient?.apply {
        this.volume = volume.toFloat()
        play(url)
      }
      promise.resolve(null)
    }

    AsyncFunction("stopAmbient") { promise: Promise ->
      ambient?.stop()
      promise.resolve(null)
    }

    Function("setAmbientVolume") { volume: Double -> ambient?.volume = volume.toFloat() }

    AsyncFunction("requestHealthKitAuthorization") { promise: Promise ->
      moduleScope.launch { promise.resolve(requestHealthAuthorization()) }
    }
  }

  // ── EngineListener → JS events ────────────────────────────────────────────

  override fun onState(state: PlaybackState) {
    sendEvent("state", WireFormat.wireState(state))
  }

  override fun onProgress(fraction: Double) {
    sendEvent("progress", mapOf("fraction" to fraction))
  }

  override fun onFinished(sessionStart: Instant?, writeHealthKit: Boolean) {
    sendEvent("finished", emptyMap<String, Any?>())
    if (writeHealthKit && sessionStart != null) {
      moduleScope.launch { health?.writeMindfulSession(sessionStart, Instant.now()) }
    }
  }

  // ── Health Connect authorization ──────────────────────────────────────────

  /**
   * Idempotent: returns true if already granted, otherwise launches the Health
   * Connect permission UI and reports the resulting grant. Always false when
   * Health Connect is unavailable — matching the JS contract ("always false on
   * platforms where HealthKit is not available").
   */
  private suspend fun requestHealthAuthorization(): Boolean {
    val h = health ?: return false
    if (!h.isAvailable()) return false
    if (h.hasWritePermission()) return true
    return try {
      val launcher = healthLauncher ?: return h.hasWritePermission()
      val granted = launcher.launch(HashSet(h.permissions))
      granted.containsAll(h.permissions)
    } catch (e: Exception) {
      false
    }
  }
}

/**
 * Adapts Health Connect's AndroidX permission contract to Expo's activity-result
 * API. Input is a Serializable HashSet of permission strings.
 */
class HealthPermissionContract :
  AppContextActivityResultContract<HashSet<String>, Set<String>>() {
  private val delegate = PermissionController.createRequestPermissionResultContract()

  override fun createIntent(context: Context, input: HashSet<String>): Intent =
    delegate.createIntent(context, input)

  override fun parseResult(input: HashSet<String>, resultCode: Int, intent: Intent?): Set<String> =
    delegate.parseResult(resultCode, intent)
}
