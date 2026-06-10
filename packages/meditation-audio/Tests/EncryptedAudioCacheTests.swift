import CryptoKit
import XCTest
@testable import MeditationAudioKit

final class EncryptedAudioCacheTests: XCTestCase {

    func testCacheKeyIsDeterministic() {
        let cache = EncryptedAudioCache.shared
        let url = URL(string: "https://example.com/audio.mp3")!
        let k1 = cache.cacheKey(for: url)
        let k2 = cache.cacheKey(for: url)
        XCTAssertEqual(k1, k2)
    }

    func testCacheKeyIsSha256HexLength() {
        let cache = EncryptedAudioCache.shared
        let url = URL(string: "https://example.com/audio.mp3")!
        let k = cache.cacheKey(for: url)
        XCTAssertEqual(k.count, 64) // SHA-256 = 32 bytes → 64 hex chars
        XCTAssertTrue(k.allSatisfy { $0.isHexDigit })
    }

    func testCacheKeyDiffersForDifferentURLs() {
        let cache = EncryptedAudioCache.shared
        let k1 = cache.cacheKey(for: URL(string: "https://example.com/a.mp3")!)
        let k2 = cache.cacheKey(for: URL(string: "https://example.com/b.mp3")!)
        XCTAssertNotEqual(k1, k2)
    }

    func testCacheKeyMatchesIndependentSHA256OfURLString() {
        let cache = EncryptedAudioCache.shared
        let url = URL(string: "https://example.com/audio.mp3")!
        let expected = SHA256.hash(data: Data(url.absoluteString.utf8))
            .compactMap { String(format: "%02x", $0) }
            .joined()
        XCTAssertEqual(cache.cacheKey(for: url), expected)
    }

    func testEncryptionFailedErrorMessage() {
        XCTAssertEqual(
            EncryptedAudioCache.CacheError.encryptionFailed.errorDescription,
            "Failed to encrypt audio content"
        )
    }

    func testDecryptionFailedErrorMessage() {
        XCTAssertEqual(
            EncryptedAudioCache.CacheError.decryptionFailed.errorDescription,
            "Failed to decrypt audio content"
        )
    }

    func testKeychainErrorMessageIncludesStatus() {
        let status: OSStatus = -25_300 // errSecItemNotFound
        XCTAssertEqual(
            EncryptedAudioCache.CacheError.keychainError(status).errorDescription,
            "Keychain error: -25300"
        )
    }
}
