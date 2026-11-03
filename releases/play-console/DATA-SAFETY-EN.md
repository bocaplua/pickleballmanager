# Tourney — Google Play Data safety guide

Prepared for version 1.0.0 (13), package `com.cuteapp.tourney`. This is a guide for completing the form; it has not been submitted to Play Console.

## Overview

| Console question | Answer for this build |
| --- | --- |
| Does the app collect or share user data? | Yes. Optional account and synchronization features use Firebase. Do not declare that no data is collected. |
| Is collected data encrypted in transit? | Yes, Firebase/OAuth connections use HTTPS/TLS. Do not claim end-to-end encryption. |
| Can users create an account? | Yes. |
| Account creation methods | Username and password (email/password) and OAuth (Google). Do not select phone OTP or Apple sign-in. |
| Can users request account deletion? | Yes, through the public deletion page and support email. The owner must monitor the mailbox, verify ownership and process requests. |
| Independent security review | Do not claim a recognized independent security review without supporting evidence. Internal tests are not certification. |
| UPI payment program | No, if the question is shown. |

## Data types to declare

For the categories below: Collected = Yes; Shared = No under the service-provider exception for Firebase processing on the app operator's behalf; Processed ephemerally = No. Do not select advertising or analytics purposes. Local-only tournament data is not transmitted unless the user uses synchronization.

| Data category | Actual data | Required or optional | Purposes |
| --- | --- | --- | --- |
| Personal info → Name | Account display names and athlete names included in synchronized data | Optional at app level; local tournament management works without an account | Account management; App functionality |
| Personal info → Email address | Email used for sign-in, recovery, verification and Google accounts | Optional at app level; required for users choosing account features | Account management; App functionality; Fraud prevention, security and compliance |
| Personal info → User IDs | Firebase Auth UID and sign-in provider identifiers | Optional at app level | Account management; App functionality; Fraud prevention, security and compliance |
| Personal info → Other info | Email/password authentication information and additional user-entered personal information such as synchronized athlete skill labels | Optional at app level; Google sign-in does not provide the user's Google password to Tourney | Account management; App functionality; Fraud prevention, security and compliance |
| App activity → Other user-generated content | Synchronized tournament names, dates, manually entered venues, teams, events, seeds, groups, matches, scores and results | Optional; the user chooses account synchronization | App functionality |

Firebase Authentication also processes IP addresses and user-agent information for authentication, security and abuse prevention. These are disclosed in the privacy policy. Do not infer approximate-location collection solely from the presence of an IP address, or device-ID collection solely from using Firebase. Account UIDs belong under User IDs. Reassess the form if SDKs or data practices change.

## Current features that do not collect additional categories

- No GPS location permission or device location tracking. Venue names are manually entered text.
- No access to contacts, system calendar, SMS, calls, microphone, camera or photo library.
- No advertising SDK, Google Analytics, Crashlytics or search-history tracking. Search filters run locally.
- JSON imports and exports use the system file picker and local files. Imported tournament data is transmitted only if subsequently synchronized.
- No payments, banking information or health measurements. Athlete skill levels are user-entered competition labels.
- Interface translations are bundled offline. User text is not sent to a translation service.

Shared = No does not mean that nothing is sent to Google: it relies on the service-provider and user-initiated-action exceptions in the Google Play definitions. Review any processing outside the repository before submitting.

## Public links and support

- Privacy policy: https://tourney-55dd6.web.app/privacy-policy/
- Account deletion: https://tourney-55dd6.web.app/delete-account/
- Support email: hanguyen7286@gmail.com

Both public pages are in English. Requests can be sent without installing or opening the app. The email button opens a draft; it does not automatically send the message or delete an account.

## Deletion and retention

After ownership verification, support handles deletion of the Tourney authentication account and synchronized tournament library. A minimal record containing the account ID and deletion time may remain to prevent stale sessions from restoring data. It contains no email address or tournament content and currently has no fixed automatic expiration period.

Exported JSON backups and local data on other devices are not automatically removed by server-side deletion. Firebase logs/backups follow the provider's retention schedules, as described on the public pages. Support correspondence is retained for processing and confirmation; users may request its deletion afterwards.

Automatic in-app deletion depends on the production account-deletion permissions and configuration. This guide does not assert that production rules have been deployed or that deletion is instantaneous. The public email request route must remain monitored and operational.

## References

- https://support.google.com/googleplay/android-developer/answer/10787469
- https://support.google.com/googleplay/android-developer/answer/13327111
- https://firebase.google.com/support/privacy

The operator should verify that the submitted answers match the actual production services and configuration.
