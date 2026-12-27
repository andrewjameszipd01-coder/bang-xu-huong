// Xiaohongshu: đọc trang tìm kiếm, giữ ghi chú dạng video, mở vài trang ghi chú để lấy ngày đăng, số liệu, mô tả.
const { nghi, ngu, kiemXacMinh, nghePhanHoi, cuonCham, timHet, ngayVN, cat, so, ghi } = require('../chung.js');

async function quet(ctx, cf, biet) {
  const page = await ctx.newPage(), ghiChu = [], moc = Date.now() - 7 * 864e5, theoChuDe = {};
  let soTrang = 0; const daLay = new Set(); // một video có thể hiện ở nhiều từ khóa
  try {
    for (const [chuDe, kw] of Object.entries(cf.tuKhoa.xhs || {})) {
      if (soTrang >= cf.trangTimToiDa) break;
      const nghe = nghePhanHoi(page, /\/api\/sns\/web\/v1\/search\/notes/);
      await page.goto(`https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(kw)}&source=web_search_result_notes`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      soTrang++; await ngu(7000); await kiemXacMinh(page, 'Xiaohongshu'); await cuonCham(page, 2); await ngu(2500); nghe.thoi();
      const it = []; for (const j of nghe.ds) timHet(j, o => o.id && o.note_card && o.xsec_token, it);
      if (!nghe.ds.length) ghiChu.push(`Xiaohongshu "${kw}": không thấy kết quả (có thể chưa đăng nhập).`);
      const ds = new Map();
      for (const o of it) {
        const n = o.note_card; if (n.type !== 'video' || biet.has(o.id) || ds.has(o.id) || daLay.has(o.id) || !/^[0-9a-f]{24}$/.test(o.id)) continue;
        ds.set(o.id, { nguon: 'xhs', id: o.id, tok: o.xsec_token, chuDeGoiY: chuDe, tuKhoa: kw, kenh: cat(n.user && (n.user.nickname || n.user.nick_name), 80) || 'Xiaohongshu',
          ten: cat(n.display_title, 300), thich: so(n.interact_info && n.interact_info.liked_count), vungGoiY: 'tq', loiNoi: '', link: `https://www.xiaohongshu.com/explore/${o.id}` });
      }
      theoChuDe[chuDe] = [...ds.values()].sort((p, q) => (q.thich || 0) - (p.thich || 0)).slice(0, 6);
      for (const v of theoChuDe[chuDe]) daLay.add(v.id);
      ghi(`Xiaohongshu "${kw}": ${it.length} mục, ${theoChuDe[chuDe].length} video chưa có`);
      await nghi(cf);
    }
    const hang = [], cd = Object.keys(theoChuDe);
    for (let i = 0; hang.length < (cf.trangVideoToiDa.xhs || 0) && cd.some(c => theoChuDe[c][i]); i++) for (const c of cd) if (theoChuDe[c][i] && hang.length < cf.trangVideoToiDa.xhs) hang.push(theoChuDe[c][i]);
    for (const v of hang) {
      await page.goto(`${v.link}?xsec_token=${encodeURIComponent(v.tok)}&xsec_source=pc_search`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await ngu(7000); await kiemXacMinh(page, 'Xiaohongshu');
      const n = await page.evaluate(id => {
        const s = window.__INITIAL_STATE__, m = s && s.note && s.note.noteDetailMap; if (!m) return null;
        const g = m[id] || m[Object.keys(m)[0]], x = g && g.note; if (!x) return null;
        const ii = x.interactInfo || {};
        return { title: x.title, desc: x.desc, time: x.time, nick: x.user && x.user.nickname, dur: x.video && x.video.capa && x.video.capa.duration,
          like: ii.likedCount, coll: ii.collectedCount, cmt: ii.commentCount, share: ii.shareCount };
      }, v.id).catch(() => null);
      v.daMoTrang = true;
      if (n) Object.assign(v, { ten: cat(n.title, 300) || v.ten, moTa: cat(n.desc, 800), dang: n.time ? ngayVN(n.time) : null, giay: n.dur ? Math.round(n.dur) : null,
        kenh: cat(n.nick, 80) || v.kenh, thich: so(n.like) ?? v.thich, luu: so(n.coll), binhluan: so(n.cmt), chiase: so(n.share) });
      ghi(`Xiaohongshu ${v.id}: ${n ? 'đã đọc' : 'không đọc được trang'}`);
      await nghi(cf, 2);
    }
  } finally { await page.close().catch(() => {}); }
  const video = Object.values(theoChuDe).flat().filter(v => !v.dang || Date.parse(v.dang) >= moc - 864e5).map(({ tok, ...v }) => v);
  return { video, ghiChu, soTrang };
}
module.exports = { quet };
