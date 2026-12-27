// Chạy một lần: node dang-nhap.js
// Mở hồ sơ riêng của công cụ với 4 trang. Bạn tự đăng nhập từng trang (mật khẩu chỉ bạn gõ), xong thì đóng cửa sổ.
const { moTrinhDuyet } = require('./trinh-duyet.js');
const { HO_SO } = require('./chung.js');
(async () => {
  const ctx = await moTrinhDuyet();
  const trang = ['https://www.douyin.com/', 'https://www.xiaohongshu.com/explore', 'https://x.com/login', 'https://accounts.google.com/ServiceLogin?service=youtube&continue=https://www.youtube.com/'];
  const dau = ctx.pages()[0] || await ctx.newPage();
  await dau.goto(trang[0]).catch(() => {});
  for (const u of trang.slice(1)) { const p = await ctx.newPage(); await p.goto(u).catch(() => {}); }
  console.log('Hồ sơ trình duyệt của công cụ: ' + HO_SO);
  console.log('Đăng nhập Douyin, Xiaohongshu, X và YouTube trong cửa sổ vừa mở. Đăng nhập xong hết thì đóng cửa sổ trình duyệt.');
  await new Promise(r => ctx.on('close', r));
  console.log('Đã lưu. Từ giờ công cụ dùng các đăng nhập này mỗi sáng.');
})();
