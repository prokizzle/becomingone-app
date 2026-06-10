import UIKit
import XCTest
@testable import MeditationPopupKit

@MainActor
final class PopupRootResolverTests: XCTestCase {

    // MARK: - resolveKeyWindowRoot

    func testResolveKeyWindowRootReturnsNilForEmptyScenes() {
        // Injecting an empty scene list gives a deterministic nil — independent
        // of whatever the unit-test runner happens to have connected.
        XCTAssertNil(PopupRootResolver.resolveKeyWindowRoot(in: []))
    }

    func testResolveKeyWindowRootDefaultsReadFromApplication() {
        // Smoke test the default-parameter path. We don't assert a specific
        // result because the runner's scene state is not guaranteed, but
        // calling the no-arg overload must not crash.
        _ = PopupRootResolver.resolveKeyWindowRoot()
    }

    // MARK: - resolveActiveScene

    func testResolveActiveSceneReturnsNilForEmptyScenes() {
        XCTAssertNil(PopupRootResolver.resolveActiveScene(in: []))
    }

    func testResolveActiveSceneDefaultsReadFromApplication() {
        // As above — exercise the default-parameter path without asserting on
        // runner-dependent scene state.
        _ = PopupRootResolver.resolveActiveScene()
    }

    // MARK: - barHeight

    func testBarHeightSumsVisibleBandAndInset() {
        XCTAssertEqual(PopupRootResolver.barHeight(visibleBand: 56, bottomInset: 34), 90, accuracy: 0.001)
    }

    func testBarHeightDefaultsVisibleBandTo56() {
        XCTAssertEqual(PopupRootResolver.barHeight(bottomInset: 0), 56, accuracy: 0.001)
        XCTAssertEqual(PopupRootResolver.barHeight(bottomInset: 34), 90, accuracy: 0.001)
    }

    func testBarHeightWithCustomBand() {
        XCTAssertEqual(PopupRootResolver.barHeight(visibleBand: 80, bottomInset: 20), 100, accuracy: 0.001)
    }

    func testBarHeightWithZeroInset() {
        // Non-Dynamic-Island devices have no bottom inset → height == visible band.
        XCTAssertEqual(PopupRootResolver.barHeight(bottomInset: 0), 56, accuracy: 0.001)
    }

    func testBarHeightWithNegativeInsetStillSumsLinearly() {
        // Insets are never negative in practice but the helper should remain
        // a pure linear sum — no clamping surprises.
        XCTAssertEqual(PopupRootResolver.barHeight(visibleBand: 56, bottomInset: -10), 46, accuracy: 0.001)
    }
}
