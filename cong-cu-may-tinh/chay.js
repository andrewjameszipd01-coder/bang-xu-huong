// node chay.js            : quét, viết du-lieu/moi.json, kiểm, đẩy lên nhánh của công cụ (Task Scheduler chạy lúc 10h).
// node chay.js --khong-day : làm hết trừ bước đẩy lên GitHub (để thử).
// Chỉ thêm mục mới: video đã có trong kho thì bỏ qua. GitHub (workflow "Nhận nội dung mới") tự gộp vào main và lưu lịch sử, không xóa gì cũ.
const fs = require('fs'), path = require('path'), { spawnSync, spawn } = require('child_process');
const C = require('./chung.js');
const { GOC_KHO, GOC_CONG_CU, RIENG, ghi, nhatKy, gioVN, ngayVN, DungLai } = C;
const { moTrinhDuyet } = require('./trinh-duyet.js');
const { sieuKiem } = require('./sieu-kiem.js');
const QUET = { douyin: require('./quet/douyin.js'), xhs: require('./quet/xhs.js'), youtube: require('./quet/youtube.js'), x: require('./quet/x.js'), gg: require('./quet/google-trends.js') };

const KHONG_DAY = process.argv.includes('--khong-day');
const vanDe = []; // điều chủ trang cần biết
const git = (...a) => { const r = spawnSync('git', a, { cwd: GOC_KHO, encoding: 'utf8' }); return { ok: r.status === 0, out: ((r.stdout || '') + (r.stderr || '')).trim() }; };
const docJson = f => JSON.parse(fs.readFileSync(path.join(GOC_KHO, f), 'utf8'));
const tem = gioVN().slice(0, 16).replace(/[-:T]/g, '').replace(/^(\d{8})(\d{4})$/, '$1-$2');

function ketThuc(maThoat) {
  const f = path.join(RIENG, 'nhat-ky', `${tem}.txt`);
  const bc = [...nhatKy, '', vanDe.length ? 'CẦN BẠN XEM:\n- ' + vanDe.join('\n- ') : 'Không có vấn đề.'].join('\n');
  fs.writeFileSync(f, bc, 'utf8');
  console.log('\nNhật ký: ' + f);
  try { fs.rmSync(path.join(RIENG, 'dang-chay.lock'), { force: true }); } catch (e) { /* bỏ qua */ }
  // Có vấn đề thì mở nhật ký cho chủ trang thấy.
  if (vanDe.length && process.platform === 'win32' && !process.argv.includes('--im-lang')) spawn('notepad.exe', [f], { detached: true, stdio: 'ignore' }).unref();
  process.exit(maThoat);
}

function idDaCo() {
  const biet = new Set();
  try { for (const v of docJson('du-lieu/cong-don.json').video || []) biet.add(String(v.id)); } catch (e) { /* chưa có */ }
  try { for (const v of docJson('du-lieu/moi.json').video || []) biet.add(String(v.id)); } catch (e) { /* chưa có */ }
  for (const ma of docJson('du-lieu/chu-de.json').map(x => x.ma)) { try { for (const r of docJson(`du-lieu/chu-de-${ma}.json`).video || []) biet.add(String(r[0])); } catch (e) { /* bỏ qua */ } }
  return biet;
}

function chayClaude(cf, cap, tuNgay) {
  const loiDan = fs.readFileSync(path.join(GOC_CONG_CU, 'huong-dan-claude.md'), 'utf8').replace(/__CAP__/g, cap).replace(/__TU_NGAY__/g, tuNgay);
  const lenh = `${cf.chayClaude || 'claude'} -p --strict-mcp-config --allowedTools "Edit(du-lieu/moi.json)" "Bash(node kiem-moi.js)"`;
  ghi('Đang nhờ Claude Code trên máy viết moi.json...');
  const r = spawnSync(lenh, { cwd: GOC_KHO, input: loiDan, encoding: 'utf8', shell: true, timeout: 30 * 60 * 1000, maxBuffer: 20 * 1024 * 1024 });
  const ra = ((r.stdout || '') + (r.stderr || '')).trim();
  ghi('Claude: ' + (ra.split('\n').filter(Boolean).slice(-3).join(' / ') || '(không in gì)'));
  if (r.error) throw new Error('Không chạy được Claude Code (' + r.error.message + '). Cài Claude Code và đăng nhập, xem README.');
  if (r.status !== 0) throw new Error('Claude Code dừng với mã ' + r.status);
}

(async () => {
  const lock = path.join(RIENG, 'dang-chay.lock');
  if (fs.existsSync(lock) && Date.now() - fs.statSync(lock).mtimeMs < 2 * 36e5) { console.log('Công cụ đang chạy ở cửa sổ khác.'); process.exit(0); }
  fs.writeFileSync(lock, gioVN());
  const cf = C.cauHinh();
  ghi(`Bắt đầu lượt quét trên máy tính, ${gioVN()}${KHONG_DAY ? ' (thử, không đẩy lên)' : ''}`);

  // 1. Lấy bản mới nhất của kho. Thư mục kho này dành riêng cho công cụ: sửa tay trong kho sẽ bị ghi đè.
  let r = git('fetch', '-q', 'origin', 'main');
  if (!r.ok) { vanDe.push('Không lấy được kho từ GitHub: ' + r.out); ketThuc(1); }
  r = git('checkout', '-q', '-f', '-B', cf.nhanh, 'origin/main');
  if (!r.ok) { vanDe.push('Không chuyển được sang nhánh ' + cf.nhanh + ': ' + r.out); ketThuc(1); }
  const biet = idDaCo();
  ghi(`Kho đang có ${biet.size} video, các video này sẽ bỏ qua.`);

  // 2. Quét từng nền tảng. Nền tảng nào gặp xác minh thì dừng riêng nền tảng đó.
  const tho = { quetLuc: gioVN(), video: [], x: [], gg: {}, ghiChu: [] };
  const bat = n => (cf.nenTang || []).includes(n);
  const lam = async (ten, f) => {
    try { const k = await f(); tho.ghiChu.push(...(k.ghiChu || [])); return k; }
    catch (e) { const m = e instanceof DungLai ? e.message : `${ten}: lỗi ${e.message}`; tho.ghiChu.push(m); vanDe.push(m); ghi(m); return {}; }
  };
  if (bat('gg')) { const k = await lam('Google Trends', () => QUET.gg.quet()); tho.gg = k.gg || {}; }
  const canTrinhDuyet = ['douyin', 'xhs', 'youtube', 'x'].some(bat);
  if (canTrinhDuyet) {
    let ctx;
    try { ctx = await moTrinhDuyet(); } catch (e) { vanDe.push(e.message); }
    if (ctx) {
      try {
        for (const n of ['douyin', 'xhs', 'youtube']) if (bat(n)) { const k = await lam(n, () => QUET[n].quet(ctx, cf, biet)); tho.video.push(...(k.video || [])); }
        if (bat('x')) { const k = await lam('X', () => QUET.x.quet(ctx, cf)); tho.x = k.x || []; }
      } finally { await ctx.close().catch(() => {}); }
    }
  }
  const tong = tho.video.length + tho.x.length + (tho.gg.VN || []).length + (tho.gg.US || []).length;
  ghi(`Dữ liệu thô: ${tho.video.length} video, ${tho.x.length} bài X, Google Trends VN ${(tho.gg.VN || []).length} US ${(tho.gg.US || []).length}`);
  fs.writeFileSync(path.join(RIENG, 'tho', `${tem}.json`), JSON.stringify(tho, null, 1));
  if (!tong) { vanDe.push('Không quét được gì mới, không đẩy lên.'); ketThuc(1); }
  fs.mkdirSync(path.join(GOC_CONG_CU, '.tam'), { recursive: true });
  fs.writeFileSync(path.join(GOC_CONG_CU, '.tam', 'tho.json'), JSON.stringify(tho, null, 1));

  // 3. Claude Code trên máy viết moi.json theo CAP-NHAT.md (tiếng Việt, chọn chủ đề, bỏ video không có lời nói).
  const cap = gioVN(), tuNgay = ngayVN(Date.now() - 7 * 864e5);
  try { chayClaude(cf, cap, tuNgay); } catch (e) { vanDe.push(e.message); ketThuc(1); }
  // Bước viết chỉ được sửa moi.json; nếu có tệp khác bị đổi thì trả lại như cũ.
  const st = spawnSync('git', ['status', '--porcelain'], { cwd: GOC_KHO, encoding: 'utf8' }).stdout || '';
  for (const d of st.split('\n').filter(Boolean)) {
    const p = d.slice(3).trim().replace(/^"|"$/g, '');
    if (p !== 'du-lieu/moi.json' && !d.startsWith('??')) { git('checkout', 'HEAD', '--', p); ghi('Trả lại tệp bị đổi ngoài ý muốn: ' + p); }
  }
  let M; try { M = docJson('du-lieu/moi.json'); } catch (e) { vanDe.push('moi.json sau bước viết không đọc được: ' + e.message); ketThuc(1); }
  if (M.cap !== cap) { vanDe.push('Bước viết không tạo moi.json mới (cap không khớp).'); git('checkout', 'HEAD', '--', 'du-lieu/moi.json'); ketThuc(1); }
  const { M: M2, bo } = sieuKiem(M, tho, cap, tuNgay);
  if (bo.length) ghi('Bỏ thêm khi kiểm số liệu: ' + bo.join('; '));
  fs.writeFileSync(path.join(GOC_KHO, 'du-lieu/moi.json'), JSON.stringify(M2, null, 1) + '\n');
  const k = spawnSync(process.execPath, ['kiem-moi.js'], { cwd: GOC_KHO, encoding: 'utf8' });
  const kOut = ((k.stdout || '') + (k.stderr || '')).trim(); ghi('kiem-moi.js: ' + kOut.split('\n').join(' / '));
  if (k.status !== 0 || !/Đạt\s*$/.test(k.stdout || '')) { vanDe.push('kiem-moi.js chưa Đạt, không đẩy lên.'); git('checkout', 'HEAD', '--', 'du-lieu/moi.json'); ketThuc(1); }
  const soMuc = (M2.video || []).length + (M2.xhot || []).length + (M2.gg ? Object.keys(M2.gg).length : 0);
  if (!soMuc) { ghi('Không có mục nào đạt, không đẩy lên.'); git('checkout', 'HEAD', '--', 'du-lieu/moi.json'); ketThuc(0); }

  // 4. Đẩy riêng moi.json lên nhánh của công cụ. GitHub tự kiểm, gộp vào main và lưu lịch sử.
  if (KHONG_DAY) { ghi('Thử xong, không đẩy lên. Tệp đã viết: du-lieu/moi.json'); ketThuc(vanDe.length ? 1 : 0); }
  r = git('add', 'du-lieu/moi.json');
  r = git('-c', 'user.name=Cong cu may tinh', '-c', 'user.email=may-tinh@users.noreply.github.com', 'commit', '-q', '-m', `Nội dung mới từ máy tính ${cap.slice(0, 16)}`);
  if (!r.ok) { vanDe.push('Không commit được: ' + r.out); ketThuc(1); }
  r = git('push', '-q', '-f', 'origin', `HEAD:${cf.nhanh}`);
  if (!r.ok) { vanDe.push('Không đẩy được lên GitHub (xem README, bước đăng nhập GitHub): ' + r.out); ketThuc(1); }
  ghi(`Đã đẩy lên nhánh ${cf.nhanh}: ${(M2.video || []).length} video, ${(M2.xhot || []).length} bài X, Google Trends ${M2.gg ? Object.keys(M2.gg).join(' ') : 'không'}`);

  // 5. Tùy chọn: chép tệp ngày sang thư mục Google Drive trên máy (Google Drive for desktop).
  if (cf.thuMucDrive) {
    await C.ngu(4 * 60 * 1000);
    git('fetch', '-q', 'origin', 'main');
    const ngay = cap.slice(0, 10), s = git('show', `origin/main:du-lieu/lich-su/${ngay}.json`);
    if (!s.ok || !s.out.includes(cap.slice(0, 16))) vanDe.push('Chưa thấy lần quét này trong lịch sử ngày trên GitHub, chưa chép sang Drive.');
    else {
      let f = path.join(cf.thuMucDrive, `trend-on-lap-${ngay}-${cap.slice(11, 16).replace(':', '')}.json`);
      if (fs.existsSync(f)) f = f.replace(/\.json$/, '-may.json');
      try { fs.writeFileSync(f, s.out, { flag: 'wx' }); ghi('Đã chép sang Drive: ' + f); } catch (e) { vanDe.push('Không chép được sang Drive: ' + e.message); }
    }
  }
  ketThuc(vanDe.length ? 1 : 0);
})().catch(e => { vanDe.push('Lỗi: ' + (e && e.stack || e)); ketThuc(1); });
