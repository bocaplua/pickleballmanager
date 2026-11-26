# Tourney UI and store integration

Adapted the supplied Pocketly UI guidelines to Tourney without changing the
five-tab navigation or converting full edit forms and deletion confirmations.

- Neutral surfaces in light/dark, green actions and selected states. Header,
  safe areas and footer use the same header color. New installs follow the OS;
  existing explicit light/dark preferences remain manual. System changes apply
  live and do not rebuild the screen or move its scroll position.
- Compact notification and update dialogs use bottom sheets on phones: right
  close control, grip, 300 ms animation, downward swipe dismissal and reduced
  motion support. Full data-entry dialogs retain their existing layout.
- Pointer focus and keyboard focus are distinct. Native keyboard geometry
  informs minimum scrolling with 12 px clearance; keyboard-only scroll is
  restored. System bars remain reserved while the footer stays stable.
- Dropdowns share one-open-at-a-time behavior, follow their anchor on scrolling
  and resizing, and dismiss before Android Back navigation.
- Explicit back pages support an interactive left-edge back gesture with a
  previous-page preview and preserved scroll position.
- iOS waits for native safe-area setup before mounting the app. Launch colors
  follow the device appearance; persisted appearance is applied by the shell.

Store features and platform differences are documented in APP_UPDATES.md.
Support copy covers all 25 configured languages. App feedback opens the mail
composer addressed to hanguyen7286@gmail.com; the user sends the message.

## Validation

Automated: npm test, Android assembleDebug/lintDebug, iOS simulator build.
Browser: 390 x 844 light/dark and system switching, unchanged theme-control
position, support entries, About update control, unavailable-store bottom
sheet and animated cancel. Screenshots are in work/previews/ui-standard-*.png.

Still requires physical-device verification: iOS/Android keyboard animations,
caret/selection, compact-sheet swipe and edge-back gestures. Actual Android
updates need an eligible Play-installed older build and a higher accessible
version with the same signing identity. iOS update lookup needs this app's
public App Store listing; Ad Hoc builds do not self-update from IPA links.
No release was published as part of this implementation.

## Expanded form-sheet scope

At the user's request, tournament, event, team create/edit and score entry/edit
now also use the bottom-sheet presentation on phones. These forms retain all
fields, validation, deletion actions and score controls. The heading and action
footer stay visible while only the form body scrolls. Desktop dialogs and delete
confirmations retain their prior presentation.

Popup close buttons are on the right; footer action groups are centered, per
the latest UI preference.

Phone bottom sheets now span the entire screen width. Parenthetical field-label
explanations are disclosed using an accessible ! control, using the existing
localized text (including full-width parentheses). Outside clicks and Escape
close the explanation; help interactions do not initiate sheet dragging.

## Introduction and interactive tutorial

- Three introduction pages appear for a new local installation, with Back,
  Next and Skip. Completion/skip is stored in tourney-onboarding-v1; existing
  saved tournament libraries are not interrupted automatically.
- More > Getting started reopens the introduction and optional six-step tour:
  new tournament, events, teams/players, draw, scores and standings.
- The tour navigates real views and highlights controls without generating or
  modifying tournament data. Buttons remain usable. Opening a form pauses the
  coach until it closes. Skip/Escape exits; absent tournaments show the existing
  prerequisite guidance, and locked draws are described instead of highlighted.
- Guide navigation is translated for all 25 language choices. Feature names
  and descriptions use the existing catalogs. Assets are local and offline.
- Browser checks: 390x844 dark mode, all three pages, six navigation steps,
  create-form pause/resume, completion and reload without recurring welcome.
  Physical device gestures/keyboard remain part of release device QA.
