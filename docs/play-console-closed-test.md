# Tourney — bộ nộp closed test hiện tại

Cập nhật 02/11/2026. Chưa gửi biểu mẫu hoặc phát hành release lên Play Console.

| Trường | Giá trị |
| --- | --- |
| Tên listing | Tourney - Quản lý giải đấu |
| Ngôn ngữ | vi-VN |
| Loại / danh mục đề xuất | App / Sports |
| Package | com.cuteapp.tourney |
| Version name / code | 1.0.0 / 13 |
| AAB | tourney-1.0.0-13.aab |
| Support email | hanguyen7286@gmail.com |
| Privacy policy URL | https://tourney-55dd6.web.app/privacy-policy/ |
| Delete account URL | https://tourney-55dd6.web.app/delete-account/ |

## Tệp trong metadata ZIP

- METADATA-VI.md: tên, mô tả ngắn, mô tả đầy đủ và ghi chú phát hành để dán.
- vi-VN/*.txt: từng trường riêng; release-notes-play-console.txt có thẻ ngôn ngữ.
- DATA-SAFETY.md: câu trả lời và loại dữ liệu để điền phần App content → Data safety.
- PLAY-CONSOLE-URLS.txt: các URL và email để dán.
- app-icon-512.png: icon PNG RGBA 512×512.
- feature-graphic-1024x500.png: feature graphic PNG RGB 1024×500.
- BUILD-INFO.json: phiên bản và SHA-256 AAB.

Hai URL đã được phát hành và kiểm tra HTTP 200. Bản 1.0.0 (12) có link chính sách và yêu cầu xóa trong app. Không dùng lại AAB code 11 nếu cần các link mới.

## Data safety và xóa tài khoản

Dùng DATA-SAFETY.md để điền thủ công, đối chiếu thực tế vận hành trước khi gửi. Có thu thập tên, email, UID và dữ liệu giải được đồng bộ; không khai “không thu thập”.

Trang xóa nhận yêu cầu qua email hỗ trợ, không tự xóa ngay. Chủ app cần theo dõi hộp thư, xác minh và xử lý Firebase Auth cùng thư viện Firestore; xem docs/account-deletion-operations.md. Quy tắc Firestore mới cho xóa tự động vẫn chưa triển khai. Không khai luồng tự động đã hoàn tất chỉ vì có trang web.

## Những mục vẫn cần chủ app hoàn thành

- Thêm ít nhất 2 screenshots điện thoại thực tế dùng dữ liệu mẫu; bộ này chưa gồm screenshots listing.
- Điền App access, Content rating, Target audience và Ads theo sản phẩm thực tế.
- App access: phần quản lý giải cục bộ không bắt buộc đăng nhập, nhưng tài khoản/đồng bộ có giới hạn. Cung cấp tài khoản kiểm thử email/password riêng cho reviewer, không đưa mật khẩu vào repo hoặc tài liệu công khai.
- Kiểm tra chứng chỉ App signing của Play trong Firebase/OAuth nếu Google login gặp lỗi khi cài từ Play.
- Chọn track Closed testing, tester và quốc gia trong Console. Chưa gửi lời mời tester hoặc rollout trong công việc này.
- Nếu code 13 đã được upload thì bản build tiếp theo phải tăng versionCode; versionName vẫn có thể giữ 1.0.0.

## Nguồn

- Listing: https://support.google.com/googleplay/android-developer/answer/9859152
- Release notes: https://support.google.com/googleplay/android-developer/answer/9859348
- Hình ảnh: https://support.google.com/googleplay/android-developer/answer/9866151
- App access: https://support.google.com/googleplay/android-developer/answer/9859455
- Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- Xóa tài khoản: https://support.google.com/googleplay/android-developer/answer/13327111

Bản 1.0.0 (13) bổ sung 25 lựa chọn ngôn ngữ giống Pocketly, dịch offline và RTL cho tiếng Ả Rập. Danh sách trong SUPPORTED-LANGUAGES.txt mô tả giao diện app, không phải các bản dịch trang giới thiệu Play Store.
