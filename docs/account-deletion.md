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

## Triển khai còn chờ phê duyệt

Chỉ cập nhật Firestore rules của `tourney-55dd6`; không thay Hosting, Auth
providers hay dữ liệu người dùng. Bản rules đang chạy trước thay đổi được lưu ở
`work/firebase/before-account-deletion.rules`. Rules mới nằm tại
`firebase/firestore.rules`.

Rules cho phép chủ tài khoản vừa xác thực tạo khóa xóa và xóa tài liệu của mình,
chặn tạo/cập nhật dữ liệu khi đã có khóa, và không cho xóa khóa. Quyền đọc tài
khoản khác và liệt kê dữ liệu vẫn bị từ chối.

Bộ duyệt tự động yêu cầu người dùng chấp thuận rõ ràng trước khi chạy lệnh sau:

```sh
npx --yes firebase-tools@15.34.0 deploy --project tourney-55dd6 --only firestore:rules --non-interactive
```

Chừng nào chưa triển khai rules mới, luồng xóa sẽ dừng ở kiểm tra quyền trước
khi xóa dữ liệu hoặc tài khoản trên production.
