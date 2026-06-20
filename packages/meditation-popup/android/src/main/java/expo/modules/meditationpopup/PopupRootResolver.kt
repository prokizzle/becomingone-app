package expo.modules.meditationpopup

import android.app.Activity
import android.view.ViewGroup

/**
 * Pure-ish helpers for resolving the host content view and bar geometry,
 * mirroring the Swift `PopupRootResolver` (and its Tuist tests). `barHeight` is
 * pure arithmetic; `resolveContentRoot` is a thin Android lookup.
 */
object PopupRootResolver {
  /**
   * Total collapsed bar height = visible band + bottom inset. Mirrors the Swift
   * `barHeight(visibleBand:bottomInset:)` exactly (default band 56, linear sum,
   * no clamping). Units are whatever the caller passes (the production caller
   * passes pixels; tests pass the iOS dp values for parity).
   */
  fun barHeight(visibleBand: Int = 56, bottomInset: Int): Int = visibleBand + bottomInset

  /** The Activity content view (android.R.id.content) that hosts the overlay. */
  fun resolveContentRoot(activity: Activity?): ViewGroup? =
    activity?.findViewById(android.R.id.content)
}
