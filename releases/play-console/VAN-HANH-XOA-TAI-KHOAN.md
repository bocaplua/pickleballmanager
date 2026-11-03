# Vận hành kênh yêu cầu xóa tài khoản Tourney

Email công khai do chủ app xác nhận: hanguyen7286@gmail.com.
Trang nhận yêu cầu: https://tourney-55dd6.web.app/delete-account/.

Trang web mở email cho người dùng tự gửi; không có backend nhận form hoặc hàng đợi tự động. Không gửi email, tắt, sửa hoặc xóa tài khoản production nào trong công việc chuẩn bị trang này.

## Khi có yêu cầu thật

1. Kiểm tra email và yêu cầu nêu đúng Tourney. Xác minh quyền sở hữu qua kênh tin cậy; không coi một địa chỉ From tự khai là đủ, không yêu cầu mật khẩu/OTP/token qua email. Xác định đúng Firebase UID trước khi thao tác.
2. Phản hồi tình trạng và thời gian xử lý dự kiến. Khi cần xử lý dữ liệu production, thao tác bằng công cụ quản trị được chủ app cho phép, chỉ trên UID đã xác minh. Xóa cả Auth user lẫn rallyLibraries/{uid}, không chỉ xóa tài khoản đăng nhập.
3. Chặn khả năng phiên cũ ghi lại dữ liệu trước khi xác nhận hoàn tất. Luồng client đã chuẩn bị accountDeletions/{uid}, nhưng quy tắc production mới vẫn chưa được triển khai: tạo một document khóa mà rules hiện tại không kiểm tra sẽ không bảo vệ được dữ liệu. Việc xóa Auth/revoke refresh token cũng không bảo đảm mọi ID token đã phát hành mất hiệu lực ngay. Cần hoàn thiện và kiểm tra cơ chế khóa, hoặc xử lý vòng đời phiên hiện hành bằng quy trình quản trị trước khi xóa cuối cùng và xác nhận.
4. Chỉ thông báo hoàn tất sau khi đã xác minh Auth và dữ liệu đồng bộ không còn truy cập/khôi phục được. Hướng dẫn người dùng xóa dữ liệu trên thiết bị khác và các file JSON do họ tự lưu nếu muốn xóa cả các bản sao đó.
5. Chỉ giữ thông tin hỗ trợ tối thiểu cần thiết; không sao chép dữ liệu giải, mật khẩu hay token vào email/tài liệu hỗ trợ. Tôn trọng yêu cầu xóa thư trao đổi khi đã hoàn tất xử lý.

## Trạng thái kỹ thuật

- Client xóa tự động: dist/account-deletion.js, đã kiểm thử emulator.
- Rules mới: firebase/firestore.rules, vẫn đang chờ chủ app cho phép triển khai production theo phạm vi đã chuẩn bị.
- Hosting công khai: firebase.legal.json, chỉ triển khai các trang pháp lý trong legal-site/public. Không deploy rules/Auth bằng cấu hình Hosting này.
- Thay đổi triển khai luồng xóa tự động là công việc riêng; không suy ra quyền xóa tài khoản người dùng từ việc được phép xuất bản trang hỗ trợ.
