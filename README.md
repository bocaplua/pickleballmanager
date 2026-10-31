# Rally — Quản lý giải Pickleball

Web app tiếng Việt theo `../pickleball-app-spec.md`. Không cần cài thư viện. Mã ứng dụng nằm trong `dist/`; `engine.js` chứa luật thi đấu và `app.js` chứa giao diện.

## Chạy trên máy

```sh
cd pickleball-manager
npm run dev
```

Mở http://localhost:4173. Chạy kiểm tra logic bằng `npm test`.

Lần mở đầu có giải mẫu được ghi nhãn rõ. Chọn **Tạo giải mới** để bắt đầu với dữ liệu trống, thêm nội dung, thêm đội rồi bốc thăm. Chọn **Sao lưu** để xuất JSON; **Nhập JSON** để khôi phục.

## Phạm vi

- Đơn / đôi; vòng tròn, vòng tròn + tranh huy chương, loại trực tiếp, vòng bảng + loại trực tiếp.
- Vòng tròn + tranh huy chương: ít nhất 4 đội, đánh vòng tròn một lượt; hạng 1–2 vào chung kết, hạng 3–4 tranh ba. Không có bán kết. Tự tạo hai trận khi hoàn tất vòng tròn; hiển thị hạng 1–4 sau khi cả hai trận kết thúc. Sửa kết quả vòng tròn sẽ tính lại suất vào hai trận nếu chưa nhập tỷ số trận huy chương; khóa sửa khi một trong hai trận đã có kết quả.
- Hạt giống tách bảng / nhánh, miễn vòng đầu, tranh hạng ba.
- Một ván hoặc best-of-3 theo nội dung. Thắng ở 11, cách 2, trần 15.
- Xếp hạng theo số trận thắng, đối đầu trong nhóm bằng điểm, hiệu số, tổng điểm ghi được.
- Tự tạo vòng loại trực tiếp sau khi hoàn thành vòng bảng.
- Khóa bốc thăm và danh sách đội sau khi có tỷ số; chặn sửa trận khi trận phụ thuộc đã có kết quả.
- Lưu localStorage, xuất / nhập JSON, giao diện sáng / tối, dùng trên điện thoại.

Dữ liệu chỉ có trên trình duyệt đang dùng; chưa đồng bộ giữa thiết bị. Đổi tên miền, xóa dữ liệu trình duyệt hoặc dùng cửa sổ riêng tư có thể làm mất dữ liệu; cần sao lưu JSON. Nếu mọi tiêu chí xếp hạng đều hòa, giao diện dùng tên đội để hiển thị; BTC cần phân định trước khi ghi kết quả trận cuối vòng bảng. Bản đầu không quản lý sân, giờ, thanh toán hay đăng ký online.
