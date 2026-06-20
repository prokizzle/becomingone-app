package expo.modules.meditationpopup

import org.junit.Assert.assertEquals
import org.junit.Test

/** Mirrors the Swift PopupRootResolverTests barHeight cases for parity. */
class PopupRootResolverTest {
  @Test fun sumsVisibleBandAndInset() {
    assertEquals(90, PopupRootResolver.barHeight(56, 34))
  }

  @Test fun defaultsVisibleBandTo56() {
    assertEquals(56, PopupRootResolver.barHeight(bottomInset = 0))
    assertEquals(90, PopupRootResolver.barHeight(bottomInset = 34))
  }

  @Test fun customBand() {
    assertEquals(100, PopupRootResolver.barHeight(visibleBand = 80, bottomInset = 20))
  }

  @Test fun negativeInsetSumsLinearly() {
    assertEquals(46, PopupRootResolver.barHeight(visibleBand = 56, bottomInset = -10))
  }
}
