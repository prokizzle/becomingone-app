import AVFoundation
import Combine
import ExpoModulesCore
import Foundation
import os

enum MeditationAudioError: Error, LocalizedError {
    case invalidChunkURL(index: Int, raw: String)
    case strategyMissing

    var errorDescription: String? {
        switch self {
        case let .invalidChunkURL(index, raw):
            return "Chunk[\(index)] has invalid URL: '\(raw)'"
        case .strategyMissing:
            return "ComposedStrategy was unexpectedly nil — internal invariant broken"
        }
    }
}

struct ChunkSpec: ExpoModulesCore.Record {
    @Field var id: String = ""
    @Field var url: String = ""
    @Field var durationMs: Double = 0
    @Field var function: String = "body"
}

struct SessionMetadata: ExpoModulesCore.Record {
    @Field var title: String = ""
    @Field var artist: String = ""
    @Field var writeHealthKit: Bool = true
}

public final class MeditationAudioModule: Module {
    @MainActor private var strategy: ComposedStrategy?
    @MainActor private var cancellables = Set<AnyCancellable>()
    @MainActor private var sessionWriteHealthKit = true
    @MainActor private var sessionStartDate: Date?
    @MainActor private var ambient: AmbientPlayer?
    @MainActor private let healthKit = HealthKitWriter()
    private static let logger = Logger(subsystem: "com.feelingmindful.meditation-audio", category: "Module")

    // swiftlint:disable function_body_length
    public func definition() -> ModuleDefinition {
        Name("MeditationAudio")
        Events("progress", "state", "finished")

        AsyncFunction("prepare") { (chunks: [ChunkSpec], targetDurationMs: Double, metadata: SessionMetadata) in
            try await self.handlePrepare(chunks: chunks, targetDurationMs: targetDurationMs, metadata: metadata)
        }

        AsyncFunction("play") {
            await MainActor.run { self.strategy?.play() }
        }

        Function("pause") {
            let run = {
                MainActor.assumeIsolated { self.strategy?.pause() }
            }
            if Thread.isMainThread {
                run()
            } else {
                DispatchQueue.main.sync(execute: run)
            }
        }

        AsyncFunction("stop") {
            await MainActor.run {
                Self.logger.debug("stop writeHealthKit=\(self.sessionWriteHealthKit)")
                self.strategy?.stop()
            }
        }

        // Seek to a fraction of the full composed session (0..1). Clamping
        // and chunk-resolution live inside ComposedStrategy.
        Function("seek") { (progress: Double) in
            let run = { MainActor.assumeIsolated { self.strategy?.seek(to: progress) } }
            if Thread.isMainThread { run() } else { DispatchQueue.main.sync(execute: run) }
        }

        // Request HealthKit permission to write mindful sessions. iOS only
        // shows the system sheet the first time per install; subsequent
        // calls just return the cached status.
        AsyncFunction("requestHealthKitAuthorization") { () -> Bool in
            let healthKit = await MainActor.run { self.healthKit }
            return await healthKit.requestAuthorization()
        }

        // Ambient soundscape: loops a nature sound (rain / river / etc.) under
        // the meditation chunks. Solves the silence-bridging gap (continuous
        // audio under the chunks keeps iOS scheduling the app during
        // background; chunk silences no longer suspend the process) AND
        // adds an aesthetic bed beneath the spoken content.
        AsyncFunction("startAmbient") { (urlString: String, volume: Double) in
            try await self.handleStartAmbient(urlString: urlString, volume: volume)
        }

        AsyncFunction("stopAmbient") {
            await MainActor.run {
                self.ambient?.stop()
                self.ambient = nil
            }
        }

        Function("setAmbientVolume") { (volume: Double) in
            let run = { MainActor.assumeIsolated { self.ambient?.volume = Float(volume) } }
            if Thread.isMainThread { run() } else { DispatchQueue.main.sync(execute: run) }
        }
    }

    // swiftlint:enable function_body_length

    @MainActor
    private func handleStartAmbient(urlString: String, volume: Double) async throws {
        guard let url = URL(string: urlString) else {
            throw MeditationAudioError.invalidChunkURL(index: -1, raw: urlString)
        }
        // AVAudioSession must be active before AVAudioPlayer.play() — when the
        // user toggles ambient without any chunks playing yet, AudioEngine
        // hasn't activated the session. Activating it here keeps the spike
        // simple; production SDK should centralize session lifecycle.
        try AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
        try AVAudioSession.sharedInstance().setActive(true)
        if ambient == nil { ambient = AmbientPlayer() }
        ambient?.volume = Float(volume)
        await ambient?.play(url: url)
    }

    @MainActor
    private func handlePrepare(chunks: [ChunkSpec], targetDurationMs: Double, metadata: SessionMetadata) async throws {
        cancellables.removeAll()
        strategy?.stop()
        strategy = nil

        sessionWriteHealthKit = metadata.writeHealthKit
        // Fresh session — HK timer starts on the first playing state
        // transition (see subscribePublishers), not here.
        sessionStartDate = nil

        let silenceMs = Self.computeSilenceMs(chunks: chunks, targetDurationMs: targetDurationMs)
        let domainChunks = try Self.mapChunks(chunks)

        let composed = ComposedStrategy(
            chunks: domainChunks,
            silenceBetweenChunks: silenceMs / 1000,
            title: metadata.title,
            audioEngineFactory: {
                let engine = AVAudioEngineImpl()
                engine.nowPlayingArtist = metadata.artist
                return engine
            }
        )
        strategy = composed

        subscribePublishers(on: composed)

        try await composed.prepare()
    }

    private static func computeSilenceMs(chunks: [ChunkSpec], targetDurationMs: Double) -> Double {
        let totalAudioMs = chunks.reduce(0.0) { $0 + $1.durationMs }
        let count = chunks.count
        guard count > 1 else { return 0.0 }
        return max(0.0, (targetDurationMs - totalAudioMs) / Double(count - 1))
    }

    private static func mapChunks(_ chunks: [ChunkSpec]) throws -> [Chunk] {
        try chunks.enumerated().map { i, spec in
            guard let audioUrl = URL(string: spec.url) else {
                throw MeditationAudioError.invalidChunkURL(index: i, raw: spec.url)
            }
            return Chunk(
                id: spec.id,
                meditationId: nil,
                audioUrl: audioUrl,
                duration: spec.durationMs / 1000,
                themes: [],
                order: i,
                function: Chunk.ChunkFunction(rawValue: spec.function) ?? .body,
                subtypeId: nil
            )
        }
    }

    @MainActor
    private func subscribePublishers(on composed: ComposedStrategy) {
        composed.progressPublisher
            .sink { [weak self] fraction in
                self?.sendEvent("progress", ["fraction": fraction])
            }
            .store(in: &cancellables)

        composed.statePublisher
            .sink { [weak self] newState in
                let payload = Self.wireState(newState)
                self?.sendEvent("state", payload)
                if case .playing = newState {
                    Task { @MainActor [weak self] in
                        // Start the HK timer the first time we hit a
                        // playing state for this session — pauses and
                        // resumes shouldn't reset it.
                        if self?.sessionStartDate == nil {
                            self?.sessionStartDate = Date()
                        }
                    }
                }
                if case .finished = newState {
                    self?.sendEvent("finished", [:])
                    self?.captureFinishedAndScheduleHealthKit()
                }
            }
            .store(in: &cancellables)
    }

    /// Hops to the main actor and captures `sessionStartDate` +
    /// `sessionWriteHealthKit`, then schedules the HK write. Using
    /// `Task { @MainActor in … }` (rather than `MainActor.assumeIsolated`)
    /// is safe regardless of which thread the upstream Combine sink
    /// delivers on — AVAudioPlayer delegate callbacks aren't statically
    /// `@MainActor`-isolated, so assumeIsolated could trap even when
    /// Thread.isMainThread is true.
    private nonisolated func captureFinishedAndScheduleHealthKit() {
        Task { @MainActor [weak self] in
            guard let self else { return }
            let writeFlag = self.sessionWriteHealthKit
            let start = self.sessionStartDate
            self.sessionStartDate = nil
            self.scheduleHealthKitWrite(writeFlag: writeFlag, start: start)
        }
    }

    @MainActor
    private func scheduleHealthKitWrite(writeFlag: Bool, start: Date?) {
        guard writeFlag, let start else { return }
        let end = Date()
        Task { @MainActor [healthKit] in
            _ = await healthKit.writeMindfulSession(start: start, end: end)
        }
    }

    private static func wireState(_ newState: PlaybackState) -> [String: Any] {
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
