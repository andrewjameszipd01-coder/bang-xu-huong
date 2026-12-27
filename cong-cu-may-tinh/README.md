# Công cụ quét trên máy tính (10 giờ sáng mỗi ngày)

Công cụ này chạy trên máy Windows của chủ trang. Mỗi sáng lúc 10 giờ nó mở một trình duyệt riêng mà bạn đã tự đăng nhập, xem trang tìm kiếm của Douyin, Xiaohongshu, YouTube, X, đọc Google Trends, rồi nhờ Claude Code trên máy viết `du-lieu/moi.json` theo `CAP-NHAT.md` và đẩy lên nhánh `claude/may-tinh`. GitHub tự kiểm, gộp vào trang và lưu lịch sử. Không xóa gì cũ.

## Công cụ làm gì và không làm gì
- Chỉ xem và tìm. Không thích, bình luận, theo dõi, lưu, nhắn tin, không đổi cài đặt.
- Mỗi nền tảng nhiều nhất 4 trang tìm kiếm và vài trang video (Douyin 8, Xiaohongshu 6, YouTube 8), nghỉ 7 đến 16 giây giữa hai trang. Cả lượt mất khoảng 20 đến 30 phút.
- Gặp captcha, cảnh báo hay đòi xác minh: dừng nền tảng đó, không tìm cách vượt qua, mở nhật ký cho bạn xem.
- Video đã có trong kho thì bỏ qua (kể cả video lượt quét trên mây lúc sáng sớm đã thêm).
- Video phải có bằng chứng có người nói (phụ đề tự động của YouTube, chữ tóm tắt chương hoặc phụ đề của Douyin). Không có thì bỏ, nên Xiaohongshu thường ít video được nhận.
- Số liệu luôn chép từ trang. Sau bước viết, công cụ tự đối chiếu: mục nào không có trong dữ liệu quét được thì bỏ, số nào khác thì thay bằng số thật.
- Hồ sơ trình duyệt (chứa đăng nhập), dữ liệu thô và nhật ký nằm ở `C:\Users\<tên bạn>\bang-xu-huong-rieng\`, ngoài kho, vì kho này công khai.

## Cài một lần
Cần: Windows, [Node.js bản LTS](https://nodejs.org), [Git for Windows](https://git-scm.com/download/win), Claude Code đã đăng nhập trên máy (gõ `claude` trong PowerShell thấy chạy là được).

1. Tải kho vào một thư mục chỉ dành cho công cụ (đừng sửa tay trong thư mục này, công cụ ghi đè mỗi sáng):
   ```
   git clone https://github.com/andrewjameszipd01-coder/bang-xu-huong C:\bang-xu-huong-may
   cd C:\bang-xu-huong-may\cong-cu-may-tinh
   npm install
   ```
2. Đăng nhập các nền tảng trong trình duyệt riêng của công cụ:
   ```
   node dang-nhap.js
   ```
   Cửa sổ mở 4 trang. Bạn tự đăng nhập Douyin, Xiaohongshu, X, YouTube (mật khẩu chỉ bạn gõ), xong thì đóng cửa sổ.
3. Chạy thử, không đẩy lên GitHub:
   ```
   node chay.js --khong-day
   ```
   Xong sẽ in đường dẫn nhật ký. Mở `du-lieu\moi.json` trong thư mục kho để xem kết quả.
4. Chạy thật lần đầu để đăng nhập GitHub:
   ```
   node chay.js
   ```
   Lần đẩy đầu tiên, Git hiện cửa sổ đăng nhập GitHub. Đăng nhập tài khoản có quyền ghi vào kho (andrewjameszipd01-coder hoặc JamesDandrew). Git tự nhớ, không cần đưa mật khẩu hay khóa cho ai.
5. Đặt lịch 10 giờ sáng:
   ```
   powershell -ExecutionPolicy Bypass -File cai-lich.ps1
   ```
   Lịch dùng giờ của máy (để múi giờ Việt Nam). Máy cần bật và đã đăng nhập Windows lúc 10 giờ; nếu máy tắt, công cụ chạy ngay khi bạn mở máy.

## Hằng ngày
- Không cần làm gì. Có vấn đề (xác minh, hết đăng nhập, không đẩy được) thì Notepad tự mở nhật ký.
- Hết đăng nhập một nền tảng: chạy lại `node dang-nhap.js`.
- Chạy tay bất cứ lúc nào: nhấp đúp `chay.cmd`.
- Gỡ lịch: `Unregister-ScheduledTask -TaskName 'Bang xu huong 10h' -Confirm:$false`

## Đổi cấu hình
Chép `cau-hinh-mac-dinh.json` sang `C:\Users\<tên bạn>\bang-xu-huong-rieng\cau-hinh.json`, giữ những dòng muốn đổi:
- `tuKhoa`: từ khóa tìm của từng nền tảng.
- `nenTang`: bỏ tên nền tảng khỏi danh sách để tạm ngừng nền tảng đó.
- `thuMucDrive`: thư mục Google Drive trên máy (cần Google Drive for desktop), ví dụ `G:\\My Drive\\DATA`. Có thì sau mỗi lần đẩy, công cụ chép tệp ngày sang đó, tên `trend-on-lap-YYYY-MM-DD-HHmm.json`, không ghi đè tệp cũ.
