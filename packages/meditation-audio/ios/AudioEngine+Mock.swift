//
//  AudioEngine+Mock.swift
//  FeelingMindful
//
//  AVAudioPlayerDelegate and mock audio engine for testing and previews.
//

import AVFoundation
import os

// MARK: - AVAudioPlayerDelegate

extension AVAudioEngineImpl: AVAudioPlayerDelegate {
    func audioPlayerDidFinishPlaying(_: AVAudioPlayer, successfully _: Bool) {
        onPlaybackFinished?()
    }

    func audioPlayerDecodeErrorDidOccur(_: AVAudioPlayer, error: Error?) {
        if let error = error {
            Logger(subsystem: "com.feelingmindful.meditation-audio", category: "AudioEngine")
                .error("Decode error: \(error, privacy: .public)")
        }
    }
}

// MARK: - Mock Audio Engine

#if DEBUG

    /// Mock audio engine for testing and previews.
    ///
    /// Simulates audio playback without actual audio output.
    final class MockAudioEngine: AudioEngine {
        // MARK: - Mocked State

        var isPlaying: Bool = false
        var currentTime: TimeInterval = 0
        var duration: TimeInterval = 300 // Default 5 minutes
        var onPlaybackFinished: (() -> Void)?
        var onInterruptionBegan: (() -> Void)?
        var onInterruptionEnded: ((_ shouldResume: Bool) -> Void)?

        // MARK: - Test Control

        var shouldFailOnLoad = false
        var loadDelay: UInt64 = 0

        // MARK: - AudioEngine Methods

        func load(url _: URL) async throws {
            if loadDelay > 0 {
                try? await Task.sleep(nanoseconds: loadDelay)
            }

            if shouldFailOnLoad {
                throw AudioEngineError.downloadFailed(
                    NSError(domain: "MockError", code: -1, userInfo: nil)
                )
            }
        }

        func play() {
            isPlaying = true
        }

        func pause() {
            isPlaying = false
        }

        func seek(to time: TimeInterval) {
            currentTime = max(0, min(time, duration))
        }

        func stop() {
            isPlaying = false
            currentTime = 0
        }

        /// Simulates playback completion.
        func simulateFinish() {
            isPlaying = false
            onPlaybackFinished?()
        }
    }

#endif
