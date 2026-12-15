# Ghi chú tính năng trước đợt chuẩn bị mở mã nguồn

Tài liệu được giữ nguyên từ README trước ngày 15/12/2026. Một số tên gọi, phiên bản và mô tả đồng bộ đã cũ. Dùng README ở gốc kho và mã hiện tại làm điểm bắt đầu; tài liệu này chỉ lưu chi tiết và lịch sử. Các đường dẫn tương đối trong nội dung cũ được tính từ gốc kho.

# Rally — Quản lý giải thể thao

Web app tiếng Việt theo `pickleball-app-spec.md`. Bản chạy được đóng gói trong `dist/`. Chỉ cần cài thư viện khi thay Firebase SDK. Mã ứng dụng nằm trong `dist/`; `sport-rules.js` chứa các bộ cấu hình và `engine.js` chứa logic thi đấu và `app.js` chứa giao diện.

## Chạy trên máy

```sh
npm run dev
```

Mở http://localhost:4173. Chạy kiểm tra logic bằng `npm test`.

Lần mở đầu có giải mẫu được ghi nhãn rõ. Chọn **Tạo giải mới** để bắt đầu với dữ liệu trống, thêm nội dung, thêm đội rồi bốc thăm. Chọn **Sao lưu** để xuất JSON; **Nhập JSON** để khôi phục.

## Quản lý nhiều giải

**Tổng quan** hiển thị danh sách giải, tìm kiếm và lọc trạng thái. Bấm vào một giải để quản lý đội, bốc thăm, **Trận đấu** và xếp hạng riêng. Trận đấu gộp lịch và nhập/sửa tỷ số. Tạo giải mới giữ nguyên các giải hiện có.

Sao lưu từ Tổng quan xuất toàn bộ danh sách; trong giải xuất riêng giải đang chọn. Nhập JSON mặc định tạo bản sao nếu trùng mã giải; chỉ thay thế khi chọn rõ chế độ cập nhật. Dữ liệu cũ ở `rally-v1` tự chuyển sang danh sách `rally-library-v1`; khóa cũ được giữ lại.

## Phạm vi

- Pickleball, cầu lông, bóng bàn; chọn môn khi tạo giải. Điểm thắng, cách biệt, trần (có thể bỏ), số ván, số VĐV mỗi đội, cho hòa và điểm XH đều là cấu hình riêng. Nội dung sao chép luật mặc định và có thể chỉnh riêng trước khi nhập tỷ số.
- Đơn / đôi; vòng tròn, loại trực tiếp, vòng bảng + loại trực tiếp.
- Vòng tròn: sau khi hoàn tất tất cả trận, Trận đấu có hai lựa chọn độc lập **Thêm chung kết** (hạng 1–2) và **Thêm tranh hạng 3–4** (hạng 3–4, cần ít nhất 4 đội). Có thể không thêm trận nào. Không tự tạo trận tranh huy chương.
- Tỷ số: chọn riêng từng trận 1 / best-of-3 / 5 / 7 / 9, hoặc dùng **Thêm ván** / **Bớt ván cuối**. Không đổi số ván mặc định của nội dung. Quy tắc của từng trận được lưu cùng JSON.
- Sửa vòng tròn cập nhật hai đội của các trận huy chương chưa có tỷ số; khóa sửa khi một trận huy chương đã có kết quả. Bản sao lưu dùng thể thức `roundrobin_medals` cũ được chuyển sang vòng tròn, giữ nguyên trận và kết quả.
- Hạt giống tách bảng / nhánh, miễn vòng đầu, tranh hạng ba.
- Mẫu pickleball phong trào giữ luật 11, cách 2, trần 15. Mẫu cầu lông: 21, cách 2, trần 30, best-of-3. Mẫu bóng bàn: 11, cách 2, không trần, best-of-5.
- Xếp hạng theo điểm trận thắng / hòa / thua cấu hình, đối đầu trong nhóm bằng điểm, hiệu số và tổng điểm ghi được.
- Tự tạo vòng loại trực tiếp sau khi hoàn thành vòng bảng.
- Khóa bốc thăm và danh sách đội sau khi có tỷ số; chặn sửa trận khi trận phụ thuộc đã có kết quả.
- Lưu localStorage, xuất / nhập JSON, giao diện sáng / tối, dùng trên điện thoại.

Dữ liệu chỉ có trên trình duyệt đang dùng; chưa đồng bộ giữa thiết bị. Đổi tên miền, xóa dữ liệu trình duyệt hoặc dùng cửa sổ riêng tư có thể làm mất dữ liệu; cần sao lưu JSON. Nếu mọi tiêu chí xếp hạng đều hòa, giao diện dùng tên đội để hiển thị; BTC cần phân định trước khi ghi kết quả trận cuối vòng bảng. Bản đầu không quản lý sân, giờ, thanh toán hay đăng ký online.

Thiết kế cấu hình, quy ước hòa, tương thích dữ liệu và nguồn tham khảo: [docs/sport-rules.md](sport-rules.md).

## Điều hướng trên điện thoại

Thanh dưới cố định gồm **Giải đấu · Đội · Trận đấu · Xếp hạng · Thêm**. Mục Khác là màn hình riêng, giữ thanh điều hướng dưới, gồm tổng quan giải, nội dung, bốc thăm, chỉnh sửa, sao lưu/nhập JSON và sáng/tối. Khi chưa chọn giải, các mục cần giải được khóa. PC tiếp tục dùng menu bên trái.

## Android

Build bản cài thử Android offline bằng `npm run android:build` (Java 17+, Android SDK 36). Kết quả: `releases/rally-android-debug.apk`. Chi tiết cài đặt, build và dữ liệu: [android/README.md](../android/README.md).

## Tài khoản và đồng bộ Firebase

Đăng ký/đăng nhập email, Google, quên mật khẩu và đăng xuất trong **Khác → Tài khoản**. Header Giải đấu hiển thị tên và trạng thái đồng bộ thật. Bấm icon đồng bộ để gộp dữ liệu trên máy với dữ liệu tài khoản; kết quả chỉ báo thành công sau khi Firestore xác nhận và lưu cục bộ hoàn tất. Không tự tải dữ liệu lên khi đăng nhập.

Mỗi tài khoản có document `rallyLibraries/{uid}` riêng. Quy tắc ở `firebase/firestore.rules` đã được triển khai trong Firebase Console. Transaction kiểm tra revision để không ghi đè thay đổi từ thiết bị khác. Nếu cùng giải bị sửa ở hai nơi, giữ bản đám mây và tạo bản riêng cho dữ liệu trên máy. Xóa giải được truyền qua lần đồng bộ kế tiếp; xung đột xóa/sửa giữ bản đã sửa. Dữ liệu mẫu không được đưa lên mây. Bản hiện tại giới hạn 900 KB UTF-8 mỗi danh sách đồng bộ. Sao lưu JSON vẫn dùng được khi offline.

Cấu hình công khai ở `dist/firebase-config.js`; không chứa service-account. SDK Firebase 13.1.0 được đóng gói cục bộ: `npm ci` rồi `npm run firebase:build`. Firebase yêu cầu Node 24.12+ cho môi trường Node; ứng dụng chạy SDK bản browser. Giữ `dist/firebase-sdk.js` và file license cùng bản build trong Git.

Nguồn chính thức: [Firebase Auth Web](https://firebase.google.com/docs/auth/web/start), [Google trên Android](https://firebase.google.com/docs/auth/android/google-signin), [Firestore transaction](https://firebase.google.com/docs/firestore/manage-data/transactions).
