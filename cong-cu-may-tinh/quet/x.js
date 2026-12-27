// X: tìm bài nhiều lượt thích trong tuần (tab "Top"), đọc dữ liệu trang tự tải. Không thích, không đăng lại, không theo dõi.
const { nghi, ngu, kiemXacMinh, nghePhanHoi, cuonCham, timHet, ngayVN, cat, ghi, DungLai } = require('../chung.js');

const doiBai = (o, nhom) => {
  const l = o.legacy, u = (o.core && o.core.user_results && o.core.user_results.result) || {};
  const kenh = (u.core && u.core.screen_name) || (u.legacy && u.legacy.screen_name) || '';
  let ava = (u.avatar && u.avatar.image_url) || (u.legacy && u.legacy.profile_image_url_https) || '';
  ava = ava.replace('_normal.', '_400x400.');
  const md = (l.extended_entities && l.extended_entities.media) || (l.entities && l.entities.media) || [];
  const text = (o.note_tweet && o.note_tweet.note_tweet_results && o.note_tweet.note_tweet_results.result && o.note_tweet.note_tweet_results.result.text) || l.full_text || '';
  return { id: String(o.rest_id), kenh, dang: l.created_at ? ngayVN(Date.parse(l.created_at)) : null, nhomGoiY: nhom, thich: l.favorite_count ?? null, dl: l.retweet_count ?? null, tl: l.reply_count ?? null,
    chu: cat(text, 1200), ava: /^https:\/\/pbs\.twimg\.com\//.test(ava) ? ava : '', anh: md[0] && /^https:\/\/pbs\.twimg\.com\//.test(md[0].media_url_https) ? md[0].media_url_https : '', link: `https://x.com/${kenh}/status/${o.rest_id}` };
};

async function quet(ctx, cf) {
  const page = await ctx.newPage(), ghiChu = [], ds = new Map(), moc = Date.now() - 7 * 864e5, tu = ngayVN(moc);
  let soTrang = 0;
  try {
    for (const [nhom, q] of Object.entries(cf.tuKhoa.x || {})) {
      if (soTrang >= cf.trangTimToiDa) break;
      const nghe = nghePhanHoi(page, /\/i\/api\/graphql\/[^/]+\/SearchTimeline/);
      await page.goto(`https://x.com/search?q=${encodeURIComponent(q + ' since:' + tu)}&src=typed_query&f=top`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      soTrang++; await ngu(7000);
      if (/\/login|\/i\/flow\/login/.test(page.url())) throw new DungLai('X: chưa đăng nhập trong hồ sơ của công cụ, chạy lại dang-nhap.js');
      await kiemXacMinh(page, 'X'); await cuonCham(page, 3); await ngu(2500); nghe.thoi();
      const bai = []; for (const j of nghe.ds) timHet(j, o => o.rest_id && o.legacy && typeof o.legacy.full_text === 'string' && o.legacy.favorite_count != null, bai);
      let moi = 0;
      for (const o of bai) {
        if (ds.has(String(o.rest_id)) || /^RT @/.test(o.legacy.full_text) || Date.parse(o.legacy.created_at) < moc) continue;
        const b = doiBai(o, nhom); if (!/^\w{1,15}$/.test(b.kenh)) continue; ds.set(b.id, b); moi++;
      }
      if (!bai.length) ghiChu.push(`X "${q}": không đọc được kết quả.`);
      ghi(`X "${q}": ${bai.length} bài, ${moi} bài trong 7 ngày`);
      await nghi(cf);
    }
  } finally { await page.close().catch(() => {}); }
  return { x: [...ds.values()].sort((p, q) => q.thich - p.thich).slice(0, 40), ghiChu, soTrang };
}
module.exports = { quet };
