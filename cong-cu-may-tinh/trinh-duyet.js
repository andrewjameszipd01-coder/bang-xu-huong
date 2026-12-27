// Mở trình duyệt với hồ sơ riêng của công cụ (chủ trang tự đăng nhập một lần bằng dang-nhap.js).
// Dùng Chrome nếu máy có, không thì Edge, cuối cùng là Chromium kèm Playwright.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { RIENG, HO_SO } = require('./chung.js');

async function moTrinhDuyet() {
  const fKenh = path.join(RIENG, 'kenh-trinh-duyet.txt');
  const daChon = fs.existsSync(fKenh) ? fs.readFileSync(fKenh, 'utf8').trim() : '';
  const thu = daChon ? [daChon] : ['chrome', 'msedge', 'chromium'];
  let loi;
  for (const kenh of thu) {
    try {
      const ctx = await chromium.launchPersistentContext(HO_SO, {
        channel: kenh === 'chromium' ? undefined : kenh,
        headless: false, viewport: null, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh',
        args: ['--start-maximized', '--mute-audio'],
      });
      if (!daChon) fs.writeFileSync(fKenh, kenh);
      return ctx;
    } catch (e) { loi = e; }
  }
  throw new Error('Không mở được trình duyệt: ' + (loi && loi.message) + '\nChạy: npx playwright install chromium');
}
module.exports = { moTrinhDuyet };
