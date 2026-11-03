# Tourney Android

Ứng dụng Android đóng gói bản web hiện tại, dùng offline bằng Android WebView. Hỗ trợ Android 8.0 trở lên, với Android System WebView được cập nhật. Tên hiển thị **Tourney**, application ID `com.cuteapp.tourney`, phiên bản `1.3.4`.

## Build APK cài thử

Yêu cầu Java 17+ (khuyến nghị Java 21), Android SDK Platform 36 và Build Tools 36.0.0. Gradle wrapper tự tải Gradle 8.14.3 từ nguồn chính thức nếu máy chưa có cache.

Mở thư mục `android/` bằng Android Studio để chọn SDK, hoặc tạo `android/local.properties` với `sdk.dir=/duong/dan/android/sdk`. File này không đưa lên Git. Chạy từ thư mục mã nguồn:

```sh
npm test
npm run android:build
```

Kết quả: `releases/tourney-android-debug.apk` và file `.sha256` cùng thư mục. Lệnh build chạy `assembleDebug` và `lintDebug`, sau đó sao chép APK. APK ký bằng debug key của máy build, dùng để cài thử; chưa phải bản phát hành Google Play.

## Build bản release

Khóa ký mặc định: `work/signing/cuteapp.jks`, alias `key0`. Mật khẩu đọc từ
`android/key.properties` (`storePassword`, `keyPassword`); có thể đặt thêm
`storeFile` (đường dẫn tính từ thư mục `android/`) và `keyAlias` để đổi khóa.
File mật khẩu và keystore được bỏ qua bởi Git.

```sh
npm run android:release
```

Lệnh chạy build APK, AAB và lint release. Kết quả nằm tại
`releases/tourney-android-release.apk`, `releases/tourney-android-release.aab`
và các file SHA-256 tương ứng. Bản release dùng tên Tourney và icon mới.

## Cài trên điện thoại

Chép APK sang điện thoại Android, mở file và cho phép trình quản lý file đang dùng cài ứng dụng nếu được hỏi. Hoặc khi đã bật USB debugging:

```sh
adb install -r releases/tourney-android-debug.apk
```

Không có dữ liệu giải thật trong APK. Lần đầu mở sẽ có dữ liệu mẫu như bản web; chọn Tạo giải mới hoặc nhập JSON từ giải của bạn.

Phiên bản 1.3.0 dùng thanh điều hướng dưới cho điện thoại, kèm màn hình Khác và Tài khoản. Hỗ trợ danh sách nhiều giải và màn hình Trận đấu chung cho lịch/tỷ số. Cài đè giữ dữ liệu giải cũ và chuyển sang danh sách.

## Dữ liệu và sao lưu

- HTML/CSS/JS lấy từ `dist/` ở mỗi lần build. Giữ chung logic đa môn, đội, bốc thăm, tỷ số và xếp hạng với bản web.
- `WebViewAssetLoader` phục vụ nội dung bằng HTTPS origin cố định `appassets.androidplatform.net`; localStorage giữ dữ liệu khi đóng/mở lại hoặc cập nhật APK cùng application ID và chữ ký.
- Có thể quản lý giải không đăng nhập khi offline. Đăng nhập và đồng bộ cần Internet; chỉ cho phép kết nối các endpoint Firebase của dự án. Không yêu cầu quyền đọc/ghi toàn bộ bộ nhớ. Bản Android dùng font hệ thống để hoạt động offline.
- Nhập JSON dùng Android Storage Access Framework; Xuất JSON mở hộp thoại chọn nơi lưu. Adapter Android đọc Blob JSON thực tế do bản web tạo và chuyển sang trình lưu native.
- Dữ liệu trên website và trong app được lưu riêng trên từng thiết bị. Đăng nhập cùng tài khoản rồi bấm Đồng bộ để gộp dữ liệu qua Firestore, hoặc chuyển bằng **Sao lưu JSON → Nhập JSON**.
- Gỡ app hoặc xóa dữ liệu ứng dụng có thể mất giải cục bộ. Sao lưu JSON trước khi thực hiện.
- Khi thay đổi mã web, cần build/cài APK mới để nhận bản cập nhật. Cài đè bằng APK debug phải dùng cùng debug key; bản release cần khóa ký riêng được giữ an toàn ngoài Git.

## Kiểm tra

`npm test` kiểm tra logic giải và adapter xuất JSON (truyền đúng Blob/filename, trạng thái thành công/hủy/lỗi, không ảnh hưởng tải file của trình duyệt). Android lint kiểm tra API/platform và build kiểm tra assets, tài nguyên, manifest và Java. Cần kiểm tra trực tiếp trên điện thoại Android hoặc emulator các luồng: tạo giải, khởi động lại để giữ dữ liệu, nhập JSON, xuất/hủy lưu JSON, bàn phím, nút Back và xoay màn hình trước khi phát hành rộng rãi.

Tài liệu Android chính thức: [load local content / WebViewAssetLoader](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content), [WebChromeClient file chooser](https://developer.android.com/reference/android/webkit/WebChromeClient), [Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files).

Google Android dùng Credential Manager để nhận ID token, rồi Firebase Web SDK đổi sang phiên tài khoản dùng chung với email và web. Không mở OAuth Google trong WebView. File `android/app/google-services.json` thuộc package `com.cuteapp.tourney`; build kiểm tra package và lấy OAuth Web client ID từ file này. Bản phát hành ký khóa khác phải thêm SHA-1 tương ứng trong Firebase.

Phiên bản 1.3.1 chuyển application ID từ `vn.bocaplua.rally` sang `com.cuteapp.tourney`. Android cài ứng dụng riêng, không tự nhận localStorage của bản cũ. Xuất JSON từ bản cũ rồi nhập sang bản mới, hoặc đăng nhập cùng tài khoản và đồng bộ. Không cần gỡ ứng dụng cũ trước khi chuyển dữ liệu.

Phiên bản 1.3.3: nút Google dùng `GetSignInWithGoogleOption` cho luồng đăng nhập chủ động thay vì luồng bottom sheet `GetGoogleIdOption`. Lỗi hủy, không có tài khoản và provider không khả dụng được phân biệt; lỗi khác giữ thông tin chẩn đoán từ Credential Manager thay vì luôn báo lỗi SHA-1. OAuth Android đã được đối chiếu package/SHA-1, và OAuth Audience đang Production. Chưa kiểm tra trên điện thoại thật vì không có thiết bị ADB kết nối. Hướng dẫn: [Google button flow](https://developer.android.com/identity/sign-in/credential-manager-siwg-implementation#create-sign-in-flow).

Phiên bản 1.3.4: header Giải đấu có lời chào, trạng thái đồng bộ và thông báo; các màn hình khác căn giữa tiêu đề.
