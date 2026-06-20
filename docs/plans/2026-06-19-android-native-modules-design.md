# Android native modules — design

Date: 2026-06-19
Status: implementation

Port the two local Expo native modules from iOS (Swift) to Android (Kotlin),
matching the existing JS contract exactly. The JS interface (`src/`) is shared
and unchanged; only `android/` trees + `expo-module.config.json` platform
declarations are added.

## Decisions (locked with product owner)

| Fork | Decision |
| --- | --- |
| Scope | Both modules, full parity |
| Mindful minutes (iOS HealthKit) | Health Connect `MindfulnessSessionRecord` |
| Background playback / controls | Foreground Media3 `MediaSessionService` (lock-screen + Bluetooth) |
| Popup bar + sheet rendering | Host the named RN components (true parity) |

## Contract (must match, from `src/`)

### `MeditationAudio`
- `prepare(chunks, targetDurationMs, metadata): Promise<void>`
- `play(): Promise<void>`, `pause(): void`, `stop(): Promise<void>`
- `seek(progress 0..1): void`
- `startAmbient(url, volume): Promise<void>`, `stopAmbient(): Promise<void>`, `setAmbientVolume(volume): void`
- `requestHealthKitAuthorization(): Promise<boolean>`
- Events: `progress {fraction}` (~10 Hz), `state {state, message?}`
  with state ∈ `idle|loading|ready|playing|paused|finished|failed`,
  `finished {}`.
- `ChunkSpec {id, url, durationMs, function: intro|body|rescue|closing}`
- `SessionMetadata {title, artist, writeHealthKit?=true}`

### `MeditationPopup`
- `mount(barComponent, popupComponent): Promise<void>`, `dismiss(): void`,
  `open(): void`, `close(): void`, `setProgress(fraction): void`
- Event: `state {state: hidden|closed|open}`

## Parity invariants (ported from Swift)

1. Progress 0..1, emitted every **0.1 s**; during inter-chunk silence,
   progress advances by **wall-clock** (not engine position).
2. Silence per gap = `max(0, (targetDurationMs − Σ audioMs) / (n − 1))`; 0 for <2 chunks.
3. Chunks sorted by `function` order is NOT used — they arrive pre-ordered;
   iOS sorts by an `order` field. JS `ChunkSpec` has no `order`, so input order
   is the play order (array index). We preserve input order.
4. Per-chunk fade-out: **0.5 s**, starting 0.5 s before chunk end.
5. Ambient: infinite loop, default volume **0.25**, **1.0 s** fade-out on stop,
   `file://` passthrough (no download for bundled assets).
6. Mid-silence seek snaps to next chunk start (time 0 in chunk).
7. Cross-chunk seek cancels any in-flight seek.
8. State machine: interactable = `ready|playing|paused`; `idle|finished|failed`
   need a fresh `prepare()`.
9. On first `playing` of a session, capture start time; on `finished` emit both
   `state:finished` and `finished`, and (if `writeHealthKit`) write the session.
10. Encrypted cache: **local at rest only** (per-device key), NOT a shared
    server key — Android picks its own scheme (AES-256-GCM, key in
    AndroidKeyStore, cache key = `SHA-256(url)` hex).

## Architecture

### meditation-audio (`com.feelingmindful.meditationaudio`)
- **Pure (JUnit-testable, no Android deps):** `WireFormat`, `ChunkSpecData`,
  `PlaybackState`, `ComposedTimeline` (silence math + find-chunk). Mirrors the
  Swift `MeditationAudioWireFormat`/`ComposedStrategy+Support` pure split so the
  Tuist-parity discipline carries over to Android (plain unit tests).
- **`EncryptedAudioCache`** — AES-256-GCM, AndroidKeyStore key, decrypt-to-temp.
- **`AmbientPlayer`** — dedicated looping ExoPlayer, fade, file cache.
- **`HealthConnectWriter`** — availability, permission request (Expo activity
  result), `MindfulnessSessionRecord` write.
- **`MeditationPlaybackEngine`** (process singleton) — one ExoPlayer fed a
  `ConcatenatingMediaSource2` of decrypted chunk files interleaved with
  `SilenceMediaSource` gaps, forming **one composed window**. This is the key
  implementation difference from iOS (which swaps one `AVAudioPlayer` per chunk):
  the composed timeline is native, so `MediaSession` lock-screen seek / position /
  duration map to the whole session for free — no `ForwardingPlayer` needed.
  Progress = `position/duration` polled at 0.1 s; silence advances in real time
  because it is real silent audio; per-chunk 0.5 s fade is volume-ramped at
  timeline boundaries; mid-silence seek snaps via `ComposedTimeline`.
- **`PlaybackService : MediaSessionService`** — thin foreground host; in
  `onCreate` builds the `MediaSession` around `MeditationPlaybackEngine`'s player.
- **`MeditationAudioModule : Module`** — owns the engine, ambient, and Health
  Connect writer; forwards calls and re-emits engine events to JS.

### meditation-popup (`com.feelingmindful.meditationpopup`)
- **Pure:** `PopupRootResolver` (content-root resolution + bar height math),
  mirrors the Swift pure helper + its tests.
- **`ReactSurfaceHost`** — hosts a registered RN component as a `View` via
  `ReactHost.createSurface(name)` (parity with iOS `RCTRootViewFactory`).
- **`PopupHost`** — docked bottom bar above the content + `BottomSheetBehavior`
  expansion; `setProgress` drives a `LinearProgressIndicator`.
- **`MeditationPopupModule : Module`** — mount/dismiss/open/close/setProgress,
  emits `state`.

## Constraints / notes
- Health Connect `connect-client` has **minSdk 26** → app android minSdk must be
  ≥ 26 (added via `expo-build-properties`). Pinned `1.2.0-alpha04` — the only
  published line with `MindfulnessSessionRecord` + `FEATURE_MINDFULNESS_SESSION`
  + the `Metadata.activelyRecorded(...)` factory (the `1.1.0-alpha*` line lacks
  the mindfulness record entirely).
- Foreground-service + Health Connect permissions declared in the audio module's
  `AndroidManifest.xml` (manifest-merged into the app).
- **App-level TODO (not in the module):** Health Connect's grant flow needs the
  host app's MainActivity to handle `androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE`
  (privacy-policy screen) and, on Android 14+, an `<activity-alias>` with the
  `VIEW_PERMISSION_USAGE` / `HEALTH_PERMISSIONS` intent-filter. Add via an Expo
  config plugin before `requestHealthKitAuthorization()` can return true on device.
- Implementation note: the composed timeline's progress fraction is computed from
  ExoPlayer's real `player.duration` (so it lands exactly at 1.0), while per-chunk
  fade boundaries use the JS-supplied metadata durations.
- Reviewed by a 6-dimension adversarial parity workflow (25 findings, all fixed).
  Cannot compile here (no Android SDK / node_modules); final verification is the
  user's `expo prebuild && expo run:android`. Highest-uncertainty spots to watch
  on first device build: the Expo `RegisterActivityContracts` / activity-result
  API shape, and exact `connect-client` symbol names.
