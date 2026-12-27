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
// Instagram (ighot, chỉ thế giới) và Threads (thhot, thế giới và Việt Nam): bài nổi, không lưu ảnh vì link ảnh của Meta hết hạn sau vài ngày.
const MXH = { ighot: { ten: 'Instagram', vung: ['qt'] }, thhot: { ten: 'Threads', vung: ['qt', 'vn'] } };
const loiMxh = (x, D, k) => !x || typeof x !== 'object' ? 'không phải bài ' + MXH[k].ten : !/^[\w-]{5,40}$/.test(x.id) ? 'id là mã bài trong link, ví dụ DSx1AbCdEfG' : !/^[\w.]{1,30}$/.test(x.kenh) ? 'kenh là tên tài khoản, không có @' : !NGAY(x.dang) ? 'dang phải dạng 2026-12-28'
  : !(D.nhomMxh || {})[x.nhom] ? 'nhom phải là một trong: ' + Object.keys(D.nhomMxh || {}).join(', ') : !CHUOI(x.ten, 200) ? 'thiếu ten' : !Number.isFinite(x.thich) || x.thich < 0 || !['bl', 'xem', 'dl'].every(n => SO(x[n])) ? 'thich phải là số, bl, xem, dl là số hoặc bỏ trống'
  : !MXH[k].vung.includes(x.vung) ? 'vung phải là ' + MXH[k].vung.join(' hoặc ') : x.loai != null && !['reel', 'anh', 'bai'].includes(x.loai) ? 'loai là reel, anh, bai hoặc bỏ trống' : '';
const MXH_IT = 3; // mỗi vùng ít hơn 3 bài đúng thì giữ danh sách cũ của vùng đó
// Thay phần của từng vùng có đủ bài mới, vùng không quét lần này giữ nguyên
const thayVung = (cu, moi, k) => { let a = [...(cu || [])], doi = []; for (const g of MXH[k].vung) { const m = moi.filter(x => x.vung === g); if (m.length >= MXH_IT) { a = a.filter(x => x.vung !== g).concat(m); doi.push(g); } } return { a: a.sort((p, q) => q.thich - p.thich), doi }; };
const X_IT = 5, TIN_IT = 10; // ít hơn thì giữ danh sách tin cũ
function gopMoi(ma, D, M) {
  const loi = [], kq = { video: 0, tin: 0, gg: 0, x: 0, ighot: 0, thhot: 0, loi };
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
    const a = M.xhot.filter(x => { const l = loiX(x, D); if (l) loi.push(`xhot / ${x && x.id}: ${l}`); return !l; }).slice(0, 30).map(({ id, kenh, dang, thich, dl, tl, nhom, ten, ava, anh }) => ({ id, kenh, dang, thich, dl: dl ?? null, tl: tl ?? null, nhom, ten, ava: ava || '', anh: anh || '' }));
    if (a.length < X_IT) loi.push(`xhot: cần ít nhất ${X_IT} bài đúng, mới có ${a.length}`); else { D.xhot = a.sort((p, q) => q.thich - p.thich); kq.x = a.length; }
  }
  for (const k of Object.keys(MXH)) if (D[k] && Array.isArray(M[k]) && M[k].length) {
    const a = M[k].filter(x => { const l = loiMxh(x, D, k); if (l) loi.push(`${k} / ${x && x.id}: ${l}`); return !l; }).slice(0, 60).map(({ id, kenh, dang, thich, bl, xem, dl, nhom, ten, vung, loai }) => ({ id, kenh, dang, thich, bl: bl ?? null, xem: xem ?? null, dl: dl ?? null, nhom, ten, vung, loai: loai || '' }));
    const { a: b, doi } = thayVung(D[k], a, k); if (!doi.length) loi.push(`${k}: mỗi vùng cần ít nhất ${MXH_IT} bài đúng, mới có ${a.length}`); else { D[k] = b; kq[k] = a.filter(x => doi.includes(x.vung)).length; }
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
}
if (typeof module !== 'undefined') module.exports = { gopMoi, gopCongDon, loiVideo, loiTin, loiX, loiMxh, thayVung, MXH };
