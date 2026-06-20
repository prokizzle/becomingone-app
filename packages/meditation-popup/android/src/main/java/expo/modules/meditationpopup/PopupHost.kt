package expo.modules.meditationpopup

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Color
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.LinearLayout
import androidx.coordinatorlayout.widget.CoordinatorLayout
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.facebook.react.interfaces.fabric.ReactSurface
import com.google.android.material.bottomsheet.BottomSheetBehavior
import com.google.android.material.progressindicator.LinearProgressIndicator

/**
 * Android equivalent of the iOS `PopupHost` (LNPopupController). Docks a bar at
 * the bottom of the host Activity's content view that expands into a full sheet
 * via [BottomSheetBehavior] — the closest native analogue to LNPopupController's
 * bar→sheet. The bar and sheet each host a registered RN component as a surface,
 * matching iOS's two `RCTRootViewFactory` view controllers.
 *
 * State ↔ behavior mapping: COLLAPSED = "closed", EXPANDED = "open",
 * HIDDEN = "hidden". All methods must be called on the UI thread. The host
 * Activity is supplied per [mount] (it can change across the app's lifetime),
 * and every [mount] rebuilds fresh — matching iOS, which builds new root views
 * on each present.
 */
internal class PopupHost(
  private val onState: (String) -> Unit,
) {
  private companion object {
    const val BAR_BAND_DP = 56
    const val PROGRESS_MAX = 1000
  }

  private var overlay: PassthroughCoordinatorLayout? = null
  private var sheet: LinearLayout? = null
  private var behavior: BottomSheetBehavior<View>? = null
  private var progress: LinearProgressIndicator? = null
  private var barSurface: ReactSurface? = null
  private var popupSurface: ReactSurface? = null

  /** Mounted only while the overlay is still attached to a live window — a stale
   *  overlay from a destroyed Activity reports false so a remount rebuilds. */
  val isMounted: Boolean get() = overlay?.isAttachedToWindow == true

  private fun dp(activity: Activity, value: Int): Int =
    (value * activity.resources.displayMetrics.density).toInt()

  fun mount(activity: Activity, barComponent: String, popupComponent: String): Boolean {
    // Always rebuild fresh: matches iOS (new root views per present), picks up
    // changed component names, and discards any overlay tied to an old Activity.
    if (overlay != null) teardown()

    val root = PopupRootResolver.resolveContentRoot(activity) ?: return false

    val bottomInset = ViewCompat.getRootWindowInsets(root)
      ?.getInsets(WindowInsetsCompat.Type.systemBars())?.bottom ?: 0
    val barBandPx = dp(activity, BAR_BAND_DP)
    val progressPx = dp(activity, 4)
    val peek = PopupRootResolver.barHeight(barBandPx, bottomInset) + progressPx

    // Sheet = progress bar + bar surface (peek region) + popup surface (revealed on expand).
    val sheetView = LinearLayout(activity).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.WHITE)
    }
    val progressBar = LinearProgressIndicator(activity).apply {
      max = PROGRESS_MAX
      setProgressCompat(0, false)
      layoutParams = LinearLayout.LayoutParams(MATCH, progressPx)
    }
    val barContainer = FrameLayout(activity).apply {
      layoutParams = LinearLayout.LayoutParams(MATCH, barBandPx)
    }
    val popupContainer = FrameLayout(activity).apply {
      layoutParams = LinearLayout.LayoutParams(MATCH, 0, 1f)
    }
    sheetView.addView(progressBar)
    sheetView.addView(barContainer)
    sheetView.addView(popupContainer)

    val coordinator = PassthroughCoordinatorLayout(activity).apply {
      layoutParams = ViewGroup.LayoutParams(MATCH, MATCH)
    }
    val lp = CoordinatorLayout.LayoutParams(MATCH, MATCH)
    val sheetBehavior = BottomSheetBehavior<View>().apply {
      isHideable = true
      peekHeight = peek
      state = BottomSheetBehavior.STATE_COLLAPSED
    }
    lp.behavior = sheetBehavior
    coordinator.addView(sheetView, lp)
    coordinator.sheet = sheetView

    sheetBehavior.addBottomSheetCallback(object : BottomSheetBehavior.BottomSheetCallback() {
      override fun onStateChanged(bottomSheet: View, newState: Int) {
        when (newState) {
          BottomSheetBehavior.STATE_EXPANDED -> onState("open")
          BottomSheetBehavior.STATE_COLLAPSED -> onState("closed")
          BottomSheetBehavior.STATE_HIDDEN -> {
            teardown()
            onState("hidden")
          }
        }
      }

      override fun onSlide(bottomSheet: View, slideOffset: Float) {}
    })

    // Host the RN surfaces.
    barSurface = ReactSurfaceHost.createSurface(activity, barComponent)
    barSurface?.view?.let { barContainer.addView(it, FrameLayout.LayoutParams(MATCH, MATCH)) }
    popupSurface = ReactSurfaceHost.createSurface(activity, popupComponent)
    popupSurface?.view?.let { popupContainer.addView(it, FrameLayout.LayoutParams(MATCH, MATCH)) }

    root.addView(coordinator)
    overlay = coordinator
    sheet = sheetView
    behavior = sheetBehavior
    progress = progressBar

    // Initial state is collapsed ("closed").
    onState("closed")
    return true
  }

  // Material's setState() skips the callback when already in the target state, so
  // echo the event directly in that case to match iOS (which always completes).
  fun open() {
    val b = behavior ?: return
    if (b.state == BottomSheetBehavior.STATE_EXPANDED) onState("open")
    else b.state = BottomSheetBehavior.STATE_EXPANDED
  }

  fun close() {
    val b = behavior ?: return
    if (b.state == BottomSheetBehavior.STATE_COLLAPSED) onState("closed")
    else b.state = BottomSheetBehavior.STATE_COLLAPSED
  }

  fun dismiss() {
    val b = behavior
    if (b == null) {
      // Not mounted (or already gone) — still report hidden for contract parity.
      onState("hidden")
      return
    }
    if (b.state == BottomSheetBehavior.STATE_HIDDEN) {
      teardown()
      onState("hidden")
      return
    }
    b.state = BottomSheetBehavior.STATE_HIDDEN // callback tears down + emits "hidden"
  }

  fun setProgress(fraction: Float) {
    val clamped = fraction.coerceIn(0f, 1f)
    progress?.setProgressCompat((clamped * PROGRESS_MAX).toInt(), true)
  }

  /** Tear down without emitting any state — used on module destroy so we never
   *  call sendEvent on an already-destroyed module. */
  fun release() = teardown()

  private fun teardown() {
    ReactSurfaceHost.destroy(barSurface)
    ReactSurfaceHost.destroy(popupSurface)
    barSurface = null
    popupSurface = null
    overlay?.let { (it.parent as? ViewGroup)?.removeView(it) }
    overlay = null
    sheet = null
    behavior = null
    progress = null
  }

  /**
   * CoordinatorLayout that only intercepts touches at/below the sheet's current
   * top, so when the bar is collapsed the area above it passes through to the
   * app underneath (returning false for the DOWN lets the parent FrameLayout
   * forward to the RN root below).
   */
  @SuppressLint("ClickableViewAccessibility")
  internal class PassthroughCoordinatorLayout(context: android.content.Context) :
    CoordinatorLayout(context) {
    var sheet: View? = null

    private fun inSheet(ev: MotionEvent): Boolean {
      val s = sheet ?: return false
      return ev.y >= s.top
    }

    override fun onInterceptTouchEvent(ev: MotionEvent): Boolean =
      if (!inSheet(ev)) false else super.onInterceptTouchEvent(ev)

    override fun onTouchEvent(ev: MotionEvent): Boolean =
      if (!inSheet(ev)) false else super.onTouchEvent(ev)
  }
}

private const val MATCH = ViewGroup.LayoutParams.MATCH_PARENT
