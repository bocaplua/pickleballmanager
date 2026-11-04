# Tourney for iOS

Native iPhone/iPad wrapper using Capacitor 8.5.3 and Google Sign-In 9.2.0.
Bundle ID: `com.cuteapp.tourney`. Version: `1.0.0`, iOS build `12`.
Minimum OS: iOS 15. The Android project remains independent.

## Build

```sh
npm ci
npm run ios:sync
npm run ios:build               # arm64 simulator, no signing
npm run ios:archive             # signed release archive
npm run ios:export              # Ad Hoc IPA in releases/ios
npm run ios:archive:unsigned    # archive for compilation checks only
```

Open `ios/App/App.xcodeproj` in Xcode to run the app. `ios:sync` copies the
current web app, all offline translations and the native iOS adapter. No remote
web server is required. Public Firebase client configuration is checked into
`ios/GoogleService-Info.plist` and the app resource folder; never put service-account
keys in these files.

## Signing

The current release configuration uses the supplied `tourney_profile` Ad Hoc
profile for team `SA7ZPNUT87` and the matching Apple Distribution certificate.
Install the profile under Xcode's provisioning-profile directory and ensure the
certificate's private key is available in Keychain. Private keys and profiles are
not stored in Git. ExportOptions.plist uses `release-testing`, not App Store upload.
An Ad Hoc IPA installs only on devices included in that profile. A simulator app
cannot be installed on a physical iPhone. To distribute through TestFlight, supply
an App Store distribution profile/configuration; the current export is not a
TestFlight submission.

## App behavior

- Uses the shared tournament engine, five sports, 25 language choices and light/dark themes.
- Firebase email/password, synchronization and deletion use the existing JavaScript SDK.
- Google sign-in and Google reauthentication use the native Google SDK, then pass an ID
  token to Firebase JS authentication. Web popups are not used on iOS.
- JSON import uses the system document picker. Export writes a private temporary
  file and opens the iOS share sheet, including Save to Files. The temporary file is
  removed after sharing completes or fails.
- Device-local data stays on that device. Use JSON backup or account sync to transfer
  Android data; installing iOS does not automatically copy another device's local library.
- The WebView stays fixed while the middle content scrolls. CSS safe-area insets protect
  the status bar and home indicator. The launch screen and app icon use Tourney branding.
- Apple sign-in was not added, following the current requested scope. Review store
  submission requirements separately before an App Store release.

## Validation and remaining manual checks

The simulator build, unsigned archive, signed Ad Hoc archive and IPA export succeeded. The final IPA is `releases/tourney-ios-1.0.0-12.ipa`; its SHA-256 is stored alongside it. The signed bundle and embedded profile were verified. The JavaScript
suite includes native token delivery, sign-in error handling/concurrency and JSON
export/cleanup tests. Full Google sign-in with a real account, share-sheet completion,
JSON import, keyboard layout and physical-device safe areas still require interactive
checks. The Mac was locked during the simulator UI check; compilation/installation
alone does not establish that those interactions passed.

Privacy policy: https://tourney-55dd6.web.app/privacy-policy/
Account deletion: https://tourney-55dd6.web.app/delete-account/

## Remote Ad Hoc installation

The signed IPA can be attached to a public GitHub prerelease only after the owner
authorizes publication of the embedded provisioning profile and its device IDs.
Firebase Spark blocks executable files, so only the installation page, manifest
and icons are hosted there. Run `node scripts/prepare-ios-ota.mjs <verified-IPA-URL>`
then deploy with `firebase.legal.json --only hosting`. Generated links and files are
ignored by Git. The manifest uses the build number (`12`); installation still requires
a registered device. The final installation link is stored in `work/ios-ota.json`.

Public installation artifacts are hosted in `bocaplua/tourney-ios-releases`. The
source repository stays private; do not use its authenticated release download URLs
for an iOS OTA manifest. Verify the binary using an unauthenticated HTTPS request.
