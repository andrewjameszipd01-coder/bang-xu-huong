// Douyin: đọc trang tìm kiếm (lọc 7 ngày, nhiều thích) và vài trang video để lấy chữ từ lời nói (章节要点, phụ đề).
// Chỉ đọc dữ liệu trang tự tải. Không thích, không bình luận, không theo dõi.
const { nghi, ngu, kiemXacMinh, nghePhanHoi, cuonCham, timHet, ngayVN, cat, ghi } = require('../chung.js');

const doi = a => ({
  nguon: 'douyin', id: String(a.aweme_id), kenh: cat(a.author && a.author.nickname, 80) || 'Douyin', ten: cat(a.desc, 300), moTa: cat(a.desc, 600),
  dang: a.create_time ? ngayVN(a.create_time * 1000) : null, giay: a.video && a.video.duration ? Math.round(a.video.duration / 1000) : (a.duration ? Math.round(a.duration / 1000) : null),
  xem: a.statistics.play_count > 0 ? a.statistics.play_count : null, thich: a.statistics.digg_count ?? null, binhluan: a.statistics.comment_count ?? null,
  luu: a.statistics.collect_count ?? null, chiase: a.statistics.share_count ?? null, vungGoiY: 'tq', loiNoi: '', link: `https://www.douyin.com/video/${a.aweme_id}`,
});

async function chuTuLoiNoi(page) {
  // Chữ ở mục 章节要点 (Douyin tự tóm tắt chương từ lời nói) và mọi trường phụ đề, chương trong dữ liệu video.
  let chu = '';
  try {
    chu = await page.evaluate(() => {
      const t = document.body ? document.body.innerText : ''; const i = t.indexOf('章节要点');
      return i >= 0 ? t.slice(i, i + 1500) : '';
    });
  } catch (e) { /* bỏ qua */ }
  return chu;
}

async function quet(ctx, cf, biet) {
  const page = await ctx.newPage(), ghiChu = [], moc = Date.now() - 7 * 864e5, theoChuDe = {};
  let soTrang = 0; const daLay = new Set(); // một video có thể hiện ở nhiều từ khóa
  try {
    for (const [chuDe, kw] of Object.entries(cf.tuKhoa.douyin || {})) {
      if (soTrang >= cf.trangTimToiDa) break;
      const nghe = nghePhanHoi(page, /\/aweme\/v1\/web\/(search|general\/search)/);
      await page.goto(`https://www.douyin.com/search/${encodeURIComponent(kw)}?type=video&publish_time=7&sort_type=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      soTrang++; await ngu(7000); await kiemXacMinh(page, 'Douyin'); await cuonCham(page, 2); await ngu(2500); nghe.thoi();
      const aw = []; for (const j of nghe.ds) timHet(j, o => o.aweme_id && o.statistics && o.author, aw);
      if (!aw.length) ghiChu.push(`Douyin "${kw}": không thấy kết quả (có thể chưa đăng nhập hoặc trang đổi cách tải).`);
      const ds = new Map();
      for (const a of aw) if (!biet.has(String(a.aweme_id)) && a.create_time * 1000 >= moc && !ds.has(String(a.aweme_id)) && !daLay.has(String(a.aweme_id))) ds.set(String(a.aweme_id), { ...doi(a), chuDeGoiY: chuDe, tuKhoa: kw });
      theoChuDe[chuDe] = [...ds.values()].sort((p, q) => (q.thich || 0) - (p.thich || 0)).slice(0, 6);
      for (const v of theoChuDe[chuDe]) daLay.add(v.id);
      ghi(`Douyin "${kw}": ${aw.length} mục, ${theoChuDe[chuDe].length} video mới trong 7 ngày`);
      await nghi(cf);
    }
    // Mở trang riêng của các video thích nhiều nhất, chia đều cho các chủ đề.
    const hang = [], cd = Object.keys(theoChuDe);
    for (let i = 0; hang.length < (cf.trangVideoToiDa.douyin || 0) && cd.some(c => theoChuDe[c][i]); i++) for (const c of cd) if (theoChuDe[c][i] && hang.length < cf.trangVideoToiDa.douyin) hang.push(theoChuDe[c][i]);
    for (const v of hang) {
      const nghe = nghePhanHoi(page, /\/aweme\/v1\/web\/aweme\/detail/);
      await page.goto(v.link, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await ngu(8000); await kiemXacMinh(page, 'Douyin'); nghe.thoi();
      const phan = [];
      const c1 = await chuTuLoiNoi(page); if (c1) phan.push(c1);
      for (const j of nghe.ds) {
        const d = j && j.aweme_detail; if (!d) continue;
        if (d.statistics) Object.assign(v, { thich: d.statistics.digg_count ?? v.thich, binhluan: d.statistics.comment_count ?? v.binhluan, luu: d.statistics.collect_count ?? v.luu, chiase: d.statistics.share_count ?? v.chiase });
        // Chữ trong các trường chương, phụ đề, lời thoại của dữ liệu video.
        timHet(d, o => { for (const [k, x] of Object.entries(o)) if (/chapter|caption|subtitle|asr|abstract|desc_text/i.test(k) && typeof x === 'string' && x.length > 15 && phan.join('').length < 2500) phan.push(x); return false; });
        const pd = []; timHet(d, o => typeof (o.Url || o.url) === 'string' && /\.(vtt|srt)(\?|$)|subtitle/i.test(o.Url || o.url), pd); // tệp phụ đề, nếu video có
        for (const o of pd.slice(0, 1)) { try { const r = await ctx.request.get(o.Url || o.url, { timeout: 15000 }); if (r.ok()) phan.push((await r.text()).replace(/\d\d:\d\d[:.\d\s\->]*|WEBVTT/g, ' ').slice(0, 1500)); } catch (e) { /* bỏ qua */ } }
      }
      v.loiNoi = cat(phan.join(' | '), 2500); v.daMoTrang = true;
      ghi(`Douyin video ${v.id}: ${v.loiNoi ? 'có chữ từ lời nói' : 'không thấy chữ từ lời nói'}`);
      await nghi(cf, 2);
    }
  } finally { await page.close().catch(() => {}); }
  return { video: Object.values(theoChuDe).flat(), ghiChu, soTrang };
}
module.exports = { quet };
