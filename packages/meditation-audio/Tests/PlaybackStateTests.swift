import XCTest
@testable import MeditationAudioKit

final class PlaybackStateTests: XCTestCase {

    func testEqualityForPlainCases() {
        XCTAssertEqual(PlaybackState.idle, PlaybackState.idle)
        XCTAssertEqual(PlaybackState.loading, PlaybackState.loading)
        XCTAssertEqual(PlaybackState.ready, PlaybackState.ready)
        XCTAssertEqual(PlaybackState.playing, PlaybackState.playing)
        XCTAssertEqual(PlaybackState.paused, PlaybackState.paused)
        XCTAssertEqual(PlaybackState.finished, PlaybackState.finished)
    }

    func testEqualityForErrorCase() {
        XCTAssertEqual(PlaybackState.error("oops"), PlaybackState.error("oops"))
        XCTAssertNotEqual(PlaybackState.error("a"), PlaybackState.error("b"))
    }

    func testInequalityAcrossCases() {
        XCTAssertNotEqual(PlaybackState.idle, PlaybackState.loading)
        XCTAssertNotEqual(PlaybackState.playing, PlaybackState.paused)
        XCTAssertNotEqual(PlaybackState.ready, PlaybackState.finished)
        XCTAssertNotEqual(PlaybackState.idle, PlaybackState.error("oops"))
    }

    func testIsPlaying() {
        XCTAssertTrue(PlaybackState.playing.isPlaying)
        XCTAssertFalse(PlaybackState.paused.isPlaying)
        XCTAssertFalse(PlaybackState.idle.isPlaying)
        XCTAssertFalse(PlaybackState.ready.isPlaying)
        XCTAssertFalse(PlaybackState.finished.isPlaying)
        XCTAssertFalse(PlaybackState.loading.isPlaying)
        XCTAssertFalse(PlaybackState.error("x").isPlaying)
    }

    func testIsInteractable() {
        XCTAssertTrue(PlaybackState.ready.isInteractable)
        XCTAssertTrue(PlaybackState.playing.isInteractable)
        XCTAssertTrue(PlaybackState.paused.isInteractable)
        XCTAssertFalse(PlaybackState.idle.isInteractable)
        XCTAssertFalse(PlaybackState.loading.isInteractable)
        XCTAssertFalse(PlaybackState.finished.isInteractable)
        XCTAssertFalse(PlaybackState.error("x").isInteractable)
    }

    func testNeedsPreparation() {
        XCTAssertTrue(PlaybackState.idle.needsPreparation)
        XCTAssertTrue(PlaybackState.finished.needsPreparation)
        XCTAssertTrue(PlaybackState.error("x").needsPreparation)
        XCTAssertFalse(PlaybackState.ready.needsPreparation)
        XCTAssertFalse(PlaybackState.playing.needsPreparation)
        XCTAssertFalse(PlaybackState.paused.needsPreparation)
        XCTAssertFalse(PlaybackState.loading.needsPreparation)
    }
}
