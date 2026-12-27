// Phần dùng chung cho công cụ quét trên máy của chủ trang.
// Thư mục riêng (hồ sơ trình duyệt có đăng nhập, dữ liệu thô, nhật ký) nằm NGOÀI kho, vì kho này công khai.
const fs = require('fs'), path = require('path'), os = require('os');

const GOC_CONG_CU = __dirname, GOC_KHO = path.resolve(__dirname, '..');
const RIENG = process.env.BXH_RIENG || path.join(os.homedir(), 'bang-xu-huong-rieng');
const HO_SO = path.join(RIENG, 'ho-so-trinh-duyet');
for (const d of [RIENG, path.join(RIENG, 'tho'), path.join(RIENG, 'nhat-ky')]) fs.mkdirSync(d, { recursive: true });

function cauHinh() {
  const md = JSON.parse(fs.readFileSync(path.join(GOC_CONG_CU, 'cau-hinh-mac-dinh.json'), 'utf8'));
  const f = path.join(RIENG, 'cau-hinh.json');
  if (!fs.existsSync(f)) return md;
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  const tk = { ...md.tuKhoa }; for (const k of Object.keys(r.tuKhoa || {})) tk[k] = { ...md.tuKhoa[k], ...r.tuKhoa[k] };
  return { ...md, ...r, tuKhoa: tk, trangVideoToiDa: { ...md.trangVideoToiDa, ...(r.trangVideoToiDa || {}) } };
}

// Giờ Việt Nam, dù máy đặt múi giờ nào.
const gioVN = (t = Date.now()) => new Date(t + 7 * 36e5).toISOString().slice(0, 19) + '+07:00';
const ngayVN = (t = Date.now()) => gioVN(t).slice(0, 10);

const nhatKy = [];
function ghi(...a) { const s = `[${gioVN().slice(11, 19)}] ${a.join(' ')}`; console.log(s); nhatKy.push(s); }

const ngu = ms => new Promise(r => setTimeout(r, ms));
// Nghỉ ngẫu nhiên như người xem, giữa hai trang.
const nghi = (cf, them = 0) => { const [a, b] = (cf && cf.nghiGiay) || [7, 16]; return ngu((a + Math.random() * (b - a) + them) * 1000); };

class DungLai extends Error {} // gặp xác minh hoặc cảnh báo: dừng nền tảng đó

const DAU_XAC_MINH = ['验证码', '安全验证', '请完成验证', '滑块', '拖动', 'captcha', 'Verify you are human', 'unusual traffic', 'not a bot', 'not a robot',
  'Your account is locked', 'account has been locked', 'Something went wrong. Try reloading', 'Rate limit', '访问频繁', '操作频繁', '账号异常', '风险'];
async function kiemXacMinh(page, tenNenTang) {
  const url = page.url();
  if (/captcha|verify|challenge|\/account\/access|sorry\/index|website-login\/(captcha|error)/i.test(url)) throw new DungLai(`${tenNenTang}: trang yêu cầu xác minh (${new URL(url).hostname})`);
  let chu = '';
  try { chu = await page.evaluate(() => (document.body && document.body.innerText || '').slice(0, 4000)); } catch (e) { return; }
  const thay = DAU_XAC_MINH.find(d => chu.toLowerCase().includes(d.toLowerCase()));
  // Chỉ coi là xác minh khi trang gần như không có nội dung khác, tránh nhầm với chữ trong tiêu đề video.
  if (thay && chu.length < 1500) throw new DungLai(`${tenNenTang}: trang hiện "${thay}", dừng nền tảng này`);
}

// "1.2万" -> 12000, "10万+" -> 100000, "3,4K" -> 3400, "1.5 Tr" ...
function so(x) {
  if (x == null || x === '') return null;
  if (typeof x === 'number') return Number.isFinite(x) ? Math.round(x) : null;
  let s = String(x).trim().replace(/\+$/, '').replace(/,/g, '');
  const m = s.match(/^([\d.]+)\s*(万|w|亿|k|K|m|M|b|B)?/); if (!m) return null;
  const n = parseFloat(m[1]), h = { 万: 1e4, w: 1e4, 亿: 1e8, k: 1e3, K: 1e3, m: 1e6, M: 1e6, b: 1e9, B: 1e9 }[m[2]] || 1;
  return Number.isFinite(n) ? Math.round(n * h) : null;
}

// Tìm mọi object thỏa điều kiện trong một cây JSON.
function timHet(goc, dk, kq = [], thay = new Set()) {
  if (!goc || typeof goc !== 'object' || thay.has(goc)) return kq; thay.add(goc);
  try { if (dk(goc)) kq.push(goc); } catch (e) { /* bỏ qua */ }
  for (const v of Array.isArray(goc) ? goc : Object.values(goc)) timHet(v, dk, kq, thay);
  return kq;
}

// Gom phản hồi JSON của trang theo mẫu địa chỉ (chỉ đọc những gì trang tự tải).
function nghePhanHoi(page, mau) {
  const ds = [];
  const nghe = async res => {
    try { if (!mau.test(res.url())) return; const ct = res.headers()['content-type'] || ''; if (!/json|text\/plain/.test(ct)) return; ds.push(await res.json()); } catch (e) { /* phản hồi không phải JSON */ }
  };
  page.on('response', nghe);
  return { ds, thoi: () => page.off('response', nghe) };
}

async function cuonCham(page, lan = 2) {
  for (let i = 0; i < lan; i++) { await page.mouse.wheel(0, 500 + Math.random() * 600); await ngu(1500 + Math.random() * 2500); }
}

const cat = (s, n) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '');

module.exports = { GOC_CONG_CU, GOC_KHO, RIENG, HO_SO, cauHinh, gioVN, ngayVN, ghi, nhatKy, ngu, nghi, DungLai, kiemXacMinh, so, timHet, nghePhanHoi, cuonCham, cat };
