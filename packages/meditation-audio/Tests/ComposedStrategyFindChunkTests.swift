import XCTest
@testable import MeditationAudioKit

@MainActor
final class ComposedStrategyFindChunkTests: XCTestCase {

    private func makeChunk(id: String, order: Int, duration: Double) -> Chunk {
        Chunk(
            id: id,
            meditationId: nil,
            audioUrl: URL(string: "https://example.com/\(id).mp3")!,
            duration: duration,
            themes: [],
            order: order,
            function: .body,
            subtypeId: nil
        )
    }

    private func makeStrategy(silence: TimeInterval = 0) -> ComposedStrategy {
        ComposedStrategy(
            chunks: [
                makeChunk(id: "a", order: 0, duration: 10),
                makeChunk(id: "b", order: 1, duration: 20),
                makeChunk(id: "c", order: 2, duration: 30),
            ],
            silenceBetweenChunks: silence,
            audioEngineFactory: { MockAudioEngine() }
        )
    }

    func testZeroLandsInFirstChunk() {
        let s = makeStrategy()
        let r = s.findChunkForTime(0)
        XCTAssertEqual(r.chunkIndex, 0)
        XCTAssertEqual(r.timeInChunk, 0, accuracy: 0.001)
    }

    func testMidpointOfFirstChunk() {
        let s = makeStrategy()
        let r = s.findChunkForTime(5)
        XCTAssertEqual(r.chunkIndex, 0)
        XCTAssertEqual(r.timeInChunk, 5, accuracy: 0.001)
    }

    func testStartOfSecondChunk() {
        let s = makeStrategy()
        let r = s.findChunkForTime(10)
        XCTAssertEqual(r.chunkIndex, 1)
        XCTAssertEqual(r.timeInChunk, 0, accuracy: 0.001)
    }

    func testMidThirdChunk() {
        let s = makeStrategy()
        let r = s.findChunkForTime(45) // 10 + 20 + 15
        XCTAssertEqual(r.chunkIndex, 2)
        XCTAssertEqual(r.timeInChunk, 15, accuracy: 0.001)
    }

    func testPastEndReturnsLast() {
        let s = makeStrategy()
        let r = s.findChunkForTime(9_999)
        XCTAssertEqual(r.chunkIndex, 2)
        XCTAssertEqual(r.timeInChunk, 30, accuracy: 0.001)
    }

    func testSilenceGapSnapsToNextChunk() {
        let s = makeStrategy(silence: 5)
        // chunk 0 = [0,10), silence = [10,15), chunk 1 = [15,35)
        let r = s.findChunkForTime(12)
        XCTAssertEqual(r.chunkIndex, 1)
        XCTAssertEqual(r.timeInChunk, 0, accuracy: 0.001)
    }

    func testEndOfSilenceGapSnapsToNextChunk() {
        let s = makeStrategy(silence: 5)
        // exactly at start of chunk 1 after silence
        let r = s.findChunkForTime(15)
        XCTAssertEqual(r.chunkIndex, 1)
        XCTAssertEqual(r.timeInChunk, 0, accuracy: 0.001)
    }

    func testEmptyChunksReturnsZero() {
        let s = ComposedStrategy(chunks: [], audioEngineFactory: { MockAudioEngine() })
        let r = s.findChunkForTime(5)
        XCTAssertEqual(r.chunkIndex, 0)
        XCTAssertEqual(r.timeInChunk, 0, accuracy: 0.001)
    }
}
