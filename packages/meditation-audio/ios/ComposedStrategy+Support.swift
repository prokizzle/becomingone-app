//
//  ComposedStrategy+Support.swift
//  FeelingMindful
//
//  Error types, seek helpers, and preview support for ComposedStrategy.
//

import Foundation

// MARK: - Seek Helpers

extension ComposedStrategy {
    /// Finds which chunk contains the given absolute time, accounting for silence gaps.
    ///
    /// - Parameter absoluteTime: The time in seconds from the start of all chunks.
    /// - Returns: A tuple containing the chunk index and the time within that chunk.
    func findChunkForTime(_ absoluteTime: TimeInterval) -> (chunkIndex: Int, timeInChunk: TimeInterval) {
        guard !chunkDurations.isEmpty else {
            return (0, 0)
        }
        let totalChunks = chunkDurations.count
        var accumulatedTime: TimeInterval = 0

        for (index, chunkDuration) in chunkDurations.enumerated() {
            // Check if target is within this chunk's audio
            if absoluteTime < accumulatedTime + chunkDuration {
                return (index, absoluteTime - accumulatedTime)
            }
            accumulatedTime += chunkDuration

            // Add silence gap after this chunk (except the last)
            if index < totalChunks - 1 {
                if absoluteTime < accumulatedTime + silenceBetweenChunks {
                    // Target is in the silence gap — snap to start of next chunk
                    return (index + 1, 0)
                }
                accumulatedTime += silenceBetweenChunks
            }
        }

        // If we're past the end, return the last chunk at its end
        return (totalChunks - 1, chunkDurations.last ?? 0)
    }
}

// MARK: - ComposedStrategyError

/// Errors specific to composed playback strategy.
enum ComposedStrategyError: LocalizedError {
    /// No chunks were provided for playback.
    case noChunks

    /// The chunk index is out of bounds.
    case invalidChunkIndex

    /// Failed to load a chunk.
    case chunkLoadFailed(String)

    var errorDescription: String? {
        switch self {
        case .noChunks:
            return "No audio chunks available"
        case .invalidChunkIndex:
            return "Invalid chunk index"
        case let .chunkLoadFailed(reason):
            return "Failed to load chunk: \(reason)"
        }
    }
}

// MARK: - Preview Support

#if DEBUG

    extension ComposedStrategy {
        /// Creates a mock strategy for previews and testing.
        ///
        /// - Parameter chunks: Optional custom chunks, or uses defaults.
        /// - Returns: A configured ComposedStrategy with mock audio engine.
        static func mock(chunks: [Chunk]? = nil) -> ComposedStrategy {
            let resolvedChunks = chunks ?? mockDefaultChunks
            return ComposedStrategy(
                chunks: resolvedChunks,
                audioEngineFactory: { MockAudioEngine() }
            )
        }

        private static var mockDefaultChunks: [Chunk] {
            [
                Chunk(
                    id: "intro-1",
                    meditationId: "med-1",
                    audioUrl: URL(string: "https://example.com/intro.mp3")!,
                    duration: 60,
                    themes: ["calm"],
                    order: 0,
                    function: .intro,
                    subtypeId: nil
                ),
                Chunk(
                    id: "body-1",
                    meditationId: "med-1",
                    audioUrl: URL(string: "https://example.com/body.mp3")!,
                    duration: 180,
                    themes: ["awareness"],
                    order: 1,
                    function: .body,
                    subtypeId: nil
                ),
                Chunk(
                    id: "closing-1",
                    meditationId: "med-1",
                    audioUrl: URL(string: "https://example.com/closing.mp3")!,
                    duration: 60,
                    themes: ["gratitude"],
                    order: 2,
                    function: .closing,
                    subtypeId: nil
                ),
            ]
        }
    }

#endif
