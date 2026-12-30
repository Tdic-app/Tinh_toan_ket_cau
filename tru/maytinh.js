/* Máy tính công thức Excel: chạy đúng công thức của file Tinh_tru_cau_TCVN11823.xlsx (bangtinh.json).
   Mỗi ô chỉ tính khi cần và được nhớ lại cho tới lần nhập số liệu kế tiếp. */
(function (root) {
'use strict';
class Loi extends Error {}                       // lỗi kiểu #VALUE!, #DIV/0!, #N/A
const loi = t => { throw new Loi(t); };
const Mang = (r, c, d) => ({ r, c, d });          // mảng hai chiều trải phẳng
const laMang = v => v !== null && typeof v === 'object' && !(v instanceof Loi);
const cot = s => { let n = 0; for (const k of s) n = n * 26 + k.charCodeAt(0) - 64; return n; };
const tenCot = n => { let s = ''; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = (n - 1 - (n - 1) % 26) / 26; } return s; };

/* ---------- tách từ ---------- */
const TU = /\s*(?:("(?:[^"]|"")*")|((?:'[^']+'|[A-Za-z_][\w.]*)!)|(\$?[A-Z]{1,3}\$?\d+(?![\w(]))|(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|([A-Za-z_][\w.]*)|(<=|>=|<>|[-+*\/^&=<>(),:])|(\{[-\d.,;]+\}))/y;
function tach(s) {
  const T = []; TU.lastIndex = 0;
  while (TU.lastIndex < s.length) {
    const p = TU.lastIndex, m = TU.exec(s);
    if (!m) { if (/^\s*$/.test(s.slice(p))) break; throw Error('Không đọc được công thức: ' + s.slice(p, p + 30)); }
    if (m[1] !== undefined) T.push(['s', m[1].slice(1, -1).replace(/""/g, '"')]);
    else if (m[2]) T.push(['sh', m[2].slice(0, -1).replace(/^'|'$/g, '')]);
    else if (m[3]) T.push(['o', m[3].replace(/\$/g, '')]);
    else if (m[4]) T.push(['n', +m[4]]);
    else if (m[5]) T.push(['t', m[5]]);
    else if (m[7]) { const h = m[7].slice(1, -1).split(';').map(x => x.split(',').map(Number)); T.push(['m', Mang(h.length, h[0].length, h.flat())]); }
    else T.push(['d', m[6]]);
  }
  return T;
}

/* ---------- phép tính trên một trị ---------- */
const so = v => {
  if (v instanceof Loi) throw v;
  if (typeof v === 'number') return v;
  if (v === null || v === undefined) return 0;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const n = v.trim() === '' ? NaN : +v; return Number.isNaN(n) ? loi('#VALUE!') : n;
};
const dung = v => { if (v instanceof Loi) throw v; if (typeof v === 'string') return /^true$/i.test(v) ? true : /^false$/i.test(v) ? false : loi('#VALUE!'); return !!v; };
const huu = x => Number.isFinite(x) ? x : loi('#NUM!');
const hang = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
function ss(a, b) {                                // so sánh theo thứ tự của Excel: số < chữ < logic
  if (a instanceof Loi) throw a; if (b instanceof Loi) throw b;
  if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
  if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
  const x = hang(a), y = hang(b); if (x !== y) return x - y;
  if (x === 1) { a = a.toLowerCase(); b = b.toLowerCase(); }
  return a < b ? -1 : a > b ? 1 : 0;
}

class SoTinh {
  constructor(so) { this.so = so.so; this.ten = so.meta.ten; this.nf = so.nf; this.vn = false; this.ma = new Map(); this.nho = new Map(); }
  dat(sheet, o, v) { const s = this.so[sheet]; if (v === null || v === '' || v === undefined) delete s[o]; else s[o] = s[o] ? [v, ...s[o].slice(1)] : [v]; this.nho.clear(); }
  datTen(t, v) { const [s, o] = this.ten[t]; this.dat(s, o, v); }
  /* trị thô của một ô, lỗi trả về dạng Loi */
  o(sheet, o) {
    let n = this.nho.get(sheet); if (n === undefined) this.nho.set(sheet, n = new Map()); const c = n.get(o); if (c !== undefined) { if (c === SoTinh.DANG) throw Error('Công thức vòng tại ' + sheet + '!' + o); return c; }
    const q = this.so[sheet]?.[o]; if (!q) return null; const v = q[0];
    if (typeof v !== 'string' || v[0] !== '=') return v;
    n.set(o, SoTinh.DANG); let r;
    try { let m = this.ma.get(sheet); if (!m) this.ma.set(sheet, m = new Map()); let f = m.get(o); if (!f || f.v !== v) { f = this.dich(v.slice(1), sheet); f.v = v; m.set(o, f); } r = f(); if (laMang(r)) r = r.d[0]; if (r instanceof Loi) throw r; if (r === null) r = 0; }
    catch (e) { if (!(e instanceof Loi)) { n.delete(o); throw e; } r = e; }
    n.set(o, r); return r;
  }
  t(ten) { const [s, o] = this.ten[ten]; return this.o(s, o); }
  chu(v) { if (v instanceof Loi) throw v; if (v === null) return ''; if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; if (typeof v === 'number') { const s = String(+v.toPrecision(15)); return this.vn ? s.replace('.', ',') : s; } return v; }
  vung(sheet, a, b) {
    const x = a.match(/([A-Z]+)(\d+)/), y = b.match(/([A-Z]+)(\d+)/), c1 = cot(x[1]), c2 = cot(y[1]), r1 = +x[2], r2 = +y[2], K = [];
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) K.push(tenCot(c) + r);
    return () => { const n = K.length, d = new Array(n); for (let i = 0; i < n; i++) d[i] = this.o(sheet, K[i]); return Mang(r2 - r1 + 1, c2 - c1 + 1, d); };
  }
  /* áp một phép tính cho từng phần tử, có trải rộng mảng */
  ap(f, ...a) {
    const m = a.length; let R = 0, C = 0; for (let k = 0; k < m; k++) if (laMang(a[k])) { if (a[k].r > R) R = a[k].r; if (a[k].c > C) C = a[k].c; }
    if (!R) return m === 1 ? f(a[0]) : m === 2 ? f(a[0], a[1]) : f(...a);
    const d = new Array(R * C), t = new Array(m), M = a.map(laMang); let n = 0;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { for (let k = 0; k < m; k++) { const v = a[k]; t[k] = M[k] ? v.d[(v.r === 1 ? 0 : i) * v.c + (v.c === 1 ? 0 : j)] : v; } try { d[n++] = m === 1 ? f(t[0]) : m === 2 ? f(t[0], t[1]) : f(...t); } catch (e) { if (!(e instanceof Loi)) throw e; d[n - 1] = e; } }
    return Mang(R, C, d);
  }
  /* ---------- dịch công thức thành hàm ---------- */
  dich(s, sheet) {
    const T = tach(s), W = this; let i = 0;
    const la = (k, v) => T[i] && T[i][0] === k && (v === undefined || T[i][1] === v), can = v => { if (!la('d', v)) throw Error('Thiếu ' + v + ' trong ' + s); i++; };
    const hai = (duoi, ph) => () => { let a = duoi(); while (T[i] && T[i][0] === 'd' && ph[T[i][1]]) { const f = ph[T[i++][1]], x = a, b = duoi(); a = () => W.ap(f, x(), b()); } return a; };
    const oV = (sh, o) => { if (la('d', ':')) { i++; const b = T[i++][1]; return W.vung(sh, o, b); } return () => W.o(sh, o); };
    const goc = () => {
      const [k, v] = T[i++] || [];
      if (k === 'n' || k === 's' || k === 'm') return () => v;
      if (k === 'sh') return oV(v, T[i++][1]);
      if (k === 'o') return oV(sheet, v);
      if (k === 't') {
        if (la('d', '(')) { i++; const a = []; if (!la('d', ')')) for (;;) { a.push(la('d', ',') || la('d', ')') ? () => null : bt()); if (la('d', ',')) { i++; continue; } break; } can(')'); const f = HAM[v.toUpperCase()]; if (!f) throw Error('Chưa có hàm ' + v); return () => f(W, a); }
        if (/^true$/i.test(v)) return () => true; if (/^false$/i.test(v)) return () => false;
        const t = W.ten[v]; if (!t) throw Error('Chưa có tên ' + v); return () => W.o(t[0], t[1]);
      }
      if (k === 'd' && v === '(') { const e = bt(); can(')'); return e; }
      throw Error('Sai cú pháp: ' + s);
    };
    const dau = () => { if (la('d', '-')) { i++; const a = dau(); return () => W.ap(x => -so(x), a()); } if (la('d', '+')) { i++; return dau(); } return goc(); };
    const mu = hai(dau, { '^': (a, b) => huu(Math.pow(so(a), so(b))) });
    const nhan = hai(mu, { '*': (a, b) => so(a) * so(b), '/': (a, b) => { const y = so(b), x = so(a); return y === 0 ? loi('#DIV/0!') : x / y; } });
    const cong = hai(nhan, { '+': (a, b) => so(a) + so(b), '-': (a, b) => so(a) - so(b) });
    const noi = hai(cong, { '&': (a, b) => W.chu(a) + W.chu(b) });
    const bt = hai(noi, { '=': (a, b) => ss(a, b) === 0, '<>': (a, b) => ss(a, b) !== 0, '<': (a, b) => ss(a, b) < 0, '>': (a, b) => ss(a, b) > 0, '<=': (a, b) => ss(a, b) <= 0, '>=': (a, b) => ss(a, b) >= 0 });
    const f = bt(); if (i !== T.length) throw Error('Thừa ký tự: ' + s); return f;
  }
}
SoTinh.DANG = { dang: 1 };

/* ---------- các hàm Excel có trong bảng tính ---------- */
const HAM = {};
const gom = (a, moi) => { for (const f of a) { const v = f(); if (laMang(v)) for (const x of v.d) { if (x instanceof Loi) throw x; if (typeof x === 'number') moi(x); } else { if (v instanceof Loi) throw v; if (v !== null) moi(so(v)); } } };
const mot = f => (W, a) => W.ap(x => huu(f(so(x))), a[0]());
Object.assign(HAM, {
  IF: (W, a) => { const c = a[0](); if (laMang(c)) return W.ap((k, x, y) => dung(k) ? x : y, c, a[1](), a[2] ? a[2]() : false); return dung(c) ? a[1]() : a[2] ? a[2]() : false; },
  IFERROR: (W, a) => { try { const v = a[0](); if (v instanceof Loi) throw v; return laMang(v) ? W.ap(x => x, Mang(v.r, v.c, v.d.map(x => x instanceof Loi ? a[1]() : x))) : v; } catch (e) { if (!(e instanceof Loi)) throw e; return a[1](); } },
  MAX: (W, a) => { let m = -Infinity; gom(a, x => { if (x > m) m = x; }); return m === -Infinity ? 0 : m; },
  MIN: (W, a) => { let m = Infinity; gom(a, x => { if (x < m) m = x; }); return m === Infinity ? 0 : m; },
  SUM: (W, a) => { let s = 0; gom(a, x => { s += x; }); return s; },
  SUMSQ: (W, a) => { let s = 0; gom(a, x => { s += x * x; }); return s; },
  COUNT: (W, a) => { let n = 0; for (const f of a) { let v; try { v = f(); } catch (e) { if (!(e instanceof Loi)) throw e; continue; } if (laMang(v)) v.d.forEach(x => { if (typeof x === 'number') n++; }); else if (typeof v === 'number') n++; } return n; },
  COUNTIF: (W, a) => { const v = a[0](), k = a[1](); return v.d.filter(x => typeof k === 'string' ? typeof x === 'string' && x.toLowerCase() === k.toLowerCase() : x === k).length; },
  SUMPRODUCT: (W, a) => { const V = a.map(f => f()); if (!V.some(laMang)) return V.reduce((p, x) => p * so(x), 1); const n = V.find(laMang).d.length; let s = 0; for (let i = 0; i < n; i++) { let p = 1; for (const v of V) { const x = laMang(v) ? v.d[i] : v; if (x instanceof Loi) throw x; p *= typeof x === 'number' ? x : 0; } s += p; } return s; },
  AND: (W, a) => { let r = true; for (const f of a) { const v = f(); if (laMang(v)) v.d.forEach(x => { if (x !== null && typeof x !== 'string' && !dung(x)) r = false; }); else if (!dung(v)) r = false; } return r; },
  OR: (W, a) => { let r = false; for (const f of a) { const v = f(); if (laMang(v)) v.d.forEach(x => { if (x !== null && typeof x !== 'string' && dung(x)) r = true; }); else if (dung(v)) r = true; } return r; },
  NOT: (W, a) => W.ap(x => !dung(x), a[0]()),
  ISNUMBER: (W, a) => { let v; try { v = a[0](); } catch (e) { if (!(e instanceof Loi)) throw e; return false; } return laMang(v) ? Mang(v.r, v.c, v.d.map(x => typeof x === 'number')) : typeof v === 'number'; },
  N: (W, a) => { let v = a[0](); if (laMang(v)) v = v.d[0]; if (v instanceof Loi) throw v; return typeof v === 'number' ? v : v === true ? 1 : 0; },
  INDEX: (W, a) => { const v = a[0](); let r = so(a[1]()), c = a[2] ? so(a[2]()) : 1; if (!laMang(v)) return v; if (!a[2] && v.r === 1) { c = r; r = 1; } r = Math.trunc(r); c = Math.trunc(c); if (r === 0 && c <= 1 && v.c === 1 || r === 0 && c === 0) return v; if (r < 1 || c < 1 || r > v.r || c > v.c) loi('#REF!'); const x = v.d[(r - 1) * v.c + c - 1]; if (x instanceof Loi) throw x; return x; },
  MATCH: (W, a) => { const x = a[0](), v = a[1](), k = a[2] ? so(a[2]()) : 1; if (x instanceof Loi) throw x; if (k === 0) { const i = v.d.findIndex(y => !(y instanceof Loi) && y !== null && hang(y) === hang(x) && ss(y, x) === 0); return i < 0 ? loi('#N/A') : i + 1; } let n = 0; v.d.forEach((y, i) => { if (y !== null && !(y instanceof Loi) && hang(y) === hang(x) && (k > 0 ? ss(y, x) <= 0 : ss(y, x) >= 0) && n === i) n = i + 1; }); return n || loi('#N/A'); },
  CHOOSE: (W, a) => { const i = Math.trunc(so(a[0]())); return a[i] && i > 0 ? a[i]() : loi('#VALUE!'); },
  ABS: mot(Math.abs), SQRT: mot(x => x < 0 ? loi('#NUM!') : Math.sqrt(x)), EXP: mot(Math.exp), INT: mot(Math.floor), SIN: mot(Math.sin), COS: mot(Math.cos), TAN: mot(Math.tan), ATAN: mot(Math.atan),
  RADIANS: mot(x => x * Math.PI / 180), DEGREES: mot(x => x * 180 / Math.PI), PI: () => Math.PI,
  ROUND: (W, a) => W.ap((x, n) => lam(so(x), so(n)), a[0](), a[1]()),
  FIXED: (W, a) => W.ap((x, n) => W.vn ? soVN(so(x), so(n)) : soEN(so(x), so(n)), a[0](), a[1] ? a[1]() : 2),
});
const lam = (x, n) => { const k = 10 ** n, y = Math.abs(x) * k; return Math.sign(x) * Math.round(+y.toPrecision(15)) / k; };
const soEN = (x, n) => { const s = Math.abs(lam(x, n)).toFixed(n).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, ','); return (lam(x, n) < 0 ? '-' : '') + s.join('.'); };
const soVN = (x, n) => soEN(x, n).replace(/[.,]/g, c => c === '.' ? ',' : '.');
root.MAYTINH = { SoTinh, Loi, soVN, soEN, cot, tenCot };
})(typeof window !== 'undefined' ? window : globalThis);
