# Rally Android

Ứng dụng Android đóng gói bản web hiện tại, dùng offline bằng Android WebView. Hỗ trợ Android 8.0 trở lên, với Android System WebView được cập nhật. Tên hiển thị **Rally**, application ID `vn.bocaplua.rally`, phiên bản `1.2.1`.

## Build APK cài thử

Yêu cầu Java 17+ (khuyến nghị Java 21), Android SDK Platform 36 và Build Tools 36.0.0. Gradle wrapper tự tải Gradle 8.14.3 từ nguồn chính thức nếu máy chưa có cache.

Mở thư mục `android/` bằng Android Studio để chọn SDK, hoặc tạo `android/local.properties` với `sdk.dir=/duong/dan/android/sdk`. File này không đưa lên Git. Chạy từ thư mục mã nguồn:

```sh
npm test
npm run android:build
```

Kết quả: `releases/rally-android-debug.apk` và file `.sha256` cùng thư mục. Lệnh build chạy `assembleDebug` và `lintDebug`, sau đó sao chép APK. APK ký bằng debug key của máy build, dùng để cài thử; chưa phải bản phát hành Google Play.

## Cài trên điện thoại

Chép APK sang điện thoại Android, mở file và cho phép trình quản lý file đang dùng cài ứng dụng nếu được hỏi. Hoặc khi đã bật USB debugging:

```sh
adb install -r releases/rally-android-debug.apk
```

Không có dữ liệu giải thật trong APK. Lần đầu mở sẽ có dữ liệu mẫu như bản web; chọn Tạo giải mới hoặc nhập JSON từ giải của bạn.

Phiên bản 1.2.1 dùng thanh điều hướng dưới cho điện thoại, kèm màn hình Thêm riêng. Hỗ trợ danh sách nhiều giải và màn hình Trận đấu chung cho lịch/tỷ số. Cài đè giữ dữ liệu giải cũ và chuyển sang danh sách.

## Dữ liệu và sao lưu

- HTML/CSS/JS lấy từ `dist/` ở mỗi lần build. Giữ chung logic đa môn, đội, bốc thăm, tỷ số và xếp hạng với bản web.
- `WebViewAssetLoader` phục vụ nội dung bằng HTTPS origin cố định `appassets.androidplatform.net`; localStorage giữ dữ liệu khi đóng/mở lại hoặc cập nhật APK cùng application ID và chữ ký.
- Không cần đăng nhập, không yêu cầu Internet hay quyền đọc/ghi toàn bộ bộ nhớ. Bản Android dùng font hệ thống để hoạt động offline.
- Nhập JSON dùng Android Storage Access Framework; Xuất JSON mở hộp thoại chọn nơi lưu. Adapter Android đọc Blob JSON thực tế do bản web tạo và chuyển sang trình lưu native.
- Dữ liệu trên website và trong app là hai nơi lưu riêng. Chuyển dữ liệu bằng **Sao lưu JSON → Nhập JSON**; không tự đồng bộ giữa thiết bị.
- Gỡ app hoặc xóa dữ liệu ứng dụng có thể mất giải cục bộ. Sao lưu JSON trước khi thực hiện.
- Khi thay đổi mã web, cần build/cài APK mới để nhận bản cập nhật. Cài đè bằng APK debug phải dùng cùng debug key; bản release cần khóa ký riêng được giữ an toàn ngoài Git.

## Kiểm tra

`npm test` kiểm tra logic giải và adapter xuất JSON (truyền đúng Blob/filename, trạng thái thành công/hủy/lỗi, không ảnh hưởng tải file của trình duyệt). Android lint kiểm tra API/platform và build kiểm tra assets, tài nguyên, manifest và Java. Cần kiểm tra trực tiếp trên điện thoại Android hoặc emulator các luồng: tạo giải, khởi động lại để giữ dữ liệu, nhập JSON, xuất/hủy lưu JSON, bàn phím, nút Back và xoay màn hình trước khi phát hành rộng rãi.

Tài liệu Android chính thức: [load local content / WebViewAssetLoader](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content), [WebChromeClient file chooser](https://developer.android.com/reference/android/webkit/WebChromeClient), [Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files).
