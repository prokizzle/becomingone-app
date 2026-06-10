---
name: tuist-native-test
description: Run Tuist + XCTest unit tests for the meditation-audio and/or meditation-popup native modules
disable-model-invocation: true
---

# tuist-native-test

Runs Tuist-generated Swift unit tests for the native modules. Two packages, one common flow.

## Usage

```
/tuist-native-test            # both packages
/tuist-native-test audio      # meditation-audio only
/tuist-native-test popup      # meditation-popup only
/tuist-native-test generate   # regenerate Xcode projects without running tests
```

## Steps

For each requested package:

1. `cd packages/meditation-<name>`
2. `tuist generate --no-open` — regenerates `.xcworkspace` from `Project.swift`
3. `tuist test --no-selective-testing` — builds framework + test target, runs on first available booted simulator
4. Print last 40 lines of output; on failure surface first compiler error or first failed `XCTAssert*`

## Notes

- iOS 16+ deployment target — required because `ComposedStrategy` uses `Task.sleep(for: .seconds(_:))`.
- `meditation-popup` test target deliberately excludes LNPopupController; `PopupHost.swift` is not in the Tuist sources. Pure helpers live in `PopupRootResolver.swift`.
- `meditation-audio` test target excludes `MeditationAudioModule.swift` (ExpoModulesCore). Pure helpers live in `MeditationAudioWireFormat.swift`.
- macOS + Xcode required. CI (self-hosted Linux) skips these.
- First `tuist test` after a fresh checkout warms the cache and is slow (~30s); subsequent runs are seconds.

## Files

- `packages/meditation-audio/Project.swift`
- `packages/meditation-audio/Tests/**`
- `packages/meditation-popup/Project.swift`
- `packages/meditation-popup/Tests/**`
