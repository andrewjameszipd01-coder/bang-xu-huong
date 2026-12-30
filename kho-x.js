// Gom mọi bài X đã lưu (lich-su/*.json và cong-don.json) trong 50 ngày gần nhất, in ra JSON để chép lên Drive.
// Chỉ đọc, không sửa tệp nào. Cách dùng: node kho-x.js > x-luu-tru.json
const fs = require('fs'), path = require('path'), NGAY = 50;
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const hom = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), tu = new Date(Date.parse(hom) - NGAY * 864e5).toISOString().slice(0, 10);
const m = new Map(), them = ds => { for (const x of ds || []) if (x && x.id) m.set(x.id, { ...(m.get(x.id) || {}), ...Object.fromEntries(Object.entries(x).filter(([, v]) => v != null && v !== '')) }); };
const thu = 'du-lieu/lich-su';
for (const f of fs.readdirSync(thu).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort()) { const d = rd(path.join(thu, f)); them(Array.isArray(d.xhot) ? d.xhot : d.xhot && d.xhot.ds); }
const c = rd('du-lieu/cong-don.json'); them(Array.isArray(c.xhot) ? c.xhot : c.xhot && c.xhot.ds);
const ds = [...m.values()].filter(x => !x.dang || x.dang >= tu).sort((p, q) => (q.dang || '').localeCompare(p.dang || '') || q.thich - p.thich);
process.stdout.write(JSON.stringify({ tao: hom, tuNgay: tu, soNgay: NGAY, soBai: ds.length, ds }, null, 1) + '\n');
console.error(`Kho X ${NGAY} ngày (từ ${tu}): ${ds.length} bài`);
