package expo.modules.meditationaudio

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.HealthConnectFeatures
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.MindfulnessSessionRecord
import androidx.health.connect.client.records.metadata.Device
import androidx.health.connect.client.records.metadata.Metadata
import java.time.Instant
import java.time.ZoneId

/**
 * Android analogue of iOS `HealthKitWriter`, writing a mindful session on
 * natural finish. iOS writes `HKCategoryType(.mindfulSession)`; here we write a
 * Health Connect `MindfulnessSessionRecord` of type MEDITATION. All operations
 * are best-effort (the practice already happened) — failures return false.
 *
 * Requesting the permission UI is orchestrated by the Module (it needs an
 * Activity-result launcher); this class owns availability, the permission set,
 * grant checks, and the write.
 */
class HealthConnectWriter(context: Context) {
  private val appContext = context.applicationContext

  /** Only the WRITE permission, matching iOS which requests share-only access. */
  val permissions: Set<String> = setOf(
    HealthPermission.getWritePermission(MindfulnessSessionRecord::class),
  )

  fun isAvailable(): Boolean =
    HealthConnectClient.getSdkStatus(appContext) == HealthConnectClient.SDK_AVAILABLE

  fun client(): HealthConnectClient? =
    if (isAvailable()) HealthConnectClient.getOrCreate(appContext) else null

  suspend fun hasWritePermission(): Boolean {
    val c = client() ?: return false
    return try {
      c.permissionController.getGrantedPermissions().containsAll(permissions)
    } catch (e: Exception) {
      false
    }
  }

  /** Write a mindful session [start, end]. Returns true on success. */
  suspend fun writeMindfulSession(start: Instant, end: Instant): Boolean {
    return try {
      val c = client() ?: return false
      // The mindfulness data type is only present in newer Health Connect
      // versions — guard on the runtime feature flag.
      val featureOk = c.features.getFeatureStatus(
        HealthConnectFeatures.FEATURE_MINDFULNESS_SESSION,
      ) == HealthConnectFeatures.FEATURE_STATUS_AVAILABLE
      if (!featureOk) return false
      if (!c.permissionController.getGrantedPermissions().containsAll(permissions)) return false

      val zone = ZoneId.systemDefault().rules
      val record = MindfulnessSessionRecord(
        startTime = start,
        startZoneOffset = zone.getOffset(start),
        endTime = end,
        endZoneOffset = zone.getOffset(end),
        mindfulnessSessionType = MindfulnessSessionRecord.MINDFULNESS_SESSION_TYPE_MEDITATION,
        title = null,
        notes = null,
        // The public Metadata(...) constructor was made internal in favour of
        // factory methods that encode a recording method; this is a live session
        // write, so `activelyRecorded`.
        metadata = Metadata.activelyRecorded(Device(type = Device.TYPE_PHONE)),
      )
      c.insertRecords(listOf(record))
      true
    } catch (e: Exception) {
      false
    }
  }
}
