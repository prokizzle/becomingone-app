import XCTest
@testable import MeditationAudioKit

final class AudioEngineErrorTests: XCTestCase {

    private struct StubError: LocalizedError {
        let errorDescription: String?
    }

    func testInvalidURLMessage() {
        XCTAssertEqual(AudioEngineError.invalidURL.errorDescription, "Invalid audio URL")
    }

    func testAudioSessionFailedMessage() {
        let inner = StubError(errorDescription: "session boom")
        XCTAssertEqual(
            AudioEngineError.audioSessionFailed(inner).errorDescription,
            "Audio session error: session boom"
        )
    }

    func testDownloadFailedMessage() {
        let inner = StubError(errorDescription: "404")
        XCTAssertEqual(
            AudioEngineError.downloadFailed(inner).errorDescription,
            "Download failed: 404"
        )
    }

    func testFileReadFailedMessage() {
        let inner = StubError(errorDescription: "read err")
        XCTAssertEqual(
            AudioEngineError.fileReadFailed(inner).errorDescription,
            "File read error: read err"
        )
    }

    func testPlayerInitFailedMessage() {
        let inner = StubError(errorDescription: "init err")
        XCTAssertEqual(
            AudioEngineError.playerInitFailed(inner).errorDescription,
            "Player initialization failed: init err"
        )
    }
}
