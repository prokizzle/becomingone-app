import ExpoModulesCore
import React
import UIKit

/// Wraps a named React Native component as a UIViewController so it can be
/// handed to LNPopupController. Uses RCTRootViewFactory (RN 0.74+, works
/// under the New Architecture by default in Expo SDK 56) rather than the
/// legacy RCTRootView. Expo SDK 56's prebuilt RN framework exposes the relevant
/// Objective-C selectors, but not a Swift module for the AppDelegate headers, so
/// this adapter intentionally avoids compile-time references to those RN types.
final class RNViewControllerAdapter: UIViewController {
    private let moduleName: String
    private let initialProperties: [String: Any]

    init(moduleName: String, initialProperties: [String: Any] = [:]) {
        self.moduleName = moduleName
        self.initialProperties = initialProperties
        super.init(nibName: nil, bundle: nil)
    }

    @available(*, unavailable)
    required init?(coder _: NSCoder) { fatalError("init(coder:) not supported") }

    override func viewDidLoad() {
        super.viewDidLoad()
        guard let rootView = Self.makeRootView(moduleName: moduleName, initialProperties: initialProperties) else {
            renderError("RN factory unavailable on app delegate — popup cannot mount RN content")
            return
        }
        rootView.backgroundColor = .clear
        rootView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(rootView)
        NSLayoutConstraint.activate([
            rootView.topAnchor.constraint(equalTo: view.topAnchor),
            rootView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            rootView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            rootView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])
    }

    private static func makeRootView(moduleName: String, initialProperties: [String: Any]) -> UIView? {
        guard
            let delegate = UIApplication.shared.delegate,
            let rnFactory = Mirror(reflecting: delegate).children.lazy
            .compactMap({ $0.label == "reactNativeFactory" ? $0.value : nil })
            .compactMap({ Self.unwrapOptional($0) as? NSObject })
            .first
        else { return nil }
        return rootView(from: rnFactory, moduleName: moduleName, initialProperties: initialProperties)
    }

    private static func rootView(
        from rnFactory: NSObject,
        moduleName: String,
        initialProperties: [String: Any]
    ) -> UIView? {
        let rootFactorySelector = NSSelectorFromString("rootViewFactory")
        guard
            rnFactory.responds(to: rootFactorySelector),
            let rootFactory = rnFactory.perform(rootFactorySelector)?.takeUnretainedValue() as? NSObject
        else { return nil }
        return invokeRootViewFactory(rootFactory, moduleName: moduleName, initialProperties: initialProperties)
    }

    private static func invokeRootViewFactory(
        _ rootFactory: NSObject,
        moduleName: String,
        initialProperties: [String: Any]
    ) -> UIView? {
        typealias RootViewIMP = @convention(c) (
            AnyObject,
            Selector,
            NSString,
            NSDictionary?,
            NSDictionary?
        ) -> Unmanaged<AnyObject>
        let selector = NSSelectorFromString("viewWithModuleName:initialProperties:launchOptions:")
        guard rootFactory.responds(to: selector), let method = rootFactory.method(for: selector) else { return nil }
        let implementation = unsafeBitCast(method, to: RootViewIMP.self)
        return implementation(rootFactory, selector, moduleName as NSString, initialProperties as NSDictionary, nil)
            .takeUnretainedValue() as? UIView
    }

    /// Renders a visible failure label inside the popup VC's view so the
    /// engineer (or QA) sees a "popup failed" indicator instead of an empty
    /// content area. The popup VC still mounts so LNPopupController never
    /// sees a half-state. NSLog (rather than assertionFailure) so DEBUG runs
    /// don't terminate the app on the fallback path.
    private func renderError(_ message: String) {
        NSLog("MeditationPopup: %@", message)
        let label = UILabel()
        label.text = message
        label.textColor = .systemRed
        label.numberOfLines = 0
        label.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(label)
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            label.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, multiplier: 0.9),
        ])
    }

    /// Mirror's children expose Optional values as `Optional<T>` boxes; unwrap
    /// one level so downstream NSObject casting can succeed.
    private static func unwrapOptional(_ value: Any) -> Any? {
        let mirror = Mirror(reflecting: value)
        if mirror.displayStyle == .optional {
            return mirror.children.first?.value
        }
        return value
    }
}
