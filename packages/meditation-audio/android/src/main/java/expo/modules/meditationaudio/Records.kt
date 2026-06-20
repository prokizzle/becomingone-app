package expo.modules.meditationaudio

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/** Bridges the JS `ChunkSpec` (durationMs in ms; function ∈ intro|body|rescue|closing). */
class ChunkRecord : Record {
  @Field var id: String = ""
  @Field var url: String = ""
  @Field var durationMs: Double = 0.0
  @Field var function: String = "body"
}

/** Bridges the JS `SessionMetadata`; `writeHealthKit` defaults true to match the contract. */
class MetadataRecord : Record {
  @Field var title: String = ""
  @Field var artist: String = ""
  @Field var writeHealthKit: Boolean = true
}
