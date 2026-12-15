# Đóng góp cho Tourney

Tourney được cấp phép theo [MIT](LICENSE) cho phần mã của dự án. Dự án chào đón báo lỗi, cải thiện tài liệu, bản dịch và bản sửa có phạm vi rõ ràng. Hướng dẫn này áp dụng khi kho công khai.

## Báo lỗi hoặc đề xuất

Mở issue với phiên bản app, nền tảng, các bước tái hiện, kết quả mong đợi và kết quả thực tế. Với lỗi thể thức/xếp hạng, cung cấp điều lệ áp dụng và một ví dụ nhỏ bằng đội/VĐV giả lập. Tính năng lớn nên được thảo luận trước khi làm.

Không đính kèm bản sao lưu giải thật, danh sách VĐV, email, số điện thoại, token, khóa ký hoặc ảnh chưa được phép chia sẻ. Báo lỗi bảo mật theo [SECURITY.md](SECURITY.md).

## Phát triển

1. Đọc [hướng dẫn phát triển](docs/DEVELOPMENT.md), tạo nhánh riêng và dùng dữ liệu thử nghiệm.
2. Giới hạn mỗi pull request vào một vấn đề cụ thể. `dist/` chứa mã nguồn; không xóa thư mục này như một bước dọn build.
3. Giữ tương thích khóa lưu trữ, dữ liệu giải và bản sao lưu cũ. Mô tả rõ khi thay đổi cấu trúc dữ liệu.
4. Khi sửa luật, bốc thăm hoặc xếp hạng, thêm kiểm thử tình huống có ý nghĩa và kiểm tra các môn khác.
5. Khi sửa giao diện, đọc [quy chuẩn UI](docs/UI_GUIDELINES.md); kiểm tra điện thoại, sáng/tối và ngôn ngữ liên quan. Xem [tài liệu ngôn ngữ](docs/localization.md) trước khi sửa bản dịch.
6. Chạy `npm test`; nêu rõ kiểm tra trên thiết bị thật hoặc phần chỉ được mô phỏng.

Không tự thay app ID, versionCode, khóa ký, cấu hình Firebase production hoặc deploy trong một bản sửa thông thường. Giữ thông báo bản quyền/giấy phép của dependency và không chỉnh trực tiếp SDK Firebase đã đóng gói.

## Nội dung pull request

Mô tả vấn đề, hành vi sau thay đổi, cách kiểm tra và giới hạn còn lại. Dùng ảnh/dữ liệu giả lập nếu cần minh họa. Không tạo tuyên bố về số người dùng hoặc đơn vị sử dụng khi chưa có bằng chứng và quyền công khai.
