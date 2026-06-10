import XCTest
@testable import MeditationAudioKit

@MainActor
final class HealthKitWriterTests: XCTestCase {

    func testIsAvailableReturnsBoolWithoutCrashing() {
        // On simulator this is typically false; on device typically true.
        // We just exercise the branch so it counts as covered.
        _ = HealthKitWriter.isAvailable
    }

    func testWriteWithoutAuthorizationReturnsFalse() async {
        let writer = HealthKitWriter()
        let start = Date()
        let end = start.addingTimeInterval(60)
        let result = await writer.writeMindfulSession(start: start, end: end)
        // No entitlement in test bundle → either unavailable or unauthorized → false.
        XCTAssertFalse(result)
    }
}
