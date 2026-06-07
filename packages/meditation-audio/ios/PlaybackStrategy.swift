//
//  PlaybackStrategy.swift
//  FeelingMindful
//
//  Strategy protocol for playing meditation audio content.
//

import Combine
import Foundation

// MARK: - PlaybackStrategy Protocol

/// Strategy for playing meditation audio content.
///
/// Defines a common interface for different playback implementations,
/// such as single-file playback or composed multi-chunk playback.
/// Implementations manage their own audio engines and publish state
/// changes via Combine publishers.
@MainActor
protocol PlaybackStrategy {
    // MARK: - Publishers

    /// Publisher for playback state changes.
    ///
    /// Emits the current playback state whenever it changes,
    /// allowing observers to update UI or trigger actions.
    var statePublisher: AnyPublisher<PlaybackState, Never> { get }

    /// Publisher for current playback progress.
    ///
    /// Emits values between 0.0 and 1.0 representing the
    /// current position within the total content duration.
    var progressPublisher: AnyPublisher<Double, Never> { get }

    // MARK: - Properties

    /// Total duration of the content in seconds.
    ///
    /// For composed strategies, this represents the total duration
    /// of all chunks combined.
    var duration: TimeInterval { get }

    // MARK: - Playback Control

    /// Prepares the content for playback.
    ///
    /// Downloads or loads audio files as needed and initializes
    /// the audio engine. Must be called before play().
    ///
    /// - Throws: An error if preparation fails (network, file not found, etc.)
    func prepare() async throws

    /// Starts or resumes playback.
    ///
    /// If playback was paused, resumes from the current position.
    /// If playback was stopped, starts from the beginning.
    func play()

    /// Pauses playback at the current position.
    ///
    /// Playback can be resumed by calling play().
    func pause()

    /// Seeks to a specific position within the content.
    ///
    /// - Parameter progress: The target position as a value between 0.0 and 1.0.
    func seek(to progress: Double)

    /// Stops playback and cleans up resources.
    ///
    /// Releases audio engine resources and resets state.
    /// After calling stop(), prepare() must be called again
    /// before playback can resume.
    func stop()
}

// MARK: - PlaybackState

/// Represents the current state of audio playback.
///
/// Used by playback strategies to communicate their status
/// to observers through the statePublisher.
enum PlaybackState: Equatable {
    /// No content loaded, ready to accept new content.
    case idle

    /// Content is being loaded or prepared for playback.
    case loading

    /// Content is loaded and ready to play.
    case ready

    /// Audio is currently playing.
    case playing

    /// Playback is paused at a specific position.
    case paused

    /// Playback has completed naturally.
    case finished

    /// An error occurred during playback.
    ///
    /// - Parameter message: A description of what went wrong.
    case error(String)

    // MARK: - Equatable

    static func == (lhs: Self, rhs: Self) -> Bool {
        switch (lhs, rhs) {
        case (.idle, .idle),
             (.loading, .loading),
             (.ready, .ready),
             (.playing, .playing),
             (.paused, .paused),
             (.finished, .finished):
            return true
        case let (.error(lhsMessage), .error(rhsMessage)):
            return lhsMessage == rhsMessage
        default:
            return false
        }
    }
}

// MARK: - PlaybackState Convenience

extension PlaybackState {
    /// Returns true if playback is currently active.
    var isPlaying: Bool {
        self == .playing
    }

    /// Returns true if the user can interact with playback controls.
    var isInteractable: Bool {
        switch self {
        case .ready, .playing, .paused:
            return true
        default:
            return false
        }
    }

    /// Returns true if content needs to be prepared before playing.
    var needsPreparation: Bool {
        switch self {
        case .idle, .finished, .error:
            return true
        default:
            return false
        }
    }
}
