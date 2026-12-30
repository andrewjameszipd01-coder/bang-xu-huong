// Gộp tệp du-lieu/moi.json (Claude Duet hoặc phiên Claude Code trên mây ghi) vào dữ liệu đang có.
// Mục nào sai định dạng thì bỏ qua, không làm hỏng dữ liệu cũ. Dùng chung cho trang, bản kiểm và máy.
const ID_MOI = { youtube: /^[\w-]{11}$/, tiktok: /^\d{15,20}$/, douyin: /^\d{15,20}$/, xhs: /^[0-9a-f]{24}$/ };
const CHUOI = (s, n) => typeof s === 'string' && s.trim().length > 0 && s.length <= n, SO = x => x == null || (Number.isFinite(x) && x >= 0), NGAY = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s);
const loiVideo = (v, D) => !v || typeof v !== 'object' ? 'không phải mục video' : !ID_MOI[v.nguon] ? 'nguon phải là youtube, tiktok, douyin hoặc xhs' : !ID_MOI[v.nguon].test(v.id) ? 'id không đúng dạng' : !D.nhom[v.nhom] ? 'nhom phải là một trong: ' + Object.keys(D.nhom).join(', ')
  : !CHUOI(v.ten, 160) ? 'thiếu ten' : !CHUOI(v.tomTat, 900) ? 'thiếu tomTat' : !CHUOI(v.kenh, 80) ? 'thiếu kenh' : !NGAY(v.dang) ? 'dang phải dạng 2026-12-28' : !['tq', 'qt', 'vn'].includes(v.vung) ? 'vung phải là tq, qt hoặc vn' : !['thich', 'xem', 'binhluan', 'luu', 'chiase', 'giay'].every(k => SO(v[k])) ? 'số liệu phải là số hoặc bỏ trống' : v.thich == null && v.xem == null ? 'cần ít nhất thich hoặc xem' : '';
const loiTin = (x, D) => !x || typeof x !== 'object' ? 'không phải mục tin' : !D.nhom[x.nhom] ? 'nhom phải là một trong: ' + Object.keys(D.nhom).join(', ') : !CHUOI(x.ten, 160) ? 'thiếu ten' : !CHUOI(x.tom, 700) ? 'thiếu tom' : !(Array.isArray(x.bao) && x.bao.length === 3 && x.bao.every(n => Number.isInteger(n) && n >= 0) && x.bao[0] <= x.bao[1] && x.bao[1] <= x.bao[2]) ? 'bao phải là 3 số tăng dần: 24 giờ, 3 ngày, 7 ngày'
  : !(Array.isArray(x.nguon) && x.nguon.length > 0 && x.nguon.every(n => Array.isArray(n) && CHUOI(n[0], 60) && /^https:\/\/[^\s"<>]+$/.test(n[1]))) ? 'nguon cần ít nhất một [tên báo, link https]' : '';
const ANHX = s => !s || (typeof s === 'string' && /^https:\/\/pbs\.twimg\.com\/[^\s"<>]+$/.test(s));
const loiX = (x, D) => !x || typeof x !== 'object' ? 'không phải bài X' : !/^\d{15,20}$/.test(x.id) ? 'id không đúng dạng' : !/^\w{1,15}$/.test(x.kenh) ? 'kenh là tên tài khoản, không có @' : !NGAY(x.dang) ? 'dang phải dạng 2026-12-28' : !D.nhom[x.nhom] ? 'nhom phải là một trong: ' + Object.keys(D.nhom).join(', ') : !CHUOI(x.ten, 200) ? 'thiếu ten' : !Number.isFinite(x.thich) || x.thich < 0 || !SO(x.dl) || !SO(x.tl) ? 'thich phải là số, dl và tl là số hoặc bỏ trống' : !ANHX(x.ava) || !ANHX(x.anh) ? 'ava, anh phải là link https://pbs.twimg.com/' : '';
// Instagram (ighot), Threads (thhot) và Facebook (fbhot): bài nổi cộng dồn giữ 7 ngày như X, không lưu ảnh trực tiếp vì link ảnh của Meta hết hạn nhanh.
const MXH = { ighot: { ten: 'Instagram', vung: ['qt', 'vn'] }, thhot: { ten: 'Threads', vung: ['qt', 'vn'] }, fbhot: { ten: 'Facebook', vung: ['qt', 'vn'] } };
const URLFB = s => !s || (typeof s === 'string' && /^https:\/\/(?:www\.|m\.|web\.)?facebook\.com\/[^\s"<>]+$/.test(s));
const loiMxh = (x, D, k) => !x || typeof x !== 'object' ? 'không phải bài ' + MXH[k].ten : !(k === 'fbhot' ? /^[\w.-]{5,80}$/ : /^[\w-]{5,40}$/).test(x.id) ? 'id không đúng dạng' : !(k === 'fbhot' ? CHUOI(x.kenh, 80) : /^[\w.]{1,30}$/.test(x.kenh)) ? 'kenh không đúng dạng (không có @)' : !NGAY(x.dang) ? 'dang phải dạng 2026-12-28'
  : !(D.nhomMxh || {})[x.nhom] ? 'nhom phải là một trong: ' + Object.keys(D.nhomMxh || {}).join(', ') : !CHUOI(x.ten, 200) ? 'thiếu ten' : !Number.isFinite(x.thich) || x.thich < 0 || !['bl', 'xem', 'dl'].every(n => SO(x[n])) ? 'thich phải là số, bl, xem, dl là số hoặc bỏ trống'
  : !MXH[k].vung.includes(x.vung) ? 'vung phải là ' + MXH[k].vung.join(' hoặc ') : x.loai != null && x.loai !== '' && !['reel', 'anh', 'bai', 'video'].includes(x.loai) ? 'loai là reel, anh, bai, video hoặc bỏ trống' : k === 'fbhot' && !URLFB(x.url) ? 'url phải là link https://www.facebook.com/...' : '';
const X_IT = 5, MXH_IT = 3, TIN_IT = 10, X_MAX = 90, X_NGAY = 7; // ít hơn thì giữ danh sách cũ. X/IG/Threads/FB: ghi thêm, giữ bài cũ còn trong 7 ngày, nhiều nhất 90 bài
// Gộp bài MXH mới vào danh sách cũ: cùng id thì số mới thay số cũ, bài cũ quá 7 ngày (tính tới hom) thì thôi hiện, không bài nào bị thay cả danh sách
const hopX = (cu, moi, hom) => { const tu = new Date(Date.parse(hom) - X_NGAY * 864e5).toISOString().slice(0, 10), m = new Map(); for (const x of [...(cu || []), ...(moi || [])]) if (x && x.id) m.set(x.id, { ...(m.get(x.id) || {}), ...Object.fromEntries(Object.entries(x).filter(([, v]) => v != null && v !== '')) }); return [...m.values()].filter(x => !x.dang || x.dang >= tu).sort((p, q) => q.thich - p.thich).slice(0, X_MAX); };
function gopMoi(ma, D, M) {
  const loi = [], kq = { video: 0, tin: 0, gg: 0, x: 0, ighot: 0, thhot: 0, fbhot: 0, loi };
  if (!M || !M.cap || isNaN(Date.parse(M.cap))) return kq;
  const ngay = new Date(Date.parse(M.cap) + 7 * 36e5).toISOString(), hom = ngay.slice(0, 10), dm = s => s.slice(8, 10) + '/' + s.slice(5, 7), lui = n => dm(new Date(Date.parse(hom) - n * 864e5).toISOString());
  for (const v of (Array.isArray(M.video) ? M.video : []).filter(v => v && v.chuDe === ma)) {
    const l = loiVideo(v, D); if (l) { loi.push(`${ma} / ${v.id || v.ten}: ${l}`); continue; }
    const cu = D.video.find(r => r[0] === v.id), dong = D.cotVideo.map((k, i) => v[k] ?? (cu ? cu[i] : k === 'goc' ? v.ten : null));
    if (cu) D.video[D.video.indexOf(cu)] = dong; else D.video.push(dong);
    (D.tomTat ||= {})[v.id] = v.tomTat; (D.vungKenh ||= {})[v.kenh] = v.vung; kq.video++;
  }
  if (kq.video && hom > D.ngayQuet) D.ngayQuet = hom;
  if (D.tin && Array.isArray(M.tin) && M.tin.length) {
    const a = M.tin.filter(x => { const l = loiTin(x, D); if (l) loi.push(`tin / ${x && x.ten}: ${l}`); return !l; }).slice(0, 40).map((x, i) => ({ id: 'm' + i, nhom: x.nhom, ten: x.ten, tom: x.tom, video: D.video.some(r => r[0] === x.video) ? x.video : '', bao: x.bao, moi: NGAY(x.moi) ? x.moi : hom, nguon: x.nguon.slice(0, 5) }));
    if (a.length < TIN_IT) loi.push(`tin: cần ít nhất ${TIN_IT} tin đúng, mới có ${a.length}`);
    else { D.tin = a; D.ngayQuet = hom; kq.tin = a.length; for (const t of D.tab) if (t.tin != null) { t.mo = (t.tin === 0 ? `Tính tới ${ngay.slice(11, 16)} ngày ${dm(hom)}` : `Từ ${lui(t.tin === 1 ? 3 : 7)} đến ${dm(hom)}`) + '. Xếp theo số tòa báo cùng đưa tin.'; t.cau = `${Math.min(t.top, a.length)} tin nóng nhất ${['24 giờ', '3 ngày', '7 ngày'][t.tin]} qua`; } }
  }
  if (D.xhot && Array.isArray(M.xhot) && M.xhot.length) {
    const a = M.xhot.filter(x => { const l = loiX(x, D); if (l) loi.push(`xhot / ${x && x.id}: ${l}`); return !l; }).slice(0, X_MAX).map(({ id, kenh, dang, thich, dl, tl, nhom, ten, ava, anh }) => ({ id, kenh, dang, thich, dl: dl ?? null, tl: tl ?? null, nhom, ten, ava: ava || '', anh: anh || '' }));
    if (a.length < X_IT) loi.push(`xhot: cần ít nhất ${X_IT} bài đúng, mới có ${a.length}`); else { D.xhot = hopX(D.xhot, a, hom); kq.x = a.length; }
  }
  for (const k of Object.keys(MXH)) if (D[k] && Array.isArray(M[k]) && M[k].length) {
    const a = M[k].filter(x => { const l = loiMxh(x, D, k); if (l) loi.push(`${k} / ${x && x.id}: ${l}`); return !l; }).slice(0, X_MAX).map(({ id, kenh, dang, thich, bl, xem, dl, nhom, ten, vung, loai, url }) => ({ id, kenh, dang, thich, bl: bl ?? null, xem: xem ?? null, dl: dl ?? null, nhom, ten, vung, loai: loai || '', ...(url ? { url } : {}) }));
    if (a.length < MXH_IT) loi.push(`${k}: cần ít nhất ${MXH_IT} bài đúng, mới có ${a.length}`); else { D[k] = hopX(D[k], a, hom); kq[k] = a.length; }
  }
  if (D.gg && M.gg && typeof M.gg === 'object') for (const g of ['VN', 'US']) { const a = M.gg[g]; if (!a) continue; if (Array.isArray(a) && a.length >= 5 && a.every(x => Array.isArray(x) && CHUOI(x[0], 80) && CHUOI(x[1], 20) && typeof x[2] === 'string' && CHUOI(x[3], 80))) { D.gg[g] = a.slice(0, 20); kq.gg += a.length; } else loi.push(`gg.${g}: mỗi dòng là [tên tiếng Việt, lượt tìm, liên quan, từ khóa gốc], ít nhất 5 dòng`); }
  return kq;
}
// du-lieu/cong-don.json (GitHub ghi, xem luu-ngay.js): mọi video từng nhận, và danh sách tin, X, Google Trends nhận gần nhất kèm giờ quét của từng phần.
// Trang gộp tệp này trước rồi mới gộp moi.json, nên một lần quét bỏ sót phần nào thì phần đó vẫn giữ bản gần nhất, không quay về dữ liệu gốc.
function gopCongDon(ma, D, C) {
  if (!C || typeof C !== 'object') return;
  if (C.cap && Array.isArray(C.video) && C.video.length) gopMoi(ma, D, { cap: C.cap, video: C.video });
  if (C.tin && C.tin.cap && Array.isArray(C.tin.ds)) gopMoi(ma, D, { cap: C.tin.cap, tin: C.tin.ds });
  if (C.xhot && C.xhot.cap && Array.isArray(C.xhot.ds)) gopMoi(ma, D, { cap: C.xhot.cap, xhot: C.xhot.ds });
  for (const k of Object.keys(MXH)) if (C[k] && C[k].cap && Array.isArray(C[k].ds)) gopMoi(ma, D, { cap: C[k].cap, [k]: C[k].ds });
  if (C.gg && C.gg.cap) gopMoi(ma, D, { cap: C.gg.cap, gg: { VN: C.gg.VN, US: C.gg.US } });
  // Ảnh bìa thêm sau (bia/<id>.webp, ghi trong C.bia): chỉ điền chỗ còn thiếu, không đè ảnh đã có
  if (C.bia && typeof C.bia === 'object' && Array.isArray(D.video)) { const b = D.bia ||= {}; for (const r of D.video) if (!b[r[0]] && [1, 2].includes(C.bia[r[0]])) b[r[0]] = C.bia[r[0]]; }
}
// Chủ đề cũ đã gộp vào một chủ đề lớn (du-lieu/chu-de.json, trường gopVao): dữ liệu cũ giữ nguyên tệp, trang và Top 10 hiện nó trong chủ đề lớn.
// gopVao = { nhóm cũ: 'chủ-đề-lớn/chủ-đề-nhỏ', '*': mặc định }. Trả về { ma, nhom } hoặc null nếu chủ đề không bị gộp.
const dichGop = (ds, ma, nhom) => { const g = ((ds || []).find(x => x.ma === ma) || {}).gopVao, s = g && (g[nhom] || g['*']); if (!s) return null; const [m, n] = s.split('/'); return { ma: m, nhom: n }; };
if (typeof module !== 'undefined') module.exports = { gopMoi, gopCongDon, loiVideo, loiTin, loiX, loiMxh, dichGop, hopX, X_MAX, MXH };
