/* Nội dung kết quả dùng chung cho trang và Word; xuất, đọc file Excel */
(function (root) {
'use strict';
const { Loi, soVN, tenCot, cot } = MAYTINH, M = () => root.BANG.meta;
/* trị một ô -> chữ theo định dạng của Excel, kiểu số Việt Nam */
function hien(W, s, o) {
  const v = W.o(s, o); if (v === null) return ''; if (v instanceof Loi) return v.message; if (typeof v === 'boolean') return v ? 'có' : 'không'; if (typeof v === 'string') return v;
  const k = W.nf[W.so[s][o]?.[1] ?? 0]; if (/;/.test(k) && Math.abs(v) < 5e-7) return '–'; if (/E/.test(k)) return v.toExponential(1).replace('.', ',');
  const m = k.split(';')[0].match(/0(?:\.(0+))?$/); if (m) return soVN(v, m[1] ? m[1].length : 0); return soVN(v, Number.isInteger(v) ? 0 : Math.abs(v) < 10 ? 3 : 1);
}
const cau = (W, f) => { const v = W.dich(f.slice(1), 'KetQua')(); return v === null ? '' : String(v); };
/* bảng: các cột c của sheet s, dòng tiêu đề r0, dòng số liệu a..b */
const bang = (W, s, r0, a, b, c, dau) => { const C = c.split(' '), t = [dau || C.map(k => hien(W, s, k + r0))]; for (let r = a; r <= b; r++) if (W.o(s, C[0] + r) !== null) t.push(C.map(k => hien(W, s, k + r))); return t; };
const TAI = ['P (kN)', 'Hx dọc cầu (kN)', 'Hy ngang cầu (kN)', 'My (kN·m)', 'Mx (kN·m)'];
const day = (a, b) => { const r = []; for (let i = cot(a); i <= cot(b); i++) r.push(tenCot(i)); return r.join(' '); };
/* khối: {h1},{h},{p},{b:[]},{t:[[]]},{f:số hình | 'pm'} */
function baoCao(W, d) {
  const m = M(), B = [], coc = W.t('LoaiMong') === 3, c = m.cap, N = (t, k = 2) => { const v = W.t(t); return typeof v === 'number' ? soVN(v, k) : '–'; };
  B.push({ h1: 'Tổng hợp kiểm toán', id: 'tong-hop' }, { p: `Kết luận chung: ${W.t('KLchung')}.` }, { t: bang(W, 'KetQua', 6, m.k1, m.k2, 'A B C D E G').filter((r, i) => !i || r[4] !== '–').map((r, i) => i ? [String(i), ...r.slice(1)] : r) }, { p: W.t('KhuyenAL') });
  B.push({ h: 'Số liệu chính để ghi vào thuyết minh' }, { t: [['Đại lượng', 'Giá trị', 'Đơn vị'], ...Array.from({ length: 9 }, (_, i) => m.k2 + 3 + i).map(r => [hien(W, 'KetQua', 'B' + r), hien(W, 'KetQua', 'C' + r), hien(W, 'KetQua', 'E' + r)])] });
  B.push({ h1: 'Tải trọng', id: 'tai-trong' }, { f: 2 });
  const TD = []; for (let r = 26; r < 180; r++) { const x = W.o('TaiTrong', 'A' + r); if (typeof x === 'string' && /^\d\. /.test(x)) TD.push(r); } TD.push(TD[5] + 18);
  ['Kích thước dẫn xuất', 'Phản lực kết cấu nhịp và hoạt tải', 'Lực ngang từ xe và gối', 'Áp lực đất', 'Gió, va xe, động đất'].forEach((t, i) => { const q = [['Đại lượng', 'Giá trị', 'Đơn vị']]; for (let r = TD[i] + 1; r < TD[i + 1]; r++) { const x = W.o('TaiTrong', 'A' + r); if (typeof x !== 'string' || !x || W.o('TaiTrong', 'B' + r) === null || /^(Số làn chất tải|Hệ số làn m |n·m$|m·Σe quanh)/.test(x) || (/mực nước/i.test(x) && W.t('Zn') < -999)) continue; q.push([x, hien(W, 'TaiTrong', 'B' + r), hien(W, 'TaiTrong', 'C' + r)]); } B.push({ h: t }, { t: q }); });
  B.push({ h: 'Trọng lượng từng bộ phận' }, { p: 'u tính từ mép bệ phía nhịp, z tính từ đáy bệ.' }, { t: bang(W, 'TaiTrong', TD[5] + 1, TD[5] + 2, TD[5] + 16, 'A B C D') });
  const MC = [['A-A, chân tường đỉnh', 'C', 'G'], ['B-B, chân thân mố', 'H', 'L'], ['C-C, đáy bệ', 'M', 'Q']];
  MC.forEach(([t, a, b]) => B.push({ h: `Tải trọng chưa nhân hệ số tại mặt cắt ${t}` }, { t: bang(W, 'ToHop', m.r1 - 1, m.r1, m.r2, 'B ' + day(a, b), ['Tải trọng', ...TAI]) }));
  B.push({ h1: 'Tổ hợp tải trọng', id: 'to-hop' }, { p: 'Hệ số theo Bảng 3 và Bảng 4 của TCVN 11823-3:2017. App khóa bảng này; dự án có quy định riêng thì xuất Excel rồi sửa ở sheet ToHop.' });
  [['C', 'L'], ['M', 'V']].forEach(([a, b]) => B.push({ t: bang(W, 'ToHop', m.rN, m.f1, m.f2, 'B ' + day(a, b)) }));
  MC.forEach(([t, a, b]) => B.push({ h: `Nội lực đã nhân hệ số tại mặt cắt ${t}` }, { t: bang(W, 'ToHop', m.g1 - 1, m.g1, m.g2, 'B ' + day(a, b), ['Tổ hợp', ...TAI]) }));
  const than = (k, t, id, f1, f2) => { const [a, b] = m.RES[k]; B.push({ h1: t, id }, { p: cau(W, c['V' + k]) }, { ff: [f1, f2] }, ...(k === 'B' ? [{ h: 'Biểu đồ nén uốn' }, { f: 'pm' }, { p: 'Đường liền: sức kháng tính toán ở trạng thái cường độ. Đường đứt: trạng thái đặc biệt. Chấm: nội lực từng tổ hợp, chấm lớn là tổ hợp bất lợi nhất.' }] : []), { t: bang(W, 'KetCau', a - 1, a, b, 'A B C D F H E P Q R') }); };
  than('A', 'Tường đỉnh, mặt cắt A-A', 'tuong-dinh', 4, 9); than('B', 'Thân mố, mặt cắt B-B', 'than-mo', 6, 10);
  B.push({ h: 'Cốt thép tối thiểu và khống chế nứt' }, { t: bang(W, 'KetCau', 81, 82, 87, 'A E F G H I J') }, { t: bang(W, 'KetCau', 81, 82, 87, 'A K L M O P Q R') });
  B.push({ h1: 'Bệ mố, mặt cắt M-M và G-G', id: 'be-mo' }, { p: 'Phía nhịp. ' + cau(W, c.M) }, { ff: [13, 11] }, { p: 'Phía đất. ' + cau(W, c.G) }, { ff: [14, 12] }, { t: bang(W, 'BeMong', m.rB.MUI - 1, m.rB.MUI, m.rB.GOT, 'A B D E F G H O P Q') }, { t: bang(W, 'BeMong', m.b1 - 1, m.b1, m.bu2, 'A B C D L M R S') });
  if (coc) {
    const L = [['Cọc', 'x ngang cầu (m)', 'y dọc cầu (m)', 'Nmax, kN']];
    B.push({ h1: 'Móng cọc', id: 'mong' }, { p: cau(W, c.P) }, { f: 1 }, { p: 'Sức chịu tải, nén uốn và lực ngang của cọc tính ở app Tính cọc khoan nhồi với nội lực đáy bệ dưới đây. Trong thuyết minh này lực cọc chỉ dùng để kiểm toán bệ: bệ cứng, cọc thẳng đứng, đầu cọc ngàm vào bệ; ' + (W.t('nKhop') === m.nC ? 'mô men đầu cọc lấy từ app Tính cọc khoan nhồi' : (W.t('nKhop') ? 'mô men đầu cọc của ' + W.t('nKhop') + ' tổ hợp lấy từ app Tính cọc khoan nhồi, còn lại' : 'mô men đầu cọc') + ' tạm tính với M/H = ' + N('lamT', 2) + ' m') + '. Bảng dưới dùng trục của app tính cọc: y dọc cầu, dương về phía nhịp; x ngang cầu. Mx dương nén thêm cọc phía +y, My dương nén thêm cọc phía +x. Lực đặt tại tim đáy bệ; V không gồm trọng lượng cọc.' });
    const q = bang(W, 'XuatAppCoc', m.e0 - 1, m.e0, m.e0 + m.nC - 1, 'A C D E F G'); q[0] = ['Tổ hợp', 'V (kN)', 'Hx (kN)', 'Hy (kN)', 'Mx (kN·m)', 'My (kN·m)']; B.push({ t: q });
    B.push({ t: [['Chọc thủng bệ quanh cọc', 'Giá trị'], ['Chu vi tính toán b₀ (m)', N('boCT', 3)], ['Chiều cao có hiệu dv (m)', N('dvCT', 3)], ['Sức kháng φVn (kN)', N('VrCT', 0)]] });
  } else {
    const q = [['Đại lượng', 'Giá trị', 'Đơn vị']]; for (let r = 23; r < m.mh; r++) if (W.o('MongNong', 'A' + r) !== null && !(W.t('LoaiMong') === 2 && /Nq|Nc|Nγ|Cw|mực nước/.test(W.o('MongNong', 'A' + r))) && !(W.t('LoaiMong') === 1 && /trên đá/.test(W.o('MongNong', 'A' + r))) && !(/mực nước/.test(W.o('MongNong', 'A' + r)) && W.t('DwN') > 999)) q.push(['A', 'G', 'H'].map(k => hien(W, 'MongNong', k + r)));
    B.push({ h1: 'Móng nông, mặt cắt C-C', id: 'mong' }, { p: cau(W, c.VC) }, { p: cau(W, c.N) }, { ff: [8, 15] }, { t: q }, { t: bang(W, 'MongNong', m.mh, m.m1, m.m1 + 17, 'A B C D E F I M N O P Q') });
  }
  B.push({ h1: 'Tường cánh và chiều dài kê gối', id: 'tuong-canh' }, { p: cau(W, c.W) }, ...(W.t('nTC') > 0 ? [{ f: 16 }] : []), ...(W.t('nTC') === 2 && W.t('GiongTC') === 2 ? [{ p: cau(W, c.WP) }, { f: 18 }] : []), ...(() => { const D = [['Đại lượng', 'Giá trị', 'Đơn vị']], g = ([a, b]) => ({ t: [...D, ...Array.from({ length: b - a + 1 }, (_, i) => ['A', 'B', 'C'].map(k => hien(W, 'TuongCanh', k + (a + i))))] }), T_ = W.t('TCT_co') === 1, P_ = W.t('TCP_co') === 1, kh = W.t('khacTC') === 1, o = []; if (T_) o.push({ h: P_ && !kh ? 'Hai tường cánh như nhau' : 'Tường cánh trái' }, g(m.RTC.T)); if (P_ && (kh || !T_)) o.push({ h: 'Tường cánh phải' }, g(m.RTC.P)); if (W.t('coNg') === 1) o.push({ h: 'Hai bên không đối xứng: áp lực đất đẩy ngang cầu tại đáy bệ' }, g(m.RTC.N)); o.push({ h: 'Chiều dài kê gối' }, g(m.RTC.K)); return o; })());
  { const o = m.BS.filter(q => q[1] === 'TRUE' || (x => x === true || (typeof x === 'number' && x !== 0))(W.dich(q[1], 'BoSung')())); B.push({ h1: 'Kiểm toán bổ sung', id: 'bo-sung' }); o.forEach((q, i) => { B.push({ h: q[0].replace(/^\d+\. (.)(.*)$/, (_, a, b) => a + b.toLowerCase().replace(/đ\.(?=\d)/g, 'Đ.')) }, ...(q[2] ? [{ p: q[2] }] : []), { t: [['Đại lượng', 'Giá trị', 'Đơn vị', 'Ghi chú'], ...q[3].map(([t, n, g]) => { const [s, c] = m.ten[n], r = c.replace(/\D/g, ''), z = W.t(n); return [t, z === 99 ? 'chưa nhập' : hien(W, s, c), hien(W, s, 'C' + r), g]; })] }); }); }
  return B;
}
/* căn cứ, lưu ý, phạm vi: lấy từ sheet HuongDan */
function canCu(W) { const B = []; for (let r = 26; r <= 70; r++) { let v = W.o('HuongDan', 'A' + r); if (!v) continue; v = String(v).trim().replace(/ở NhapLieu mục/g, 'ở mục').replace(/mục (\d+) của NhapLieu/g, 'mục $1').replace(/Bảng tính/g, 'App').replace(/bảng tính/g, 'app').replace(/ sửa tọa độ ở MongCoc/, ' sửa tọa độ cọc').replace(/ của BeMong/, ' (sheet BeMong của file Excel)').replace(/ do bạn cung cấp/, ''); const k = v.match(/^\d+\.\s*(.*)/); if (k) B.push({ h: k[1], b: [] }); else if (B.length) B[B.length - 1].b.push(v); } return B; }

/* ---------- Excel ---------- */
const X = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const viet = (o, at, trong, v) => { const s = (at.match(/ s="\d+"/) || [''])[0]; if (v === null || v === undefined || v === '') return `<c r="${o}"${s}>${trong}${trong ? '<v></v>' : ''}</c>`; if (v instanceof Loi) return `<c r="${o}"${s} t="e">${trong}<v>${X(v.message)}</v></c>`; if (typeof v === 'number') return `<c r="${o}"${s}>${trong}<v>${v}</v></c>`; if (typeof v === 'boolean') return `<c r="${o}"${s} t="b">${trong}<v>${+v}</v></c>`; return trong ? `<c r="${o}"${s} t="str">${trong}<v>${X(v)}</v></c>` : `<c r="${o}"${s} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`; };
/* ẩn phần không thuộc kiểu mố đang tính, chia lại trang in cho gọn */
function anBot(W, F, duong) {
  const A = M().an, dk = {}, dung = c => dk[c] ?? (dk[c] = (x => x === true || (typeof x === 'number' && x !== 0))(W.dich(c, 'KetQua')())), H = {}, them = (s, a, b) => { const q = H[s] || (H[s] = new Set()); for (let r = a; r <= b; r++) q.add(r); }, trong = x => x === '–' || x === '' || x === null || x === undefined;
  const sheet = new Set(A.sheet.filter(q => dung(q[1])).map(q => q[0])); A.hang.forEach(([s, a, b, c]) => dung(c) && them(s, a, b));
  const luat = A.luat.map(([t, c]) => [new RegExp(t), c]);
  for (const [s, dau, a, b, C, mat] of A.bang) { let het = true; for (let r = a; r <= b; r++) { const x = C.map(c => W.o(s, c + r)); let n = x[0]; if (typeof n === 'number') n = x[1]; if (typeof n === 'string' && /^[A-Z]{2}$/.test(n) && typeof x[2] === 'string') n = x[2];
    const gt = x.filter((_, i) => mat[i] === '1'), an = (gt.length > 0 && gt.every(trong) && !x.includes('CHƯA NHẬP')) || (typeof n === 'string' && luat.some(([t, c]) => t.test(n) && dung(c))); if (an) them(s, r, r); else het = false; } if (het && dau) them(s, dau, dau); }
  F['xl/workbook.xml'] = F['xl/workbook.xml'].replace(/<sheet [^>]*>/g, m => sheet.has(m.match(/name="([^"]+)"/)[1]) ? m.replace(/state="\w+"/, 'state="hidden"') : m);
  /* đánh lại số thứ tự của các dòng còn hiện */
  for (const [s, , a, b, C] of A.bang) { const h = H[s], p = duong[s]; if (!h || !p) continue; let n = 0, co = false; const so = {}; for (let r = a; r <= b; r++) { const o = C[0] + r; if (typeof W.o(s, o) === 'number' && typeof W.o(s, C[1] + r) === 'string' && !String(W.so[s][o][0]).startsWith('=')) { if (h.has(r)) co = true; else so[o] = ++n; } }
    if (co) for (const o in so) F[p] = F[p].replace(new RegExp(`(<c r="${o}"[^>]*>)<v>[^<]*</v>`), `$1<v>${so[o]}</v>`); }
  for (const s in duong) { const p = duong[s], h = H[s], t = A.trang[s]; if (!h && !t) continue; const an = h || new Set(), cao = {}; let cuoi = 0;
    F[p] = F[p].replace(/<row r="(\d+)"([^>]*?)(\/?)>/g, (m, r, q, k) => { cuoi = +r; cao[r] = +(q.match(/ht="([\d.]+)"/)?.[1] || 15); return an.has(+r) ? `<row r="${r}"${q.replace(/ hidden="\w+"/, '')} hidden="1"${k}>` : m; });
    if (h) { const rl = F[p.replace('worksheets/', 'worksheets/_rels/') + '.rels'], v = rl && rl.match(/Target="[^"]*?(drawings\/drawing\d+\.xml)"/); if (v) F['xl/' + v[1]] = F['xl/' + v[1]].replace(/<(oneCellAnchor|twoCellAnchor)\b[\s\S]*?<\/\1>/g, m => an.has(+m.match(/<row>(\d+)<\/row>/)[1] + 1) ? '' : m); }
    if (t) { const manh = new Set(t.manh), yeu = new Set(t.yeu), g = []; let dau = 3, c = 0, tot = 0, tam = 0, ct = 0, cm = 0;
      for (let r = 3; r <= cuoi; r++) { if (an.has(r)) continue; if (c > 0) { if (manh.has(r)) { tot = r; ct = c; } else if (yeu.has(r)) { tam = r; cm = c; } }
        c += cao[r] || 0; if (c > t.cao + .5) { let x = tot && ct > t.cao * .5 ? tot : tam > tot ? tam : tot || r, y = x === tot ? ct : x === tam ? cm : c - (cao[r] || 0); g.push(x - 1); c -= y; dau = x; tot = tam = 0; } }
      F[p] = F[p].replace(/<rowBreaks[\s\S]*?<\/rowBreaks>/, '<<NGAT>>'); const n = g.length ? `<rowBreaks count="${g.length}" manualBreakCount="${g.length}">${g.map(i => `<brk id="${i}" min="0" max="16383" man="1"/>`).join('')}</rowBreaks>` : '';
      F[p] = F[p].includes('<<NGAT>>') ? F[p].replace('<<NGAT>>', n) : F[p]; } }
  return sheet;
}

/* W: bảng tính đang dùng; vao: {sheet:{ô:trị}} */
async function excel(W, vao, mau, JSZip, kieu = 'blob') {
  const vn = W.vn; W.vn = false; W.nho.clear(); const F = Object.assign({}, mau), rel = {}, duong = {}, z = new JSZip();
  try {
    for (const m of F['xl/_rels/workbook.xml.rels'].matchAll(/<Relationship [^>]*>/g)) rel[m[0].match(/Id="([^"]+)"/)[1]] = 'xl/' + m[0].match(/Target="\/?(?:xl\/)?([^"]+)"/)[1];
    for (const m of F['xl/workbook.xml'].matchAll(/<sheet [^>]*>/g)) { const ten = m[0].match(/name="([^"]+)"/)[1], p = rel[m[0].match(/r:id="([^"]+)"/)[1]], q = Object.assign({}, vao[ten]); duong[ten] = p; if (ten === 'DuLieuHinh') q.Z1 = W.o('DuLieuHinh', 'Z2');
      F[p] = F[p].replace(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, (t, o, at, tr) => { const f = tr && tr.match(/<f>[\s\S]*?<\/f>|<f\/>/); if (f) return viet(o, at, f[0], W.o(ten, o)); return o in q ? viet(o, at, '', q[o]) : t; }); }
    anBot(W, F, duong);
  } finally { W.vn = vn; W.nho.clear(); }
  for (const p in F) z.file(p, F[p]); return z.generateAsync({ type: kieu, compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
/* đọc file Excel tính mố: tìm ô nhập theo tên vùng nên đọc được cả các bản cũ hơn */
async function docExcel(buf, JSZip) {
  const z = await JSZip.loadAsync(buf), P = s => new DOMParser().parseFromString(s, 'application/xml'), g = async p => { const q = z.file(p); return q ? P(await q.async('string')) : null; }, wb = await g('xl/workbook.xml'), rl = await g('xl/_rels/workbook.xml.rels'), ss = await g('xl/sharedStrings.xml'); if (!wb || !rl) throw Error('Không phải file Excel .xlsx');
  const str = ss ? [...ss.getElementsByTagName('si')].map(s => [...s.getElementsByTagName('t')].map(t => t.textContent).join('')) : [], rel = {}; for (const r of rl.getElementsByTagName('Relationship')) { const t = r.getAttribute('Target'); rel[r.getAttribute('Id')] = t[0] === '/' ? t.slice(1) : 'xl/' + t; }
  const S = {}; for (const s of wb.getElementsByTagName('sheet')) { const n = s.getAttribute('name'); if (n !== 'NhapLieu' && n !== 'MongCoc') continue; const x = await g(rel[s.getAttribute('r:id')]), o = {}; for (const c of x.getElementsByTagName('c')) { const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], i = c.getElementsByTagName('is')[0]; let q = t === 's' && v ? str[+v.textContent] : t === 'inlineStr' && i ? i.textContent : v ? v.textContent : ''; if (q !== '' && (!t || t === 'n')) q = +q; o[c.getAttribute('r')] = q; } S[n] = o; }
  if (!S.NhapLieu || !S.MongCoc) throw Error('File không đúng mẫu: cần file Excel tính mố, có sheet NhapLieu và MongCoc');
  const d = { so: {}, coc: [], duAn: S.NhapLieu.B3 || '', hangMuc: S.NhapLieu.B4 || '', nguoi: S.NhapLieu.B5 || '' }; let n = 0;
  for (const t of wb.getElementsByTagName('definedName')) { const k = t.getAttribute('name'), m = t.textContent.match(/^'?NhapLieu'?!\$([A-Z]+)\$(\d+)$/); if (!m || !(k in M().o || k === 'Zday')) continue; const v = S.NhapLieu[m[1] + m[2]]; d.so[k] = v === undefined ? '' : v; n++; }
  if (n < 50) throw Error('Không tìm thấy các ô nhập liệu của file tính mố'); for (let r = 6; r <= 45; r++) { const x = S.MongCoc['C' + r], y = S.MongCoc['B' + r]; if (typeof x === 'number' && typeof y === 'number') d.coc.push({ x, y }); } const q = S.MongCoc, th = []; for (let j = 0; j < M().nC; j++) { const g = c => q[c + (6 + j)], a = 'RSTUVWX'.split('').map(g); th.push(a.every(x => typeof x === 'number') ? { V: a[0], Hy: a[1], Hx: a[2], My: a[3], Mx: a[4], dMy: a[5], dMx: a[6] } : null); } if (th.some(Boolean)) d.tuCoc = { n: q.R4, sy: q.S4, sx: q.T4, D: q.U4, yc: q.V4, xc: q.W4, th }; return d;
}

/* ---------- Word ---------- */
async function word(W, d, hinh, K, nhap) {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel, ImageRun, Footer, PageNumber, BorderStyle, VerticalAlign } = K, F = 'Times New Roman', WD = 9640;
  const p = (t, a = {}) => new Paragraph({ spacing: { after: 100, line: 276 }, alignment: a.al, keepNext: a.kn, children: [new TextRun({ text: t, font: F, size: a.size || 24, bold: a.bold, italics: a.it })] });
  const H = (t, l) => new Paragraph({ heading: l === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2, keepNext: true, spacing: { before: l === 1 ? 280 : 180, after: 100 }, children: [new TextRun({ text: t, font: F, size: l === 1 ? 26 : 24, bold: true, color: '000000' })] });
  const bd = { style: BorderStyle.SINGLE, size: 4, color: '7F8C8A' }, la = v => /^[-–−]?[\d.,E]*$/.test(v) && v !== '';
  const tb = t => { const n = t[0].length, dai = t[0].map((_, j) => Math.max(n > 7 ? 5 : 8, Math.min(42, Math.max(...t.map((r, i) => i ? String(r[j] ?? '').length : Math.max(...String(r[j] ?? '').split(' ').map(x => x.length))))) + 1)), s = dai.reduce((a, b) => a + b, 0), w = dai.map(v => Math.round(v / s * WD)), sz = n > 10 ? 15 : n > 8 ? 17 : n > 5 ? 19 : 22;
    return new Table({ width: { size: WD, type: WidthType.DXA }, columnWidths: w, rows: t.map((r, i) => new TableRow({ tableHeader: i === 0, cantSplit: true, children: r.map((v, j) => { v = String(v ?? ''); return new TableCell({ width: { size: w[j], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, borders: { top: bd, bottom: bd, left: bd, right: bd }, margins: { top: 30, bottom: 30, left: 60, right: 60 }, shading: i ? undefined : { fill: 'E4EAF0' }, children: [new Paragraph({ alignment: i === 0 ? AlignmentType.CENTER : la(v) ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text: v, font: F, size: sz, bold: i === 0 || v === 'KHÔNG ĐẠT', color: v === 'KHÔNG ĐẠT' ? 'C00000' : '000000' })] })] }); }) })) }); };
  const anh = k => { const h = hinh[k]; return h ? [new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 80 }, children: [new ImageRun({ type: 'png', data: h.data, transformation: { width: h.w, height: h.h } })] }), p(h.ten, { al: AlignmentType.CENTER, it: true, size: 22 })] : []; };
  const C = [p('THUYẾT MINH TÍNH TOÁN', { al: AlignmentType.CENTER, bold: true, size: 30 }), p('MỐ CẦU CHỮ U BÊ TÔNG CỐT THÉP THEO TCVN 11823:2017', { al: AlignmentType.CENTER, bold: true, size: 26 })];
  if (d.duAn) C.push(p('Dự án: ' + d.duAn)); if (d.hangMuc) C.push(p('Hạng mục: ' + d.hangMuc)); if (d.nguoi) C.push(p('Người tính, kiểm tra: ' + d.nguoi));
  let n = 1; C.push(H(`${n}. Số liệu đầu vào`, 1), ...anh(0), ...anh(17)); nhap.forEach(([t, q]) => C.push(H(t, 2), tb(q)));
  for (const b of baoCao(W, d)) { if (b.h1) C.push(H(`${++n}. ${b.h1}`, 1)); if (b.h) C.push(H(b.h, 2)); if (b.p) C.push(p(b.p)); if (b.t && b.t.length > 1) C.push(tb(b.t), p('', { size: 12 })); if (b.f !== undefined) C.push(...anh(b.f)); if (b.ff) b.ff.forEach(k => C.push(...anh(k))); }
  C.push(H(`${++n}. Căn cứ và lưu ý`, 1)); canCu(W).filter(b => !/Tổ hợp tải trọng/.test(b.h)).forEach(b => { C.push(H(b.h, 2)); b.b.forEach(t => C.push(p('- ' + t))); });
  C.push(p('Kết quả phải được kỹ sư kiểm tra trước khi đưa vào hồ sơ.', { it: true }));
  const doc = new Document({ styles: { default: { document: { run: { font: F, size: 24 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1300, right: 966 } } }, footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ['Trang ', PageNumber.CURRENT, '/', PageNumber.TOTAL_PAGES], font: F, size: 20 })] })] }) }, children: C }] });
  return Packer.toBlob(doc);
}
/* gói số liệu gửi sang app tính cọc: tổ hợp tại tim đáy bệ và tọa độ cọc, y dọc cầu */
function goiCoc(W, d) {
  const m = M(), so = o => { const v = W.o('XuatAppCoc', o); return typeof v === 'number' ? v : 0; }, th = [], coc = [];
  for (let i = 0; i < m.nC; i++) { const r = m.e0 + i; th.push({ ten: String(W.o('XuatAppCoc', 'A' + r)), tt: so('B' + r), V: so('C' + r), Hx: so('D' + r), Hy: so('E' + r), Mx: so('F' + r), My: so('G' + r) }); }
  for (let i = 0; i < 40; i++) { const x = W.o('XuatAppCoc', 'I' + (m.e0 + i)), y = W.o('XuatAppCoc', 'J' + (m.e0 + i)); if (typeof x === 'number' && typeof y === 'number') coc.push({ x, y }); }
  return { nguon: 'tinh-mo', v: 1, duAn: d.duAn, hangMuc: d.hangMuc, th, coc, lx: W.t('Bmo'), ly: W.t('Lbe'), Zbe: W.t('Zday'), D: W.t('Dcoc') };
}
root.XUATMO = { hien, baoCao, canCu, excel, docExcel, word, goiCoc, cau };
})(typeof window !== 'undefined' ? window : globalThis);
