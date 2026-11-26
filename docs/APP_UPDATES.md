# Store actions and updates

Khác contains Đánh giá ứng dụng (opens the app's store listing) and Góp ý
(opens email addressed to hanguyen7286@gmail.com). iOS reviews resolve the
Apple ID by our exact bundle identifier and open the write-review page.
If no public listing exists, show an error instead of opening another app.

Giới thiệu contains Kiểm tra cập nhật. Tourney uses @capawesome/capacitor-app-update **8.1.1** on iOS. Android
is a native WebView shell and uses Google Play App Update **2.1.0** directly
through StoreActions.java (no Capacitor Android runtime):

- Check after session startup; silence automatic availability errors.
- Check on every launch and resume, with no six-hour cache. Avoid reopening
  the same version consent dialog in a session when returning from Play.
- Recheck on resume to recover interrupted and downloaded updates.
- Prefer Android flexible updates. Consent starts the download; only a
  DOWNLOADED status offers restarting to install. Cancellation is not an error.
- Use Google's immediate flow if flexible updates are unavailable.
- iOS checks App Store version availability and opens its listing to update.
  Ad Hoc builds do not update themselves from IPA links.
- A failed manual check offers opening the store, useful for APK installs
  outside Play. Never claim latest when availability cannot be determined.

No account or tournament data is sent during checks. Feedback opens an email
composer and never sends a message automatically.

## Testing

npm run test:updates exercises download completion, consent, recovery,
offline behavior, per-session consent deduplication, iOS routing and translated copy.
Actual Android updates require an eligible Google Play install, a higher
version code on an accessible track and the same signing identity.
Test by installing an older store version, then publishing a higher test
version. A USB install does not verify Play update eligibility.
