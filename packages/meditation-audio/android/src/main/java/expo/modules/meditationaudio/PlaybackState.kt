package expo.modules.meditationaudio

/**
 * Mirrors the Swift `PlaybackState`. `wire` is the exact string sent to JS in
 * the `state` event (note: the error case serialises as `"failed"`, matching
 * MeditationAudioWireFormat.swift).
 */
sealed class PlaybackState(val wire: String) {
  object Idle : PlaybackState("idle")
  object Loading : PlaybackState("loading")
  object Ready : PlaybackState("ready")
  object Playing : PlaybackState("playing")
  object Paused : PlaybackState("paused")
  object Finished : PlaybackState("finished")
  data class Error(val message: String) : PlaybackState("failed")

  val isPlaying: Boolean get() = this is Playing
  val isInteractable: Boolean get() = this is Ready || this is Playing || this is Paused
  val needsPreparation: Boolean get() = this is Idle || this is Finished || this is Error
}
