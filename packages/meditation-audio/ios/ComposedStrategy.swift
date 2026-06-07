//
//  ComposedStrategy.swift
//  FeelingMindful
//
//  Playback strategy for composed multi-chunk meditation audio.
//

import Combine
import Foundation
import os

// MARK: - ComposedStrategy

/// Playback strategy for composed meditations.
///
/// Handles meditations composed of multiple audio chunks (intro, body, outro)
/// that are played sequentially. Manages transitions between chunks and
/// calculates overall progress across all chunks.
@MainActor
final class ComposedStrategy: PlaybackStrategy {
    // MARK: - Properties

    private static let logger = Logger(subsystem: "com.feelingmindful.meditation-audio", category: "ComposedStrategy")

    let chunks: [Chunk]
    private var currentChunkIndex = 0
    private var audioEngine: AudioEngine
    private let audioEngineFactory: () -> AudioEngine
    private var progressTimer: Timer?
    var chunkDurations: [TimeInterval] = []
    private var isPrepared = false

    /// Tracks when a silence gap started so progress can advance during silence.
    private var silenceStartTime: Date?

    /// Timer that triggers volume fade-out near the end of each chunk.
    private var fadeOutTimer: Timer?

    /// Duration of the fade-out at the end of each chunk (seconds).
    private static let fadeOutDuration: TimeInterval = 0.5

    /// Seconds of silence to insert between chunks. Determined client-side
    /// based on user's preferred meditation length and total audio content.
    let silenceBetweenChunks: TimeInterval

    // MARK: - Publishers

    private let stateSubject = CurrentValueSubject<PlaybackState, Never>(.idle)
    private let progressSubject = CurrentValueSubject<Double, Never>(0)

    var statePublisher: AnyPublisher<PlaybackState, Never> {
        stateSubject.eraseToAnyPublisher()
    }

    var progressPublisher: AnyPublisher<Double, Never> {
        progressSubject.eraseToAnyPublisher()
    }

    // MARK: - PlaybackStrategy Properties

    /// Total duration of all chunks combined, including silence between them.
    var duration: TimeInterval {
        let audioDuration = chunkDurations.reduce(0, +)
        let totalSilence = silenceBetweenChunks * Double(max(0, chunks.count - 1))
        return audioDuration + totalSilence
    }

    /// The currently playing chunk, if any.
    var currentChunk: Chunk? {
        guard currentChunkIndex < chunks.count else { return nil }
        return chunks[currentChunkIndex]
    }

    // MARK: - Initialization

    /// Title for Now Playing info (lock screen, Control Center).
    var nowPlayingTitle: String?

    /// Creates a new composed playback strategy.
    ///
    /// - Parameters:
    ///   - chunks: The audio chunks to play in sequence.
    ///   - silenceBetweenChunks: Seconds of silence between chunks. Calculated
    ///     client-side from the user's preferred duration and total audio content.
    ///   - title: Optional title for Now Playing info.
    ///   - audioEngineFactory: Factory for creating audio engines for each chunk.
    init(
        chunks: [Chunk],
        silenceBetweenChunks: TimeInterval = 0,
        title: String? = nil,
        audioEngineFactory: @escaping () -> AudioEngine = { AVAudioEngineImpl() }
    ) {
        // Sort chunks by order to ensure correct playback sequence
        self.chunks = chunks.sorted { $0.order < $1.order }
        self.silenceBetweenChunks = silenceBetweenChunks
        nowPlayingTitle = title
        self.audioEngineFactory = audioEngineFactory
        audioEngine = audioEngineFactory()

        // Pre-populate chunk durations from metadata
        chunkDurations = self.chunks.map { $0.duration }

        setupEngineCallbacks()
    }

    deinit {
        MainActor.assumeIsolated {
            stopProgressTimer()
        }
    }

    // MARK: - Setup

    private func setupEngineCallbacks() {
        if let avEngine = audioEngine as? AVAudioEngineImpl {
            avEngine.nowPlayingTitle = nowPlayingTitle
            avEngine.onPlaybackFinished = { [weak self] in
                self?.handleChunkFinished()
            }
            avEngine.onInterruptionBegan = { [weak self] in
                Task { @MainActor [weak self] in
                    guard let self, self.stateSubject.value == .playing else { return }
                    self.stateSubject.send(.paused)
                    self.stopProgressTimer()
                }
            }
            avEngine.onInterruptionEnded = { [weak self] shouldResume in
                Task { @MainActor [weak self] in
                    guard let self else { return }
                    if shouldResume {
                        self.stateSubject.send(.playing)
                        self.startProgressTimer()
                    }
                }
            }
        }
    }

    // MARK: - PlaybackStrategy Methods

    func prepare() async throws {
        guard !chunks.isEmpty else {
            stateSubject.send(.error("No chunks to play"))
            throw ComposedStrategyError.noChunks
        }

        stateSubject.send(.loading)
        currentChunkIndex = 0

        // Load the first chunk
        do {
            try await loadCurrentChunk()
            isPrepared = true
            stateSubject.send(.ready)
            progressSubject.send(0)

            let summary = "\(chunks.count) chunks, total duration: \(duration)s"
            Self.logger.debug("Prepared \(summary, privacy: .public)")
        } catch {
            let errorMessage = error.localizedDescription
            stateSubject.send(.error(errorMessage))
            throw error
        }
    }

    func play() {
        guard stateSubject.value.isInteractable else {
            let state = String(describing: stateSubject.value)
            Self.logger.warning("Cannot play in state: \(state, privacy: .public)")
            return
        }

        resetVolumeAndScheduleFadeOut()
        audioEngine.play()
        stateSubject.send(.playing)
        startProgressTimer()

        let chunkProgress = "\(currentChunkIndex + 1)/\(chunks.count)"
        Self.logger.debug("Playing chunk \(chunkProgress, privacy: .public)")
    }

    func pause() {
        guard stateSubject.value == .playing else { return }

        audioEngine.pause()
        stateSubject.send(.paused)
        stopProgressTimer()

        let chunkIndex = currentChunkIndex
        Self.logger.debug("Paused at chunk \(chunkIndex + 1, privacy: .public)")
    }

    /// Tracks the in-flight cross-chunk seek so a newer seek can cancel
    /// it. Without this, rapid drags would spawn multiple concurrent
    /// chunk-load Tasks racing on `currentChunkIndex` and `audioEngine`.
    private var seekTask: Task<Void, Never>?

    func seek(to progress: Double) {
        guard stateSubject.value.isInteractable else { return }
        guard duration > 0 else { return }

        let clampedProgress = max(0, min(progress, 1))
        let targetTime = clampedProgress * duration

        let (chunkIndex, timeInChunk) = findChunkForTime(targetTime)

        if chunkIndex != currentChunkIndex {
            seekToOtherChunk(chunkIndex: chunkIndex, timeInChunk: timeInChunk, clampedProgress: clampedProgress)
        } else {
            audioEngine.seek(to: timeInChunk)
            progressSubject.send(clampedProgress)
        }

        let seekInfo = "\(Int(clampedProgress * 100))% (chunk \(chunkIndex + 1))"
        Self.logger.debug("Seeked to \(seekInfo, privacy: .public)")
    }

    /// Cross-chunk seek path. Cancels any in-flight seek so the latest
    /// user gesture wins — multiple racing Tasks would otherwise leave
    /// the engine + chunk index in an inconsistent state.
    private func seekToOtherChunk(chunkIndex: Int, timeInChunk: TimeInterval, clampedProgress: Double) {
        seekTask?.cancel()
        let wasPlaying = stateSubject.value == .playing
        stopProgressTimer()

        seekTask = Task { @MainActor [weak self] in
            guard let self = self else { return }
            do {
                if Task.isCancelled { return }
                currentChunkIndex = chunkIndex
                try await loadCurrentChunk()
                if Task.isCancelled { return }
                audioEngine.seek(to: timeInChunk)
                progressSubject.send(clampedProgress)
                if wasPlaying { play() }
            } catch {
                if Task.isCancelled { return }
                stateSubject.send(.error(error.localizedDescription))
            }
        }
    }

    func stop() {
        stopProgressTimer()
        fadeOutTimer?.invalidate()
        fadeOutTimer = nil
        audioEngine.stop()
        currentChunkIndex = 0
        isPrepared = false
        stateSubject.send(.idle)
        progressSubject.send(0)

        Self.logger.debug("Stopped playback")
    }

    // MARK: - Private Methods

    private func loadCurrentChunk() async throws {
        guard currentChunkIndex < chunks.count else {
            throw ComposedStrategyError.invalidChunkIndex
        }

        let chunk = chunks[currentChunkIndex]

        // Create a fresh audio engine for the new chunk
        audioEngine.stop()
        audioEngine = audioEngineFactory()
        setupEngineCallbacks()

        try await audioEngine.load(url: chunk.audioUrl)

        // Update actual duration from loaded audio
        chunkDurations[currentChunkIndex] = audioEngine.duration

        let chunkDesc = "\(currentChunkIndex + 1): \(chunk.function.rawValue)"
        Self.logger.debug("Loaded chunk \(chunkDesc, privacy: .public)")
    }

    private func handleChunkFinished() {
        currentChunkIndex += 1

        if currentChunkIndex >= chunks.count {
            stopProgressTimer()
            silenceStartTime = nil
            progressSubject.send(1.0)
            stateSubject.send(.finished)

            Self.logger.debug("All chunks finished")
        } else {
            // Mark silence start so progress timer can interpolate during the gap
            silenceStartTime = Date()

            Task { @MainActor [weak self] in
                guard let self = self else { return }

                if self.silenceBetweenChunks > 0 {
                    try? await Task.sleep(for: .seconds(self.silenceBetweenChunks))
                    guard self.stateSubject.value == .playing else { return }
                }

                self.silenceStartTime = nil

                do {
                    try await self.loadCurrentChunk()
                    self.resetVolumeAndScheduleFadeOut()
                    self.audioEngine.play()
                } catch {
                    self.stateSubject.send(.error(error.localizedDescription))
                }
            }
        }
    }

    private func startProgressTimer() {
        stopProgressTimer()

        progressTimer = Timer.scheduledTimer(withTimeInterval: 0.1, repeats: true) { [weak self] _ in
            self?.updateProgress()
        }
        // Add 50% tolerance to allow CPU coalescing (40-60% energy savings)
        progressTimer?.tolerance = 0.05
    }

    private func stopProgressTimer() {
        progressTimer?.invalidate()
        progressTimer = nil
    }

    /// Resets volume to full and schedules a fade-out near the end of the current chunk.
    private func resetVolumeAndScheduleFadeOut() {
        fadeOutTimer?.invalidate()
        fadeOutTimer = nil

        // Reset volume to full immediately
        if let avEngine = audioEngine as? AVAudioEngineImpl {
            avEngine.setVolume(1.0)
        }

        // Guard against out-of-bounds access
        guard currentChunkIndex < chunkDurations.count else { return }

        // Schedule fade-out near the end of this chunk
        let chunkDur = chunkDurations[currentChunkIndex]
        let fadeStart = max(0, chunkDur - Self.fadeOutDuration)

        guard fadeStart > 0 else { return }

        fadeOutTimer = Timer.scheduledTimer(withTimeInterval: fadeStart, repeats: false) { [weak self] _ in
            guard let self else { return }
            if let avEngine = self.audioEngine as? AVAudioEngineImpl {
                avEngine.fadeVolume(to: 0, duration: Self.fadeOutDuration)
            }
        }
    }

    private func updateProgress() {
        guard duration > 0 else { return }

        // Previous chunks: all completed audio + their silence gaps
        // currentChunkIndex is the chunk about to play (or playing)
        let completedChunkIndex = silenceStartTime != nil ? currentChunkIndex - 1 : currentChunkIndex
        let previousChunksAudio = chunkDurations.prefix(max(0, completedChunkIndex)).reduce(0, +)
        let previousSilenceGaps = silenceBetweenChunks * Double(max(0, completedChunkIndex))

        let currentPosition: TimeInterval
        if let silenceStart = silenceStartTime {
            // We're in a silence gap — interpolate using wall clock
            let lastChunkAudio: TimeInterval
            if completedChunkIndex >= 0, completedChunkIndex < chunkDurations.count {
                lastChunkAudio = chunkDurations[completedChunkIndex]
            } else {
                lastChunkAudio = 0
            }
            let silenceElapsed = min(Date().timeIntervalSince(silenceStart), silenceBetweenChunks)
            currentPosition = lastChunkAudio + silenceElapsed
        } else {
            // We're playing audio — use engine position
            currentPosition = audioEngine.currentTime
        }

        let totalElapsed = previousChunksAudio + previousSilenceGaps + currentPosition
        progressSubject.send(min(totalElapsed / duration, 1.0))
    }
}
