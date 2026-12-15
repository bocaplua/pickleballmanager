# Tourney

English · [Tiếng Việt](README.md)

Tourney helps a tournament organizer manage entrants, draws, match results and standings for pickleball, badminton, table tennis, tennis and padel. Web, Android and iOS clients share a JavaScript tournament engine.

## Features

- Independent tournaments and categories, singles/doubles, seeding, round robin, knockout and group-to-knockout formats.
- Configurable scoring, match formats, standings and dependent bracket results.
- Local tournament management, JSON backups and imports, plus optional Firebase account synchronization.
- Mobile and desktop layouts, light/dark themes and multiple languages.

Each account manages its own tournament data and can synchronize across its own devices. Shared administration between different accounts is not provided. Tennis/padel record completed set results rather than live point-by-point scoring. Organizers should check presets and ranking criteria against their event rules.

## Real-world use

The maintainer reports that Tourney supported the **HayHay Pickleball Autumn Tournament**. Supplied materials include event rules, planned schedules for men's and mixed doubles, and an application screenshot showing completed men's doubles standings. See the [use case](docs/TOURNAMENT_USE_CASE.md) for scope and evidence limits. Participant names, original private messages and event photos are not included in this repository.

## Run locally

Python 3 serves the static web app. Use Node.js 24.12 or later when installing the locked dependencies.

```sh
git clone https://github.com/bocaplua/pickleballmanager.git
cd pickleballmanager
npm run dev
```

Open http://localhost:4173. The static app uses the Firebase browser SDK already bundled in `dist/`, so serving it does not require dependency installation. **`dist/` contains application source**, not disposable build output.

You can work with local tournaments without signing in. The checked-in Firebase client configuration points to the maintainer's service. Use a separate test Firebase project for authentication/sync testing. [Development notes](docs/DEVELOPMENT.md) also explain how to disable account connectivity in a local checkout.

## Tests

```sh
npm ci
npm test
```

The suite covers tournament rules, backups, synchronization, account workflows, localization and mobile adapters. Auth/Firestore emulator checks are documented in [development notes](docs/DEVELOPMENT.md). Automated mocks and emulator checks do not establish physical-device or store-update validation.

## Code map

| Location | Purpose |
| --- | --- |
| `dist/engine.js`, `dist/sport-rules.js` | Tournament engine and sport rules |
| `dist/tournaments.js` | Tournament library, migration and backups |
| `dist/account*.js`, `dist/cloud-sync.js` | Account lifecycle and synchronization |
| `dist/app.js`, `dist/styles.css` | Shared user interface |
| `firebase/firestore.rules` | Account-scoped Firestore access rules |
| `android/`, `ios/`, `mobile/` | Native clients and adapters |
| `tests/`, `scripts/` | Tests and development tools |

The repository name `pickleballmanager` and some internal `Rally` names are retained for compatibility. [Android](android/README.md) and [iOS](ios/README.md) builds require their platform toolchains; release signing credentials are maintained separately.

## Data and contributions

Back up data before testing. Clearing browser storage, changing origin or uninstalling can remove local tournaments. Signing in can trigger account synchronization, so use synthetic data and test accounts during development.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and the [maintenance priorities](docs/MAINTENANCE.md). Do not include participant information, tournament backups, account tokens or signing credentials in issues or pull requests.

## License

Project-owned code is licensed under [MIT](LICENSE). Copyright © 2026 Hay App. Third-party components retain their own licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
