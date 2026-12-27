// Sau bước viết: số liệu luôn lấy từ dữ liệu thô, mục nào không có trong dữ liệu thô thì bỏ (chống bịa).
function sieuKiem(M, tho, cap, tuNgay) {
  const bo = [], raw = new Map();
  for (const v of tho.video) raw.set(`${v.nguon}:${v.id}`, v);
  for (const b of tho.x) raw.set(`x:${b.id}`, b);
  const SO = ['giay', 'xem', 'thich', 'binhluan', 'luu', 'chiase'];
  const out = { cap };
  if (Array.isArray(M.video)) out.video = M.video.filter(v => {
    const r = v && raw.get(`${v.nguon}:${v.id}`);
    if (!r) { bo.push(`video ${v && v.id}: không có trong dữ liệu thô`); return false; }
    if (r.dang && r.dang < tuNgay) { bo.push(`video ${v.id}: đăng quá 7 ngày`); return false; }
    for (const k of SO) { if (k in r) v[k] = r[k] ?? null; else if (k in v) v[k] = null; }
    v.dang = r.dang || v.dang; v.kenh = r.kenh || v.kenh; return true;
  });
  if (Array.isArray(M.xhot)) {
    out.xhot = M.xhot.filter(b => { const r = b && raw.get(`x:${b.id}`); if (!r) { bo.push(`X ${b && b.id}: không có trong dữ liệu thô`); return false; } Object.assign(b, { kenh: r.kenh, dang: r.dang, thich: r.thich, dl: r.dl, tl: r.tl, ava: r.ava, anh: r.anh }); return true; });
    if (out.xhot.length < 5) { delete out.xhot; bo.push('X: ít hơn 5 bài, giữ danh sách cũ'); }
  }
  if (M.gg && typeof M.gg === 'object') {
    out.gg = {};
    for (const n of ['VN', 'US']) {
      const goc = new Map((tho.gg[n] || []).map(d => [d.tuKhoa, d]));
      const a = (M.gg[n] || []).filter(d => Array.isArray(d) && goc.has(d[3])).map(d => [d[0], goc.get(d[3]).luot || d[1], d[2] || '', d[3]]);
      if (a.length >= 5) out.gg[n] = a; else if (M.gg[n]) bo.push(`Google Trends ${n}: không đủ 5 dòng khớp dữ liệu thô`);
    }
    if (!Object.keys(out.gg).length) delete out.gg;
  }
  return { M: out, bo };
}
module.exports = { sieuKiem };
