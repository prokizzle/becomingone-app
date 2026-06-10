import ExpoModulesCore
import Foundation
import UIKit

public final class MeditationPopupModule: Module {
    public func definition() -> ModuleDefinition {
        Name("MeditationPopup")
        Events("state")

        AsyncFunction("mount") { (barComponent: String, popupComponent: String) in
            try await self.handleMount(barComponent: barComponent, popupComponent: popupComponent)
        }

        Function("dismiss") {
            self.runOnMain {
                PopupHost.dismiss { [weak self] in self?.sendEvent("state", ["state": "hidden"]) }
            }
        }

        Function("open") {
            self.runOnMain {
                PopupHost.open { [weak self] in self?.sendEvent("state", ["state": "open"]) }
            }
        }

        Function("close") {
            self.runOnMain {
                PopupHost.close { [weak self] in self?.sendEvent("state", ["state": "closed"]) }
            }
        }

        Function("setProgress") { (fraction: Double) in
            self.runOnMain { PopupHost.setProgress(fraction) }
        }
    }

    @MainActor
    private func handleMount(barComponent: String, popupComponent: String) async throws {
        let bar = RNViewControllerAdapter(moduleName: barComponent)
        let popup = RNViewControllerAdapter(moduleName: popupComponent)
        await withCheckedContinuation { (continuation: CheckedContinuation<Void, Never>) in
            PopupHost.present(barContent: bar, popupContent: popup) { [weak self] in
                self?.sendEvent("state", ["state": "closed"])
                continuation.resume()
            }
        }
    }

    private func runOnMain(_ work: @escaping @MainActor () -> Void) {
        if Thread.isMainThread {
            MainActor.assumeIsolated(work)
        } else {
            DispatchQueue.main.sync { MainActor.assumeIsolated(work) }
        }
    }
}
