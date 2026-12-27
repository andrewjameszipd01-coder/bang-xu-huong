// node kiem-trung.js : liệt kê video trong du-lieu/moi.json đã có trong kho (cong-don.json và các tệp chu-de-*.json), hoặc lặp lại ngay trong moi.json.
// Chỉ đọc, không ghi gì. Mã thoát 1 là còn video trùng: bỏ chúng khỏi moi.json rồi chạy lại. Dùng cho giao thức Antigravity (GIAO-THUC-ANTIGRAVITY.md).
const fs = require('fs'), rd = f => JSON.parse(fs.readFileSync(f, 'utf8')), co = new Set();
for (const f of fs.readdirSync('du-lieu')) if (/^chu-de-.+\.json$/.test(f) && f !== 'chu-de.json') for (const r of rd('du-lieu/' + f).video || []) co.add(String(r[0]));
for (const v of rd('du-lieu/cong-don.json').video || []) co.add(String(v.id));
const M = rd('du-lieu/moi.json'), thay = new Set(), trung = [];
for (const v of M.video || []) { const id = String(v && v.id); if (co.has(id)) trung.push(`${id} (${v.chuDe}): đã có trong kho`); else if (thay.has(id)) trung.push(`${id} (${v.chuDe}): lặp lại trong moi.json`); thay.add(id); }
console.log(`Kho đang có ${co.size} video. moi.json có ${(M.video || []).length} video.`);
if (trung.length) { console.error('TRÙNG, bỏ các video này khỏi moi.json:\n- ' + trung.join('\n- ')); process.exit(1); }
console.log('Không trùng');
