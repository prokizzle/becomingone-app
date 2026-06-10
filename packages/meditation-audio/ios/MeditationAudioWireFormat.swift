//
//  MeditationAudioWireFormat.swift
//  FeelingMindful
//
//  Pure helpers shared by the Expo module bridge and the test target.
//  No ExpoModulesCore deps — keeps these reachable from `tuist test`.
//

import Foundation

enum MeditationAudioWireFormat {

    /// Computes silence gap (ms) to insert between chunks so total session
    /// duration matches the user-requested target. Returns 0 when there's
    /// fewer than 2 chunks (no gaps) or when audio already exceeds target.
    static func computeSilenceMs(audioDurationsMs: [Double], targetDurationMs: Double) -> Double {
        let totalAudioMs = audioDurationsMs.reduce(0, +)
        let count = audioDurationsMs.count
        guard count > 1 else { return 0 }
        return max(0, (targetDurationMs - totalAudioMs) / Double(count - 1))
    }

    /// Serializes a `PlaybackState` into the JS-bridge wire payload.
    static func wireState(_ newState: PlaybackState) -> [String: Any] {
        var payload: [String: Any] = [:]
        let wire: String
        switch newState {
        case .idle: wire = "idle"
        case .loading: wire = "loading"
        case .ready: wire = "ready"
        case .playing: wire = "playing"
        case .paused: wire = "paused"
        case .finished: wire = "finished"
        case let .error(message):
            wire = "failed"
            payload["message"] = message
        }
        payload["state"] = wire
        return payload
    }
}
