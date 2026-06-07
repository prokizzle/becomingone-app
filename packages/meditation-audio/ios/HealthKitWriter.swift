//
//  HealthKitWriter.swift
//  MeditationAudio
//
//  Writes a mindful session sample to HealthKit on natural session
//  completion. Keep simple: ask once for authorization, write on
//  finish if granted, swallow failures (HK is opt-in and best-effort).
//

import Foundation
import HealthKit
import os

@MainActor
final class HealthKitWriter {
    private static let logger = Logger(
        subsystem: "com.feelingmindful.meditation-audio",
        category: "HealthKitWriter"
    )

    private let store = HKHealthStore()

    static var isAvailable: Bool {
        HKHealthStore.isHealthDataAvailable()
    }

    private var mindfulType: HKCategoryType {
        HKCategoryType(.mindfulSession)
    }

    /// Requests write access to mindful-session samples. Idempotent —
    /// iOS only surfaces the system sheet on the first call per app
    /// install. Returns true when the user has granted (or previously
    /// granted) write access.
    func requestAuthorization() async -> Bool {
        guard Self.isAvailable else {
            Self.logger.debug("HealthKit not available on this device")
            return false
        }
        do {
            try await store.requestAuthorization(toShare: [mindfulType], read: [])
        } catch {
            Self.logger.error("HK requestAuthorization failed: \(error.localizedDescription)")
            return false
        }
        return store.authorizationStatus(for: mindfulType) == .sharingAuthorized
    }

    /// Writes a single mindful-session sample. Returns false on any
    /// failure (no auth, save error, HK unavailable). Caller decides
    /// whether to surface the failure to the user — we treat it as a
    /// silent best-effort write since the practice itself already
    /// happened.
    func writeMindfulSession(start: Date, end: Date) async -> Bool {
        guard Self.isAvailable else { return false }
        guard store.authorizationStatus(for: mindfulType) == .sharingAuthorized else {
            Self.logger.debug("HK not authorized — skip mindful-session write")
            return false
        }
        let sample = HKCategorySample(
            type: mindfulType,
            value: HKCategoryValue.notApplicable.rawValue,
            start: start,
            end: end
        )
        do {
            try await store.save(sample)
            let mins = Int(end.timeIntervalSince(start) / 60)
            Self.logger.debug("HK mindful session written, \(mins, privacy: .public)m")
            return true
        } catch {
            Self.logger.error("HK save failed: \(error.localizedDescription)")
            return false
        }
    }
}
