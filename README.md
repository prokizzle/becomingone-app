# BecomingOne

A meditation app built on parts work (IFS). It uses Expo SDK 56, React Native 0.85 with the New Architecture, and Firebase.

The repo also holds two native Expo modules:

- `packages/meditation-audio`: a chunk-based audio engine in Swift and Kotlin. It plays a session composed of audio chunks and timed silence, with an ambient layer, an encrypted cache, and HealthKit or Health Connect mindful minutes.
- `packages/meditation-popup`: a native mini-player bar and sheet that host React Native components (UIKit with LNPopupController on iOS, Kotlin on Android).

No meditation audio is included. The app reads its catalog and audio from your own Firebase project.

## Setup

1. Install dependencies with `npm ci`.
2. Create a Firebase project with anonymous sign-in, Firestore and Storage. `CLAUDE.md` describes the data model. Set each `audioUrl` to a path in your Storage bucket or to any `https` URL. The app signs paths and raw `storage.googleapis.com` URLs in your own bucket, and it plays every other URL as is.
3. Copy the config templates and fill in your own values:

   ```bash
   cp GoogleService-Info.example.plist GoogleService-Info.plist
   cp google-services.example.json google-services.json
   cp .env.example .env
   ```

4. To publish builds, replace the bundle ID, Apple team ID, and EAS project and owner in `app.json`, and the App Store Connect values in `eas.json`. EAS Submit reads the App Store Connect API key from `./asc-api-key.p8`, which git ignores.
5. Run `npx expo run:ios`.

Android does not build yet. The Kotlin modules fail to compile: both `build.gradle` files lack a `versionName`, the popup module is missing its `react-android` dependency, and the Health Connect permission contract no longer matches the Expo API.

For EAS builds, store the two Firebase files as EAS file variables named `GOOGLE_SERVICE_INFO_PLIST` and `GOOGLE_SERVICES_JSON`, because git ignores the local copies.

## Tests

```bash
npm run typecheck
npm run test:coverage

# Native Swift tests (macOS, Xcode and Tuist)
cd packages/meditation-audio && tuist generate && tuist test
cd packages/meditation-popup && tuist generate && tuist test
```

## License

[MIT](LICENSE). The fonts in `assets/fonts/` (Inter, Lora and Space Mono) are under the SIL Open Font License 1.1; each family has an `OFL-*.txt` file there.
