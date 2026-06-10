import XCTest
@testable import MeditationAudioKit

final class ComposedStrategyErrorTests: XCTestCase {

    func testNoChunksMessage() {
        XCTAssertEqual(
            ComposedStrategyError.noChunks.errorDescription,
            "No audio chunks available"
        )
    }

    func testInvalidChunkIndexMessage() {
        XCTAssertEqual(
            ComposedStrategyError.invalidChunkIndex.errorDescription,
            "Invalid chunk index"
        )
    }

    func testChunkLoadFailedMessage() {
        XCTAssertEqual(
            ComposedStrategyError.chunkLoadFailed("network down").errorDescription,
            "Failed to load chunk: network down"
        )
    }
}
