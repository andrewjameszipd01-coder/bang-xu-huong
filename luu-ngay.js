// node luu-ngay.js : GitHub chạy ngay sau khi nhận du-lieu/moi.json (xem .github/workflows/nhan-moi.yml).
// Chỉ ghi thêm, không xóa dữ liệu cũ:
// 1. du-lieu/cong-don.json: mọi video từng nhận (cùng mã thì cập nhật số liệu), và danh sách tin, X, Google Trends nhận gần nhất.
// 2. du-lieu/lich-su/YYYY-MM-DD.json: những gì quét được trong ngày đó (giờ Việt Nam) và top 10 của từng chủ đề hôm đó.
//    Quét nhiều lần một ngày thì gộp thêm vào cùng tệp. Tệp của ngày trước không bị sửa nữa.
// 3. du-lieu/lich-su/muc-luc.json: danh sách các ngày đã lưu, mới nhất trước.
const fs = require('fs'), path = require('path'), { gopCongDon, loiVideo, loiTin, loiX, loiMxh, dichGop, hopX, X_MAX, MXH } = require('./gop.js');
const GOC = path.join(__dirname, 'du-lieu'), LS = path.join(GOC, 'lich-su');
const rd = (f, mac) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (mac !== undefined && e.code === 'ENOENT') return mac; throw e; } };
// Mỗi mục một dòng cho dễ xem thay đổi trên GitHub
const viet = (o, sau = 0, le = '') => sau >= 2 || o === null || typeof o !== 'object' || !Object.keys(o).length ? JSON.stringify(o) : Array.isArray(o)
  ? '[\n' + o.map(x => le + ' ' + viet(x, sau + 1, le + ' ')).join(',\n') + '\n' + le + ']'
  : '{\n' + Object.entries(o).map(([k, x]) => le + ' ' + JSON.stringify(k) + ': ' + viet(x, sau + 1, le + ' ')).join(',\n') + '\n' + le + '}';
const ghi = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, viet(o) + '\n'); };
const ngayVN = cap => new Date(Date.parse(cap) + 7 * 36e5).toISOString().slice(0, 10);
const lui = (s, n) => new Date(Date.parse(s) - n * 864e5).toISOString().slice(0, 10);
const coSo = o => Object.fromEntries(Object.entries(o).filter(([, x]) => x != null && x !== ''));
// Gộp danh sách theo khóa: mục mới thay số liệu của mục cũ cùng khóa, mục cũ không có trong lần mới vẫn giữ nguyên
const hop = (cu, moi, khoa) => { const a = [...(cu || [])]; for (const x of moi || []) { const i = a.findIndex(y => khoa(y) === khoa(x)); if (i < 0) a.push(x); else a[i] = { ...a[i], ...coSo(x) }; } return a; };
// Google Trends: danh sách mới nhất lên đầu, từ khóa của lần quét trước trong ngày mà lần này không có thì xếp sau
const hopGg = (cu, moi) => { const k = x => String(x[3]).toLowerCase(), co = new Set((moi || []).map(k)); return [...(moi || []), ...(cu || []).filter(x => !co.has(k(x)))]; };

function chuDe() { return rd(path.join(GOC, 'chu-de.json')).map(x => x.ma); }
function duLieu(ma) { return rd(path.join(GOC, `chu-de-${ma}.json`)); }

// Lọc phần hợp lệ của moi.json, giống cách trang đọc nó
function locMoi(M) {
  const ds = chuDe(), D = Object.fromEntries(ds.map(m => [m, duLieu(m)])), tinHot = D['tin-hot'];
  const video = (Array.isArray(M.video) ? M.video : []).filter(v => v && D[v.chuDe] && !loiVideo(v, D[v.chuDe]));
  const tin = tinHot && Array.isArray(M.tin) ? M.tin.filter(x => !loiTin(x, tinHot)) : [];
  const xhot = tinHot && Array.isArray(M.xhot) ? M.xhot.filter(x => !loiX(x, tinHot)) : [];
  const mxh = Object.fromEntries(Object.keys(MXH).map(k => [k, tinHot && Array.isArray(M[k]) ? M[k].filter(x => !loiMxh(x, tinHot, k)) : []]));
  // Ảnh bìa: chỉ nhận mã có tệp bia/<id>.webp thật, giá trị 1 (dọc) hoặc 2 (ngang)
  const bia = {}; if (M.bia && typeof M.bia === 'object') for (const [id, k] of Object.entries(M.bia)) if (/^[\w-]{11,24}$/.test(id) && [1, 2].includes(k) && fs.existsSync(path.join(__dirname, 'bia', id + '.webp'))) bia[id] = k;
  const gg = {}; for (const g of ['VN', 'US']) { const a = M.gg && M.gg[g]; if (Array.isArray(a) && a.length >= 5 && a.every(x => Array.isArray(x) && x.length >= 4 && typeof x[0] === 'string' && typeof x[3] === 'string')) gg[g] = a.slice(0, 20); }
  return { video, tin, xhot, gg, bia, ...mxh };
}

// Top 10 của từng chủ đề vào ngày `ngay`: video đăng trong 7 ngày tính tới hôm đó, xếp theo lượt thích (nền tảng nào cũng có số này).
// Tin xếp theo số báo đưa tin trong 24 giờ, X theo lượt thích, Google Trends giữ thứ tự Google đưa ra.
// Chủ đề cũ đã gộp (gopVao) không có mục riêng: video của nó xếp chung với chủ đề lớn, vẫn mang chuDe và nhom gốc để trang tra tên kênh, ảnh bìa.
function top10(ngay, C, H) {
  const top = {}, tu = lui(ngay, 6), ds = rd(path.join(GOC, 'chu-de.json')), gom = {};
  for (const ma of ds.map(x => x.ma)) {
    if (ma === 'tin-hot') continue;
    const D = duLieu(ma); gopCongDon(ma, D, C); const an = new Set(D.an || []);
    for (const v of D.video.map(r => Object.fromEntries(D.cotVideo.map((k, i) => [k, r[i]])))
      .filter(v => !an.has(v.id) && /^\d{4}-\d\d-\d\d$/.test(v.dang) && v.dang >= tu && v.dang <= ngay && Number.isFinite(v.thich))) {
      const d = dichGop(ds, ma, v.nhom), dich = d ? d.ma : ma;
      (gom[dich] ||= []).push({ chuDe: ma, ...v, ...(d ? { nhomGop: d.nhom } : {}), vung: (D.vungKenh || {})[v.kenh] || { tiktok: 'vn', youtube: 'qt' }[v.nguon] || 'tq', tomTat: (D.tomTat || {})[v.id] || (D.phanTich || {})[v.id] || '' });
    }
  }
  for (const x of ds) if (x.ma !== 'tin-hot' && !x.gopVao) {
    const thay = new Set();
    top[x.ma] = (gom[x.ma] || []).sort((p, q) => q.thich - p.thich || (q.xem || 0) - (p.xem || 0)).filter(v => !thay.has(v.id) && thay.add(v.id)).slice(0, 10);
  }
  top['tin-hot'] = [...H.tin].sort((p, q) => q.bao[0] - p.bao[0] || q.bao[1] - p.bao[1] || q.bao[2] - p.bao[2]).slice(0, 10);
  top.x = [...H.xhot].sort((p, q) => q.thich - p.thich).slice(0, 10);
  const xep = (a, g) => [...(a || [])].filter(x => x.vung === g).sort((p, q) => q.thich - p.thich).slice(0, 10);
  top.ig = { qt: xep(H.ighot, 'qt'), vn: xep(H.ighot, 'vn') };
  top.th = { qt: xep(H.thhot, 'qt'), vn: xep(H.thhot, 'vn') };
  top.fb = { qt: xep(H.fbhot, 'qt'), vn: xep(H.fbhot, 'vn') };
  top.gg = { VN: (H.gg.VN || []).slice(0, 10), US: (H.gg.US || []).slice(0, 10) };
  return top;
}

function mucLuc() {
  const a = fs.existsSync(LS) ? fs.readdirSync(LS).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse() : [];
  return a.map(f => { const H = rd(path.join(LS, f)), t = H.top || {}; return { ngay: H.ngay, lan: (H.lan || []).length, video: (H.video || []).length, tin: (H.tin || []).length, x: (H.xhot || []).length, ig: (H.ighot || []).length, th: (H.thhot || []).length, fb: (H.fbhot || []).length, gg: ((H.gg || {}).VN || []).length + ((H.gg || {}).US || []).length, top: Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Array.isArray(v) ? v.length : Object.values(v || {}).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0)])) }; });
}

// M theo dạng moi.json. thu = true: chỉ tính, không ghi tệp (kiem-moi.js dùng). Trả về ngày và tên các tệp.
function luuNgay(M, thu) {
  if (!M || !M.cap || isNaN(Date.parse(M.cap))) throw Error('moi.json thiếu cap');
  const ngay = ngayVN(M.cap), m = locMoi(M), fCd = path.join(GOC, 'cong-don.json'), fH = path.join(LS, ngay + '.json');
  // 1. Cộng dồn
  const C = rd(fCd, { cap: null, video: [] });
  C.video = hop(C.video, m.video, v => v.id); if (!C.cap || M.cap > C.cap) C.cap = M.cap;
  const moiHon = phan => !C[phan] || !C[phan].cap || M.cap >= C[phan].cap;
  if (m.tin.length >= 10 && moiHon('tin')) C.tin = { cap: M.cap, ds: m.tin.slice(0, 40) };
  if (m.xhot.length >= 5) { const moiNhat = moiHon('xhot'), cap = moiNhat ? M.cap : C.xhot.cap; C.xhot = { cap, ds: hopX((C.xhot || {}).ds, m.xhot, ngayVN(cap)) }; } // ghi thêm, giữ bài cũ còn trong 7 ngày
  for (const k of Object.keys(MXH)) if (m[k].length >= 3) { const moiNhat = moiHon(k), cap = moiNhat ? M.cap : C[k].cap; C[k] = { cap, ds: hopX((C[k] || {}).ds, m[k], ngayVN(cap)) }; }
  for (const [id, k] of Object.entries(m.bia)) if (!(C.bia ||= {})[id]) C.bia[id] = k; // ảnh bìa: chỉ thêm, không đè
  if ((m.gg.VN || m.gg.US) && moiHon('gg')) C.gg = { cap: M.cap, VN: m.gg.VN || (C.gg || {}).VN, US: m.gg.US || (C.gg || {}).US };
  // 2. Ngày hôm đó
  const H = rd(fH, { ngay, lan: [], video: [], tin: [], xhot: [], gg: {} });
  if (!H.lan.includes(M.cap)) H.lan.push(M.cap); H.lan.sort();
  H.video = hop(H.video, m.video, v => v.id); H.tin = hop(H.tin, m.tin, x => x.ten); H.xhot = hop(H.xhot, m.xhot, x => x.id);
  for (const k of Object.keys(MXH)) if (m[k].length) H[k] = hop(H[k], m[k], x => x.id);
  for (const g of ['VN', 'US']) if (m.gg[g]) H.gg[g] = hopGg(H.gg[g], m.gg[g]);
  H.top = top10(ngay, C, H);
  if (!thu) { ghi(fCd, C); ghi(fH, H); ghi(path.join(LS, 'muc-luc.json'), mucLuc()); }
  return { ngay, tep: ['du-lieu/cong-don.json', `du-lieu/lich-su/${ngay}.json`, 'du-lieu/lich-su/muc-luc.json'], m, H, C };
}

if (require.main === module) {
  const f = process.argv[2] || path.join(GOC, 'moi.json'), k = luuNgay(rd(f));
  console.log(`Đã lưu ngày ${k.ngay}: ${k.m.video.length} video, ${k.m.tin.length} tin, ${k.m.xhot.length} bài X, ${k.m.ighot.length} bài Instagram, ${k.m.thhot.length} bài Threads, ${k.m.fbhot.length} bài Facebook, ${Object.keys(k.m.bia).length} ảnh bìa, ${(k.m.gg.VN || []).length + (k.m.gg.US || []).length} dòng Google Trends. Tệp: ${k.tep.join(', ')}`);
}
module.exports = { luuNgay, top10, ngayVN };
