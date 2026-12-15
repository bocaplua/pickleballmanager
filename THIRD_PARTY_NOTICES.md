# Third-party components

The project MIT license applies to project-owned code. It does not replace licenses or copyright notices of dependencies.

## Bundled Firebase browser SDK

`dist/firebase-sdk.js` is bundled from Firebase packages. Preserve its linked [legal notices](dist/firebase-sdk.js.LEGAL.txt) when distributing the bundle. A copy of the [Apache License 2.0](docs/licenses/Apache-2.0.txt) is included; obtained from https://www.apache.org/licenses/LICENSE-2.0.txt on 2026-12-15.

## Direct JavaScript packages

The following inventory was read from installed package metadata on 2026-12-15. Exact dependency resolution is recorded in `package-lock.json`. Transitive packages and native platform dependencies have their own terms; this table is not a complete license audit of a mobile distribution.

| Package | Installed version | Declared license |
| --- | --- | --- |
| `@capacitor/app` | 8.1.2 | MIT |
| `@capacitor/core` | 8.5.3 | MIT |
| `@capacitor/filesystem` | 8.1.5 | MIT |
| `@capacitor/ios` | 8.5.3 | MIT |
| `@capacitor/share` | 8.0.3 | MIT |
| `@capawesome/capacitor-app-update` | 8.1.1 | MIT |
| `firebase` | 13.1.0 | Apache-2.0 |
| `@capacitor/cli` | 8.5.3 | MIT |
| `acorn` | 8.15.0 | MIT |
| `esbuild` | 0.28.2 | MIT |

## Native and visual assets

Android Gradle dependencies and iOS Swift Package dependencies retain their respective licenses. Review the dependencies included in the actual artifact when distributing a mobile build. Native signing profiles and private keys are not part of the shared source.

The app icon's generation history is recorded in [branding notes](dist/assets/branding/README.md). Project-supplied sports SVGs and other project assets remain subject to the owner's rights to license them. The web stylesheet requests Be Vietnam Pro through Google Fonts; no font files are bundled here by this notice.

Private tournament photographs, participant names and chat screenshots supplied as application evidence are outside this repository and are not granted under the project's MIT license.
