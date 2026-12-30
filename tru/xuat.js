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
const day = (a, b) => { const r = []; for (let i = cot(a); i <= cot(b); i++) r.push(tenCot(i)); return r.join(' '); };
/* khối: {h1},{h},{p},{b:[]},{t:[[]]},{f:số hình | 'pm'} */
function baoCao(W, d) {
  const m = M(), B = [], coc = W.t('LoaiMong') === 3, hai = W.t('nCot') === 2, c = m.cap, X_ = Object.values(m.XU), V_ = Object.values(m.XV), U_ = Object.values(m.BU), C_ = Object.values(m.BV);
  const dl = (s, a, b) => { if (s === 'LienTucNhiet') { const q = [['Đại lượng', 'Giá trị', 'Đơn vị']]; for (let r = a; r <= b; r++) { const x = W.o(s, 'A' + r); if (typeof x === 'string' && x) q.push([x, hien(W, s, 'D' + r), W.o(s, 'E' + r) || '']); } return q; } const [cB, cC] = s === 'TaiTrong' ? ['B', 'C'] : ['G', 'H'], nC_ = W.t('nCp'), q = [['Đại lượng', 'Giá trị', 'Đơn vị']]; for (let r = a; r <= b; r++) { const x = W.o(s, 'A' + r), y = W.o(s, cB + r), k_ = typeof x === 'string' && x.match(/^(?:Cấp|Thân, cấp) (\d)/); if (k_ && (nC_ < 2 || +k_[1] > nC_)) continue; if (typeof x !== 'string' || !x || typeof y !== 'number' || y < -9000 || y > 9e8 || /^(Số làn chất tải|Hệ số làn m|n·m$|m·Σe quanh|Xe tải|Xe hai trục|Hai xe tải|Dòng khống chế)/.test(x)) continue; const u = W.o(s, cC + r); q.push([x, hien(W, s, cB + r), typeof u === 'string' ? u : '']); } return q; };
  B.push({ h1: 'Tổng hợp kiểm toán', id: 'tong-hop' }, { p: `Kết luận chung: ${W.t('KLchung')}.` }, { t: bang(W, 'KetQua', 6, m.k1, m.k2, 'A B C D E G').filter((r, i) => !i || r[4] !== '–').map((r, i) => i ? [String(i), ...r.slice(1)] : r) });
  B.push({ h: 'Số liệu chính để ghi vào thuyết minh' }, { t: [['Đại lượng', 'Giá trị', 'Đơn vị'], ...Array.from({ length: 8 }, (_, i) => m.k2 + 3 + i).map(r => [hien(W, 'KetQua', 'B' + r), hien(W, 'KetQua', 'C' + r), hien(W, 'KetQua', 'D' + r) || hien(W, 'KetQua', 'E' + r)])] });
  B.push({ h1: 'Tính kích thước hình học', id: 'hinh-hoc' }, { p: 'Chỉ tính hình học từ số liệu nhập, chưa có tải trọng. Thể tích, diện tích, tay đòn ở đây được dùng cho phần tải trọng.' });
  m.hh.forEach(q => B.push({ h: q.h.replace(/^[\d.]+ /, '') }, { t: bang(W, '2.HinhHoc', q.r0, q.a, q.b, q.c).filter((r, i) => !i || r.slice(q.h.startsWith('2.3') ? 2 : 1).some(x => /\d/.test(x))) }));
  B.push({ h1: 'Tính tải trọng theo TCVN 11823-3:2017', id: 'tai-trong' }, { ff: [4, 3] }); const TD = []; for (let r = 26; r < 380; r++) { const x = W.o('TaiTrong', 'A' + r); if (typeof x === 'string' && /^\d\. /.test(x)) TD.push(r); }
  TD.forEach((r, i) => i && B.push({ h: String(W.o('TaiTrong', 'A' + r)).replace(/^\d\. /, '') }, { t: dl('TaiTrong', r + 1, (TD[i + 1] || r + 45) - 1) }));
  B.push({ h: 'Tải trọng chưa nhân hệ số tại chân thân trụ' }, { t: bang(W, 'ToHop', m.r1 - 1, m.r1, m.r1 + Object.keys(m.LR).length - 1, 'B C D E F G H I') });
  if (W.t('XetLTN') === 1) { const n = W.t('nTua'); B.push({ h: 'Chuỗi nhịp liên tục nhiệt' }, { p: cau(W, c.L) }, { f: 11 }, { t: bang(W, 'LienTucNhiet', 28, 29, 28 + n, 'A B C D E F H I J K L') }, { t: dl('LienTucNhiet', 40, 52).map((r, i) => i ? r : r) }); }
  B.push({ h1: 'Tổ hợp tải trọng tại đáy bệ', id: 'to-hop' }, { p: 'Hệ số theo Bảng 3 và Bảng 4 của TCVN 11823-3:2017; mỗi tổ hợp xét lực ngang cầu và xe lệch về hai phía (dấu + và −). App khóa bảng hệ số; dự án có quy định riêng thì xuất Excel rồi sửa ở sheet ToHop. Lực đặt tại tim đáy bệ. V nén dương, gồm bệ và đất trên bệ, không gồm trọng lượng cọc. y dọc cầu, dương về nhịp phải; x ngang cầu. Mx dương nén thêm cọc phía +y, My dương nén thêm cọc phía +x.' });
  { const q = bang(W, 'XuatAppCoc', m.e0 - 1, m.e0, m.e0 + m.nC - 1, 'A C D E F G'); q[0] = ['Tổ hợp', 'V (kN)', 'Hx (kN)', 'Hy (kN)', 'Mx (kN·m)', 'My (kN·m)']; B.push({ t: q }); }
  B.push({ h1: 'Xà mũ và vai kê gối', id: 'xa-mu' }, { p: cau(W, c.X) }, { ff: [8, 6] }, { t: bang(W, 'XaMu', m.XC[0], m.XC[0] + 1, m.XC[1], hai ? 'A B C D E F G H' : 'A B G') }, { t: bang(W, 'XaMu', X_[0] - 1, X_[0], X_[X_.length - 1], 'A D E F G H I J O P').filter((r, i) => !i || hai || /^A-A/.test(r[0])) }, { t: bang(W, 'XaMu', V_[0] - 1, V_[0], V_[1], 'A B D G H I J K L P').filter((r, i) => !i || hai || /^A-A/.test(r[0])) });
  if (W.t('coGi') === 1) B.push({ h: 'Giằng ngang giữa hai cột' }, { p: `Đỉnh giằng cách đỉnh bệ ${MAYTINH.soVN(W.t('zDgi'), 2)} m, giằng cao ${MAYTINH.soVN(W.t('zDgi') - W.t('zAgi'), 2)} m, dày ${MAYTINH.soVN(W.t('bGd'), 2)} m, dài thông thủy ${MAYTINH.soVN(W.t('Lgi'), 2)} m. Mô men, lực cắt lấy tại mặt cột, đổi dấu theo chiều lực ngang.` }, { t: bang(W, 'XaMu', m.XG.Gt - 1, m.XG.Gt, m.XG.Gd, 'A D E F G H I J O P') }, { t: bang(W, 'XaMu', m.XG.V - 1, m.XG.V, m.XG.V, 'A B D G H I J K L M') });
  if (W.t('CoVK') === 1) { let a = V_[1] + 1; while (a < V_[1] + 9 && !/VAI KÊ/.test(String(W.o('XaMu', 'A' + a)))) a++; B.push({ h: 'Vai kê gối' }, { p: cau(W, c.K) }, { f: 7 }, { t: dl('XaMu', a + 1, a + 40) }); }
  B.push({ h1: 'Thân trụ', id: 'than-tru' }, { p: cau(W, c.T) }, { ff: [5, 'pm'] }, { t: dl('ThanTru', 28, m.RT[1][0] - 2) }); for (const j of hai ? [1, 2] : [1]) { const [a, b] = m.RT[j]; B.push({ h: hai ? `Cột ${j === 1 ? 'trái' : 'phải'}` : 'Kiểm toán theo từng tổ hợp' }, { t: bang(W, 'ThanTru', a - 1, a, b, 'A B I J K M P Q') }); }
  if (W.t('nCp') > 1) { B.push({ h: 'Thân giật cấp' }, { p: cau(W, c.C) }, { f: 14 }); for (let k = 2; k <= W.t('nCp'); k++) { const [a, b] = m.CAPS[k], S = 'CapThan' + k; B.push({ h: `Chân cấp ${k}, tiết diện ${W.t('tB2_' + k)} m, cao độ ${soVN(W.t('tAn_' + k), 2)} m` }, { t: dl(S, 7, a - 3).concat(dl(S, b + 3, b + 90).slice(1).filter(r => /^(D\/C|Ứng suất|Cự ly)/.test(r[0]))) }, { t: bang(W, S, a - 1, a, b, 'A B I J K M P Q') }); } }
  B.push({ h1: 'Bệ trụ', id: 'be-tru' }, { p: cau(W, c.Dd) }, { p: cau(W, c.Nd) }, { ff: [9, 10] }, { t: bang(W, 'BeMong', U_[0] - 1, U_[0], U_[U_.length - 1], 'A D E F G H I J O P').filter((r, i) => !i || hai || !/^G-G/.test(r[0])) }, { t: bang(W, 'BeMong', C_[0] - 1, C_[0], C_[1], 'A B D G H I J K L M N').map(r => r.filter((_, i) => i !== 7)) }, { t: bang(W, 'BeMong', m.bu1 - 1, m.bu1, m.bb2, 'A B F G H I J K L M') });
  { const o = m.BS.filter(q => q[1] === 'TRUE' || (x => x === true || (typeof x === 'number' && x !== 0))(W.dich(q[1], 'BoSung')())); B.push({ h1: 'Kiểm toán bổ sung', id: 'bo-sung' }); o.forEach((q, i) => { B.push({ h: q[0].replace(/^\d+\. (.)(.*)$/, (_, a, b) => a + b.toLowerCase().replace(/đ\.(?=\d)/g, 'Đ.')) }, ...(q[2] ? [{ p: q[2] }] : []), ...(i === 0 ? (hai ? ['At', 'Bt', 'Bd'] : ['At']).map(k => ({ t: bang(W, 'BoSung', m.BSX[k][0] - 1, m.BSX[k][0], m.BSX[k][1], 'A B C D G H I J K').map((r, j) => j ? r : [{ At: 'A-A, thép trên', Bt: 'B-B, thép trên', Bd: 'B-B, thép dưới' }[k], ...r.slice(1)]) })) : []), { t: [['Đại lượng', 'Giá trị', 'Đơn vị', 'Ghi chú'], ...q[3].map(([t, n, g]) => { const [s, c] = m.ten[n], r = c.replace(/\D/g, ''), z = W.t(n); return [t, z === 99 ? 'chưa nhập' : hien(W, s, c), hien(W, s, 'C' + r), g]; })] }); }); }
  if (coc) B.push({ h1: 'Móng cọc', id: 'mong' }, { p: cau(W, c.P) }, { f: 2 }, { p: `Sức chịu tải, nén uốn và lực ngang của cọc tính ở app Tính cọc khoan nhồi. Ở đây lực cọc chỉ dùng để kiểm toán bệ: bệ tuyệt đối cứng, đầu cọc ngàm; mô men đầu cọc tính với M/H = ${soVN(W.t('lamT') ?? 0, 2)} m.` });
  else B.push({ h1: 'Móng nông', id: 'mong' }, { p: cau(W, c.N) }, { ff: [12, 13] }, { t: (() => { const q = [['Đại lượng', 'Giá trị', 'Đơn vị']]; for (let r = 25; r < m.m1 - 1; r++) { const x = W.o('MongNong', 'A' + r); if (typeof x === 'string' && x && !(W.t('LoaiMong') === 2 && /^(N[qcγ]|Cw|Độ sâu mực)/.test(x)) && !(W.t('LoaiMong') === 1 && /trên đá/.test(x))) q.push([x, hien(W, 'MongNong', 'G' + r), W.o('MongNong', 'H' + r) || '']); } q.push(['Độ lún đàn hồi, SD.Ia', W.t('EsNen') > 0 ? soVN(W.t('LunMN'), 1) : 'chưa nhập mô đun nền', W.t('EsNen') > 0 ? 'mm' : '']); return q; })() }, { t: bang(W, 'MongNong', m.m1 - 1, m.m1, m.m2, 'A B C D E F K L M N') });
  return B;
}
/* căn cứ, lưu ý, phạm vi: lấy từ sheet HuongDan */
function canCu(W) { const B = []; let bo = true; for (let r = 3; r <= 63; r++) { let v = W.o('HuongDan', 'A' + r); if (!v) continue; v = String(v).trim().replace(/^• /, '').replace(/Bảng tính/g, 'App').replace(/bảng tính/g, 'app').replace(/ở NhapLieu mục/g, 'ở mục'); const k = v.match(/^\d+\.\s*(.*)/); if (k) { bo = /Trình tự|Chọn thân|Chuyển sang/.test(k[1]); if (!bo) B.push({ h: k[1], b: [] }); } else if (!bo) B[B.length - 1].b.push(v); } return B; }

/* ---------- Excel ---------- */
const X = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const viet = (o, at, trong, v) => { const s = (at.match(/ s="\d+"/) || [''])[0]; if (v === null || v === undefined || v === '') return `<c r="${o}"${s}>${trong}${trong ? '<v></v>' : ''}</c>`; if (v instanceof Loi) return `<c r="${o}"${s} t="e">${trong}<v>${X(v.message)}</v></c>`; if (typeof v === 'number') return `<c r="${o}"${s}>${trong}<v>${v}</v></c>`; if (typeof v === 'boolean') return `<c r="${o}"${s} t="b">${trong}<v>${+v}</v></c>`; return trong ? `<c r="${o}"${s} t="str">${trong}<v>${X(v)}</v></c>` : `<c r="${o}"${s} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`; };
/* W: bảng tính đang dùng; vao: {sheet:{ô:trị}} */
/* ẩn phần không thuộc mô hình đang tính, chia lại trang in cho gọn */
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
/* đọc file Excel tính trụ: tìm ô nhập theo tên vùng nên đọc được cả các bản cũ hơn */
async function docExcel(buf, JSZip) {
  const z = await JSZip.loadAsync(buf), P = s => new DOMParser().parseFromString(s, 'application/xml'), g = async p => { const q = z.file(p); return q ? P(await q.async('string')) : null; }, wb = await g('xl/workbook.xml'), rl = await g('xl/_rels/workbook.xml.rels'), ss = await g('xl/sharedStrings.xml'); if (!wb || !rl) throw Error('Không phải file Excel .xlsx');
  const str = ss ? [...ss.getElementsByTagName('si')].map(s => [...s.getElementsByTagName('t')].map(t => t.textContent).join('')) : [], rel = {}; for (const r of rl.getElementsByTagName('Relationship')) { const t = r.getAttribute('Target'); rel[r.getAttribute('Id')] = t[0] === '/' ? t.slice(1) : 'xl/' + t; }
  const S = {}; for (const s of wb.getElementsByTagName('sheet')) { const n = s.getAttribute('name'); if (n !== 'NhapLieu' && n !== 'MongCoc') continue; const x = await g(rel[s.getAttribute('r:id')]), o = {}; for (const c of x.getElementsByTagName('c')) { const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], i = c.getElementsByTagName('is')[0]; let q = t === 's' && v ? str[+v.textContent] : t === 'inlineStr' && i ? i.textContent : v ? v.textContent : ''; if (q !== '' && (!t || t === 'n')) q = +q; o[c.getAttribute('r')] = q; } S[n] = o; }
  if (!S.NhapLieu || !S.MongCoc) throw Error('File không đúng mẫu: cần file Excel tính trụ, có sheet NhapLieu và MongCoc');
  const d = { so: {}, coc: [], duAn: S.NhapLieu.B3 || '', hangMuc: S.NhapLieu.B4 || '', nguoi: S.NhapLieu.B5 || '' }; let n = 0;
  for (const t of wb.getElementsByTagName('definedName')) { const k = t.getAttribute('name'), m = t.textContent.match(/^'?NhapLieu'?!\$([A-Z]+)\$(\d+)$/); if (!m || !(k in M().o || k === 'Zday')) continue; const v = S.NhapLieu[m[1] + m[2]]; d.so[k] = v === undefined ? '' : v; n++; }
  if (!('nCot' in d.so)) throw Error('Đây không phải file Excel tính trụ'); if (n < 90) throw Error('Không tìm thấy các ô nhập liệu của file tính trụ'); for (let r = 6; r <= 45; r++) { const x = S.MongCoc['C' + r], y = S.MongCoc['B' + r]; if (typeof x === 'number' && typeof y === 'number') d.coc.push({ x, y }); } return d;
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
  const C = [p('THUYẾT MINH TÍNH TOÁN', { al: AlignmentType.CENTER, bold: true, size: 30 }), p('TRỤ CẦU BÊ TÔNG CỐT THÉP THEO TCVN 11823:2017', { al: AlignmentType.CENTER, bold: true, size: 26 })];
  if (d.duAn) C.push(p('Dự án: ' + d.duAn)); if (d.hangMuc) C.push(p('Hạng mục: ' + d.hangMuc)); if (d.nguoi) C.push(p('Người tính, kiểm tra: ' + d.nguoi));
  let n = 1; C.push(H(`${n}. Số liệu đầu vào`, 1), ...anh(15), ...anh(0), ...anh(1)); nhap.forEach(([t, q]) => C.push(H(t, 2), tb(q)));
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
  return { nguon: 'tinh-tru', v: 1, duAn: d.duAn, hangMuc: d.hangMuc, th, coc, lx: W.t('bBe'), ly: W.t('dBe'), Zbe: W.t('Zday'), D: W.t('Dcoc') };
}
root.XUATTRU = { hien, baoCao, canCu, excel, docExcel, word, goiCoc, cau };
})(typeof window !== 'undefined' ? window : globalThis);
