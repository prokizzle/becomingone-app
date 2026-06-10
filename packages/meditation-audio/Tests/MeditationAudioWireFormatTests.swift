import XCTest
@testable import MeditationAudioKit

final class MeditationAudioWireFormatTests: XCTestCase {

    func testComputeSilenceMsForZeroChunks() {
        XCTAssertEqual(
            MeditationAudioWireFormat.computeSilenceMs(audioDurationsMs: [], targetDurationMs: 300_000),
            0
        )
    }

    func testComputeSilenceMsForSingleChunk() {
        XCTAssertEqual(
            MeditationAudioWireFormat.computeSilenceMs(audioDurationsMs: [60_000], targetDurationMs: 300_000),
            0
        )
    }

    func testComputeSilenceMsDistributesGapEvenly() {
        // 3 chunks × 60s = 180s. Target 300s. 120s / 2 gaps = 60s each.
        XCTAssertEqual(
            MeditationAudioWireFormat.computeSilenceMs(
                audioDurationsMs: [60_000, 60_000, 60_000],
                targetDurationMs: 300_000
            ),
            60_000
        )
    }

    func testComputeSilenceMsReturnsZeroWhenTargetShorterThanAudio() {
        XCTAssertEqual(
            MeditationAudioWireFormat.computeSilenceMs(
                audioDurationsMs: [200_000, 200_000],
                targetDurationMs: 100_000
            ),
            0
        )
    }

    func testComputeSilenceMsAtBoundaryReturnsZero() {
        // target == audio total → 0 silence
        XCTAssertEqual(
            MeditationAudioWireFormat.computeSilenceMs(
                audioDurationsMs: [50_000, 50_000],
                targetDurationMs: 100_000
            ),
            0
        )
    }

    func testWireStateIdle() {
        let p = MeditationAudioWireFormat.wireState(.idle)
        XCTAssertEqual(p["state"] as? String, "idle")
        XCTAssertNil(p["message"])
    }

    func testWireStateLoading() {
        XCTAssertEqual(MeditationAudioWireFormat.wireState(.loading)["state"] as? String, "loading")
    }

    func testWireStateReady() {
        XCTAssertEqual(MeditationAudioWireFormat.wireState(.ready)["state"] as? String, "ready")
    }

    func testWireStatePlaying() {
        XCTAssertEqual(MeditationAudioWireFormat.wireState(.playing)["state"] as? String, "playing")
    }

    func testWireStatePaused() {
        XCTAssertEqual(MeditationAudioWireFormat.wireState(.paused)["state"] as? String, "paused")
    }

    func testWireStateFinished() {
        XCTAssertEqual(MeditationAudioWireFormat.wireState(.finished)["state"] as? String, "finished")
    }

    func testWireStateErrorMapsToFailedAndIncludesMessage() {
        let p = MeditationAudioWireFormat.wireState(.error("oops"))
        XCTAssertEqual(p["state"] as? String, "failed")
        XCTAssertEqual(p["message"] as? String, "oops")
    }
}
