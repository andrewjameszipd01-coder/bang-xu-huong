# Luật chung cho mọi phiên làm việc với kho này

Kho này có nhiều nơi cùng sửa: Claude Duet (trên mây), Claude Code trên máy chủ trang (bản desktop), Antigravity. Đọc hết mục này trước khi làm gì. Chi tiết nằm ở `CAP-NHAT.md`. Việc đang dở và bàn giao cho Antigravity: `GIAO-THUC-ANTIGRAVITY.md` mục A.

## Trước khi làm
1. `git fetch` rồi làm từ `origin/main` mới nhất. Không làm tiếp trên bản cũ.
2. Đọc `git log --oneline -15 origin/main` và `NHAT-KY.md` để biết nơi khác vừa đổi gì (nhất là bản desktop). Đổi của người khác thì giữ, không ghi đè.

## Dữ liệu: chỉ ghi thêm
- Dữ liệu mới chỉ ghi vào `du-lieu/moi.json`, đẩy lên nhánh `claude/noi-dung-moi` (Antigravity: `claude/antigravity`). GitHub tự gộp vào trang.
- Không sửa, không xóa `du-lieu/cong-don.json`, `du-lieu/lich-su/`, `du-lieu/thu-thap/`, `bia/` có sẵn. Không ghi đè, không xóa dữ liệu cũ.
- Đếm số mục trước và sau mỗi lần đẩy (video, bài X, Instagram, Threads, Facebook, tin, ảnh bìa trong `cong-don.json` và tệp lịch sử ngày): `node dem.js --luu` trước, `node dem.js --so` sau. Số sau không được nhỏ hơn số trước.
- Chạy `node kiem-trung.js` và `node kiem-moi.js` tới khi "Đạt" rồi mới đẩy. Không bịa số liệu (không biết thì `null`).

## Mã nguồn
- Sửa mã trên nhánh `claude/<việc>` riêng, mở pull request. Không đẩy thẳng lên `main`. Chủ trang đã cho phép gộp pull request đổi mã hoặc luật trang mà chủ trang yêu cầu, sau khi sửa xong; đổi quy trình chưa được yêu cầu thì để chủ trang chọn.
- Mỗi thay đổi quy trình hoặc mã: ghi một dòng vào `NHAT-KY.md` (ngày, nơi sửa, đổi gì, PR số mấy).

## Quét
- Mức tối thiểu mỗi ngày, ảnh bìa, X giữ 50 ngày trên Drive, cách quét nhanh: xem `CAP-NHAT.md`.
- Trên tài khoản của chủ trang chỉ xem và tìm. Gặp captcha hay xác minh thì dừng nền tảng đó. Không tự đăng nhập, không hỏi mật khẩu.
- Kho công khai: không đưa email, khóa, link riêng vào tệp.
