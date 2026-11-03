# Tourney localization

Tourney has the same 25 language choices as Pocketly: vi, en, en-IN,
zh-Hans, zh-Hant, ja, ko, th, hi, es, es-MX, fr, de, pt, pt-BR, it, ru, ar,
id, ms, tr, nl, sv, pl and uk.

The picker is in More / Khác → Language / Ngôn ngữ. Its native names and flags
remain recognizable regardless of the current interface language. Search matches
native names and locale codes. The choice is saved only on this device. Changing
it reloads the interface and returns to the current section; no tournament write,
cloud sync or sign-out is performed. A failed preference write shows an error.
Without a saved choice, supported device languages are tried in order, then English.
Arabic uses RTL layout; score pairs retain left-to-right order. Regional English,
Spanish and Portuguese choices share their base interface catalog, with regional
date formatting. Their wording can be overridden separately in a future update.

## Source text and user data

`dist/i18n-core.js` provides `t` (imported as `tr` to avoid team-variable conflicts)
and `html` tagged templates. Static template text and selected accessible attributes
are translated *before* interpolation. Never call `tr` on tournament, team or
athlete names. Dynamic values are left intact and still need the existing HTML
escaping when placed in markup. Option values and format/sport IDs remain stable.
Existing category names are preserved; newly selected standard category names are
saved using the visible language. Backups, IDs, scores and ISO dates are unchanged.

Catalogs are bundled with the APK and work offline. The app never sends user text
or tournament data to a translation service. Google sign-in, account sync and public
privacy/support pages retain their own network behavior. Native Android system
pickers follow the device language; the external legal pages are in English.

## Maintaining translations

- Add `tr('Source text')` or `html` around new interface strings.
- Run `npm run i18n:extract` to refresh `work/i18n/source.json`.
- Maintain the reviewed English catalog in `dist/locales/en.json`.
- `scripts/i18n/translate.py` can fill missing catalog entries using Google Translate.
  It sends only extracted public UI strings, caches responses locally, preserves
  placeholders and the Tourney brand, and uses English as the pivot for other
  languages. It is a development tool; it never runs in the app or release build.
- Add reviewed sport-specific terms in `scripts/i18n/overrides.json`.
- Run `npm run i18n:build` then `npm test`. Missing entries and changed placeholder
  sets fail validation. Commit both the source JSON and generated offline JS.

Initial translations combine matching Pocketly labels, reviewed English/sport
terms and machine translations. Native-speaker review is recommended before a
public rollout, especially for long rule explanations. Vietnamese remains the
source language. Store listing translations are a separate Play Console task.
