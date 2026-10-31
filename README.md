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

- Đơn / đôi; vòng tròn, loại trực tiếp, vòng bảng + loại trực tiếp.
- Vòng tròn: sau khi hoàn tất tất cả trận, Lịch đấu có hai lựa chọn độc lập **Thêm chung kết** (hạng 1–2) và **Thêm tranh hạng 3–4** (hạng 3–4, cần ít nhất 4 đội). Có thể không thêm trận nào. Không tự tạo trận tranh huy chương.
- Tỷ số: nút **Thêm ván** chuyển riêng trận đang nhập sang best-of-3; thêm ván thứ ba khi hòa 1–1, tối đa 3 ván. Nút **Bớt ván cuối** cho phép quay về trận một ván. Số ván mặc định của nội dung không thay đổi. Quy tắc của từng trận được lưu cùng JSON.
- Sửa vòng tròn cập nhật hai đội của các trận huy chương chưa có tỷ số; khóa sửa khi một trận huy chương đã có kết quả. Bản sao lưu dùng thể thức `roundrobin_medals` cũ được chuyển sang vòng tròn, giữ nguyên trận và kết quả.
- Hạt giống tách bảng / nhánh, miễn vòng đầu, tranh hạng ba.
- Một ván hoặc best-of-3, mặc định theo nội dung và có thể đổi riêng từng trận. Thắng ở 11, cách 2, trần 15.
- Xếp hạng theo số trận thắng, đối đầu trong nhóm bằng điểm, hiệu số, tổng điểm ghi được.
- Tự tạo vòng loại trực tiếp sau khi hoàn thành vòng bảng.
- Khóa bốc thăm và danh sách đội sau khi có tỷ số; chặn sửa trận khi trận phụ thuộc đã có kết quả.
- Lưu localStorage, xuất / nhập JSON, giao diện sáng / tối, dùng trên điện thoại.

Dữ liệu chỉ có trên trình duyệt đang dùng; chưa đồng bộ giữa thiết bị. Đổi tên miền, xóa dữ liệu trình duyệt hoặc dùng cửa sổ riêng tư có thể làm mất dữ liệu; cần sao lưu JSON. Nếu mọi tiêu chí xếp hạng đều hòa, giao diện dùng tên đội để hiển thị; BTC cần phân định trước khi ghi kết quả trận cuối vòng bảng. Bản đầu không quản lý sân, giờ, thanh toán hay đăng ký online.
