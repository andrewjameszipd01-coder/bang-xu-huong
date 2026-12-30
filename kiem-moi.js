// node kiem-moi.js : kiểm du-lieu/moi.json trước khi đẩy lên. Mã thoát 1 là còn lỗi.
const fs = require('fs'), { gopMoi } = require('./gop.js'), rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const s = fs.readFileSync('du-lieu/moi.json', 'utf8'); let M; try { M = JSON.parse(s); } catch (e) { console.error('moi.json không đọc được: ' + e.message); process.exit(1); }
const loi = []; let video = 0, tin = 0, gg = 0, x = 0, ig = 0, th = 0, fb = 0;
if (s.length > 400000) loi.push('moi.json quá lớn');
if (!M.cap || isNaN(Date.parse(M.cap))) loi.push('thiếu cap, ví dụ 2026-12-28T07:00:00+07:00'); else if (Date.parse(M.cap) > Date.now() + 36e5) loi.push('cap ở tương lai');
if (/gh[opsu]_\w{20}|github_p[a]t_|AIza[\w-]{30}|sk-[\w-]{20}|[\w.]+@gmail\.com|docs\.google\.com/.test(s)) loi.push('có khóa, email hoặc link riêng');
const CDS = rd('du-lieu/chu-de.json'), ds = CDS.map(x => x.ma), dung = CDS.filter(x => !x.gopVao && x.ma !== 'tin-hot').map(x => x.ma); // chủ đề có gopVao đã gộp vào chủ đề lớn: chỉ còn để đọc dữ liệu cũ
for (const v of M.video || []) if (!dung.includes(v && v.chuDe)) loi.push(`${v && v.id}: chuDe phải là một trong: ${dung.join(', ')}`);
for (const ma of ds) { const k = gopMoi(ma, rd(`du-lieu/chu-de-${ma}.json`), M); video += k.video; tin += k.tin; gg += k.gg; x += k.x; ig += k.ighot; th += k.thhot; fb += k.fbhot; loi.push(...k.loi); }
if (M.bia != null) { if (typeof M.bia !== 'object' || Array.isArray(M.bia)) loi.push('bia phải là { mã video: 1 hoặc 2 }'); else for (const [id, k] of Object.entries(M.bia)) { const f = `bia/${id}.webp`; if (!/^[\w-]{11,24}$/.test(id)) loi.push(`bia / ${id}: mã không đúng dạng`); else if (![1, 2].includes(k)) loi.push(`bia / ${id}: 1 là ảnh dọc, 2 là ảnh ngang`); else if (!fs.existsSync(f)) loi.push(`bia / ${id}: chưa có tệp ${f}`); else if (fs.statSync(f).size > 150000) loi.push(`bia / ${id}: ảnh quá 150 KB`); } }
const vn = (M.video || []).filter(v => v && v.vung === 'vn').length; if (video >= 5 && vn / video > .3) loi.push(`video Việt Nam ${vn}/${video}, chỉ được tối đa 30%`);
console.log(`Nhận ${video} video, ${tin} tin, ${gg} dòng Google Trends, ${x} bài X, ${ig} bài Instagram, ${th} bài Threads, ${fb} bài Facebook`); if (loi.length) { console.error('CÒN LỖI:\n- ' + loi.join('\n- ')); process.exit(1); }
// Thử trước bước GitHub làm sau khi nhận tệp (luu-ngay.js), không ghi gì. Phần nào không có trong moi.json thì trang giữ bản gần nhất.
let k; try { k = require('./luu-ngay.js').luuNgay(M, true); } catch (e) { console.error('CÒN LỖI: chưa lưu được lịch sử ngày: ' + e.message); process.exit(1); }
const giu = [!M.tin && 'tin', !M.xhot && 'X', !M.ighot && 'Instagram', !M.thhot && 'Threads', !M.fbhot && 'Facebook', !M.gg && 'Google Trends'].filter(Boolean);
console.log(`GitHub sẽ ghi thêm vào lịch sử ngày ${k.ngay} (đã có ${k.H.lan.length - 1} lần quét trước trong ngày) và kho cộng dồn, không xóa gì cũ.${giu.length ? ' Giữ bản gần nhất của: ' + giu.join(', ') + '.' : ''}`);
console.log('Đạt');
