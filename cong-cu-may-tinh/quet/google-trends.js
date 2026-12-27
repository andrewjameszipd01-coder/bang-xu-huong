// Google Trends: RSS công khai, không cần đăng nhập.
const { cat, ghi } = require('../chung.js');
const giai = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
async function quet() {
  const gg = {}, ghiChu = [];
  for (const nuoc of ['VN', 'US']) {
    try {
      const r = await fetch(`https://trends.google.com/trending/rss?geo=${nuoc}`, { headers: { 'accept-language': nuoc === 'VN' ? 'vi' : 'en' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const x = await r.text();
      gg[nuoc] = [...x.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
        const lay = t => { const k = m[1].match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)); return k ? giai(k[1]) : ''; };
        return { tuKhoa: cat(lay('title'), 80), luot: cat(lay('ht:approx_traffic'), 20), tin: cat(lay('ht:news_item_title'), 200) };
      }).filter(d => d.tuKhoa);
      ghi(`Google Trends ${nuoc}: ${gg[nuoc].length} dòng`);
    } catch (e) { ghiChu.push(`Google Trends ${nuoc}: không đọc được (${e.message}).`); }
  }
  return { gg, ghiChu };
}
module.exports = { quet };
