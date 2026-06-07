import LNPopupController
import os
import UIKit

/// Wraps any UIViewController so LNPopupController will accept it as the
/// custom bar. LNPopupCustomBarViewController is the documented base type
/// for replacing the default bar UI.
final class HostedCustomBar: LNPopupCustomBarViewController {
    init(host: UIViewController) {
        super.init(nibName: nil, bundle: nil)
        addChild(host)
        view.addSubview(host.view)
        host.view.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            host.view.topAnchor.constraint(equalTo: view.topAnchor),
            host.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            host.view.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            host.view.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])
        host.didMove(toParent: self)
    }

    @available(*, unavailable)
    required init?(coder _: NSCoder) { fatalError("init(coder:) not supported") }

    override var preferredContentSize: CGSize {
        // Height = visible content band + home-indicator inset (34pt on
        // Dynamic-Island devices). Without the inset LNPopupController
        // clips the bar into the home indicator and the user only sees a
        // thin top sliver.
        get {
            let scene = UIApplication.shared.connectedScenes
                .compactMap { $0 as? UIWindowScene }
                .first(where: { $0.activationState == .foregroundActive })
                ?? UIApplication.shared.connectedScenes
                .compactMap { $0 as? UIWindowScene }
                .first
            let width = scene?.screen.bounds.width ?? 0
            let bottomInset = scene?.windows.first(where: \.isKeyWindow)?.safeAreaInsets.bottom ?? 0
            return CGSize(width: width, height: 56 + bottomInset)
        }
        set { super.preferredContentSize = newValue }
    }
}

/// Resolves the persistent root VC where LNPopupController attaches the
/// popup bar. Walks scene-based windows (the deprecated keyWindow returns
/// nil in multi-scene apps) and does NOT traverse presentedViewController
/// — attaching to a modal would make the bar vanish when the modal closes.
enum PopupHost {
    static func resolveRoot() -> UIViewController? {
        let keyWindow = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .flatMap { $0.windows }
            .first(where: \.isKeyWindow)
        return keyWindow?.rootViewController
    }

    static func present(
        barContent: UIViewController,
        popupContent: UIViewController,
        completion: (() -> Void)? = nil
    ) {
        guard let root = resolveRoot() else { completion?(); return }
        root.popupBar.customBarViewController = HostedCustomBar(host: barContent)
        root.popupBar.progressViewStyle = .top
        root.popupContentView.popupCloseButtonStyle = .chevron
        root.presentPopupBar(
            withContentViewController: popupContent,
            openPopup: false,
            animated: true,
            completion: completion
        )
    }

    static func dismiss(completion: (() -> Void)? = nil) {
        resolveRoot()?.dismissPopupBar(animated: true, completion: completion)
    }

    static func open(completion: (() -> Void)? = nil) {
        resolveRoot()?.openPopup(animated: true, completion: completion)
    }

    static func close(completion: (() -> Void)? = nil) {
        resolveRoot()?.closePopup(animated: true, completion: completion)
    }

    static func setProgress(_ fraction: Double) {
        guard let content = resolveRoot()?.popupContent else {
            logger.warning("setProgress called before popup mounted; fraction \(fraction, privacy: .public) dropped")
            return
        }
        content.popupItem.progress = Float(fraction)
    }

    private static let logger = Logger(subsystem: "com.feelingmindful.meditation-popup", category: "PopupHost")
}
