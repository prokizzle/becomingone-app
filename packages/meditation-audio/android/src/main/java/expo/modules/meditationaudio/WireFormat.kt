package expo.modules.meditationaudio

/**
 * Pure JS-bridge wire logic, shared with unit tests (no Android / Media3
 * dependency) so it exercises the same code path production does — the Android
 * analogue of the Swift `MeditationAudioWireFormat` + Tuist pure-helper split.
 */
object WireFormat {
  /**
   * Silence (ms) to insert between each adjacent pair of chunks so the composed
   * session reaches [targetDurationMs]. Returns 0 for fewer than 2 chunks, or
   * when the audio already meets/exceeds the target. Mirrors the Swift
   * `computeSilenceMs` exactly: `(target - totalAudio) / (count - 1)`.
   */
  fun computeSilenceMs(audioDurationsMs: List<Double>, targetDurationMs: Double): Double {
    val count = audioDurationsMs.size
    if (count < 2) return 0.0
    val totalAudio = audioDurationsMs.sum()
    val gap = (targetDurationMs - totalAudio) / (count - 1).toDouble()
    return if (gap > 0.0) gap else 0.0
  }

  /** JS payload for a state, matching the Swift `wireState` mapping. */
  fun wireState(state: PlaybackState): Map<String, Any> =
    when (state) {
      is PlaybackState.Error -> mapOf("state" to "failed", "message" to state.message)
      else -> mapOf("state" to state.wire)
    }
}
