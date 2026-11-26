# Quy chuẩn giao diện và tương tác

Cập nhật: 13/11/2026. Tài liệu mô tả những lựa chọn UI đã thống nhất trong Pocketly; có thể sao chép sang dự án khác. Các nguyên tắc tương tác áp dụng chung, bảng màu là cấu hình của Pocketly và có thể thay bằng màu thương hiệu của dự án đích.

## Cách dùng

Trong Pocketly, yêu cầu ngắn: **“Làm theo quy chuẩn UI hiện tại.”**

Ở dự án khác, đính kèm tài liệu này hoặc sao chép vào repo rồi yêu cầu:

> Áp dụng docs/UI_GUIDELINES.md cho phần đang làm: nền sáng/tối trung tính, điểm nhấn thương hiệu, popup trượt từ dưới lên và vuốt xuống để đóng, chỉ cuộn nội dung tối thiểu khi bàn phím che ô nhập. Giữ bố cục hiện có trừ khi tôi yêu cầu đổi.

Tài liệu là mặc định cho thay đổi UI mới, không phải yêu cầu tự sửa toàn bộ màn hình cũ. Yêu cầu cụ thể mới của người dùng được ưu tiên. Khi người dùng chốt thay đổi quy chuẩn, cập nhật lại tài liệu.

## 1. Sáng, tối và theo hệ thống

- Chỉ có hai giao diện Sáng/Tối, không có giao diện tối xanh cũ.
- Nền và chữ chính dùng màu trung tính; màu xanh dành cho nút chính, tab được chọn và thẻ tổng.
- Khác → Giao diện: hai nút Sáng/Tối, bên dưới là switch **Theo hệ thống**, không có dòng giải thích.
- Chưa có lựa chọn đã lưu: theo hệ thống ngay từ lần mở đầu tiên, gồm cả nền khởi động.
- Bật switch: cập nhật theo hệ thống cả khi app đang mở. Tắt switch: giữ giao diện đang hiển thị thành lựa chọn thủ công.
- Chọn Sáng/Tối thủ công sẽ tắt switch. Lưu và khôi phục lựa chọn; người dùng cũ vẫn giữ lựa chọn đã lưu.
- Đổi giao diện chỉ đổi màu, không đổi vị trí, kích thước, khoảng cách hoặc gây nhảy bố cục.
- Status bar/safe area phía trên, header mọi màn hình và nền footer điều hướng dùng cùng `--app-header-background`; không để các header cũ hardcode màu khác, kể cả Tài khoản của tôi.

### Bảng màu Pocketly

| Vai trò | Sáng | Tối |
| --- | --- | --- |
| Nền trang | `#f4f4f5` | `#151517` |
| Nền thẻ/header | `#ffffff` | `#222225` |
| Chữ chính | `#242427` | `#eeeef0` |
| Chữ phụ | `#727278` | `#a6a6ad` |
| Đường phân cách | `#e5e5e8` | `#38383e` |
| Nút chính | `#163f36` | `#286e5e` |
| Nền được chọn | `#e5f2ed` | `#315247` |
| Chữ được chọn | `#245b49` | `#c5ebdc` |
| Nền Số dư tổng/Tổng tài sản | `#163f36` | `#204e41` |
| Thu nhập/giá trị tăng | `#278261` | `#82c9a5` |
| Chi tiêu/giá trị giảm/xóa | `#c66559` | `#f0a18d` |

Dùng token theo vai trò, không rải màu trực tiếp ở từng màn hình. Token lịch sử `--green` hiện là **chữ chính**, không phải màu thương hiệu. Dùng `--brand-action` cho nút chính.

Trạng thái chọn phải khác rõ trạng thái thường, nhưng không phóng to icon hoặc đổi kích thước nút. Textbox và ghi chú không có viền focus thô khi chạm; vẫn giữ dấu hiệu focus cho người dùng bàn phím. Chữ, placeholder và icon phải đọc được ở cả hai giao diện.

## 2. Popup dạng trượt từ dưới lên

Mẫu tham chiếu: popup nhập bằng giọng nói của Pocketly, tương tự bottom sheet trong School Schedule.

- Popup đi từ dưới màn hình lên, nền phía sau mờ/tối. Không xuất hiện trước ở góc trái hoặc nháy ở vị trí trung tâm.
- Trên điện thoại, đặt gần đáy, trong safe area; bo góc, màu và chữ theo giao diện app. Chiều cao theo nội dung, có giới hạn và cuộn được khi nội dung dài.
- Có thanh kéo ngắn ở trên, tiêu đề rõ, nút X ở góc trên trái. Chạm bên ngoài hoặc nút X sẽ đóng.
- Hiệu ứng mở hiện tại: **300 ms**, easing `cubic-bezier(0,0,.58,1)` để giảm tốc mềm khi popup vào vị trí, dịch chuyển từ ngoài mép dưới đến vị trí cuối. Không animate kích thước gây nhảy bố cục.
- Vuốt xuống trên bề mặt popup (kể cả phần mô tả và nút): popup bám theo tay khi nội dung ở đầu. Không bắt buộc chạm thanh kéo. Ô nhập và tooltip giữ thao tác chọn chữ/cuộn; nếu popup đã cuộn thì vuốt ưu tiên cuộn nội dung. Vuốt trên nút không kích hoạt nút khi nhả tay.
- Nhả tay: kéo đủ **80 px**, hoặc từ **35 px** với vận tốc xuống trên **0.6 px/ms**, sẽ đóng. Chưa đủ thì trở lại vị trí cũ; pointer bị hủy cũng trở lại.
- Bấm X, bấm ngoài, Back hoặc “Điền vào giao dịch” trượt xuống **300 ms**, easing `cubic-bezier(0,0,.58,1)` (ease-out: tốc độ giảm dần về cuối); điểm kết thúc đúng mép màn hình, không thêm quãng đường ngoài màn hình khiến popup khuất quá sớm; backdrop mờ dần đồng thời rồi mới đóng hẳn. Không vẽ lại nội dung/nút micro ngay trước animation đóng để tránh thay đổi bố cục. Chặn bấm lặp khi đang đóng; vuốt đóng chỉ chạy một lần chuyển động.
- Chuyển động đóng/trả lại sau khi nhả tay: **300 ms**, easing `cubic-bezier(.4,0,.2,1)` để không lao xuống quá nhanh ở đầu. Dùng một animation `transform: translate3d`, giữ trạng thái cuối đến lúc đóng; không trả popup về chỗ cũ rồi mới ẩn. Tôn trọng Giảm chuyển động: bỏ animation mở và bỏ thời gian chuyển động khi nhả.
- Với popup giọng nói, đóng phải dừng micro, hủy timer và bỏ qua callback nhận diện đến muộn. Không tự lưu giao dịch.
- Giữ đúng vị trí cuộn của màn hình phía sau sau khi đóng. Không tự focus lại nút gây viền hoặc mở bàn phím ngoài ý muốn.

Khoảng thời gian báo cáo và Quý báo cáo dùng **menu gọn neo ngay dưới ô chọn**, không dùng bottom sheet. Mỗi dòng tối thiểu 44 px; ẩn tiêu đề lặp lại, giữ dấu chọn. Không làm mờ toàn trang. Menu giữ trong viewport, chuyển lên trên nếu không đủ chỗ bên dưới; chọn item hoặc bấm ngoài/Back sẽ đóng. Khi cuộn/đổi kích thước cần cập nhật vị trí theo ô neo.

Đây là mẫu cho popup tác vụ gọn. Màn hình thêm/sửa đầy đủ và popup xác nhận xóa dùng mẫu riêng của app; không tự đổi tất cả thành bottom sheet.

### Popup chọn ngày

- Tiêu đề popup luôn là **Chọn ngày** (dịch theo ngôn ngữ app), không đổi theo màn hình gọi.
- Ngày/Tuần trong Báo cáo dùng lịch của app như Thêm giao dịch, không mở lịch hệ thống. Ô chọn vẫn cao 36 px.
- “Hôm nay” là nút góc trên: nền xanh nhẹ, viền màu nhấn và chữ đậm giống “Tháng này”; nút Đóng màu xanh nằm dưới cùng. Chọn ngày hoặc Hôm nay áp dụng ngay và đóng.
- Ngày/tháng được chọn dùng nền và chữ `--brand-selected`/`--brand-selected-text`, viền `--choice-border` để nhìn rõ cả sáng/tối.

### Popup chọn tháng

- Vuốt trái sang năm sau, vuốt phải về năm trước, giới hạn năm 1–9999. Vuốt không kích hoạt nhầm tháng khi nhả tay.
- Chọn tháng hoặc “Tháng này” áp dụng và đóng ngay, không cần Hủy/Lưu. “Tháng này” dùng màu nhấn để dễ nhận biết.
- Nút **Đóng** màu xanh toàn chiều ngang nằm dưới lưới tháng; bấm nút hoặc bấm ngoài để đóng mà không đổi lựa chọn.

## 3. Bàn phím và cuộn nội dung

### Hành vi người dùng cần thấy

1. Chạm ô nhập đang ở trên vùng bàn phím: **không dịch chuyển nội dung**.
2. Ô nhập bị che: chỉ cuộn vùng nội dung chứa ô đó, đủ để ô/caret nằm trên bàn phím và thanh phụ kiện, khoảng cách tham chiếu **12 px**.
3. Header, toàn bộ app và footer không bị đẩy lên theo bàn phím. Footer không nhảy thành một hàng nằm trên bàn phím.
4. Nội dung di chuyển đồng thời với bàn phím, không chờ bàn phím hiện xong rồi mới nhảy lên; không cuộn lên rồi cuộn xuống để sửa sai.
5. Đóng bàn phím: thu khoảng trống bổ sung và trả phần cuộn do bàn phím gây ra một cách mượt, đồng bộ thời gian đóng. Không ép về đầu trang và không làm mất vị trí cuộn có từ trước.
6. Khi bàn phím đã mở, chuyển sang ô nhập khác cũng chỉ cuộn tối thiểu nếu ô mới bị che. Nhập ghi chú nhiều dòng phải nhìn thấy dòng đang nhập.

### Lưu ý triển khai

- Chỉ có một nơi điều phối cuộn; tránh native tự pan rồi JavaScript lại scrollIntoView thêm lần nữa.
- Dùng hình học bàn phím/visual viewport, tính cả safe area và thanh phụ kiện. Không dùng chiều cao bàn phím cố định hoặc luôn căn giữa ô focus.
- Ưu tiên thời gian bắt đầu, duration và curve của bàn phím native. Trừ độ trễ truyền sự kiện native → WebView để hai chuyển động không bị lệch nhịp.
- Giữ header/footer trong shell ổn định, thêm khoảng trống cần thiết vào đúng vùng cuộn. Không bỏ padding ngay lúc blur khiến scrollTop bị clamp đột ngột.
- iOS: tránh WKWebView tự căn giữa ô đang đủ chỗ; vẫn giữ thao tác đặt caret, chọn text và kéo cuộn.
- Android: resize/IME inset không được đẩy toàn bộ footer lên; bàn phím phủ shell và bộ điều phối cuộn xử lý ô bị che.
- Giảm chuyển động áp dụng cho animation trang trí; thao tác giữ ô nhập nhìn thấy vẫn phải đúng.

## 4. Focus, chạm và điều hướng

- Bấm nhanh nhiều lần vào nút giới thiệu/tutorial không làm zoom màn hình. Chặn zoom trên các nút liên quan, không vô hiệu hóa thao tác nhập/chọn text cần thiết.
- Menu hành động chỉ mở một menu mỗi lần; chọn item hoặc bấm ra ngoài thì đóng. Có phản hồi nhấn rõ, không để nền hover/select kẹt sau khi vuốt.
- Chuyển tab không nháy; tiêu đề, nút Thêm và thẻ tổng giữ kích thước/vị trí nhất quán.
- Vuốt từ cạnh trái chỉ có ở màn hình có nút Back. Đích đến và vị trí cuộn giống bấm Back.
- Back tương tác: màn hiện tại và màn trước di chuyển theo ngón tay; nhả thì hoàn tất hoặc trở lại mượt, không nhảy khung cuối.
- Lúc mở app, nhận và áp dụng safe area native trước khi bỏ lớp khởi động; không hiện footer sát mép đáy rồi mới đẩy lên. Chờ kết quả hình học thật, không thêm delay cố định.
- Không hiện màn trung gian sai khi mở app; chỉ bỏ lớp khởi động khi đã sẵn sàng đúng màn mặc định/welcome.

## 5. Chi tiết riêng của Pocketly

- Các nút **Xem tất cả** dùng chữ chính đậm có gạch chân, màu trắng ở tối và màu tối ở sáng; không nền.

- Trang chủ có nút **Tháng này** bên phải cụm chọn tháng; bấm để trở về tháng hiện tại. Dạng nút chữ chính đậm có gạch chân, nền trong suốt và không viền.

- Trong Báo cáo, ô Xem theo và các ô chọn ngày/tháng/quý/năm cùng chiều cao **36 px**, căn giữa nội dung. Nút về kỳ hiện tại (Hôm nay/Tuần này/Tháng này/Quý này/Năm này) dùng chữ chính đậm, có gạch chân; màu trắng ở giao diện tối và màu tối ở giao diện sáng; nền trong suốt, không viền.

- “Ẩn số tiền khi mở app” chỉ ẩn **Số dư tổng** ở Trang chủ và **Tổng tài sản** ở Tài khoản. Các khoản thu/chi, số dư từng tài khoản, sổ tiết kiệm và báo cáo vẫn hiện.
- Nút mắt trên hai thẻ tổng cũng chỉ thay đổi số tổng.
- Số dư ban đầu tài khoản và tiền gửi tiết kiệm dùng màu thu nhập. Ô tiền vay/nợ và ngân sách dùng chữ chính đen ở sáng, trắng ở tối.
- Tutorial tô sáng đúng control hiện tại. Nếu bước cần mở form thì phải mở được form trước khi hướng dẫn ô nhập; không trỏ vào selector nút cũ đã bỏ.
- Hướng dẫn scan/giọng nói giới thiệu nút và cách kiểm tra kết quả, không tự bật camera/micro hay lưu giao dịch. Chỉ hiện bước scan nếu nền tảng có nút đó.

## 6. Kiểm tra khi áp dụng

- Thử cả sáng/tối, chữ dài và màn nhỏ. Popup ở đúng vị trí ngay frame đầu, không có vùng trắng hoặc icon bị kéo méo.
- Popup: mở, vuốt ngắn, vuốt đóng, hủy gesture, nút X, bấm ngoài, cuộn nội dung và nhập text. Kiểm tra micro/camera đã dừng khi đóng.
- Bàn phím: ô ở đầu/giữa/cuối form, ghi chú nhiều dòng, chuyển focus, đóng bằng Done/Back/gesture, mở lại. Kiểm tra ô đủ chỗ không cuộn, ô thấp không bị che.
- Kiểm tra trên iPhone và Android thật trước khi kết luận hành vi bàn phím native đã đạt. WebView/mô phỏng chỉ kiểm chứng được một phần.
- Bật Giảm chuyển động; kiểm tra thao tác vẫn hoạt động. Kiểm tra khả năng dùng bàn phím và nhãn trợ năng.

## 7. Mã tham chiếu trong Pocketly

Các đường dẫn dưới đây giúp tìm triển khai, không phải danh sách file cần chép nguyên sang dự án khác:

- `dist/style.css`: token sáng/tối, `voice-sheet-enter`, vị trí và thanh kéo popup.
- `dist/voice-entry.js`: `bindVoiceSheetSwipe`, đóng popup và vòng đời micro.
- `dist/input-focus.js`: điều phối cuộn theo bàn phím, focus bằng chạm và chặn double tap ở tutorial.
- `android/app/src/main/java/com/cuteapp/pocketly/MainActivity.java`: IME/system inset và sự kiện khung bàn phím.
- `ios/App/App/ReceiptImportPlugin.swift`: tìm `pocketly:keyboard-frame` và phần tích hợp bàn phím iOS.
- `dist/app.js`, `dist/index.html`: lựa chọn giao diện, theo hệ thống, màu khởi động và thẻ tổng.
- `dist/tutorials.js`: hướng dẫn tương tác và mục tiêu được tô sáng.

Khi dùng Flutter/React Native/native UI, tái hiện hành vi bằng thành phần tương ứng của nền tảng, không sao chép giải pháp WebView một cách máy móc.
