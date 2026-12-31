# Nhật ký thay đổi quy trình và mã

Mỗi lần đổi quy trình hoặc mã, thêm một dòng lên đầu: ngày, nơi sửa (mây / desktop / Antigravity), đổi gì, PR. Phiên nào cũng đọc tệp này trước khi làm.

- 2026-12-31, mây (chủ trang chọn cả ba đề xuất): thêm `dem.js` (đếm nhanh, chỉ đọc; `--luu`/`--so` so số trước và sau khi đẩy, `--thieu-bia` liệt kê ảnh bìa cần bù); lượt "Quét có đăng nhập" 7 giờ đẩy tin và Google Trends sáng đó trước tiên; chỉ bù ảnh bìa video còn trong 7 ngày. Sửa `CAP-NHAT.md`, `GIAO-THUC-ANTIGRAVITY.md`, `CLAUDE.md`, `AGENTS.md`.
- 2026-12-31, mây: đồng bộ luật với phần Antigravity đã làm: ghi cách quét và dạng tệp của Instagram/Threads/Facebook (`ighot`, `thhot`, `fbhot`, nhóm `nhomMxh`) vào `CAP-NHAT.md` và `GIAO-THUC-ANTIGRAVITY.md`; đếm trước/sau gồm cả ba mạng này; viết lại mục A theo số trong kho (7 chủ đề mới, 109 ảnh bìa XHS còn thiếu, X chưa đủ mức tối thiểu); ghi chú lượt 6:44 không đẩy được; `CLAUDE.md`/`AGENTS.md` ghi quyền gộp PR của chủ trang. Dữ liệu: dựng lại tin và Google Trends sáng 31/12 từ `thu-thap`.
- 2026-12-30, Antigravity: luôn hiện bộ lọc `Nền tảng` & `Vùng` khi chủ đề có video (`app.js`); bật lại Instagram (`ighot`), Threads (`thhot`) và thêm Facebook (`fbhot`) cộng dồn 7 ngày + Top 10 (`gop.js`, `luu-ngay.js`, `kiem-moi.js`, `app.js`, `kieu.js`, `style.css`, `index.html`, `chu-de-tin-hot.json`); cập nhật mục A `GIAO-THUC-ANTIGRAVITY.md` (nhánh `claude/nang-cap-web-fb-ig-threads`, PR #15, đã gộp 30/12).
- 2026-12-30, mây: thêm 7 chủ đề lớn 9–15 (Sức khỏe & Y học … Chinh phục giới hạn con người) cùng chủ đề nhỏ, biểu tượng, câu tìm YouTube trong `thu-thap.py`; viết lại `GIAO-THUC-ANTIGRAVITY.md` thành tài liệu bàn giao đầy đủ, có mục "Việc đang dở".
- 2026-12-30, mây: luật chung `CLAUDE.md`/`AGENTS.md` cho mọi phiên; nhật ký này; `kho-x.js` gom bài X 50 ngày để lưu lên Drive; `CAP-NHAT.md` thêm bước 0, mức tối thiểu, ảnh bìa, đếm trước/sau, cải tiến liên tục.
- 2026-12-30, mây: ảnh bìa ghi thêm qua `bia/` + `"bia"` trong `moi.json`; X cộng dồn, trang hiện bài trong 7 ngày, chia nhóm 24 giờ / 1–3 ngày / 3–7 ngày (PR #12).
- 2026-12-30, mây: mục "Quét nhanh" trong `CAP-NHAT.md`; `kiem-trung.js` nhận danh sách mã (PR #11).
- 2026-12-28, desktop: commit "Cập nhật bảng xu hướng" đẩy thẳng lên main (bộ lọc bên trái kiểu FastMoss, ẩn chủ đề con rỗng, xếp video tin hot vào chủ đề).
- 2026-12-28, mây: giao thức Antigravity + `kiem-trung.js` (PR #10); 8 chủ đề lớn (PR #8, #9); top 10 + lưu trữ ghi thêm (PR #2).
