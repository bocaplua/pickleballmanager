# Phát triển Tourney

## Mã nguồn và kiểm thử cơ bản

Mã web nằm trực tiếp trong `dist/`. Chạy `npm run dev` từ gốc kho (cần Python 3) để phục vụ thư mục này ở cổng 4173. Các module dự án là JavaScript ES modules.

`npm test` dùng Node test runner. Đợt chuẩn bị ngày 15/12/2026 chạy trên Node 22.19.0: 115/115 kiểm thử qua. Các bài kiểm thử bản dịch dùng `acorn`, nên bản clone mới cần `npm ci` trước khi chạy `npm test`. Đây là kết quả của đợt kiểm tra đó, không phải cam kết cho mọi môi trường.

Với bản clone mới, dùng Node 24.12 trở lên và `npm ci`: các package `@firebase/app`, `@firebase/auth` và một số package Firebase khác trong `package-lock.json` yêu cầu Node `>=24.12.0`; Capacitor CLI yêu cầu Node `>=22.0.0`. Kết quả chạy kiểm thử trên Node 22 với dependency đã có không có nghĩa cài mới trên Node 22 đáp ứng toàn bộ yêu cầu.

## Chạy web không kết nối tài khoản

Cấu hình hiện có trong kho trỏ đến dự án Firebase của người duy trì. Nếu chỉ thử phần quản lý giải cục bộ, có thể thay nội dung `dist/firebase-config.js` trong bản làm việc riêng bằng:

```js
export const firebaseConfig = null;
export const googleWebClientId = '';
```

Luồng tài khoản nhận cấu hình null và báo chưa cấu hình. Không commit thay đổi thử nghiệm này. Khởi động lại trang trong một origin/profile thử nghiệm sạch, không dùng phiên tài khoản production. Việc chuẩn bị tài liệu không tự thay cấu hình đang dùng của app.

## Thử tài khoản và đồng bộ

Tạo dự án Firebase thử nghiệm riêng; cấu hình Authentication providers, Firestore và authorized domains cho môi trường của bạn. Thay cấu hình web, OAuth client ID và file Firebase native bằng các giá trị của dự án thử nghiệm. Dùng tài khoản và dữ liệu giả lập.

- Web: `dist/firebase-config.js`.
- Android: `android/app/google-services.json`; OAuth package/SHA cần khớp bản debug của bạn.
- iOS: `ios/GoogleService-Info.plist` và bản resource tương ứng; OAuth và cấu hình ký phải khớp môi trường thử nghiệm.
- Rules dự kiến: `firebase/firestore.rules`. Tự kiểm tra và triển khai vào dự án thử nghiệm, không dùng lệnh deploy production trong tài liệu vận hành.

API key dành cho Firebase client nhận diện dự án, không thay cho cơ chế phân quyền dữ liệu. Cần kiểm tra Security Rules và API restrictions phù hợp; service-account key/private key không được đưa vào kho. Tham khảo [tài liệu Firebase](https://firebase.google.com/docs/projects/api-keys).

## Kiểm thử Auth/Firestore bằng emulator

Lệnh đã có trong package:

```sh
npm run test:account-deletion:emulator
```

Dùng project giả `demo-tourney-deletion` và kết nối Auth/Firestore local. Lệnh có thể tải Firebase CLI và emulator, cần mạng/công cụ Java phù hợp. Xem [luồng xóa tài khoản](account-deletion.md). Đã chạy bộ emulator này ngày 15/12/2026 và vượt qua các kiểm tra với dữ liệu giả; sau đó rules production đã được cập nhật và đối chiếu khớp bản local ngày 15/12/2026.

## Mã di động và phát hành

Xem [Android](../android/README.md) và [iOS](../ios/README.md). Không cần build APK/AAB/IPA để sửa tài liệu hoặc chạy kiểm thử logic. Các tác vụ build/release có thể tạo artifact hoặc yêu cầu cấu hình ký riêng; không đưa file ký, profile có UDID hoặc URL tải có quyền truy cập riêng vào Git.

Chưa build ứng dụng hoặc chạy thử trên thiết bị trong đợt này. Đã triển khai riêng Firestore rules ngày 15/12/2026 theo yêu cầu chủ dự án, sau khi sao lưu và kiểm thử emulator; đã đọc lại rules production để xác minh. Không thử đọc, sửa hay xóa dữ liệu/tài khoản người dùng thật.
