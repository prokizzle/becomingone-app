//
//  EncryptedAudioCache.swift
//  FeelingMindful
//
//  Secure audio caching with AES-GCM encryption to protect content.
//

import CryptoKit
import Foundation
import os
import Security

// MARK: - EncryptedAudioCache

/// Manages encrypted caching of audio content to prevent unauthorized access.
///
/// Uses AES-GCM encryption with a key stored in Keychain. Downloaded audio
/// is encrypted before saving to disk and decrypted only during playback.
/// Files are stored with iOS file protection for additional security.
///
/// Uses Swift actor isolation to serialize concurrent access, preventing
/// duplicate downloads and partial-write corruption.
actor EncryptedAudioCache {
    // MARK: - Singleton

    static let shared = EncryptedAudioCache()

    // MARK: - Properties

    private static let logger = Logger(
        subsystem: "com.feelingmindful.meditation-audio",
        category: "EncryptedAudioCache"
    )
    private let urlSession: URLSession
    private let fileManager = FileManager.default
    private let keychainService = "com.feelingmindful.audiocache"
    private let keychainAccount = "encryption-key"

    /// Directory for encrypted audio cache.
    private var cacheDirectory: URL {
        let caches = fileManager.urls(for: .cachesDirectory, in: .userDomainMask).first!
        let audioCache = caches.appendingPathComponent("EncryptedAudio", isDirectory: true)

        // Create directory if needed with file protection
        if !fileManager.fileExists(atPath: audioCache.path) {
            do {
                try fileManager.createDirectory(
                    at: audioCache,
                    withIntermediateDirectories: true,
                    attributes: [.protectionKey: FileProtectionType.complete]
                )
            } catch {
                Self.logger.error("Failed to create cache directory: \(error.localizedDescription)")
            }
        }

        return audioCache
    }

    // MARK: - Initialization

    private init(urlSession: URLSession = .shared) {
        self.urlSession = urlSession
    }

    // MARK: - Public Methods

    /// Gets a playable URL for the audio, downloading and encrypting if needed.
    ///
    /// - Parameter remoteURL: The remote URL of the audio content.
    /// - Returns: A local file URL that can be used for playback.
    /// - Throws: An error if download or decryption fails.
    func getPlayableURL(for remoteURL: URL) async throws -> URL {
        let cacheKey = cacheKey(for: remoteURL)
        let encryptedPath = cacheDirectory.appendingPathComponent(cacheKey + ".enc")

        // Check if already cached
        if fileManager.fileExists(atPath: encryptedPath.path) {
            Self.logger.debug("Cache hit: \(cacheKey.prefix(8), privacy: .public)...")
            return try decryptToTemporaryFile(encryptedPath: encryptedPath)
        }

        // Download, encrypt, and cache
        Self.logger.debug("Downloading and encrypting: \(remoteURL.lastPathComponent, privacy: .public)")

        let (tempURL, _) = try await urlSession.download(from: remoteURL)
        let audioData = try Data(contentsOf: tempURL)
        do {
            try fileManager.removeItem(at: tempURL)
        } catch {
            Self.logger.warning("Failed to remove temp download file: \(error.localizedDescription)")
        }

        // Encrypt and save
        let encryptedData = try encrypt(audioData)
        try encryptedData.write(to: encryptedPath, options: [.atomic, .completeFileProtection])

        let originalSize = ByteCountFormatter.string(fromByteCount: Int64(audioData.count), countStyle: .file)
        let encryptedSize = ByteCountFormatter.string(fromByteCount: Int64(encryptedData.count), countStyle: .file)
        Self.logger.debug("Cached: \(originalSize, privacy: .public) -> \(encryptedSize, privacy: .public) encrypted")

        // Return decrypted temp file for playback
        return try decryptToTemporaryFile(encryptedPath: encryptedPath)
    }

    /// Prefetches audio content in the background without returning a playable URL.
    ///
    /// Use this to warm the cache before playback is needed.
    /// If already cached, returns immediately.
    ///
    /// - Parameter remoteURL: The remote URL of the audio content.
    func prefetch(_ remoteURL: URL) async {
        let cacheKey = cacheKey(for: remoteURL)
        let encryptedPath = cacheDirectory.appendingPathComponent(cacheKey + ".enc")

        // Already cached
        if fileManager.fileExists(atPath: encryptedPath.path) {
            Self.logger.debug("Prefetch: already cached")
            return
        }

        // Download and encrypt in background
        do {
            Self.logger.debug("Prefetching: \(remoteURL.lastPathComponent, privacy: .public)")

            let (tempURL, _) = try await urlSession.download(from: remoteURL)
            let audioData = try Data(contentsOf: tempURL)
            do {
                try fileManager.removeItem(at: tempURL)
            } catch {
                Self.logger.warning("Failed to remove temp download file: \(error.localizedDescription)")
            }

            let encryptedData = try encrypt(audioData)
            try encryptedData.write(to: encryptedPath, options: [.atomic, .completeFileProtection])

            let size = ByteCountFormatter.string(fromByteCount: Int64(audioData.count), countStyle: .file)
            Self.logger.debug("Prefetch complete: \(size, privacy: .public)")
        } catch {
            let errMsg = error.localizedDescription
            Self.logger.error("Prefetch failed for \(remoteURL.lastPathComponent, privacy: .public): \(errMsg)")
        }
    }

    /// Clears all cached audio files.
    func clearCache() {
        do {
            try fileManager.removeItem(at: cacheDirectory)
        } catch {
            Self.logger.warning("Failed to clear cache directory: \(error.localizedDescription)")
        }
    }

    /// Gets the current cache size in bytes.
    func cacheSize() -> Int64 {
        guard let enumerator = fileManager.enumerator(
            at: cacheDirectory,
            includingPropertiesForKeys: [.fileSizeKey],
            options: [.skipsHiddenFiles]
        ) else { return 0 }

        var totalSize: Int64 = 0
        for case let fileURL as URL in enumerator {
            if let size = try? fileURL.resourceValues(forKeys: [.fileSizeKey]).fileSize {
                totalSize += Int64(size)
            }
        }
        return totalSize
    }

    // MARK: - Hashing

    /// Computes a SHA-256 cache key from a URL string.
    ///
    /// Exposed at module visibility (`internal`) so the standalone Tuist test
    /// target can verify hash determinism via `@testable import`. The hash is
    /// content-addressable and side-effect free, so any production code in
    /// this module that needs a cache key can call this directly — there's no
    /// "tests only" contract beyond the visibility itself.
    internal nonisolated func cacheKey(for url: URL) -> String {
        let data = Data(url.absoluteString.utf8)
        let hash = SHA256.hash(data: data)
        return hash.compactMap { String(format: "%02x", $0) }.joined()
    }

    // MARK: - Encryption

    private func encrypt(_ data: Data) throws -> Data {
        let key = try getOrCreateEncryptionKey()
        let sealedBox = try AES.GCM.seal(data, using: key)

        guard let combined = sealedBox.combined else {
            throw CacheError.encryptionFailed
        }

        return combined
    }

    private func decrypt(_ encryptedData: Data) throws -> Data {
        let key = try getOrCreateEncryptionKey()
        let sealedBox = try AES.GCM.SealedBox(combined: encryptedData)
        return try AES.GCM.open(sealedBox, using: key)
    }

    private func decryptToTemporaryFile(encryptedPath: URL) throws -> URL {
        let encryptedData = try Data(contentsOf: encryptedPath)
        let decryptedData = try decrypt(encryptedData)

        // Write to temp file with random name (harder to find)
        let tempURL = fileManager.temporaryDirectory
            .appendingPathComponent(UUID().uuidString)
            .appendingPathExtension("tmp")

        // Use completeUntilFirstUserAuthentication so file stays accessible
        // during background playback when screen is locked. The file is still
        // protected at rest (after device restart until first unlock).
        try decryptedData.write(to: tempURL, options: .completeFileProtectionUntilFirstUserAuthentication)

        Self.logger.debug("Decrypted to temp: \(tempURL.lastPathComponent, privacy: .public)")

        return tempURL
    }

    // MARK: - Keychain Key Management

    private func getOrCreateEncryptionKey() throws -> SymmetricKey {
        // Try to load existing key from Keychain
        if let keyData = loadKeyFromKeychain() {
            return SymmetricKey(data: keyData)
        }

        // Generate new key and store in Keychain
        let newKey = SymmetricKey(size: .bits256)
        let keyData = newKey.withUnsafeBytes { Data($0) }
        try saveKeyToKeychain(keyData)

        Self.logger.debug("Generated new encryption key")

        return newKey
    }

    private func loadKeyFromKeychain() -> Data? {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecAttrAccount as String: keychainAccount,
            kSecReturnData as String: true,
        ]

        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)

        guard status == errSecSuccess else { return nil }
        return result as? Data
    }

    private func saveKeyToKeychain(_ keyData: Data) throws {
        // Delete existing key if present
        let deleteQuery: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecAttrAccount as String: keychainAccount,
        ]
        SecItemDelete(deleteQuery as CFDictionary)

        // Add new key with strong protection
        let addQuery: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: keychainService,
            kSecAttrAccount as String: keychainAccount,
            kSecValueData as String: keyData,
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
        ]

        let status = SecItemAdd(addQuery as CFDictionary, nil)
        guard status == errSecSuccess else {
            throw CacheError.keychainError(status)
        }
    }

    // MARK: - Errors

    enum CacheError: LocalizedError {
        case encryptionFailed
        case decryptionFailed
        case keychainError(OSStatus)

        var errorDescription: String? {
            switch self {
            case .encryptionFailed:
                return "Failed to encrypt audio content"
            case .decryptionFailed:
                return "Failed to decrypt audio content"
            case let .keychainError(status):
                return "Keychain error: \(status)"
            }
        }
    }
}
