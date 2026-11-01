# Ứng dụng quản lý giải đấu Pickleball

Tài liệu mô tả yêu cầu và thiết kế trước khi xây dựng. Hình thức: web app một trang, mở bằng link, dùng được trên điện thoại, dữ liệu lưu trên trình duyệt.

## 1. Mục tiêu

Giúp ban tổ chức tạo và điều hành một giải pickleball từ lúc đăng ký đội đến lúc có nhà vô địch, không cần bảng tính hay giấy bút.

## 2. Nội dung thi đấu

Một giải có thể gồm nhiều nội dung chạy song song:

- Đôi nam
- Đôi nữ
- Đôi nam nữ
- Đơn nam
- Đơn nữ

Mỗi nội dung có danh sách đội, thể thức, bảng đấu và bảng xếp hạng riêng. Ban tổ chức tự thêm hoặc bỏ nội dung.

## 3. Thể thức thi đấu

Mỗi nội dung chọn một trong ba thể thức khi tạo:

1. **Vòng tròn**: mọi đội gặp nhau một lần, xếp hạng theo điểm.
2. **Loại trực tiếp**: thua là bị loại, có nhánh đấu và trận tranh hạng ba giữa hai đội thua bán kết. Nếu số đội không phải lũy thừa của 2, các hạt giống mạnh nhất được miễn vòng đầu.
3. **Vòng tròn + loại trực tiếp**: chia bảng đấu vòng tròn, các đội đứng đầu mỗi bảng vào vòng knock-out.

**Tùy chọn sau vòng tròn**: khi tất cả trận vòng tròn kết thúc, màn hình Trận đấu cho phép BTC thêm riêng **Chung kết** (hạng 1 gặp hạng 2), **Tranh hạng 3–4** (hạng 3 gặp hạng 4, cần ít nhất 4 đội), hoặc giữ nguyên bảng xếp hạng. Không tự tạo hai trận này và không tách thành thể thức riêng. Khi đã thêm trận, thứ hạng tương ứng được quyết định bởi kết quả trận đó.

## 4. Tính năng

### 4.1 Quản lý đội và vận động viên

- Thêm, sửa, xóa đội. Mỗi đội có tên, 1 hoặc 2 vận động viên tùy nội dung.
- Mỗi vận động viên có tên và trình độ (thang DUPR hoặc nhóm tự đặt, ví dụ 3.0 / 3.5 / 4.0).
- Gắn đội vào một nội dung. Cảnh báo khi một người đăng ký trùng nội dung.
- Đánh dấu hạt giống.

### 4.2 Bốc thăm và lịch đấu

- Bốc thăm ngẫu nhiên có xét hạt giống, tránh các hạt giống rơi vào cùng bảng.
- Tự chia bảng theo số đội (ví dụ 4 hoặc 5 đội mỗi bảng).
- Tự tạo toàn bộ trận đấu theo thể thức đã chọn, gồm trận tranh hạng ba.
- Trận đấu chỉ liệt kê trận theo vòng, chưa quản lý sân và giờ.
- Bốc thăm lại khi chưa có trận nào được nhập tỷ số.

### 4.3 Nhập tỷ số và xếp hạng

- Nhập tỷ số từng ván. Hỗ trợ trận một ván hoặc best-of-3. Trong hộp nhập tỷ số có nút Thêm ván (tối đa 3) và Bớt ván cuối; cấu hình số ván được lưu riêng cho từng trận, nên chung kết và tranh hạng 3–4 có thể đánh best-of-3 dù vòng tròn chỉ đánh một ván.
- Kiểm tra tỷ số theo luật của giải: thắng khi đạt 11 điểm và hơn đối thủ ít nhất 2 điểm. Mức trần là 15, nghĩa là khi hòa 14-14 thì ai ghi điểm tiếp theo thắng với tỷ số 15-14. Các tỷ số hợp lệ: 11-0 đến 11-9, 12-10, 13-11, 14-12, 15-13 và 15-14.
- Bảng xếp hạng vòng tròn tự cập nhật. Thứ tự xếp hạng:
  1. Số trận thắng
  2. Đối đầu trực tiếp
  3. Hiệu số điểm
  4. Tổng điểm ghi được
- Nhánh loại trực tiếp tự đưa đội thắng sang vòng sau, và đưa hai đội thua bán kết vào trận tranh hạng ba.
- Hiển thị hạng nhất, nhì, ba khi chung kết và tranh hạng ba kết thúc.

## 5. Màn hình

| Màn hình | Nội dung |
|---|---|
| Tổng quan | Danh sách nhiều giải, tìm kiếm, lọc trạng thái, tạo và mở từng giải |
| Giải đang chọn | Tên giải, ngày, số đội, số trận đã đấu, trận sắp diễn ra |
| Đội & VĐV | Danh sách, thêm sửa xóa, chọn hạt giống |
| Bốc thăm | Chọn thể thức, chia bảng, xem kết quả bốc thăm |
| Trận đấu | Danh sách trận theo vòng, lọc nội dung/trạng thái, nhập và sửa tỷ số |
| Tỷ số | Nhập kết quả từng trận |
| Xếp hạng | Bảng điểm vòng tròn và nhánh đấu |

## 6. Dữ liệu

- Giải: tên, ngày, địa điểm, luật tính điểm (thắng ở 11, cách 2, trần 15).
- Nội dung: tên, thể thức, danh sách đội, danh sách bảng.
- Đội: tên, vận động viên, hạt giống.
- Trận: nội dung, vòng, hai đội, tỷ số từng ván, trạng thái.
- Dữ liệu lưu ở trình duyệt. Có nút xuất và nhập file JSON để sao lưu hoặc chuyển máy.

## 7. Yêu cầu giao diện

- Dùng tốt trên điện thoại, vì ban tổ chức thường nhập tỷ số ngay tại sân.
- Nút nhập tỷ số lớn, thao tác ít bước.
- Có chế độ sáng và tối.
- Bảng đấu và nhánh đấu cuộn ngang trong khung riêng, không làm tràn trang.

## 8. Ngoài phạm vi bản đầu

- Nhiều người cùng cập nhật dữ liệu từ nhiều máy.
- Đăng ký trực tuyến cho vận động viên.
- Thu phí, thanh toán.
- Quản lý sân và giờ thi đấu (có thể thêm sau).
- Đồng bộ điểm DUPR.

## 9. Các bước thực hiện

1. Mô hình dữ liệu và logic: chia bảng, tạo lịch, xếp hạng, nhánh đấu.
2. Giao diện quản lý đội và nội dung.
3. Giao diện bốc thăm, lịch đấu, nhập tỷ số.
4. Bảng xếp hạng và nhánh đấu.
5. Xuất, nhập dữ liệu, kiểm tra trên điện thoại.

## 10. Đã chốt

- Luật điểm mặc định: thắng ở 11, cách biệt 2, trần 15.
- Chưa quản lý sân và giờ.
- Có trận tranh hạng ba.

## 11. Còn cần chốt

- Mặc định mỗi trận một ván hay best-of-3? (Hiện cho chọn theo từng nội dung hoặc từng vòng.)

## 12. Cập nhật đa môn và cấu hình luật

- Ba môn hiện hỗ trợ: pickleball, cầu lông, bóng bàn; tổ chức theo trận/ván, đánh đơn hoặc đôi, dùng cả ba thể thức hiện có.
- Khi tạo giải, chọn môn để điền luật mặc định. Có thể chỉnh điểm thắng mỗi ván, cách biệt tối thiểu, trần (để trống = không trần), số ván tối đa (1, 3, 5, 7, 9), số VĐV mỗi đội (1–20), cho hòa vòng tròn và điểm XH thắng/hòa/thua.
- Mỗi nội dung nhận bản sao luật giải lúc tạo; có thể chỉnh độc lập. Khi đã có đội thì khóa số VĐV mỗi đội; khi có tỷ số thì khóa toàn bộ luật của nội dung. Giải đã có tỷ số thì khóa môn và luật mặc định.
- Chọn số ván riêng từng trận. Nhập tỷ số kiểm tra theo luật nội dung; bảng XH dùng điểm trận và thống kê hòa; loại trực tiếp luôn có đội thắng.
- Nếu BTC bật hòa: ván hòa tại đúng mốc điểm thắng, trận hòa khi số ván thắng bằng nhau sau đủ số ván tối đa. Cả ba bộ mẫu đều mặc định không hòa.
- JSON v2 lưu bản sao cấu hình; tự chuyển JSON v1 sang luật pickleball cũ, giữ nguyên đội, hạt giống, lịch và tỷ số.
- Cấu trúc chi tiết và nguồn tham khảo: `docs/sport-rules.md`.

### Quản lý nhiều giải

Mỗi giải có đội, luật, trận và kết quả riêng. Tạo giải mới không ghi đè giải cũ. Tổng quan xuất JSON toàn bộ danh sách; trong giải xuất riêng. Nhập mặc định sao chép khi trùng ID, có lựa chọn cập nhật rõ ràng. Khóa `rally-library-v1` đọc chuyển dữ liệu `rally-v1` cũ và giữ lại khóa cũ. Có kiểm tra xung đột ghi từ tab khác. Chưa đồng bộ giữa thiết bị.
