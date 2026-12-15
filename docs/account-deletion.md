# Tài khoản và xóa dữ liệu

Khác chỉ hiển thị thẻ tóm tắt. Đăng nhập, đăng ký, quên mật khẩu và quản lý tài
khoản mở màn riêng, có nút quay lại và giữ mục Khác được chọn ở footer.

Xóa tài khoản yêu cầu xác nhận rõ ràng và xác thực lại bằng mật khẩu hoặc Google
của đúng tài khoản. Luồng xóa tạo khóa `accountDeletions/{uid}`, xóa tài liệu
`rallyLibraries/{uid}`, xóa dữ liệu giải/metadata trên thiết bị rồi xóa Firebase
Auth user. Khóa không chứa email hay dữ liệu giải và được giữ để các phiên cũ
không thể tái tạo dữ liệu. Nếu xóa bị gián đoạn sau khi tạo khóa, người dùng có
thể xác thực lại và hoàn tất; đồng bộ mới bị chặn trong thời gian đó.

## Kiểm thử

```sh
npm test
npm run test:account-deletion:emulator
```

Emulator dùng dự án giả `demo-tourney-deletion`, chỉ kết nối Auth/Firestore ở
127.0.0.1. Kiểm thử xóa tài khoản thật trong emulator, xóa dữ liệu, từ chối phiên
cũ, giữ dữ liệu tài khoản khác, chặn ghi lại và giữ đồng bộ bình thường trước
khi yêu cầu xóa. Không xóa tài khoản production để kiểm thử.

## Triển khai Firestore rules

Đã triển khai riêng `firestore:rules` lên `tourney-55dd6` ngày 15/12/2026 theo yêu cầu chủ dự án, sau khi sao lưu rules cũ và kiểm thử Auth/Firestore trên emulator với dữ liệu giả. Đã đọc lại release đang chạy để xác nhận khớp chính xác với `firebase/firestore.rules` local.

Mô hình quyền vẫn theo tài khoản của người quản lý: người khác không được đọc, sửa, xóa hoặc tạo khóa xóa cho dữ liệu tài khoản này. Chủ tài khoản có thể đồng bộ giữa các thiết bị của mình; không thêm cơ chế cộng tác hoặc đồng quản trị giải.

Rules mới cho phép chủ tài khoản vừa xác thực (trong 5 phút) tạo khóa xóa, sau đó xóa document của mình. Khóa không cho sửa/xóa và chặn các phiên cũ tạo lại hoặc cập nhật dữ liệu giải. Luồng client tiếp tục xóa dữ liệu local và Auth user; rules không tự động xóa bất kỳ tài khoản nào khi triển khai.

Đợt triển khai không thay Hosting, Auth providers, API key restrictions, App Check hoặc dữ liệu người dùng. Chưa thử xóa tài khoản thật hay kiểm tra tương tác trên điện thoại. Emulator đã kiểm tra xóa Auth/dữ liệu giả, cách ly tài khoản, đồng bộ bình thường trước khi xóa, yêu cầu xác thực gần đây và chặn phiên cũ ghi lại dữ liệu.

Khi cần cập nhật rules về sau, kiểm thử và đối chiếu diff trước khi chạy lệnh có phạm vi tương ứng. Không coi việc xuất bản trang hỗ trợ là quyền triển khai rules hoặc xử lý tài khoản người dùng.
