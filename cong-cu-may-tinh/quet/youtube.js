// YouTube: tìm lọc "tuần này", mở vài trang video lấy ngày đăng, lượt xem, lượt thích và phụ đề (phụ đề tự động = có lời nói).
const { nghi, ngu, kiemXacMinh, timHet, cat, so, ghi } = require('../chung.js');

const giayTu = s => { if (!s) return null; const p = String(s).split(':').map(Number); return p.some(isNaN) ? null : p.reduce((a, b) => a * 60 + b, 0); };
const vungTu = l => !l ? 'qt' : /^vi/.test(l) ? 'vn' : /^zh/.test(l) ? 'tq' : 'qt';

async function quet(ctx, cf, biet) {
  const page = await ctx.newPage(), ghiChu = [], theoChuDe = {};
  let soTrang = 0; const daLay = new Set(); // một video có thể hiện ở nhiều từ khóa
  try {
    for (const [chuDe, kw] of Object.entries(cf.tuKhoa.youtube || {})) {
      if (soTrang >= cf.trangTimToiDa) break;
      await page.goto(`https://www.youtube.com/results?search_query=${encodeURIComponent(kw)}&sp=EgIIAw%3D%3D`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      soTrang++; await ngu(6000); await kiemXacMinh(page, 'YouTube');
      const data = await page.evaluate(() => JSON.parse(JSON.stringify(window.ytInitialData || {}))).catch(() => ({}));
      const vr = timHet(data, o => o.videoId && o.title && (o.lengthText || o.viewCountText) && o.ownerText);
      const ds = new Map();
      for (const o of vr) {
        if (biet.has(o.videoId) || ds.has(o.videoId) || daLay.has(o.videoId) || !/^[\w-]{11}$/.test(o.videoId)) continue;
        const t = o.title.runs ? o.title.runs.map(r => r.text).join('') : o.title.simpleText;
        const xem = so(String((o.viewCountText && (o.viewCountText.simpleText || (o.viewCountText.runs || []).map(r => r.text).join(''))) || '').replace(/[^\d]/g, ''));
        ds.set(o.videoId, { nguon: 'youtube', id: o.videoId, chuDeGoiY: chuDe, tuKhoa: kw, kenh: cat(o.ownerText.runs[0].text, 80), ten: cat(t, 300), giay: giayTu(o.lengthText && o.lengthText.simpleText), xem, loiNoi: '', link: `https://www.youtube.com/watch?v=${o.videoId}` });
      }
      theoChuDe[chuDe] = [...ds.values()].filter(v => v.giay == null || v.giay >= 60).sort((p, q) => (q.xem || 0) - (p.xem || 0)).slice(0, 6);
      for (const v of theoChuDe[chuDe]) daLay.add(v.id);
      if (!vr.length) ghiChu.push(`YouTube "${kw}": không đọc được kết quả.`);
      ghi(`YouTube "${kw}": ${vr.length} mục, ${theoChuDe[chuDe].length} video chưa có`);
      await nghi(cf);
    }
    const hang = [], cd = Object.keys(theoChuDe);
    for (let i = 0; hang.length < (cf.trangVideoToiDa.youtube || 0) && cd.some(c => theoChuDe[c][i]); i++) for (const c of cd) if (theoChuDe[c][i] && hang.length < cf.trangVideoToiDa.youtube) hang.push(theoChuDe[c][i]);
    for (const v of hang) {
      await page.goto(v.link, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await ngu(6000); await kiemXacMinh(page, 'YouTube');
      const d = await page.evaluate(async () => {
        const vid = document.querySelector('video'); if (vid) vid.pause();
        const p = window.ytInitialPlayerResponse || {}, vd = p.videoDetails || {}, mf = (p.microformat || {}).playerMicroformatRenderer || {};
        const tr = (((p.captions || {}).playerCaptionsTracklistRenderer || {}).captionTracks || []).map(t => ({ kind: t.kind || '', lang: t.languageCode, url: t.baseUrl }));
        const html = document.documentElement.innerHTML, m = html.match(/along with ([\d,.]+) other/) || html.match(/"likeCount":"?(\d+)/);
        let chep = '';
        const t = tr.find(x => x.kind === 'asr') || tr[0];
        if (t) { try { const r = await fetch(t.url + '&fmt=json3'); const j = await r.json(); chep = (j.events || []).map(e => (e.segs || []).map(s => s.utf8).join('')).join(' ').replace(/\s+/g, ' ').slice(0, 2500); } catch (e) { /* bỏ qua */ } }
        return { ten: vd.title, kenh: vd.author, giay: +vd.lengthSeconds || null, xem: +vd.viewCount || null, moTa: (vd.shortDescription || '').slice(0, 800),
          dang: (mf.publishDate || mf.uploadDate || '').slice(0, 10), thich: m ? m[1] : null, tr: tr.map(x => ({ kind: x.kind, lang: x.lang })), chep };
      }).catch(() => null);
      v.daMoTrang = true;
      if (d) {
        const asr = d.tr.find(x => x.kind === 'asr');
        Object.assign(v, { ten: cat(d.ten, 300) || v.ten, kenh: cat(d.kenh, 80) || v.kenh, giay: d.giay ?? v.giay, xem: d.xem ?? v.xem, moTa: cat(d.moTa, 800), dang: d.dang || null,
          thich: so(String(d.thich || '').replace(/[^\d]/g, '')), phuDeTuDong: !!asr, phuDe: d.tr.map(x => (x.kind || 'tay') + ':' + x.lang).join(', '), vungGoiY: vungTu(asr ? asr.lang : (d.tr[0] || {}).lang), loiNoi: cat(d.chep, 2500) });
      }
      ghi(`YouTube ${v.id}: ${d ? (v.phuDeTuDong ? 'có phụ đề tự động (có lời nói)' : 'không có phụ đề tự động') : 'không đọc được'}`);
      await nghi(cf, 2);
    }
  } finally { await page.close().catch(() => {}); }
  return { video: Object.values(theoChuDe).flat(), ghiChu, soTrang };
}
module.exports = { quet };
