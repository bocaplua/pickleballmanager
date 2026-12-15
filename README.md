# Tourney — Quản lý giải thể thao

[English](README.en.md) · Tiếng Việt

Tourney is a tournament-management app for organizers, with web, Android and iOS clients sharing a JavaScript tournament engine.

Tourney hỗ trợ ban tổ chức tạo giải, quản lý đội/VĐV, bốc thăm, nhập kết quả và xem xếp hạng. Tên thư mục/kho mã `pickleballmanager`, một số khóa dữ liệu và tên module `Rally` được giữ để tương thích; tên sản phẩm hiện tại là **Tourney**.

## Tính năng

- Năm môn: pickleball, cầu lông, bóng bàn, tennis và padel.
- Nhiều giải độc lập; nội dung đơn/đôi, hạt giống, vòng tròn, loại trực tiếp hoặc vòng bảng kết hợp loại trực tiếp.
- Luật điểm và thể thức từng nội dung/trận; nhánh đấu phụ thuộc kết quả và xếp hạng theo tiêu chí đã cấu hình.
- Quản lý giải cục bộ, xuất/nhập bản sao lưu JSON; có giải mẫu được ghi nhãn ở lần mở đầu.
- Tài khoản email/Google và đồng bộ Firebase khi có kết nối, bao gồm tự đồng bộ khi đăng nhập hoặc khôi phục phiên.
- Giao diện điện thoại/máy tính, sáng/tối và các bản dịch. Xem [tài liệu ngôn ngữ](docs/localization.md).

Tennis/padel nhập kết quả set đã hoàn tất, không phải bảng bấm điểm trực tiếp từng rally. Ban tổ chức cần đối chiếu mẫu luật và tiêu chí xếp hạng với điều lệ giải của mình. Xem [luật các môn](docs/sport-rules.md) và [tennis/padel](docs/tennis-padel.md).

## Được sử dụng tại giải đấu

Theo thông tin và tài liệu do người duy trì cung cấp, Tourney đã được dùng để hỗ trợ **HayHay Pickleball Autumn Tournament**. Tài liệu gồm điều lệ, lịch dự kiến cho đôi nam/đôi nam nữ và ảnh màn hình kết quả đôi nam đã hoàn thành trong ứng dụng. Xem [mô tả sử dụng](docs/TOURNAMENT_USE_CASE.md).

## Chạy bản web cục bộ

Cần Python 3 để phục vụ file tĩnh; dùng Node.js 24.12 trở lên khi cài bộ dependency hiện được khóa. Bản SDK Firebase browser đã được đóng gói trong `dist/`, kèm thông báo giấy phép.

```sh
git clone https://github.com/bocaplua/pickleballmanager.git
cd pickleballmanager
npm run dev
```

Mở http://localhost:4173. Chạy bản web tĩnh không cần `npm install`; trước khi cài thư viện hoặc thử tính năng tài khoản, đọc [hướng dẫn phát triển](docs/DEVELOPMENT.md).

Bạn có thể thử logic giải và dữ liệu mẫu mà không đăng nhập. Cấu hình Firebase hiện tại trỏ đến dịch vụ đang dùng của người duy trì. Để thử đăng ký, đồng bộ hoặc xóa tài khoản, cấu hình dự án Firebase thử nghiệm riêng; hướng dẫn phát triển cũng có cách tắt kết nối tài khoản cho bản web cục bộ.

## Kiểm tra thay đổi

```sh
npm ci
npm test
```

Bộ kiểm thử dùng Node test runner và bao gồm logic thi đấu, sao lưu, đồng bộ, luồng tài khoản, ngôn ngữ và adapter di động. Để kiểm tra thêm Auth/Firestore rules bằng emulator, xem [hướng dẫn phát triển](docs/DEVELOPMENT.md). Các kiểm thử mô phỏng không thay thế kiểm tra đăng nhập, nhập/xuất file hoặc cập nhật cửa hàng trên thiết bị thật.

## Cấu trúc

| Vị trí | Nội dung |
| --- | --- |
| `dist/engine.js`, `dist/sport-rules.js` | Logic giải và cấu hình luật |
| `dist/tournaments.js` | Thư viện nhiều giải, dữ liệu và sao lưu |
| `dist/app.js`, `dist/styles.css` | Giao diện web dùng chung |
| `dist/account*.js`, `dist/cloud-sync.js` | Tài khoản, xóa tài khoản và đồng bộ |
| `firebase/firestore.rules` | Quy tắc truy cập dữ liệu trong mã nguồn |
| `android/` | Android WebView và cầu nối native |
| `ios/`, `mobile/` | Ứng dụng iOS Capacitor và adapter |
| `tests/`, `scripts/` | Kiểm thử và công cụ phát triển/build |

**`dist/` chứa mã nguồn ứng dụng**, không chỉ là output có thể xóa rồi build lại. Giữ file Firebase SDK và `firebase-sdk.js.LEGAL.txt` đi cùng nhau.

## Android và iOS

Xem [Android](android/README.md) và [iOS](ios/README.md). Android hiện cấu hình compile SDK 37; các ghi chú phiên bản cũ trong tài liệu nền tảng cần đối chiếu cấu hình build hiện tại. iOS dùng Capacitor; Google sign-in dùng cầu nối native. Khóa ký và profile phân phối là cấu hình riêng của người duy trì, không cần cho việc sửa logic web hoặc chạy kiểm thử Node.

## Dữ liệu và giới hạn

Dữ liệu cục bộ có thể mất khi xóa dữ liệu trình duyệt, gỡ app hoặc đổi origin. Sao lưu JSON trước khi thử nghiệm. Sau khi đăng nhập, ứng dụng có thể tự gộp/đồng bộ dữ liệu cục bộ với dữ liệu tài khoản. Dùng dữ liệu và tài khoản thử nghiệm cho công việc phát triển.

Rules Firestore cho luồng xóa tài khoản đã được triển khai ngày 15/12/2026 và đối chiếu khớp bản trong kho; xem [ghi chú vận hành](docs/account-deletion.md). Mỗi tài khoản quản lý dữ liệu giải riêng; không có quyền đồng quản trị giữa các tài khoản. Không triển khai hoặc thử xóa tài khoản trên production như một phần kiểm thử thông thường.

## Đóng góp và báo lỗi

Xem [CONTRIBUTING.md](CONTRIBUTING.md) và [SECURITY.md](SECURITY.md). Các hướng đóng góp gồm sửa logic thể thức/xếp hạng, cải thiện khả năng truy cập, bản dịch, tương thích dữ liệu cũ và kiểm thử. Người duy trì GitHub: [@bocaplua](https://github.com/bocaplua).

## Giấy phép

Mã do dự án sở hữu được cấp phép theo [MIT](LICENSE), bản quyền © 2026 Hay App. Thư viện và mã bên thứ ba giữ giấy phép tương ứng; xem [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
