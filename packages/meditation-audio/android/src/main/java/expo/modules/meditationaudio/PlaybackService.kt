package expo.modules.meditationaudio

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService

/**
 * Thin foreground host for the meditation player. The ExoPlayer is owned by
 * [MeditationPlaybackEngine]; this service only wraps it in a [MediaSession] so
 * the OS shows a media notification and routes lock-screen / Bluetooth transport
 * controls (play / pause / seek) to the composed timeline. Started by the engine
 * when playback begins, stopped when playback ends or is stopped.
 */
@UnstableApi
class PlaybackService : MediaSessionService() {
  private var mediaSession: MediaSession? = null

  override fun onCreate() {
    super.onCreate()
    val player: Player? = MeditationPlaybackEngine.sharedPlayer
    if (player == null) {
      // The engine always sets sharedPlayer before starting us; this defensive
      // path satisfies the startForegroundService() contract if we are ever
      // started without one, then stops, avoiding a "did not call
      // startForeground" RemoteServiceException.
      promoteToForegroundThenStop()
      return
    }
    mediaSession = MediaSession.Builder(this, player).build()
    // Once the session's player is playing, MediaSessionService posts its
    // MediaStyle notification and promotes us to the foreground automatically.
  }

  override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = mediaSession

  override fun onTaskRemoved(rootIntent: Intent?) {
    // App swiped away — fully tear the engine down (releases audio focus, wakelock
    // and progress polling), not just the session.
    MeditationPlaybackEngine.onServiceStopRequested?.invoke()
    stopSelf()
  }

  override fun onDestroy() {
    // The engine owns the Player lifecycle — release only the session here.
    mediaSession?.release()
    mediaSession = null
    super.onDestroy()
  }

  private fun promoteToForegroundThenStop() {
    val channelId = "meditation_playback"
    val nm = getSystemService(NotificationManager::class.java)
    nm?.createNotificationChannel(
      NotificationChannel(channelId, "Playback", NotificationManager.IMPORTANCE_LOW),
    )
    val notification: Notification = NotificationCompat.Builder(this, channelId)
      .setSmallIcon(android.R.drawable.ic_media_play)
      .setContentTitle("")
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .build()
    startForeground(1, notification)
    stopForeground(STOP_FOREGROUND_REMOVE)
    stopSelf()
  }
}
