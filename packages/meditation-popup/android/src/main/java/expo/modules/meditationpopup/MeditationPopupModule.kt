package expo.modules.meditationpopup

import android.os.Handler
import android.os.Looper
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Android implementation of the `MeditationPopup` native module. Mirrors the iOS
 * `MeditationPopupModule` contract: `mount` (async) / `dismiss` / `open` /
 * `close` / `setProgress` (sync), and a single `state` event with values
 * `hidden` | `closed` | `open`. All UI work is marshalled to the main thread.
 */
class MeditationPopupModule : Module() {
  private val main = Handler(Looper.getMainLooper())
  private var host: PopupHost? = null

  override fun definition() = ModuleDefinition {
    Name("MeditationPopup")
    Events("state")

    AsyncFunction("mount") { barComponent: String, popupComponent: String, promise: Promise ->
      main.post {
        val activity = appContext.currentActivity
        if (activity == null) {
          promise.reject("ERR_NO_ACTIVITY", "No current Activity to host the popup", null)
          return@post
        }
        // One host instance across calls; mount rebuilds against the current
        // Activity each time (handles changed components + a recreated Activity).
        val h = host ?: PopupHost { state -> sendEvent("state", mapOf("state" to state)) }
          .also { host = it }
        if (h.mount(activity, barComponent, popupComponent)) {
          promise.resolve(null)
        } else {
          promise.reject("ERR_MOUNT", "Could not resolve content root", null)
        }
      }
    }

    Function("dismiss") { main.post { host?.dismiss() } }

    Function("open") { main.post { host?.open() } }

    Function("close") { main.post { host?.close() } }

    Function("setProgress") { fraction: Double -> main.post { host?.setProgress(fraction.toFloat()) } }

    // Tear down WITHOUT emitting state — the module is going away, so sendEvent
    // would fire on a destroyed module.
    OnDestroy { main.post { host?.release() } }
  }
}
