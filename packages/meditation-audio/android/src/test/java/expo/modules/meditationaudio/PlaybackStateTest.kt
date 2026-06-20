package expo.modules.meditationaudio

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Mirrors the Swift PlaybackStateTests (isPlaying / isInteractable / needsPreparation). */
class PlaybackStateTest {
  @Test fun isPlayingOnlyForPlaying() {
    assertTrue(PlaybackState.Playing.isPlaying)
    assertFalse(PlaybackState.Paused.isPlaying)
    assertFalse(PlaybackState.Ready.isPlaying)
  }

  @Test fun interactableStates() {
    assertTrue(PlaybackState.Ready.isInteractable)
    assertTrue(PlaybackState.Playing.isInteractable)
    assertTrue(PlaybackState.Paused.isInteractable)
    assertFalse(PlaybackState.Idle.isInteractable)
    assertFalse(PlaybackState.Finished.isInteractable)
    assertFalse(PlaybackState.Error("x").isInteractable)
  }

  @Test fun statesNeedingPreparation() {
    assertTrue(PlaybackState.Idle.needsPreparation)
    assertTrue(PlaybackState.Finished.needsPreparation)
    assertTrue(PlaybackState.Error("x").needsPreparation)
    assertFalse(PlaybackState.Ready.needsPreparation)
    assertFalse(PlaybackState.Playing.needsPreparation)
    assertFalse(PlaybackState.Paused.needsPreparation)
  }

  @Test fun wireStringsMatchContract() {
    assertEquals("idle", PlaybackState.Idle.wire)
    assertEquals("loading", PlaybackState.Loading.wire)
    assertEquals("ready", PlaybackState.Ready.wire)
    assertEquals("playing", PlaybackState.Playing.wire)
    assertEquals("paused", PlaybackState.Paused.wire)
    assertEquals("finished", PlaybackState.Finished.wire)
    assertEquals("failed", PlaybackState.Error("x").wire)
  }
}
