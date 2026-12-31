// node dem.js : đếm nhanh kho (chỉ đọc, không sửa tệp nào trong kho). Dùng trước và sau mỗi lần đẩy.
//   node dem.js            in số mục, mức tối thiểu X, ảnh bìa còn thiếu, việc đang thiếu của các chủ đề
//   node dem.js --luu      đếm rồi lưu số vào thư mục tạm của máy (không nằm trong kho) để so sau khi đẩy
//   node dem.js --so       đếm lại, so với lần --luu gần nhất; số nào giảm thì báo lỗi (mã thoát 1)
//   node dem.js --thieu-bia  liệt kê mã video chưa có ảnh bìa, đăng trong 7 ngày (ưu tiên bù), YouTube không cần
const fs = require('fs'), os = require('os'), path = require('path');
const R = __dirname, rd = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const C = rd('du-lieu/cong-don.json'), CDS = rd('du-lieu/chu-de.json');
const homNay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); // ngày giờ Việt Nam
const lui = n => new Date(Date.parse(homNay) - n * 864e5).toISOString().slice(0, 10);
const coBia = v => v.nguon === 'youtube' || fs.existsSync(path.join(R, 'bia', v.id + '.webp'));
const ds = k => (C[k] && C[k].ds) || [];

const so = {
  video: C.video.length, anhBia: fs.readdirSync(path.join(R, 'bia')).filter(f => f.endsWith('.webp')).length,
  tin: ds('tin').length, x: ds('xhot').length, instagram: ds('ighot').length, threads: ds('thhot').length, facebook: ds('fbhot').length,
  ggVN: ((C.gg || {}).VN || []).length, ggUS: ((C.gg || {}).US || []).length,
  ngayLichSu: fs.readdirSync(path.join(R, 'du-lieu/lich-su')).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).length,
};
const theoNguon = {}, theoChuDe = {}; for (const v of C.video) { theoNguon[v.nguon] = (theoNguon[v.nguon] || 0) + 1; theoChuDe[v.chuDe] = (theoChuDe[v.chuDe] || 0) + 1; }

if (process.argv.includes('--thieu-bia')) {
  for (const v of C.video) if (!coBia(v) && v.dang >= lui(7)) console.log(v.nguon, v.id, v.dang, v.goc || v.ten || '');
  process.exit(0);
}

const tep = path.join(os.tmpdir(), 'bang-xu-huong-dem.json');
if (process.argv.includes('--so')) {
  if (!fs.existsSync(tep)) { console.error('Chưa có lần đếm trước. Chạy node dem.js --luu trước khi đẩy.'); process.exit(1); }
  const cu = JSON.parse(fs.readFileSync(tep, 'utf8')), giam = [];
  // tin và Google Trends là danh sách mới nhất (thay cả danh sách), nên chỉ so các mục cộng dồn
  for (const k of ['video', 'anhBia', 'x', 'instagram', 'threads', 'facebook', 'ngayLichSu']) { console.log(`${k}: ${cu[k]} -> ${so[k]}`); if (so[k] < cu[k]) giam.push(k); }
  if (giam.length) { console.error('SỐ GIẢM: ' + giam.join(', ') + '. Dừng lại, xem việc "Nhận nội dung mới" trên GitHub.'); process.exit(1); }
  console.log('Không số nào giảm'); process.exit(0);
}

console.log(`Ngày ${homNay} (giờ VN)`);
console.log('Số mục:', JSON.stringify(so));
console.log('Video theo nền tảng:', JSON.stringify(theoNguon));
const thieuChuDe = [];
for (const c of CDS) if (c.ma !== 'tin-hot' && !c.gopVao) { const n = theoChuDe[c.ma] || 0; if (n < 10) thieuChuDe.push(`${c.ma} ${n} (thiếu ${10 - n})`); }
console.log('Chủ đề dưới 10 video:', thieuChuDe.length ? thieuChuDe.join(', ') : 'không có');
const x = ds('xhot'), dem = n => x.filter(a => a.dang >= lui(n)).length, mx = [[1, 10, '24 giờ'], [3, 20, '3 ngày'], [7, 30, '7 ngày']];
console.log('X:', mx.map(([n, can, t]) => `${t} ${dem(n)}/${can}${dem(n) < can ? ' THIẾU' : ''}`).join(', '));
let H = null; try { H = rd(`du-lieu/lich-su/${homNay}.json`); } catch (e) {}
if (H) { const hn = {}; for (const v of H.video || []) hn[v.nguon] = (hn[v.nguon] || 0) + 1;
  console.log(`Hôm nay: ${(H.lan || []).length} lần quét (${(H.lan || []).map(s => s.slice(11, 16)).join(', ')}), video mới theo nền tảng ${JSON.stringify(hn)}, Douyin ${hn.douyin || 0}/10, bài X ${(H.xhot || []).length}`); }
else console.log('Hôm nay chưa có lần quét nào (chưa có tệp lịch sử ngày). Buổi sáng: dựng tin và Google Trends từ du-lieu/thu-thap/ (CAP-NHAT.md, Quét nhanh, bước 2).');
const thieu = {}, thieu7 = {}; for (const v of C.video) if (!coBia(v)) { thieu[v.nguon] = (thieu[v.nguon] || 0) + 1; if (v.dang >= lui(7)) thieu7[v.nguon] = (thieu7[v.nguon] || 0) + 1; }
console.log(`Ảnh bìa còn thiếu: trong 7 ngày ${JSON.stringify(thieu7)} (bù trước, xem node dem.js --thieu-bia), tổng ${JSON.stringify(thieu)}`);
if (process.argv.includes('--luu')) { fs.writeFileSync(tep, JSON.stringify(so)); console.log('Đã lưu số đếm vào ' + tep + ' để so bằng node dem.js --so'); }
