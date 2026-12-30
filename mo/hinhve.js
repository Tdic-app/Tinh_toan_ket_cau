/* Vẽ hình SVG từ số liệu dựng hình của bảng tính (sheet DuLieuHinh) và biểu đồ nén uốn */
(function (root) {
'use strict';
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* màu bản in -> màu nền tối */
const TOI = { '1F3864': 'a9c4f0', '9AA5AD': '7d8a93', 'A0522D': 'd99a72', '4A7A5C': '86c39d', '8B6B3E': 'd3ad76', '1F74A8': '6fb8e4', '5B6770': 'a8b4bc', 'C00000': 'ff8a80', '7A1FA2': 'd59bf0', 'C63F16': 'ff8658', '22303A': 'e2e9ed', 'B9770E': 'eab04f', '7F8C8D': '93a0a5', 'B45F06': 'f0a65a', '1D6F45': '74cf9f' };
const mau = (c, inn) => inn ? '#' + c : `light-dark(#${c},#${TOI[c] || c})`;
/* hình thứ i trong meta.hinh; w: bề rộng px; inn: bản in (Word) */
function ve(W, H, w, inn) {
  const h = Math.round(w * H.H / H.W), z = w / H.W, S = 'DuLieuHinh', q = [], chu = [], nen = inn ? '#fff' : 'var(--bg)', id = 'k' + Math.random().toString(36).slice(2, 8);
  for (const s of H.S) {
    const P = []; for (let r = s.r1; r <= s.r2; r++) { const x = W.o(S, 'E' + r), y = W.o(S, 'F' + r); if (typeof x === 'number' && typeof y === 'number') P.push([x * z, h - y * z]); }
    if (!P.length) continue; const c = mau(s.c, inn);
    if (s.lb) {
      const t = W.o(S, 'A' + s.r1), [x, y] = P[0]; if (typeof t !== 'string' || !t || x < 0 || x > w || y < 0 || y > h) continue;
      const [vt, co, dam] = s.lb, sz = Math.max(inn ? 12 : 11.5, co * 1.34 * Math.min(1.1, z / 37)), a = { l: 'end', r: 'start' }[vt] || 'middle', dx = vt === 'l' ? -4 : vt === 'r' ? 4 : 0, dy = vt === 't' ? -5 : vt === 'b' ? sz + 1 : sz * .35;
      const L = t.length * sz * .52, x0 = a === 'end' ? x + dx - L : a === 'start' ? x + dx : x - L / 2, lui = x0 < 2 ? 2 - x0 : x0 + L > w - 2 ? w - 2 - x0 - L : 0;
      chu.push(`<text x="${(x + dx + lui).toFixed(1)}" y="${Math.min(h - 3, Math.max(sz, y + dy)).toFixed(1)}" text-anchor="${a}" font-size="${sz.toFixed(1)}"${dam ? ' font-weight="700"' : ''} style="fill:${c};stroke:${nen};stroke-width:3px;paint-order:stroke;stroke-linejoin:round">${e(t)}</text>`);
    } else if (s.mk) P.forEach(([x, y]) => { if (x < -5 || x > w + 5) return; const r = Math.max(1.6, s.mk[1] * .72); q.push(s.mk[0] === 'triangle' ? `<path d="M${x} ${y - r}l${r} ${r * 1.7}h${-2 * r}z" style="fill:${c}"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" style="fill:${c}"/>`); });
    else { const day = P.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '); if (P.every(p => p[0] === P[0][0] && p[1] === P[0][1])) continue; q.push(`<polyline points="${day}" style="fill:none;stroke:${c};stroke-width:${Math.max(.7, s.w * 1.2)}px;stroke-linejoin:round${s.dash ? `;stroke-dasharray:${s.dash === 'dash' ? '7 4' : '12 4 2 4'}` : ''}"/>`); }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${inn ? 'Arial' : 'inherit'}" role="img" aria-label="${e(H.ten.replace(/^H\d\. /, ''))}"><defs><clipPath id="${id}"><rect width="${w}" height="${h}"/></clipPath></defs>${inn ? `<rect width="${w}" height="${h}" fill="#fff"/>` : ''}<g clip-path="url(#${id})">${q.join('')}</g>${chu.join('')}</svg>`;
}
/* biểu đồ nén uốn chân thân mố: hai đường bao và các tổ hợp */
function pm(W, M, w, inn) {
  const h = Math.round(w * .6), T = MAYTINH.tenCot, so = (s, o) => { const v = W.o(s, o); return typeof v === 'number' ? v : null; }, D = [[], []], c0 = 25;
  for (let r = 17; r <= 44; r++) [[10, 9], [6, 5]].forEach(([m, p], k) => { const x = so('BieuDoPM', T(c0 + m) + r), y = so('BieuDoPM', T(c0 + p) + r); if (x !== null && y !== null && y >= 0 && x >= 0) D[k].push([x, y]); });
  const [a, b] = M.RES.B, P = []; for (let r = a; r <= b; r++) P.push([Math.abs(so('KetCau', 'C' + r)), so('KetCau', 'B' + r), r - a >= 12, W.o('KetCau', 'A' + r), so('KetCau', 'H' + r)]);
  const X = Math.max(...P.map(p => p[0]), ...D.flat().map(p => p[0])) * 1.08 || 1, Y = Math.max(...P.map(p => p[1])) * 2.2 || 1, l = 62, d = 44, t = 14, r = 14, px = v => l + v / X * (w - l - r), py = v => h - d - v / Y * (h - d - t), chia = m => { const k = 10 ** Math.floor(Math.log10(m / 4)); return [1, 2, 5, 10].map(q => q * k).find(q => m / q <= 5.5); }, f = v => MAYTINH.soVN(v, 0), C = c => mau(c, inn), q = [], id = 'p' + Math.random().toString(36).slice(2, 8);
  for (let v = 0, s = chia(X); v <= X; v += s) q.push(`<line x1="${px(v)}" x2="${px(v)}" y1="${t}" y2="${h - d}" style="stroke:${C('9AA5AD')};stroke-opacity:.35"/><text x="${px(v)}" y="${h - d + 17}" text-anchor="middle" font-size="12" style="fill:${C('5B6770')}">${f(v)}</text>`);
  for (let v = 0, s = chia(Y); v <= Y; v += s) q.push(`<line x1="${l}" x2="${w - r}" y1="${py(v)}" y2="${py(v)}" style="stroke:${C('9AA5AD')};stroke-opacity:.35"/><text x="${l - 6}" y="${py(v) + 4}" text-anchor="end" font-size="12" style="fill:${C('5B6770')}">${f(v)}</text>`);
  const duong = (L, c, n) => `<polyline clip-path="url(#${id})" points="${L.map(p => px(p[0]).toFixed(1) + ',' + py(p[1]).toFixed(1)).join(' ')}" style="fill:none;stroke:${C(c)};stroke-width:2.2px${n ? ';stroke-dasharray:7 4' : ''}"/>`;
  q.push(duong(D[0], '1F3864'), duong(D[1], 'C63F16', 1)); const xau = P.reduce((m, p) => p[4] > m[4] ? p : m, P[0]);
  P.forEach(p => q.push(`<circle cx="${px(p[0]).toFixed(1)}" cy="${py(p[1]).toFixed(1)}" r="${p === xau ? 6 : 4}" style="fill:${C(p[2] ? 'C63F16' : '1F3864')};stroke:${inn ? '#fff' : 'var(--bg)'};stroke-width:1.5px"/>`));
  q.push(`<text x="${px(xau[0]) + (px(xau[0]) > w * .7 ? -10 : 10)}" y="${py(xau[1]) - 8}" text-anchor="${px(xau[0]) > w * .7 ? 'end' : 'start'}" font-size="13" font-weight="700" style="fill:${C('22303A')};stroke:${inn ? '#fff' : 'var(--bg)'};stroke-width:3px;paint-order:stroke">${e(xau[3])}</text><text x="${w - r}" y="${h - 8}" text-anchor="end" font-size="13" style="fill:${C('22303A')}">M (kN·m)</text><text x="6" y="${h - 8}" font-size="13" style="fill:${C('22303A')}">P (kN), trục đứng</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${inn ? 'Arial' : 'inherit'}" role="img" aria-label="Biểu đồ nén uốn chân thân mố"><defs><clipPath id="${id}"><rect x="${l}" y="${t}" width="${w - l - r}" height="${h - d - t}"/></clipPath></defs>${inn ? `<rect width="${w}" height="${h}" fill="#fff"/>` : ''}${q.join('')}</svg>`;
}
root.HINH = { ve, pm, e };
})(typeof window !== 'undefined' ? window : globalThis);
