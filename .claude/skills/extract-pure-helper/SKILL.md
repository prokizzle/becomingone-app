---
name: extract-pure-helper
description: Carve pure logic out of an ExpoModulesCore-/LNPopupController-coupled Swift bridge file into a shared namespace so prod and the Tuist test target call the same code path
---

# extract-pure-helper

The native modules have two compile contexts:

1. **Production** — Expo CocoaPods build, picks up every `.swift` file under `packages/<pkg>/ios/`, links `ExpoModulesCore` and `LNPopupController`.
2. **Tests** — Tuist `Project.swift`, hand-picks sources, deliberately excludes the bridge files because the deps don't link cleanly.

When new logic lands inside a bridge file, it's invisible to the Tuist test target. This skill codifies the workaround used twice already.

## When to use

- Adding a `private static` helper inside `MeditationAudioModule.swift` or `MeditationPopupModule.swift`.
- Adding logic inside `PopupHost.swift` or any LNPopupController-dependent type.
- Reviewing a diff that touches those files and you can't tell whether the new code is reachable from tests.

## Pattern

1. Identify pure logic — no `ExpoModulesCore.Record`, `Module`, `LNPopupController`, `UIApplication.shared` UI side effects.
2. Move it into the shared namespace for the package:
   - `packages/meditation-audio/ios/MeditationAudioWireFormat.swift` (enum `MeditationAudioWireFormat`)
   - `packages/meditation-popup/ios/PopupRootResolver.swift` (enum `PopupRootResolver`)
3. Replace the bridge-file call site with `Namespace.helper(...)`.
4. Reshape the input type to drop Expo-only types (e.g. `[ChunkSpec]` → `[Double]` of `durationMs`).
5. Add the test target source if missing — sources are listed explicitly in `Project.swift`.
6. Write XCTest cases that hit every branch.
7. `cd packages/<pkg> && tuist generate && tuist test`.
8. Verify the Expo build path still compiles by running `npm run typecheck` (TS unaffected) plus `npx expo prebuild --clean && npx expo run:ios` if the change is risky.

## Examples in repo

- Original commit landing this pattern: PR #2 (`tuist-native-tests`).
- `MeditationAudioWireFormat.computeSilenceMs` / `wireState` — extracted from `MeditationAudioModule.handlePrepare` and `subscribePublishers`.
- `PopupRootResolver.resolveKeyWindowRoot` / `resolveActiveScene` / `barHeight` — extracted from `PopupHost.resolveRoot` and `HostedCustomBar.preferredContentSize`.

## Anti-patterns

- Do **not** duplicate the helper inside the bridge file. Tests and prod must call the same function.
- Do **not** add ExpoModulesCore-only types to the shared namespace's signatures.
- Do **not** bump the Tuist deployment target without checking the Expo module's `.podspec` minimum.
