# Cấu hình luật môn

`dist/sport-rules.js` cung cấp `SPORTS`, `preset`, `validateRules` và `rulesFor`. `engine.js` không gắn điểm số với tên môn; kiểm tra ván, kết quả trận, điểm xếp hạng và số VĐV đều đọc cấu hình. Không đưa tennis, bóng đá, bóng rổ hay bóng chuyền vào danh sách: game/set/tie-break, thời gian, hiệp phụ hoặc điểm ván quyết định cần mô hình riêng.

## Bộ mẫu

| Môn | Điểm thắng | Cách biệt | Trần | Số ván tối đa | VĐV/đội mặc định |
|---|---:|---:|---:|---:|---:|
| Pickleball phong trào | 11 | 2 | 15 | 1 | 2 |
| Cầu lông, mẫu 21 điểm | 21 | 2 | 30 | 3 | 2 |
| Bóng bàn, mẫu best-of-5 | 11 | 2 | Không | 5 | 1 |

Các mẫu đều không cho hòa; điểm XH mặc định thắng/hòa/thua là 1/0/0 để tương thích ứng dụng cũ. Điểm XH là lựa chọn của giải phong trào, không tuyên bố là quy định thi đấu quốc tế. Pickleball giữ nguyên điều lệ 11/cách 2/trần 15 do người dùng chốt. Số VĐV và số ván của cầu lông/bóng bàn là điểm khởi đầu có thể chỉnh, không giới hạn môn vào đánh đơn hoặc đánh đôi.

Nguồn kiểm tra ngày 31/10/2026:

- [Badminton BC — The Laws of Badminton](https://www.badmintonbc.com/page/2888/The-Laws-of-Badminton): 21 điểm, cách 2, 30th point tại 29–29, best-of-3. App đặt nhãn “mẫu 21 điểm”, không tự thay điều lệ của giải theo thời gian.
- [USA Table Tennis — Rules of Table Tennis](https://www.usatt.org/rules-of-table-tennis) và [ITTF — Laws of Table Tennis](https://db.ittf.com/sites/default/files/public/2023-06/2023_ITTF_Statutes_tracked_changes_version.pdf): ván 11 điểm, khi 10–10 phải hơn 2; số ván trận là số lẻ. Mẫu best-of-5 trong app là lựa chọn tổ chức giải.

## Snapshot trong dữ liệu

```json
{
  "targetPoints": 21,
  "winBy": 2,
  "cap": 30,
  "bestOf": 3,
  "teamSize": 2,
  "allowDraw": false,
  "ranking": { "win": 1, "draw": 0, "loss": 0 }
}
```

Giải có `sport` và `rules`; mỗi nội dung có bản sao `rules`. Không sửa trực tiếp bộ mẫu. Nội dung mới sao chép mặc định của giải; chỉnh mặc định không ghi đè các nội dung hiện có. `category.bestOf` và `category.type` được giữ tương thích, cập nhật cùng `rules.bestOf` / `rules.teamSize`; `type` là `single`, `double` hoặc `team`.

`match.bestOf` chỉ ghi đè số ván. Một trận vòng tròn một ván có thể nối tiếp chung kết best-of-5. Quyết định thắng khi đạt `floor(bestOf / 2) + 1` ván, không nhập thêm ván sau khi đã có đội thắng. Số ván tối đa hỗ trợ 1, 3, 5, 7, 9. Số VĐV mỗi đội cho phép 1–20 để tùy chỉnh danh sách; điều này không tự bổ sung cơ chế thi đấu liên đội hoặc thay người.

## Điểm, trần và hòa

Không có trần (`cap: null`) thì deuce tiếp tục tới khi đủ cách biệt. Có trần thì tới điểm trần là kết thúc dù chưa đủ cách biệt. Chặn các tỷ số mà ván đáng lẽ đã kết thúc trước đó, ví dụ pickleball 15–12 hoặc cầu lông 30–27.

Các môn mẫu không hòa. Khi BTC tự bật `allowDraw`, quy ước app cho phép ván hòa **chỉ tại đúng `targetPoints`**; sau đủ số ván tối đa, so số ván thắng để quyết định thắng/hòa/thua. Hòa trận chỉ dùng cho vòng tròn/vòng bảng, không cho vòng loại trực tiếp, chung kết hay tranh hạng 3–4. Đây là quy ước tùy chỉnh của app, không phải luật của ba môn mẫu.

Trận hòa lưu `draw: true`, `winner: null`, `loser: null`, trạng thái `done`. Bảng XH tính điểm thắng/hòa/thua trước; đối đầu của nhóm bằng điểm cũng dùng chính thang điểm này, sau đó hiệu số điểm, tổng điểm ghi được, tên đội để hiển thị. BTC cần phân định nếu mọi tiêu chí vẫn bằng nhau trước khi thêm vòng huy chương.

## Khóa và chuyển dữ liệu

- Có đội: không đổi số VĐV mỗi đội trong nội dung.
- Có tỷ số: không đổi luật của nội dung; vẫn sửa tên được.
- Giải có tỷ số: khóa môn và luật mặc định của giải; vẫn sửa tên, ngày, địa điểm.
- Sửa luật nội dung trước khi có tỷ số: xóa lịch/bảng chưa thi đấu để bốc thăm lại.
- JSON v1 tự chuyển v2 với luật pickleball cũ, giữ kết quả, hạt giống, đội, nhánh đấu, số ván riêng. `roundrobin_medals` cũ chuyển về vòng tròn và giữ hai trận đã tạo.
- JSON v2 kiểm tra cấu hình, số VĐV, kết quả từng trận và quyền hòa theo giai đoạn trước khi nhận dữ liệu. Danh sách giải dùng `rally-library-v1`; đọc và chuyển dữ liệu `rally-v1` cũ khi chưa có danh sách, giữ nguyên khóa cũ. Mỗi giải vẫn dùng schema v2.
