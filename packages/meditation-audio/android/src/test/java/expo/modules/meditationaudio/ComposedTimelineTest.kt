package expo.modules.meditationaudio

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Mirrors the Swift ComposedStrategyFindChunkTests / lifecycle duration math. */
class ComposedTimelineTest {
  private fun timeline() = ComposedTimeline(
    chunkDurationsMs = listOf(60_000.0, 60_000.0, 60_000.0),
    silenceMs = 60_000.0,
  )

  @Test fun totalIsAudioPlusGaps() {
    // 3*60s audio + 2*60s silence = 300s.
    assertEquals(300_000.0, timeline().totalMs, 0.0)
  }

  @Test fun chunkStartOffsets() {
    val tl = timeline()
    assertEquals(0.0, tl.chunkStartMs(0), 0.0)
    assertEquals(120_000.0, tl.chunkStartMs(1), 0.0) // 60s audio + 60s gap
    assertEquals(240_000.0, tl.chunkStartMs(2), 0.0)
  }

  @Test fun findWithinChunk() {
    val hit = timeline().findChunkForTime(30_000.0)
    assertEquals(0, hit.chunkIndex)
    assertEquals(30_000.0, hit.timeInChunkMs, 0.0)
    assertFalse(hit.inSilence)
  }

  @Test fun findInSilenceSnapsToNextChunkStart() {
    // 90s is 30s into the first silence gap (60s..120s) → snap to chunk 1 start.
    val hit = timeline().findChunkForTime(90_000.0)
    assertEquals(1, hit.chunkIndex)
    assertEquals(0.0, hit.timeInChunkMs, 0.0)
    assertTrue(hit.inSilence)
  }

  @Test fun findPastEndClampsToLastChunk() {
    val hit = timeline().findChunkForTime(999_000.0)
    assertEquals(2, hit.chunkIndex)
    assertEquals(60_000.0, hit.timeInChunkMs, 0.0)
  }

  @Test fun fractionAndInverseRoundTrip() {
    val tl = timeline()
    assertEquals(0.5, tl.fractionFor(150_000.0), 1e-9)
    assertEquals(150_000.0, tl.msForFraction(0.5), 1e-9)
    assertEquals(1.0, tl.fractionFor(10_000_000.0), 0.0) // clamped
    assertEquals(0.0, tl.fractionFor(-5.0), 0.0) // clamped
  }

  @Test fun singleChunkHasNoSilence() {
    val tl = ComposedTimeline(listOf(120_000.0), silenceMs = 0.0)
    assertEquals(120_000.0, tl.totalMs, 0.0)
    val hit = tl.findChunkForTime(60_000.0)
    assertEquals(0, hit.chunkIndex)
  }
}
