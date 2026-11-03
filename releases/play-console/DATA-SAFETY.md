# Tourney — khai báo Data safety trên Google Play

Đối chiếu ngày 02/11/2026 với bản 1.0.0 (versionCode 12), package `com.cuteapp.tourney`. Đây là hướng dẫn để điền biểu mẫu; chưa nộp thay trên Play Console. Không dùng trả lời “không thu thập dữ liệu”.

## Câu hỏi tổng quan

| Câu hỏi trong Console | Câu trả lời cho bản hiện tại |
| --- | --- |
| App có thu thập hoặc chia sẻ các loại dữ liệu người dùng không? | **Có / Yes** — có tài khoản và đồng bộ Firebase. |
| Dữ liệu thu thập có được mã hóa khi truyền không? | **Có / Yes** — kết nối Firebase/OAuth qua HTTPS/TLS. Không khai mã hóa đầu cuối (E2EE). |
| App có cho người dùng tạo tài khoản không? | **Có / Yes**. |
| Cách tạo tài khoản | **Username and password** (email + mật khẩu) và **OAuth** (Google). Không chọn phone OTP, Apple hay username + other authentication. |
| Người dùng có thể yêu cầu xóa tài khoản không? | **Có / Yes** — trang yêu cầu xóa đã công khai, nhận yêu cầu qua hanguyen7286@gmail.com. Chủ app cần theo dõi và xử lý hộp thư; đây không phải xóa tự động. |
| Có đánh giá bảo mật độc lập theo chương trình được Google công nhận không? | Không khai Có nếu chưa có đánh giá đó; kiểm thử nội bộ không phải chứng nhận độc lập. |
| Có thuộc chương trình thanh toán UPI không? | Không, nếu Console hiển thị câu hỏi này. |

## Những loại dữ liệu cần chọn

Với các loại trong bảng dưới: **Collected = Yes**, **Shared = No** theo ngoại lệ nhà cung cấp dịch vụ (Firebase xử lý theo yêu cầu của chủ app), **Processed ephemerally = No** vì hồ sơ hoặc nội dung liên quan được lưu. Không chọn mục đích quảng cáo hay analytics.

| Nhóm / loại dữ liệu | Dữ liệu thực tế | Bắt buộc hay tùy chọn | Mục đích cần chọn |
| --- | --- | --- | --- |
| Personal info → Name | Tên hồ sơ tài khoản; tên VĐV trong dữ liệu được đồng bộ | Optional: có thể dùng quản lý giải offline không đăng nhập | Account management; App functionality |
| Personal info → Email address | Email dùng đăng nhập, khôi phục, xác minh và tài khoản Google | Optional ở cấp app; cần cho tài khoản nếu người dùng chọn đăng nhập | Account management; App functionality; Fraud prevention, security and compliance |
| Personal info → User IDs | Firebase Auth UID và định danh tài khoản của nhà cung cấp đăng nhập | Optional ở cấp app | Account management; App functionality; Fraud prevention, security and compliance |
| Personal info → Other info | Thông tin xác thực email/mật khẩu và thông tin cá nhân bổ sung tự nhập như trình độ VĐV được đồng bộ | Optional: Google login không yêu cầu gửi mật khẩu Google cho Tourney; chế độ offline không cần tài khoản | Account management; App functionality; Fraud prevention, security and compliance |
| App activity → Other user-generated content | Tên giải, ngày, địa điểm sân do người dùng nhập, tên đội, nội dung, hạt giống, bảng, trận, tỷ số và kết quả đồng bộ | Optional: dữ liệu chỉ trên máy không phải truyền ra ngoài; người dùng chọn đồng bộ | App functionality |

Tên nhóm trong Console có thể dịch khác nhau. “Other info” là nhóm bao quát thông tin cá nhân còn lại: ở bản này dùng cho thông tin xác thực và các trường hồ sơ bổ sung; không chọn tài chính hoặc sức khỏe thay cho nhóm đó. Không sao chép mật khẩu hay token vào bất kỳ ô mô tả công khai nào.

Firebase Authentication còn xử lý địa chỉ IP và user-agent để xác thực, chống lạm dụng; cần mô tả trong privacy policy. Không suy ra “Approximate location” chỉ từ sự có mặt của IP: kiểm tra có thực sự suy ra vị trí hay không. Không suy ra “Device IDs” chỉ vì dùng Firebase: UID tài khoản thuộc User IDs. Nếu sau này thêm Firebase Installations, Analytics, FCM, quảng cáo hoặc SDK khác thì phải rà lại các mục này.

## Các mục không chọn theo mã nguồn đã kiểm tra

- Không có quyền GPS/định vị hoặc tính năng theo dõi vị trí người dùng. Địa điểm sân là văn bản trong nội dung giải; nếu sau này thu thập vị trí thực tế thì phải cập nhật.
- Không đọc danh bạ, lịch hệ thống, SMS, cuộc gọi, microphone, camera hay thư viện ảnh.
- Không tích hợp SDK quảng cáo, Google Analytics, Crashlytics hoặc theo dõi lịch sử tìm kiếm. Bộ lọc tìm kiếm chỉ xử lý trên thiết bị.
- Xuất/nhập JSON dùng trình chọn tệp hệ thống, xử lý cục bộ. Không tải mọi tài liệu của thiết bị lên máy chủ. Nếu người dùng đồng bộ nội dung đã nhập từ JSON thì dữ liệu giải nằm trong các nhóm Collected ở trên.
- Không có thanh toán, thông tin ngân hàng hoặc dữ liệu sức khỏe/thể chất trong các trường hiện tại. “Trình độ VĐV” ở đây là nhãn trình độ thi đấu tự nhập, không phải phép đo sức khỏe.

Không tích vào những mục không có chỉ để dự phòng. Nếu thực tế vận hành ngoài repo có thêm dịch vụ thu thập dữ liệu, chủ app cần cập nhật câu trả lời trước khi nộp.

## Chia sẻ với bên thứ ba

Không thấy bán dữ liệu, quảng cáo hoặc chuyển dữ liệu cho nhà tổ chức giải khác trong mã nguồn. Firebase là dịch vụ xử lý đăng nhập/lưu trữ; bản sao lưu do người dùng chủ động xuất và tự chọn nơi lưu. Câu trả lời Shared = No dựa vào phạm vi xử lý của nhà cung cấp và ngoại lệ hành động do người dùng yêu cầu trong chính sách Google Play; không có nghĩa là “không gửi bất kỳ dữ liệu nào tới Google”.

## Hai đường dẫn cần có

- Privacy policy URL: cần trang công khai, nêu rõ app Tourney, các loại dữ liệu, mục đích, nhà cung cấp, lưu giữ/xóa và email liên hệ.
- Delete account URL: cần trang công khai riêng, nêu Tourney, cách gửi yêu cầu, dữ liệu sẽ xóa, phần giữ lại và cách xác minh quyền sở hữu. Email hỗ trợ hoặc form nhận yêu cầu là phương án Google Play cho phép.

**Trạng thái:** hai trang đã phát hành trên Firebase Hosting và kiểm tra HTTPS trả HTTP 200. Email hỗ trợ: hanguyen7286@gmail.com.

- Privacy policy URL: https://tourney-55dd6.web.app/privacy-policy/
- Delete account URL: https://tourney-55dd6.web.app/delete-account/

Bản 1.0.0 (12) có các link này trong Khác, màn tài khoản và đường dẫn hỗ trợ trong hộp xóa tài khoản.

## Phạm vi xóa và lưu giữ phải công bố đúng

Tài khoản Firebase Auth và thư viện giải đã đồng bộ của tài khoản là dữ liệu cần xóa. Bản sao JSON do người dùng tự xuất và dữ liệu trên thiết bị khác không tự biến mất khi xử lý yêu cầu phía máy chủ; cần hướng dẫn người dùng xóa bản sao cục bộ hoặc dữ liệu ứng dụng trên từng thiết bị. Không xóa tài khoản Google của người dùng.

Mã client đã chuẩn bị bản ghi khóa xóa tối thiểu (`accountDeletions/{uid}`) để ngăn các phiên cũ tạo lại dữ liệu. Khóa giữ UID và thời gian, không giữ nội dung giải/email; cần công bố việc giữ bản ghi tối thiểu vì bảo mật. Chưa có tác vụ tự dọn khóa nên không hứa “tất cả dấu vết biến mất ngay”. Firebase có thời gian lưu log và bản sao dự phòng riêng; xem tài liệu nhà cung cấp, không hứa xóa tức thời tất cả bản sao hạ tầng.

**Điểm cần hoàn tất:** quy tắc Firestore cho luồng xóa tự động trong app vẫn chưa triển khai production. Việc chuẩn bị tài liệu hoặc trang hướng dẫn không tự làm luồng này hoạt động. Chỉ triển khai trang Hosting, không thay đổi Firebase Auth/Firestore production trong yêu cầu này. Kênh email nhận yêu cầu trên web đã công khai, chủ app phải thực sự xác minh và xử lý Auth + dữ liệu đồng bộ; không chỉ gửi một trang hướng dẫn người dùng quay vào app đang lỗi.

## Bằng chứng trong dự án

- `dist/account.js`: email/password và Google Auth, displayName, đọc/ghi payload đồng bộ.
- `dist/cloud-sync.js`: dữ liệu thư viện giải được gửi tới Firestore khi đồng bộ.
- `dist/account-deletion.js`: phạm vi xóa và bản ghi khóa.
- `dist/engine.js`, `dist/sport-rules.js`: dữ liệu đội, VĐV, luật và kết quả.
- `scripts/firebase-entry.js`, `package.json`: chỉ các API App/Auth/Firestore được bundle; không khởi tạo Analytics/Crashlytics.
- `android/app/src/main/AndroidManifest.xml`: quyền Internet; nhập/xuất tệp qua SAF.

## Nguồn

- Google Play — Data safety, định nghĩa collection/sharing và dữ liệu cục bộ: https://support.google.com/googleplay/android-developer/answer/10787469
- Google Play — Yêu cầu xóa tài khoản, bao gồm kênh email/form trên web: https://support.google.com/googleplay/android-developer/answer/13327111
- Google Play — User data và privacy policy: https://support.google.com/googleplay/android-developer/answer/10144311
- Firebase — Auth xử lý email, mật khẩu, IP/user-agent và lưu giữ: https://firebase.google.com/support/privacy
