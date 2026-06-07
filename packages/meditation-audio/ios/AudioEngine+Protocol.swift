//
//  AudioEngine+Protocol.swift
//  FeelingMindful
//
//  AudioEngine protocol and error types.
//

import Foundation

// MARK: - AudioEngine Protocol

/// Low-level audio playback engine.
///
/// Abstracts the audio playback implementation details, allowing
/// for different backends (AVAudioPlayer, AVPlayer, etc.) to be
/// used interchangeably by playback strategies.
protocol AudioEngine: AnyObject {
    // MARK: - State Properties

    /// Whether audio is currently playing.
    var isPlaying: Bool { get }

    /// Current playback position in seconds.
    var currentTime: TimeInterval { get }

    /// Total duration of the loaded audio in seconds.
    var duration: TimeInterval { get }

    // MARK: - Lifecycle Methods

    /// Loads audio from the specified URL.
    ///
    /// Configures the audio session and prepares the content for playback.
    /// Supports both local file URLs and remote URLs.
    ///
    /// - Parameter url: The URL of the audio file to load.
    /// - Throws: An error if the audio cannot be loaded.
    func load(url: URL) async throws

    /// Starts or resumes audio playback.
    func play()

    /// Pauses audio playback at the current position.
    func pause()

    /// Seeks to the specified time position.
    ///
    /// - Parameter time: The target position in seconds.
    func seek(to time: TimeInterval)

    /// Stops playback and releases resources.
    func stop()
}

// MARK: - AudioEngineError

/// Errors that can occur during audio engine operations.
enum AudioEngineError: LocalizedError {
    /// Failed to configure the audio session.
    case audioSessionFailed(Error)

    /// Failed to download audio from remote URL.
    case downloadFailed(Error)

    /// Failed to read audio file from local storage.
    case fileReadFailed(Error)

    /// Failed to initialize the audio player.
    case playerInitFailed(Error)

    /// The audio URL is invalid.
    case invalidURL

    var errorDescription: String? {
        switch self {
        case let .audioSessionFailed(error):
            return "Audio session error: \(error.localizedDescription)"
        case let .downloadFailed(error):
            return "Download failed: \(error.localizedDescription)"
        case let .fileReadFailed(error):
            return "File read error: \(error.localizedDescription)"
        case let .playerInitFailed(error):
            return "Player initialization failed: \(error.localizedDescription)"
        case .invalidURL:
            return "Invalid audio URL"
        }
    }
}
