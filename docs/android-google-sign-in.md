# Google sign-in for the Android release

Firebase project: `tourney-55dd6`
Android application ID: `com.cuteapp.tourney`

The locally installed release is signed with `work/signing/cuteapp.jks`, alias
`key0`. The following public fingerprints were verified directly from the APK:

SHA-1:

```text
47:CB:80:61:3A:F9:1A:38:A9:91:DC:47:71:42:16:89:6F:4A:17:97
```

SHA-256:

```text
5F:DA:A6:8D:B4:CA:96:4F:15:4E:B5:9F:DD:77:76:56:FF:A9:17:F8:9F:FB:E3:C1:82:ED:42:A1:3E:94:A7:87
```

In Firebase Console → Project settings → Your apps, select the Android app with
the application ID above and check its SHA certificate fingerprints. Add any
missing fingerprint for this release key. Also verify Authentication → Sign-in
method → Google is enabled. Download the updated `google-services.json` to
`android/app/google-services.json` after updating the configuration.

The checked-in configuration currently lists a Web OAuth client but no Android
OAuth client. This alone does not establish the current server-side OAuth setup:
the file may be older than the settings in Firebase/Google Cloud. Confirm that an
Android OAuth client has the exact package and SHA-1 shown above before concluding
that missing fingerprints caused the failure.

Google failures are shown inside the login form. The native `TourneyAuth` log tag
records request start, credential receipt, and exception class without recording
tokens or account identifiers.

Sources:

- https://firebase.google.com/docs/auth/android/google-signin
- https://support.google.com/firebase/answer/9137403
