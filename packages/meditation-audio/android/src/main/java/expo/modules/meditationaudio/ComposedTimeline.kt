package expo.modules.meditationaudio

/**
 * Pure timeline math for a composed session: N audio chunks separated by a
 * uniform silence gap. All times in milliseconds. Mirrors the pure parts of the
 * Swift `ComposedStrategy` (duration + `findChunkForTime`) so it is unit
 * testable without ExoPlayer.
 */
class ComposedTimeline(
  val chunkDurationsMs: List<Double>,
  val silenceMs: Double,
) {
  val chunkCount: Int get() = chunkDurationsMs.size

  /** Total composed duration: audio + (n − 1) silence gaps. */
  val totalMs: Double =
    chunkDurationsMs.sum() + silenceMs * maxOf(0, chunkCount - 1)

  /** Absolute start offset (ms) of chunk [index] in the composed timeline. */
  fun chunkStartMs(index: Int): Double {
    var acc = 0.0
    for (i in 0 until index) acc += chunkDurationsMs[i] + silenceMs
    return acc
  }

  /** Absolute end offset (ms) of chunk [index]'s audio (before its trailing gap). */
  fun chunkEndMs(index: Int): Double = chunkStartMs(index) + chunkDurationsMs[index]

  data class Hit(val chunkIndex: Int, val timeInChunkMs: Double, val inSilence: Boolean)

  /**
   * Resolve an absolute composed time to a chunk. If the time falls inside a
   * silence gap, snap to the START of the following chunk (timeInChunk = 0),
   * matching iOS `findChunkForTime`. Past the end → last chunk at its end.
   */
  fun findChunkForTime(absoluteMs: Double): Hit {
    if (chunkCount == 0) return Hit(0, 0.0, false)
    var remaining = absoluteMs.coerceAtLeast(0.0)
    for (i in 0 until chunkCount) {
      val dur = chunkDurationsMs[i]
      if (remaining < dur) return Hit(i, remaining, false)
      remaining -= dur
      if (i < chunkCount - 1) {
        // A silence gap follows this chunk.
        if (remaining < silenceMs) return Hit(i + 1, 0.0, true)
        remaining -= silenceMs
      }
    }
    val last = chunkCount - 1
    return Hit(last, chunkDurationsMs[last], false)
  }

  /** Clamp a composed position to a 0..1 fraction of the whole session. */
  fun fractionFor(positionMs: Double): Double {
    if (totalMs <= 0.0) return 0.0
    return (positionMs / totalMs).coerceIn(0.0, 1.0)
  }

  /** Absolute composed ms for a 0..1 fraction. */
  fun msForFraction(fraction: Double): Double = fraction.coerceIn(0.0, 1.0) * totalMs
}
