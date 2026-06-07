//
//  AmbientPlayer.swift
//  MeditationSDK
//
//  Loops a background ambient sound beneath voice meditation content.
//  Downloads sounds from Firebase Storage and caches locally.
//

import AVFoundation
import os

@MainActor
final class AmbientPlayer {
    private static let logger = Logger(subsystem: "com.feelingmindful.meditation-audio", category: "AmbientPlayer")

    private var player: AVAudioPlayer?
    private let urlSession: URLSession

    /// Volume for ambient audio (0.0–1.0).
    var volume: Float = 0.25 {
        didSet { player?.volume = volume }
    }

    init(urlSession: URLSession = .shared) {
        self.urlSession = urlSession
    }

    deinit {
        player?.stop()
        player?.delegate = nil
        player = nil
    }

    /// Starts looping an ambient sound from a remote URL.
    /// Downloads and caches the file on first play.
    func play(url: URL) async {
        do {
            let localURL = try await cachedFile(for: url)
            // Stop any previous player before swapping in a new one — without this,
            // overlapping startAmbient calls leave the old loop audible until ARC
            // releases it.
            player?.stop()
            player?.delegate = nil
            player = nil
            let newPlayer = try AVAudioPlayer(contentsOf: localURL)
            newPlayer.numberOfLoops = -1
            let currentVolume = volume
            newPlayer.volume = currentVolume
            newPlayer.play()
            player = newPlayer
            Self.logger.debug("Ambient playing at volume \(currentVolume)")
        } catch let playerError {
            Self.logger.error("Failed to start ambient: \(playerError.localizedDescription)")
            // Invalidate cache in case file is corrupt
            invalidateCache(for: url)
        }
    }

    func stop() {
        player?.setVolume(0, fadeDuration: 1.0)
        Task { @MainActor [weak self] in
            try? await Task.sleep(for: .seconds(1))
            self?.player?.stop()
            self?.player = nil
        }
    }

    func pause() {
        player?.pause()
    }

    func resume() {
        player?.play()
    }

    // MARK: - Cache

    private func cachedFile(for url: URL) async throws -> URL {
        // expo-asset and other RN bundlers hand us local file:// URLs. Calling
        // URLSession.download(from:) on a file URL fails; return the local URL
        // directly so AVAudioPlayer can play the bundled resource straight from
        // disk. The download/cache path remains for true http(s)://.
        if url.isFileURL {
            return url
        }

        let cacheDir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("ambient", isDirectory: true)
        try FileManager.default.createDirectory(at: cacheDir, withIntermediateDirectories: true)

        let filename = url.lastPathComponent.isEmpty ? "ambient.mp3" : url.lastPathComponent
        let cached = cacheDir.appendingPathComponent(filename)

        if FileManager.default.fileExists(atPath: cached.path) {
            return cached
        }

        let (tempURL, _) = try await urlSession.download(from: url)

        // Use replaceItemAt to handle race conditions safely
        do {
            _ = try FileManager.default.replaceItemAt(cached, withItemAt: tempURL)
            Self.logger.debug("Cached ambient: \(filename)")
            return cached
        } catch {
            // If replacement fails and the file already exists, use the existing one
            if FileManager.default.fileExists(atPath: cached.path) {
                try? FileManager.default.removeItem(at: tempURL)
                return cached
            }
            // Otherwise, rethrow the error
            throw error
        }
    }

    private func invalidateCache(for url: URL) {
        let cacheDir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("ambient", isDirectory: true)
        let filename = url.lastPathComponent.isEmpty ? "ambient.mp3" : url.lastPathComponent
        let cached = cacheDir.appendingPathComponent(filename)
        try? FileManager.default.removeItem(at: cached)
        Self.logger.debug("Invalidated ambient cache: \(filename)")
    }
}
