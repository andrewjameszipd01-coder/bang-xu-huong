// node kiem-moi.js : kiểm du-lieu/moi.json trước khi đẩy lên. Mã thoát 1 là còn lỗi.
const fs = require('fs'), { gopMoi } = require('./gop.js'), rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const s = fs.readFileSync('du-lieu/moi.json', 'utf8'); let M; try { M = JSON.parse(s); } catch (e) { console.error('moi.json không đọc được: ' + e.message); process.exit(1); }
const loi = []; let video = 0, tin = 0, gg = 0, x = 0;
if (s.length > 400000) loi.push('moi.json quá lớn');
if (!M.cap || isNaN(Date.parse(M.cap))) loi.push('thiếu cap, ví dụ 2026-12-28T07:00:00+07:00'); else if (Date.parse(M.cap) > Date.now() + 36e5) loi.push('cap ở tương lai');
if (/gh[opsu]_\w{20}|github_p[a]t_|AIza[\w-]{30}|sk-[\w-]{20}|[\w.]+@gmail\.com|docs\.google\.com/.test(s)) loi.push('có khóa, email hoặc link riêng');
const ds = rd('du-lieu/chu-de.json').map(x => x.ma); for (const v of M.video || []) if (!ds.includes(v && v.chuDe)) loi.push(`${v && v.id}: chuDe phải là một trong: ${ds.join(', ')}`);
for (const ma of ds) { const k = gopMoi(ma, rd(`du-lieu/chu-de-${ma}.json`), M); video += k.video; tin += k.tin; gg += k.gg; x += k.x; loi.push(...k.loi); }
const vn = (M.video || []).filter(v => v && v.vung === 'vn').length; if (video >= 5 && vn / video > .3) loi.push(`video Việt Nam ${vn}/${video}, chỉ được tối đa 30%`);
console.log(`Nhận ${video} video, ${tin} tin, ${gg} dòng Google Trends, ${x} bài X`); if (loi.length) { console.error('CÒN LỖI:\n- ' + loi.join('\n- ')); process.exit(1); } console.log('Đạt');
