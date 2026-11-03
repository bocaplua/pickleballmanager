# Tennis và Padel — Tourney 1.4.0

## Phạm vi

Hai môn mới dùng chung quản lý giải, nội dung, đội/VĐV, hạt giống, bốc thăm, vòng tròn, vòng bảng, loại trực tiếp và tranh huy chương. TYPTI chưa có preset vì cần chốt thể thức The Stakes.

Ứng dụng nhập **kết quả set đã kết thúc**, không phải bảng bấm điểm trực tiếp 0–15–30–40 từng rally. Luật Advantage / No-Ad / Star Point được lưu trong điều lệ và hiển thị để người tổ chức áp dụng tại sân. Không có cơ chế theo dõi người giao bóng hoặc tự xử lý từng lượt deuce trong bản này.

## Mặc định và tùy chọn

- Tennis: 1 VĐV mỗi bên, thắng 2/3 set, set 6 game, tie-break 7 điểm ở 6–6, Advantage.
- Padel: 2 VĐV mỗi bên, thắng 2/3 set, set 6 game, tie-break 7 điểm ở 6–6, Star Point; có thể chọn Advantage hoặc No-Ad / Golden Point theo điều lệ.
- Tùy chỉnh set ngắn 4 game, tie-break 7/10 điểm, 1/3/5 set tối đa.
- Set quyết định: như các set khác hoặc thay bằng match tie-break 10 điểm, cách biệt 2. Chỉ thay khi best-of lớn hơn 1 và hai bên đã hòa số set trước set cuối.
- Mẫu luật là cấu hình tổ chức, không khẳng định mọi giải chính thức cho phép mọi tổ hợp tùy chọn này.

## Tỷ số

- Set 6 game: 6–0 đến 6–4, 7–5 và 7–6; đối xứng khi bên B thắng.
- Set 4 game: 4–0 đến 4–2, 5–3 và 5–4.
- Set thắng tie-break được ghi bằng số game (7–6 hoặc 5–4). Không lưu riêng điểm tie-break bên trong set, ví dụ 7–6(7–3).
- Match tie-break thay set cuối được nhập bằng điểm (10–8, 12–10…), có nhãn MTB; không trộn thành game khi xếp hạng.
- Không cho hòa, không nhập set chưa hoàn tất hoặc set sau khi đã đủ số set thắng.
- Thể thức từng trận vẫn có thể đổi độc lập với mặc định của nội dung.

## Dữ liệu và xếp hạng

Giữ cấu trúc games là mảng cặp số để tái sử dụng xuất/nhập JSON, đồng bộ và nhánh đấu. Ý nghĩa mỗi cặp lấy từ rules.scoring='sets'; set cuối là điểm match tie-break nếu rules.decidingSet='match-tiebreak'. Các bản sao luật có thêm setGames, tieBreakPoints, decidingSet và deuce. Luật cũ không có scoring vẫn là cách tính điểm từng ván trước đây.

Thứ tự xếp hạng cho luật set: điểm trận → đối đầu trong nhóm bằng điểm → hiệu số set → hiệu số game → tổng game thắng → tên đội nếu chưa phân định được. Đây là cách phân hạng của app, ban tổ chức cần kiểm tra với điều lệ giải. Match tie-break thay set cuối tính là 1 set và 1 game thắng, 0 game thua; không cộng 10/12 điểm tie-break vào tổng game.

Không chuyển đổi hay ghi đè tỷ số các giải Pickleball, cầu lông và bóng bàn. Sau khi có kết quả, các khóa sửa luật và sửa kết quả vòng trước vẫn áp dụng. Các thiết bị muốn đọc giải Tennis/Padel cần cập nhật bản hỗ trợ hai môn này.

## Kiểm tra

- npm test: 80 kiểm thử qua, gồm các bài cũ và 9 bài mới cho Tennis/Padel.
- Kiểm tra giao diện 390×844: tạo giải Tennis, tạo nội dung đơn nam, thêm 2 VĐV, bốc thăm, nhập 6–4 / 4–6 / 10–8; chặn 10–9; hiển thị MTB và xếp hạng set/game.
- Tạo giải Padel, kiểm tra mặc định 2 VĐV và Star Point, chọn Golden Point, lưu điều lệ.

## Nguồn đối chiếu

- ITF — Tennis glossary, tie-break và set: https://www.itftennis.com/en/about-us/organisation/tennis-glossary/
- ITF — Rules of Tennis trong ATP 2026 rulebook, match tie-break 10 điểm: https://www.itftennis.com/media/15604/atp-2026-rulebook.pdf
- FIP — Rules of Padel 2026: https://www.padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel-1.pdf
