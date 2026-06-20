package expo.modules.meditationpopup

import android.content.Context
import android.util.Log
import com.facebook.react.ReactApplication
import com.facebook.react.interfaces.fabric.ReactSurface

/**
 * Hosts an already-registered React root component as an Android `View`, the
 * New-Architecture analogue of the iOS `RCTRootViewFactory.viewWithModuleName`
 * path. The component must be registered in JS via `AppRegistry.registerComponent`
 * under [moduleName] (same requirement as iOS) — if it is not, `createSurface`
 * yields a view that renders nothing, so we never crash on an unknown name.
 */
object ReactSurfaceHost {
  private const val TAG = "MeditationPopup"

  fun createSurface(context: Context, moduleName: String): ReactSurface? {
    val app = context.applicationContext as? ReactApplication
    if (app == null) {
      Log.w(TAG, "Application is not a ReactApplication; cannot host '$moduleName'")
      return null
    }
    val host = app.reactHost ?: run {
      Log.w(TAG, "reactHost is null (New Architecture host not configured); cannot host '$moduleName'")
      return null
    }
    return try {
      host.start()
      host.createSurface(context, moduleName, null).also { it.start() }
    } catch (t: Throwable) {
      Log.w(TAG, "Failed to create surface for '$moduleName'", t)
      null
    }
  }

  fun destroy(surface: ReactSurface?) {
    runCatching { surface?.stop() }
  }
}
