// Chạy: node kiem-tra/chay-mau.js
// Tính sáu dầm mẫu và so số mục không đạt, vài trị chính với kết quả ngày 31/12/2026.
const D = require('../tinh.js');
const CHUAN = {
  ST:  { hong: 4, n: 33, Mu: 13868, Vu: 1725 },
  STB: { hong: 6, n: 33, Mu: 16905, Vu: 1186 },
  STK: { hong: 3, n: 43, Mu: 15282, Vu: 1368 },
  BR:  { hong: 1, n: 27, Mu: 1765,  Vu: 695 },
  I:   { hong: 1, n: 27, Mu: 13585, Vu: 1257 },
  T:   { hong: 0, n: 23, Mu: 11486, Vu: 1261 }
};
let loi = 0;
for (const k in CHUAN) {
  const c = CHUAN[k], r = D.run(D.MAU[k].f());
  const lay = t => Math.round(r.kq.find(q => q.ten.startsWith(t)).v);
  const co = { hong: r.hong.length, n: r.kq.length, Mu: lay('Mu ≤'), Vu: lay('Vu ≤') };
  const lech = Object.keys(c).filter(x => Math.abs(c[x] - co[x]) > 1e-9);
  if (lech.length) loi++;
  console.log((lech.length ? 'LỆCH ' : 'KHỚP ') + D.MAU[k].ten + ': ' + co.hong + '/' + co.n + ' mục không đạt; Mu = ' + co.Mu + ' kN·m; Vu = ' + co.Vu + ' kN' + (lech.length ? ' | khác ở ' + lech.join(', ') : ''));
}
process.exit(loi ? 1 : 0);
