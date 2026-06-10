//
//  PopupRootResolver.swift
//  FeelingMindful
//
//  Pure helpers extracted from PopupHost so they can be unit-tested without
//  pulling in LNPopupController. PopupHost delegates to these — keeping the
//  prod call sites unchanged while making the scene/window/insets logic
//  reachable from `tuist test`.
//
//  Every helper that reaches into UIKit takes an injectable scene list. The
//  parameter is `nil` by default — production call sites stay zero-arg and
//  the helper reads `UIApplication.shared.connectedScenes` internally; tests
//  pass `in: []` (or a synthetic list) to assert deterministic behavior that
//  doesn't depend on the unit-test runner's environment. We use `nil` rather
//  than a property-backed default expression because Swift evaluates default
//  expressions in the caller's actor isolation, which would force callers to
//  hop to the main actor just to materialize the default.
//

import UIKit

@MainActor
enum PopupRootResolver {

    /// Returns the rootViewController of the key window across scenes.
    ///
    /// Walks scene-based windows because the deprecated `UIApplication.shared.keyWindow`
    /// returns nil in multi-scene apps. Does NOT traverse `presentedViewController`
    /// — attaching the popup bar to a modal would make it vanish when the
    /// modal closes.
    static func resolveKeyWindowRoot(in scenes: [UIWindowScene]? = nil) -> UIViewController? {
        let pool = scenes ?? currentScenes()
        return pool
            .flatMap(\.windows)
            .first(where: \.isKeyWindow)?
            .rootViewController
    }

    /// Finds the first foreground-active window scene, falling back to any
    /// connected window scene if none are foregrounded (background launch).
    static func resolveActiveScene(in scenes: [UIWindowScene]? = nil) -> UIWindowScene? {
        let pool = scenes ?? currentScenes()
        return pool.first(where: { $0.activationState == .foregroundActive }) ?? pool.first
    }

    /// Total height for the popup custom bar = visible band + bottom safe-area
    /// inset. Without the inset LNPopupController clips the bar into the home
    /// indicator on Dynamic-Island devices.
    static func barHeight(visibleBand: CGFloat = 56, bottomInset: CGFloat) -> CGFloat {
        visibleBand + bottomInset
    }

    /// Snapshot of currently connected window scenes. Read on every call so
    /// the helpers don't capture stale state across foreground/background
    /// cycles.
    private static func currentScenes() -> [UIWindowScene] {
        UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    }
}
