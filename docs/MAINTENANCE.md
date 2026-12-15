# Maintenance priorities

These are areas for discussion and contribution, not a dated delivery commitment.

| Area | Useful work | Relevant checks |
| --- | --- | --- |
| Draws and standings | Investigate organizer-reported format/ranking issues | Round-robin ties, dependent knockout results, optional medal matches |
| Backup compatibility | Preserve old tournaments and imported libraries | Migration, round-trip JSON, duplicates, storage failures |
| Account lifecycle | Keep synchronization and deletion consistent | Auth/Firestore emulator, recent login, cross-account isolation, stale-session writes |
| Mobile clients | Improve native adapter behavior | File import/export, sign-in, navigation and manual device checks |
| Languages and accessibility | Improve copy, layout and controls | Translation catalogs, language changes, small screens, keyboard use |

Before a change, capture a minimal reproduction using synthetic data. Keep the change scoped, run relevant tests, and state any device or service behavior that remains unverified. Do not change the account ownership model as part of an unrelated fix.

The maintainer may use Codex to help investigate issues, review code and propose regression tests. Maintainer review and applicable validation remain part of the release process.
