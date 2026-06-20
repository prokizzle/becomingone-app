package expo.modules.meditationaudio

import org.junit.Assert.assertEquals
import org.junit.Test

/** Mirrors the Swift MeditationAudioWireFormatTests for cross-platform parity. */
class WireFormatTest {
  @Test fun silenceIsZeroForFewerThanTwoChunks() {
    assertEquals(0.0, WireFormat.computeSilenceMs(emptyList(), 300_000.0), 0.0)
    assertEquals(0.0, WireFormat.computeSilenceMs(listOf(60_000.0), 300_000.0), 0.0)
  }

  @Test fun silenceSplitsRemainderAcrossGaps() {
    // 3 chunks * 60s = 180s; target 300s → (300-180)/2 = 60s gap.
    val gap = WireFormat.computeSilenceMs(listOf(60_000.0, 60_000.0, 60_000.0), 300_000.0)
    assertEquals(60_000.0, gap, 0.0)
  }

  @Test fun silenceIsZeroWhenAudioMeetsOrExceedsTarget() {
    assertEquals(0.0, WireFormat.computeSilenceMs(listOf(150_000.0, 150_000.0), 300_000.0), 0.0)
    assertEquals(0.0, WireFormat.computeSilenceMs(listOf(200_000.0, 200_000.0), 300_000.0), 0.0)
  }

  @Test fun wireStateMapsEveryState() {
    assertEquals(mapOf("state" to "idle"), WireFormat.wireState(PlaybackState.Idle))
    assertEquals(mapOf("state" to "loading"), WireFormat.wireState(PlaybackState.Loading))
    assertEquals(mapOf("state" to "ready"), WireFormat.wireState(PlaybackState.Ready))
    assertEquals(mapOf("state" to "playing"), WireFormat.wireState(PlaybackState.Playing))
    assertEquals(mapOf("state" to "paused"), WireFormat.wireState(PlaybackState.Paused))
    assertEquals(mapOf("state" to "finished"), WireFormat.wireState(PlaybackState.Finished))
    assertEquals(
      mapOf("state" to "failed", "message" to "boom"),
      WireFormat.wireState(PlaybackState.Error("boom")),
    )
  }
}
