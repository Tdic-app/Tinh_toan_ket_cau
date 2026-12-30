/* Bộ tính sức chịu tải cọc khoan nhồi. Đơn vị SI: m, kN, kPa (qu, f'c, qp, Es: MPa).
   Phần dọc trục theo đúng trình tự bảng Tinh_SCT_coc_khoan_nhoi_IGM_4.xlsx. */
(function (root) {
'use strict';
const LOAI = ['', 'Cát/sỏi', 'Sét', 'IGM dính', 'IGM rời', 'Đá', 'IGM xen kẹp'];
const VL = ['Cát, sỏi', 'Sét', 'IGM dính, cách 1 và 2', 'IGM rời', 'Đá', 'IGM dính, cách 3 (Loại I)', 'IGM dính, cách 4 (Loại II, III)'];
const PHI0 = [[.55,.5,.45],[.45,.4,.35],[.6,.55,.4],[.55,.5,.45],[.55,.5,.4],[.6,.6,.4],[.45,.5,.35]];
// Hình B1: qu, alpha khi sn/pa=1, alpha khi sn/pa=2
const A = [[.5027,.2043,.3352],[.6029,.1871,.3022],[.7031,.1737,.2798],[.8032,.1621,.2608],[.9034,.1533,.2443],[1.0027,.1451,.2309],[1.1029,.1394,.2201],[1.2031,.1337,.211],[1.3032,.1281,.2019],[1.4034,.1228,.1945],[1.5027,.1189,.1879],[1.6029,.115,.1813],[1.7031,.1113,.1753],[1.8032,.1084,.1703],[1.9034,.1055,.1653],[2.0027,.1027,.1604],[2.1029,.101,.1568],[2.2031,.0992,.1532],[2.3032,.0975,.1496],[2.4034,.0957,.146],[2.5027,.094,.1432],[2.6029,.0922,.1405],[2.7031,.0905,.1379],[2.8032,.0887,.1352],[2.9034,.087,.1325],[3.0027,.0853,.1299],[3.1029,.084,.128],[3.2031,.0828,.126],[3.3032,.0815,.1241],[3.4034,.0803,.1221],[3.5027,.079,.1202],[3.6029,.0777,.1183],[3.7031,.0765,.1164],[3.8032,.0752,.1145],[3.9034,.074,.1126],[4.0027,.0727,.1107],[4.1029,.072,.1094],[4.2031,.0712,.1082],[4.3032,.0704,.1069],[4.4034,.0697,.1057],[4.5027,.0689,.1046],[4.6029,.0682,.1035],[4.7031,.0674,.1024],[4.8032,.0667,.1013],[4.9034,.0663,.1003]];
const JX = [20,30,50,70,100], JY = [[.45,.5,.6,.85,1],[.45,.5,.55,.55,.85]];
const {min, max, sqrt, sin, tan, atan, log10, PI, abs, pow} = Math;
const rad = d => d * PI / 180, has = v => v !== '' && v !== null && v !== undefined && Number.isFinite(+v);
const num = v => has(v) ? +v : 0;
const clamp = (v, a, b) => min(b, max(a, v));
function lin(xs, ys, x) { x = clamp(x, xs[0], xs[xs.length-1]); let i = 0; while (i < xs.length-2 && x >= xs[i+1]) i++; return ys[i] + (x-xs[i])/(xs[i+1]-xs[i])*(ys[i+1]-ys[i]); }
const AX = A.map(r=>r[0]), A1 = A.map(r=>r[1]), A2 = A.map(r=>r[2]);
const alphaB1 = (qu, sn) => { const a = lin(AX, A1, qu); return sn < 1 ? sn*a : a + (min(sn,2)-1)*(lin(AX, A2, qu)-a); };

// phân loại đất rời: hệ số m của PT (93); sỏi dùng PT (94), quy ước m = 0
const DAT = {tho:['Cát thô, trung',.6], min:['Cát mịn',.6], bui:['Cát bụi, đất bột',.8], soi:['Sỏi, cuội',0]};
const tenLoai = l => +l.loai === 1 && DAT[l.dat] ? DAT[l.dat][0] : LOAI[+l.loai] || '';
// số liệu cũ chỉ có m: suy ra phân loại
function chuan(d) { d.layers.forEach(l => { if (l.mota === undefined) l.mota = ''; if (+l.loai !== 1) { l.dat = ''; return; } if (DAT[l.dat]) return;
  const m = has(l.m) ? +l.m : has(d.m) ? +d.m : .6; l.dat = m === 0 ? 'soi' : m === .8 ? 'bui' : 'tho'; l.m = m === DAT[l.dat][1] ? '' : m; }); return d; }
function layers(d) {
  let z = d.Zlk; const out = [];
  d.layers.forEach((l, i) => { if (!(num(l.day) > 0)) return;
    const o = {src: i, ten: l.ten || '', loai: +l.loai, mota: l.mota || '', dat: +l.loai === 1 ? l.dat || '' : '', loaiT: tenLoai(l), tinhT: tenLoai(l)+(has(l.m) && [1,4,6].includes(+l.loai) ? ', tính như '+(+l.m === .8 ? 'cát bụi (m = 0,8)' : +l.m === .6 ? 'cát thường (m = 0,6)' : +l.m === 0 ? 'sỏi' : 'm = '+String(l.m).replace('.',',')) : ''), day: +l.day, mat: z, ga: num(l.ga), Su: l.Su, N: l.N, m: has(l.m) ? l.m : +l.loai === 1 && DAT[l.dat] ? DAT[l.dat][1] : l.m, qu: l.qu, RQD: l.RQD, khe: l.khe, cach: l.cach, al: l.al,
      ngoai: !!l.ngoai, hs: has(l.hs) ? +l.hs : 1, Es: l.Es, Cce: l.Cce, Cre: l.Cre, sp: l.sp};
    z -= o.day; o.day_ = z; out.push(o); });
  // Điều 7.4: đất trong và bên trên vùng hóa lỏng không tính vào sức kháng nén
  if (+d.hsTT === 1) { let k = -1; out.forEach((l,i) => { if (l.hs === 0) k = i; }); for (let i=0;i<k;i++) { if (out[i].hs > 0) out[i].tren = true; out[i].hs = 0; } }
  return out;
}
/* tải theo từng TTGH: 1 cường độ, 2 đặc biệt, 3 sử dụng */
/* độ cứng dọc trục đầu cọc theo địa chất: thanh EA trên gối đàn hồi. Ma sát bên k = 2πG/ζ (ζ = 4), mũi Kb = 2D·G/(1−ν), G = Es/2(1+ν), ν = 0,3; Es từng lớp như mô hình chịu ngang (Randolph và Wroth) */
/* mô đun đàn hồi bê tông (MPa): TCVN 11823-5 Điều 4.2.4, khối lượng riêng theo TCVN 11823-3 Bảng 6 */
function ecBT(d) { const f = +d.fc, w = f <= 35 ? 2320 : 2240+2.29*f; return .0017*w*w*pow(f, .33); }
function cungDoc(d, r, E) {
  const ne = 160, h = r.L/ne, EA = E*PI*r.D*r.D/4, G = z => esAt(d, r, z)/2.6; let K = 2*r.D*G(+d.Zbe-r.L-r.D/2)/.7;
  for (let i=ne-1;i>=0;i--) { const k = 2*PI*G(+d.Zbe-(i+.5)*h)/4*h; K += k/2; K = K*EA/h/(K+EA/h); K += k/2; }
  return K;
}
/* độ mềm đầu cọc tự do: chuyển vị, góc xoay do H = 1 và M = 1 (M cùng chiều lật của H); dùng để giải bệ cứng */
function demCoc(d, n) {
  const S = layers(d); if (!S.length || !(+d.D > 0) || !(+d.fc > 0)) return null; const nL = S.length; let Zm = +d.Zmui;
  if (+d.cachMui === 2) { const i = num(d.lopMui) > 0 ? min(+d.lopMui, nL) : nL; Zm = S[i-1].mat-num(d.ngam); }
  const L = +d.Zbe-Zm; if (!(L > 0)) return null;
  const spt = d.spt.filter(p => has(p.z) && has(p.n)).map(p => ({z:+p.z, N:+p.n*30/(num(p.x) > 0 ? +p.x : 30)*(+d.ER)/60})), D = +d.D, E = ecBT(d)*1000;
  const r = {S, n, L, D, tt:1, sD:+d.s/D, Ztd:min(+d.Zbe,+d.Zdat), lopAt:z => { let i = 0; while (i < nL-1 && S[i].day_ >= z) i++; return i; }, Nz:z => spt.length < 2 ? 0 : lin(spt.map(p=>p.z), spt.map(p=>p.N), z)};
  const a = ngang(d, r, 1, 0, 2), b = ngang(d, r, 0, -1, 2), Kd = num(d.kDoc) > 0 ? num(d.kDoc)*1000 : cungDoc(d, r, E);
  if (!(b.r0 < 0) || !(a.r0 < 0)) return null; if (!(Kd > 0)) return null; return {fH:-a.r0, fM:-b.r0, Kd};
}
/* bệ tuyệt đối cứng, đầu cọc ngàm vào bệ: các cọc cùng H, cùng mô men đầu cọc m; m truyền ngược lên bệ và làm thay đổi N.
   Góc xoay bệ p: m = (fH·H − p)/fM;  Kd·[Σx² Σxy; Σxy Σy²]·p = M + n·m */
function beCung(k, n, sx, sy, sxy, Mx, My, Hx, Hy) {
  const q = n/k.fM, a = k.Kd*sx+q, b = k.Kd*sy+q, c = k.Kd*sxy, u = My+q*k.fH*Hx, v = Mx+q*k.fH*Hy, D = a*b-c*c, px = (u*b-v*c)/D, py = (v*a-u*c)/D;
  return {a:k.Kd*px, b:k.Kd*py, mx:(k.fH*Hx-px)/k.fM, my:(k.fH*Hy-py)/k.fM};
}
function loads(d) {
  const g = {1:{},2:{},3:{}}, t = d.tai;
  const piles = d.coc.map((p,i) => ({x:p.x, y:p.y, i})).filter(p => has(p.x) && has(p.y)).map(p => ({x:+p.x, y:+p.y, i:p.i}));
  if (+t.cach === 1) { for (const k of [1,2,3]) { const c = t.c1[k-1]; g[k] = {Nmax:num(c.Nmax), Nmin:num(c.Nmin), SV:num(c.SV), SVmin:num(c.SVmin), H:num(c.H), M:num(c.M), nhap: has(c.Nmax) && has(c.SV)}; }
    return {g, piles, combos: [], n: +d.n}; }
  /* lực đầu cọc tính đối với trọng tâm nhóm cọc; tai.goc: 1 tải đặt tại gốc tọa độ (tim bệ), 2 tải đặt tại trọng tâm nhóm cọc */
  const n = max(1, piles.length), tb = k => { const v = piles.reduce((s,p)=>s+p[k],0)/n; return abs(v) < 1e-9 ? 0 : v; }, xc = tb('x'), yc = tb('y');
  const sum = h => piles.reduce((s,p)=>s+h(p.x-xc,p.y-yc),0), sx = sum(x=>x*x), sy = sum((x,y)=>y*y), sxy = sum((x,y)=>x*y), dt = sx*sy-sxy*sxy, xien = abs(sxy) > 1e-6*max(sx,sy,1), dg = +t.goc === 2 ? 0 : 1, cm = piles.length && t.th.some(c => num(c.Hx) || num(c.Hy)) ? demCoc(d, n) : null;
  const combos = t.th.filter(c => has(c.V) && +c.tt).map(c => { const V = num(c.V), Mxc = num(c.Mx)-dg*V*yc, Myc = num(c.My)-dg*V*xc; let a = sx > 1e-9 ? Myc/sx : 0, b = sy > 1e-9 ? Mxc/sy : 0;
    if (xien && dt > 1e-9*sx*sy) { a = (Myc*sy-Mxc*sxy)/dt; b = (Mxc*sx-Myc*sxy)/dt; }
    const cung = piles.map(p => V/n + a*(p.x-xc) + b*(p.y-yc)); let mdx = null, mdy = null;
    if (cm && (num(c.Hx) || num(c.Hy))) { const q = beCung(cm, n, sx, sy, sxy, Mxc, Myc, num(c.Hx)/n, num(c.Hy)/n); a = q.a; b = q.b; mdx = q.mx; mdy = q.my; }
    const N = piles.map(p => V/n + a*(p.x-xc) + b*(p.y-yc));
    return {mdx, mdy, md: mdx === null ? null : sqrt(mdx*mdx+mdy*mdy), NmaxC: max(...cung), NminC: min(...cung), ten:c.ten, tt:+c.tt, V, Mx:num(c.Mx), My:num(c.My), Mxc, Myc, MxX:b*sy, MyX:a*sx, Hx:num(c.Hx), Hy:num(c.Hy), H: sqrt(num(c.Hx)**2+num(c.Hy)**2)/n, N, Nmax: max(...N), Nmin: min(...N)}; });
  for (const k of [1,2,3]) { const q = combos.filter(c => c.tt === k); g[k] = q.length ? {Nmax:max(...q.map(c=>c.Nmax)), Nmin:min(...q.map(c=>c.Nmin)), SV:max(...q.map(c=>c.V)), SVmin:min(0,...q.map(c=>c.V)), H:max(...q.map(c=>c.H)), M:num((t.c1[k-1]||{}).M), nhap:true} : {Nmax:0,Nmin:0,SV:0,SVmin:0,H:0,M:0,nhap:false}; }
  const lech = abs(xc)+abs(yc) > .001;
  return {g, piles, combos, n, sx, sy, xc, yc, xien, lech, dg, cm};
}
/* số liệu kiểm soát mặt bằng nhóm cọc */
function matBang(d) {
  const ld = loads(d), P = ld.piles, n = P.length; if (!n) return null;
  const {xc, yc} = ld; let kc = Infinity, cap = null;
  P.forEach((a,i) => P.slice(i+1).forEach(b => { const q = sqrt((a.x-b.x)**2+(a.y-b.y)**2); if (q < kc-1e-9) { kc = q; cap = [a.i+1,b.i+1]; } }));
  return {ld, P, n, xc, yc, kc: n > 1 ? kc : null, cap, lech: ld.lech, thieu: d.coc.length-n};
}
/* mặt bằng thật chỉ có khi tính theo tọa độ cọc */
function matBangThat(d) {
  if (+d.tai.cach !== 2) return null; const m = matBang(d); if (!m || m.n < 2) return null;
  const k = q => max(...m.P.map(p=>p[q]))-min(...m.P.map(p=>p[q])), ys = m.P.map(p=>p.y).sort((a,b)=>a-b);
  return {a:k('x'), b:k('y'), hang:1+ys.filter((v,i) => i && v-ys[i-1] > .05).length, n:m.n, kc:m.kc};
}
/* tính theo sơ đồ cọc: n, số hàng, s lấy từ sơ đồ; N ở bảng nén uốn chưa có mô men thì theo Nmax, Nmin hiện hành */
function dongBo(d) {
  if (+d.cachMui === 2) { const S = layers(d), i = num(d.lopMui) > 0 ? min(+d.lopMui, S.length) : S.length; if (i) { d.Lc = +(d.Zbe-S[i-1].mat+num(d.ngam)).toFixed(3); d.cachMui = 3; } }
  if (+d.cachMui === 3 && has(d.Lc)) d.Zmui = +(d.Zbe-d.Lc).toFixed(3);
  if (+d.tai.cach === 2) { const m = matBangThat(d); if (m) { d.n = m.n; d.nHang = m.hang; d.s = +m.kc.toFixed(3); } else { const p = matBang(d); if (p) { d.n = p.n; d.nHang = 1; } } }
  const g = loads(d).g, L = (d.noiLuc || []).filter(q => ['Nmax','Nmin'].includes(q.ten) && !has(q.Mx) && !has(q.My) && !has(q.V));
  if (+d.tai.cach === 2) { L.forEach(q => { if (g[q.tt] && g[q.tt].nhap) q.N = +g[q.tt][q.ten].toFixed(1); }); }
  else L.forEach(q => { const c = d.tai.c1[q.tt-1]; if (c && has(c[q.ten])) q.N = +c[q.ten]; });
}
/* tạo tọa độ từ số cọc từng hàng, khoảng cách hàng, khoảng cách cọc trong hàng; gốc tại tim bệ */
function taoCoc(d) {
  const so = q => String(q ?? '').replace(/,/g,'.').split(/[\s\-–]+/).filter(Boolean).map(Number), T = d.tai, ok = a => a.length && a.every(v => v > 0);
  let H = so(T.hang).map(Math.round); if (!H.length) { const n = min(60, max(1, +d.n)), h = max(1, +d.nHang), c = Math.ceil(n/h); for (let q = n; q > 0; q -= c) H.push(min(c,q)); }
  if (!ok(H) || H.reduce((a,b)=>a+b,0) > 60) return 'Số cọc từng hàng chưa đúng, ví dụ 4-3-4';
  const co = v => String(v ?? '').trim() !== '', R = co(T.kh) ? so(T.kh) : [+d.s], C = co(T.kc) ? String(T.kc).split(';').map(so) : [[+d.s]];
  if (!ok(R) || R.length !== 1 && R.length !== H.length-1) return `Khoảng cách hàng: ${H.length} hàng cọc cần 1 trị chung${H.length>2?` hoặc ${H.length-1} trị`:""}`;
  if (C.length !== 1 && C.length !== H.length) return `Khoảng cách cọc: nhập 1 nhóm chung hoặc ${H.length} nhóm, cách nhau bằng dấu chấm phẩy`;
  const Y = [0]; for (let i = 1; i < H.length; i++) Y.push(Y[i-1]-(R.length === 1 ? R[0] : R[i-1])); const y0 = Y[Y.length-1]/2, coc = [], t = v => +v.toFixed(4)+0;
  for (let i = 0; i < H.length; i++) { const c = C.length === 1 ? C[0] : C[i]; if (H[i] > 1 && (!ok(c) || c.length !== 1 && c.length !== H[i]-1)) return `Hàng ${i+1} có ${H[i]} cọc: cần 1 trị hoặc ${H[i]-1} khoảng cách`;
    const X = [0]; for (let k = 1; k < H[i]; k++) X.push(X[k-1]+(c.length === 1 ? c[0] : c[k-1])); X.forEach(x => coc.push({x:t(x-X[X.length-1]/2), y:t(Y[i]-y0)})); }
  d.coc = coc; return '';
}
/* đọc ngược bảng tọa độ thành số cọc từng hàng và khoảng cách; không quy được thì để trống */
function docHang(d) {
  const T = d.tai, P = loads(d).piles, q = v => String(+v.toFixed(3)).replace('.', ','), gon = a => a.every(v => abs(v-a[0]) < .0015) ? q(a[0]) : a.map(q).join('-'), hx = a => a.slice(1).map((v,i) => abs(v-a[i]));
  T.hang = T.kh = T.kc = ''; if (!P.length || P.length !== d.coc.length) return;
  const R = []; P.slice().sort((a,b) => b.y-a.y || a.x-b.x).forEach(p => { const r = R[R.length-1]; if (r && abs(r.y-p.y) < .0015) r.x.push(p.x); else R.push({y:p.y, x:[p.x]}); }); R.forEach(r => r.x.sort((a,b) => a-b));
  const g = R.map(r => r.x.length > 1 ? gon(hx(r.x)) : ''), u = [...new Set(g.filter(Boolean))], t = {hang:R.map(r => r.x.length).join('-'), kh:R.length > 1 ? gon(hx(R.map(r => r.y))) : '', kc:u.length < 2 ? u[0] || '' : g.join('; ')};
  const m = {n:d.n, nHang:d.nHang, s:d.s, tai:Object.assign({}, T, t), coc:[]}; if (taoCoc(m)) return;
  const k = a => a.slice().sort((a,b) => abs(a.y-b.y) > .002 ? b.y-a.y : a.x-b.x), A = k(P), B = k(m.coc);
  if (A.length === B.length && A.every((a,i) => abs(a.x-B[i].x) < .003 && abs(a.y-B[i].y) < .003)) Object.assign(T, t);
}
function phi(d, tt) {
  const k = +d.motCoc === 1 ? .8 : 1, lt = +d.thuTai === 1;
  return d.phi.map(r => tt === 2 ? [1,1,.8] : [ (lt ? .7 : +r[0])*k, (lt ? .7 : +r[1])*k, (lt ? .6 : +r[2])*k ]);
}
/* mũi cọc sâu hơn đáy lỗ khoan: kéo dài lớp cuối cùng, N60 lấy trị nhỏ hơn giữa trung bình của lớp cuối và điểm SPT cuối; không sửa số liệu gốc */
function ngoaiSuy(d, zm) {
  const S = layers(d), l = S[S.length-1], z = has(zm) ? zm : +d.Zmui; if (!l || !(z < l.day_-1e-6)) return null;
  const day = l.day_, sau = z-Math.max(2*d.D, 2), k = 60/(+d.ER || 60), P = d.spt.filter(p => has(p.z) && has(p.n)).map(p => ({z:+p.z, N:+p.n*30/(num(p.x) > 0 ? +p.x : 30)/k})), T = P.filter(p => d.Zlk-p.z < l.mat+1e-6), cuoi = P[P.length-1];
  const tu = P.length ? Math.floor(min(T.length ? T.reduce((s,p)=>s+p.N,0)/T.length : cuoi.N, cuoi.N)+1e-9) : null, N = has(d.Nns) ? +d.Nns : tu, spt = d.spt.slice();
  if (N !== null) { const z0 = d.Zlk-day; let h = max(z0+1, cuoi ? cuoi.z+1 : 0); for (; h < d.Zlk-sau; h += 2) spt.push({z:+h.toFixed(3), n:+(N*k).toFixed(3), x:'', ns:1}); spt.push({z:+(d.Zlk-sau).toFixed(3), n:+(N*k).toFixed(3), x:'', ns:1}); }
  const goc = d.layers[l.src];
  return {day, sau, N, tu, ten:l.ten, dai:day-z, d:Object.assign({}, d, {spt, layers:d.layers.concat([Object.assign({}, goc, {day:+(day-sau).toFixed(3), mota:'Ngoại suy từ lớp '+(l.ten || 'cuối')+(l.mota ? ': '+l.mota : ''), ngoai:1})])})};
}
/* tính dọc trục cho một TTGH; zm: thay cao độ mũi (dùng khi vẽ theo chiều sâu) */
function axial(d, tt, zm, L0) {
  const S = L0 || layers(d), nL = S.length; if (!nL) return null;
  const ld = loads(d), g = ld.g[tt];
  const pa = +d.pa, D = +d.D, P = PI*D, Ap = PI*D*D/4, gw = +d.gw, fc = +d.fc, gc = +d.gc;
  const n = max(1, ld.n), sD = +d.s/D, F = phi(d, tt);
  let Zm = +d.Zmui;
  if (+d.cachMui === 2) { const i = num(d.lopMui) > 0 ? min(+d.lopMui, nL) : nL; Zm = S[i-1].mat - num(d.ngam); }
  if (has(zm)) Zm = zm;
  const Zbe = +d.Zbe, Zdat = +d.Zdat, Znuoc = +d.Znuoc, Ztd = min(Zbe, Zdat), Zcat = has(d.Zcat) ? +d.Zcat : Zbe, Zneg = has(d.Zneg) ? min(Ztd, +d.Zneg) : Ztd;
  const L = Zbe - Zm;
  // hệ số nhóm
  const tx = +d.tiepXuc === 1; let etaR = 1, etaD = 1, etaI = 1;
  if (n > 1 && !tx) { etaR = +d.nHang === 1 ? min(1, .9+(max(sD,2)-2)*.1) : sD <= 2.5 ? .67 : sD <= 3 ? .67+(sD-2.5)/.5*.13 : min(1, .8+(sD-3)*.2);
    if (+d.setMat !== 1) etaD = min(1, .65+(max(sD,2.5)-2.5)/3.5*.35); }
  // SPT
  const spt = d.spt.filter(r => has(r.z) && has(r.n)).map(r => ({z:+r.z, N: +r.n*30/(num(r.x) > 0 ? +r.x : 30)*(+d.ER)/60, ns:!!r.ns}));
  const lopAt = z => { let i = 0; while (i < nL-1 && S[i].day_ >= z) i++; return i; };
  spt.forEach(p => { p.i = lopAt(d.Zlk - p.z - 1e-6); });
  const Nz = z => { if (spt.length < 2) return 0; if (z <= spt[0].z) return spt[0].N; if (z >= spt[spt.length-1].z) return spt[spt.length-1].N; let i = 0; while (i < spt.length-2 && z >= spt[i+1].z) i++; return spt[i].N+(z-spt[i].z)/(spt[i+1].z-spt[i].z)*(spt[i+1].N-spt[i].N); };
  const Ndo = (z, i) => { if (spt.length < 2) return 0; const c = spt.map((p,k)=>[p,k]).filter(a => a[0].i === i); const u = c.length ? c.map(a=>a[0]) : spt;
    let b = u[0]; for (const p of u) if (abs(p.z-z) < abs(b.z-z)-1e-6) b = p; return b.N; };
  // ranh giới chia đoạn
  const bien = [...S.map(l=>l.day_), Znuoc, Zneg, Ztd-num(d.boDinh), Zm];
  if (+d.cachN === 1) for (let i=0;i<spt.length-1;i++) if (spt[i].i === spt[i+1].i) bien.push(d.Zlk-(spt[i].z+spt[i+1].z)/2);
  let sv0 = 0;
  if (+d.keTren === 1) { const top = min(Zdat, +d.Zlk); S.forEach(l => { sv0 += l.ga*max(0, min(top,l.mat)-max(Ztd,l.day_)); }); sv0 -= gw*max(0, min(Zdat,Znuoc)-Ztd); }
  const kw = +d.dungDich === 1 ? .75 : 1, svMin = num(d.svMin);
  const seg = []; let zt = Ztd, sv = sv0, guard = 0;
  while (zt > Zm + 5e-4 && guard++ < 400) {
    let zb = max(Zm, zt - +d.buoc); for (const b of bien) if (b < zt-5e-4) zb = max(zb, b);
    const zc = (zt+zb)/2, i = lopAt(zc), l = S[i], X = l.loai, dz = zt-zb;
    const gE = l.ga-(zc < Znuoc ? gw : 0), sm = sv+gE*dz/2;
    const N = has(l.N) ? +l.N : +d.cachN === 1 ? Ndo(d.Zlk-zc, i) : Nz(d.Zlk-zc), N1 = min(N,100);
    const Y = X !== 3 && X !== 6 ? 0 : has(l.cach) ? +l.cach : has(l.qu) ? 1 : 2;
    const hsM = (m, def) => !has(m) ? .47*pow(N1, def) : +m === 0 ? .15*N1 : .47*pow(N1, +m);
    const o = {zt, zb, i, ten:l.ten, X, dz, gE, N, sv:sm, Y, CN:0, phi:0, a:0, beta:0, fj:0, Su:0};
    const roi = X===1||X===4||X===6;
    if (roi) o.CN = min(2, .77*log10(1920/max(sm,1)));
    const beta = (ph, sp) => { const s = sin(rad(ph)); return min((1-s)*pow(sp/max(sm,svMin,1), s), (1+s)/(1-s)); };
    let qsR = 0, qsD = 0, qs = 0;
    if (X === 1) { o.phi = N <= 0 ? 28 : 27.5+9.2*log10(o.CN*N); const sp = (!has(l.m) ? .47*pow(N,+d.m) : +l.m === 0 ? .15*N : .47*pow(N,+l.m))*pa; o.beta = beta(o.phi, sp)*tan(rad(o.phi)); qs = o.beta*sm; }
    if (X === 4 || X === 6) { o.phi = atan(pow(N1/(12.2+20.3*sm/pa), .34))*180/PI; o.beta = beta(o.phi, .2*N1*pa);
      const p2 = 27.5+9.2*log10(max(o.CN*N1,1)); qsR = min(+d.tranRoi, o.beta*tan(rad(kw*o.phi))*sm, beta(p2, hsM(l.m,.8)*pa)*tan(rad(p2))*sm); }
    if (X === 2) { o.Su = has(l.Su) ? +l.Su : +d.kSu*N; o.a = o.Su/pa <= 1.5 ? .55 : .55-.1*(min(o.Su/pa,2.5)-1.5); qs = o.a*min(o.Su, 2.5*pa); }
    if (X === 3 || X === 6) o.Su = Y===2||Y===3 ? 11.5*N1 : 1000*num(l.qu);
    if (X === 5) o.Su = 1000*num(l.qu);
    if (Y === 1 || X === 5) o.fj = lin(JX, JY[+l.khe === 2 ? 1 : 0], clamp(num(l.RQD),20,100)); if (Y === 2) o.fj = .45;
    if (Y === 1 || Y === 2) o.a = has(l.al) ? +l.al : alphaB1(o.Su/1000, .65*gc*min(12, Zcat-zc)/pa)*tan(rad(+d.phirc))/tan(rad(30));
    if (Y) qsD = Y < 3 ? o.a*o.fj*o.Su : Y === 3 ? 3.6*N1 : 449*sqrt(o.Su/1000);
    if (X === 5) qs = pa*sqrt(min(o.Su, fc*1000)/pa)*(+l.cach === 1 ? 1 : .65*o.fj);
    const iD = Y === 3 ? 5 : Y === 4 ? 6 : 2;
    let K = X; if (X === 6) K = etaR*F[3][0]*qsR <= etaI*F[iD][0]*qsD ? 4 : 3;
    if (X === 3) qs = qsD; if (X === 4) qs = qsR; if (X === 6) qs = K === 4 ? qsR : qsD;
    const iF = K === 3 ? iD : K-1, eta = [etaR,etaD,etaI,etaR,etaI][K-1];
    const fq = X === 6 ? min(F[3][0]*qsR, F[iD][0]*qsD) : F[iF][0]*qs;
    const hs = +d.hsTT === 1 && tt === 1 ? 1 : l.hs;
    const Lt0 = max(0, min(zt, Zneg, X===2 ? Ztd-num(d.boDinh) : zt)-zb), Lt = Lt0*hs;
    Object.assign(o, {K, iF, eta, qs, Lt0, Lt, hs, fqP: fq*P, efqP: eta*F[iF][0]*qs*P, Rs: qs*P*Lt, fRs: fq*P*Lt, efRs: eta*F[iF][0]*qs*P*Lt, nho: (+d.apEta === 1 ? eta : 1)*F[iF][2]*qs*P*Lt, ndz: qs*P*max(0, zt-Zneg > 1e-6 ? dz : 0)*hs,
      thieuQu: (X===5||Y===1||Y===4) && o.Su===0, canSPT: !has(l.N) && (roi||Y===2||Y===3||(X===2&&!has(l.Su)))});
    seg.push(o); sv += gE*dz; zt = zb;
  }
  const sum = k => seg.reduce((s,o)=>s+o[k],0);
  // mũi
  let iM = 0; while (iM < nL-1 && S[iM].day_ >= Zm-5e-4) iM++;
  const lm = S[iM], tM = lm.loai, svM = max(1, sv), z0 = d.Zlk-Zm;
  const NM = has(d.Nmui) ? +d.Nmui : has(lm.N) ? +lm.N : (Nz(z0)+Nz(z0+D)+Nz(z0+2*D))/3;
  const mM = tM !== 3 && tM !== 6 ? 0 : has(lm.cach) ? +lm.cach : has(lm.qu) ? 1 : 2;
  const SuM = tM === 2 ? (has(lm.Su) ? +lm.Su : +d.kSu*NM) : 0;
  const quM = tM===3||tM===6 ? (mM===2||mM===3 ? .0115*min(NM,100) : num(lm.qu)) : tM===5 ? num(lm.qu) : 0;
  const Z = Ztd-Zm, Ds = seg.filter(o=>o.X===3||o.X===5||o.X===6).reduce((s,o)=>s+o.dz,0);
  const gD = +d.giamD === 1 && D > 1.27 ? 1.27/D : 1, tr = +d.tranMui;
  const Nc = min(9, 6*(1+.2*Z/D))*(SuM > 0 && SuM < 24 ? .67 : 1);
  let hb = null, qpDa = 0;
  const q_ = min(quM, fc);
  if (+d.muiKhoi === 1) qpDa = 2.5*q_;
  else if (+d.muiKhoi === 2) { if (has(d.sv) && has(d.td) && +d.sv > 0) qpDa = min(2.5, 3*(3+d.sv/D)/(10*sqrt(1+300*d.td/1000/d.sv))*min(1+.4*Ds/D,3.4))*q_; }
  else if (has(d.GSI) && has(d.mi)) { const G=+d.GSI, Dd=num(d.Dd), s=Math.exp((G-100)/(9-3*Dd)), a=.5+(Math.exp(-G/15)-Math.exp(-20/3))/6, mb=+d.mi*Math.exp((G-100)/(28-14*Dd)), sb=svM/1000;
    if (q_ > 0) { const A_ = sb+q_*pow(mb*sb/q_, a); // PT (100) TCVN 11823-10, không có số hạng s
      hb = {s,a,mb,A:A_}; qpDa = min(2.5*q_, A_+q_*pow(mb*A_/q_+s, a)); } }
  const qc = min(.057*NM, tr)*gD, qse = min(Nc*SuM/1000, 4), qr = min(.59*pow(min(NM,100)*pa/svM,.8)*svM/1000, tr)*gD;
  const qd = !mM ? 0 : mM===3 ? .044*min(NM,100) : mM===4 ? (quM<=4.79 ? 1.2*min(1+Ds/D,3.4)*quM : 3.84*pow(quM,.51)) : qpDa;
  const iD = mM===3 ? 5 : mM===4 ? 6 : 2;
  const tG = tM !== 6 ? tM : etaR*F[3][1]*qr <= etaI*F[iD][1]*qd ? 4 : 3;
  // Điều 8.3.5.3: mũi cách đỉnh lớp yếu hơn dưới 1,5D thì nội suy tuyến tính qp
  const ke = +d.keMui !== 2, qp0 = ke ? [qc,qse,qd,qr,qpDa][tG-1] : 0; let kY = 1, lyY = null;
  for (const i of [iM+1, iM+2]) { const l = S[i]; if (!l || !(qp0 > 0)) continue; const h = Zm-l.mat; if (h >= 1.5*D) continue;
    const u = spt.filter(p => p.i === i), N = has(l.N) ? +l.N : u.length ? u.reduce((s,p)=>s+p.N,0)/u.length : NM, Su = has(l.Su) ? +l.Su : +d.kSu*N;
    const q2 = l.loai === 1 ? min(.057*N,tr)*gD : l.loai === 2 ? min(4, min(9,6*(1+.2*(Z+h)/D))*(Su<24?.67:1)*Su/1000) : l.loai === 4 ? min(.59*pow(min(N,100)*pa/svM,.8)*svM/1000,tr)*gD : 99;
    if (q2 < qp0) { const k = (q2+(qp0-q2)*h/(1.5*D))/qp0; if (k < kY) { kY = k; lyY = {ten:l.ten, h, q2}; } } }
  const qp = qp0*kY, iFm = tG===3 ? iD : tG-1, fm = F[iFm][1], em = [etaR,etaD,etaI,etaR,etaI][tG-1];
  const Rp = qp*1000*Ap, fRp = tM===6 ? (ke ? min(F[3][1]*qr, F[iD][1]*qd)*1000*Ap*kY : 0) : fm*Rp, efRp = em*fm*Rp;
  // tổng
  const As = asTot(d)/10000, fy = +d.fy;
  const RT = .75*.8*(.85*fc*1000*(Ap-As)+fy*1000*As);
  const RRo = sum('fRs')+fRp, RRe = sum('efRs')+efRp;
  const RR = min(+d.apEta === 1 ? RRe : RRo, RT);
  const Wb = Ap*(gc*L-gw*max(0,min(Zbe,Znuoc)-Zm));
  const W = +d.cachW === 1 ? Wb : Ap*(gc*L-seg.reduce((s,o)=>s+S[o.i].ga*o.dz,0)-gw*max(0,min(Zbe,Znuoc)-Ztd));
  const DDtt = 1.25*sum('ndz'), DD = !has(d.Zneg) && !has(d.DD) ? 0 : has(d.DD) ? +d.DD : DDtt;
  const WDD = +d.gaDC*W+DD, Qmax = g.Nmax+WDD, dc = RR > 0 ? Qmax/RR : 9.99;
  const SQ = g.SV+n*WDD, SR = n*min(RRe,RT), dcn = SR > 0 ? SQ/SR : 9.99;
  const Rup = sum('nho')+.9*Wb;
  const dim = groupDim(d, ld);
  return {tt, S, ld, g, D, P, Ap, L, Zm, Ztd, Zneg, Zcat, n, sD, etaR, etaD, etaI, F, spt, seg, iM, tM, tG, mM, NM, SuM, quM, svM, Z, Ds, Nc, hb, qp, qp0, kY, lyY, qc, qse, qr, qd, qpDa, fm, em, Rp, fRp, efRp, As, RT, RRo, RRe, RR, W, Wb, DD, DDtt, WDD, Qmax, dc, SQ, SR, dcn, Rup, dcNho: g.Nmin < 0 ? -g.Nmin/Rup : 0, sRs:sum('Rs'), sfRs:sum('fRs'), seRs:sum('efRs'), Nz, lopAt, sv0, kw, X:dim[0], Y:dim[1], nhap:g.nhap, guard};
}
function groupDim(d, ld) {
  const D = +d.D, s = +d.s, n = max(1, ld.n);
  if (+d.tai.cach === 2 && ld.piles.length) { const X = ld.piles.map(p=>p.x), Y = ld.piles.map(p=>p.y), a = max(...X)-min(...X), b = max(...Y)-min(...Y); return [min(a,b)+D, max(a,b)+D]; }
  const mb = matBangThat(d); if (mb) return [min(mb.a,mb.b)+D, max(mb.a,mb.b)+D];
  const h = max(1, +d.nHang), m = Math.ceil(n/h), a = h === 1 ? 0 : (Math.ceil(n/m)-1)*s, b = (m-1)*s; return [min(a,b)+D, max(a,b)+D];
}
const asTot = d => num(d.nThanh)*PI*num(d.dThanh)**2/400; // cm2

/* khối tương đương trong lớp dính, giữ công thức của bảng cũ */
function khoi(d, r) {
  if (!has(d.SuKhoi) || r.n <= 1) return null;
  const Z = num(d.Zkhoi), {X,Y} = r, Nc = Z/X <= 2.5 ? 5*(1+.2*X/Y)*(1+.2*Z/X) : 7.5*(1+.2*X/Y);
  const Q = (r.tt===2 ? 1 : .55)*(2*Z*(X+Y)+X*Y*Nc)*d.SuKhoi; return {Nc, Q, dc: r.SQ/Q};
}
/* nhóm cọc trên lớp cứng phủ lớp dính yếu: Điều 8.3.6.4, 7.3.9, 6.3.1.2.5, 6.3.1.2.6; móng tương đương Hình 15, 16 */
function mongTD(r) {
  const dinh = r.tM === 2; let Db = 0; for (let k = r.seg.length-1; k >= 0; k--) { if ((r.seg[k].X === 2) !== dinh) break; Db += r.seg[k].dz; }
  const da = r.tM === 5 || r.tM === 3 || r.tM === 6, ze = da ? r.Zm : r.Zm+Db/3, mo = dinh ? Db/3 : 0; // Hình 15b: mở rộng 1 ngang : 4 đứng trên 2Db/3
  return {dinh, da, Db, ze, B:r.X+mo, L:r.Y+mo};
}
function yeu(d, r) {
  if (r.n <= 1) return null; const S = r.S, m = mongTD(r);
  // Hình 15: a) cọc chống, móng tương đương tại mũi; c) ma sát trong đất rời trên lớp sét, tại 8/9 chiều sâu; d) ma sát trong đất dính, tại 2/3
  const ms = !m.da && r.sRs >= r.Rp, t = !ms ? 0 : m.dinh ? m.Db/3 : m.Db/9; m.ze = r.Zm+t; m.B = r.X+t; m.L = r.Y+t; m.hinh = !ms ? '15a' : m.dinh ? '15d' : '15c';
  const lim = 3*m.B; let k = -1;
  for (let i = r.iM+1; i < S.length; i++) if (S[i].loai === 2 && m.ze-S[i].mat < lim) { k = i; break; }
  if (k < 0) return null; const l = S[k], H = m.ze-l.mat, u = r.spt.filter(p => p.i === k), N = has(l.N) ? +l.N : u.length ? u.reduce((s,p)=>s+p.N,0)/u.length : r.Nz(d.Zlk-l.mat);
  const Su = has(l.Su) ? +l.Su : +d.kSu*N, {B,L} = m, sc = 1+B/(5*L), q2 = 5.14*sc*Su; let qn, ct;
  if (r.tM === 2) { if (Su >= r.SuM) return null; const bm = B*L/(2*(B+L)*H); qn = min(1/bm+Su/r.SuM*sc*5.14, sc*5.14)*r.SuM; ct = 'PT (43)–(45)'; }
  else { let ph = 30; const o = [...r.seg].reverse().find(o => o.phi > 0); if (o) ph = min(45, o.phi); const K = (1-sin(rad(ph))**2)/(1+sin(rad(ph))**2); qn = q2*Math.exp(2*(1+B/L)*K*tan(rad(ph))*H/B); ct = 'PT (46), (47), φ′ = '+Math.round(ph)+'°'; }
  const f = r.tt === 2 ? 1 : .55, q = (r.g.SV+r.n*r.DD)/(B*L); // tải trọng thực tại móng tương đương, không gồm trọng lượng cọc và đất giữa các cọc
  return {hinh:m.hinh, lop:l.ten, H, Su, B, L, ze:m.ze, q, q2, qn, R:f*qn, ct, dc: qn > 0 ? q/(f*qn) : 9.99};
}
/* nhổ nhóm cọc: khối đất */
function nhoNhom(d, r) {
  const T = -min(0, r.g.SVmin); if (!(T > 0) || r.n <= 1) return null;
  const f = r.tt === 2 ? .8 : .45, gw = +d.gw; let Wd = 0, Wk = 0, Rd = 0, Ld = 0;
  r.seg.forEach(o => { const h = (o.zt+o.zb)/2-r.Zm; Wd += o.gE*o.dz*(r.X+h/2)*(r.Y+h/2); Wk += o.gE*o.dz*r.X*r.Y; if (o.X===2||o.X===3) { Ld += o.dz; const s = o.X===2 ? o.Su : o.Su/2; Rd += 2*(r.X+r.Y)*o.dz*s*o.hs; } });
  const dinh = Ld > .5*r.Z, Rk = f*(dinh ? Rd+Wk : Wd), Rc = r.n*r.Rup, R = min(Rk, Rc); return {T, dinh, Rk, Rc, R, dc: T/R, f};
}
/* đường hồi quy Hình 34 đến 37: độ lún/đường kính (%), mức huy động */
const HD = {bs:[[0,.05,.1,.15,.2,.3,.4,.5,.6,.8,1,1.4,2,10],[0,.3,.5,.65,.76,.87,.92,.945,.955,.96,.945,.905,.84,.84]], ms:[[0,.5,1,1.5,2,2.5,3,4,5,6,10],[0,.34,.58,.72,.81,.87,.905,.95,.97,.98,.98]],
  bc:[[0,.1,.2,.3,.4,.5,.6,.8,1,1.4,1.75,10],[0,.34,.6,.77,.87,.92,.945,.97,.98,.965,.935,.935]], bg:[[0,.1,.2,.4,.8,1.2,1.75,10],[0,.22,.35,.455,.58,.67,.76,.76]], mc:[[0,1,2,3,4,5,6,7,8,9,10],[0,.31,.56,.74,.88,1,1.11,1.21,1.31,1.39,1.47]]};
function lunDon(d, r, N) {
  if (!(N > 0)) return null; if (r.seg.some(o => [3,5,6].includes(o.X) && o.Lt > 0) || [3,5,6].includes(r.tM)) return {ngoai:true};
  const Rs = r.seg.filter(o=>o.X===2).reduce((s,o)=>s+o.Rs,0), soi = o => o.X===1 && num(r.S[o.i].m)===0 && has(r.S[o.i].m), Rg = r.seg.filter(soi).reduce((s,o)=>s+o.Rs,0), Rc = r.seg.filter(o=>o.X!==2&&!soi(o)).reduce((s,o)=>s+o.Rs,0), t = r.tM===2 ? HD.ms : HD.mc;
  const Q = p => Rs*lin(HD.bs[0],HD.bs[1],p)+Rc*lin(HD.bc[0],HD.bc[1],p)+Rg*lin(HD.bg[0],HD.bg[1],p)+r.Rp*lin(t[0],t[1],p);
  let p = 0; while (p < 10 && Q(p) < N) p += .005; const dan = N*r.L/(r.Ap*ecBT(d)*1000)*1000*.75;
  return {p, s:p/100*r.D*1000, dan, N, vuot:p >= 10};
}
/* lún nhóm: Điều 5.2.2, 7.2.3, 8.2.2.4 */
function lun(d, r) {
  const q0 = r.ld.g[3]; if (!(q0.SV > 0)) return null;
  const S = r.S, m = mongTD(r), {B, L:Lg, ze, Db, dinh} = m, Ec = ecBT(d)*1000, eN = q0.SV/r.n, dan = eN*r.L/(r.Ap*Ec)*1000*.75, Vt = has(d.SVtt) ? +d.SVtt : q0.SV;
  const out = {B, Lg, N:eN, dan, cat:0, set:0, da:0, ghi:[], chi:[], Db, ze, q:q0.SV/(B*Lg), Vt, don: lunDon(d, r, q0.Nmax)};
  if (m.da) { const lm = S[r.iM], qu = r.quM > 0 ? r.quM : 0;
    if (has(d.GSI) && qu > 0) { const Em = 1000*(qu < 100 ? sqrt(qu/100) : 1)*pow(10,(d.GSI-10)/40), bz = lin([1,2,3,5,10],[1.08,1.10,1.15,1.24,1.41],Lg/B); out.Em = Em; out.da = out.q/1000*(1-.25*.25)*B*sqrt(Lg/B)/bz/Em*1000; }
    else out.ghi.push('Chưa nhập GSI nên chưa tính lún của khối đá dưới mũi; Điều 6.2.4.4 cho phép coi nhỏ hơn 15 mm khi đá từ trung bình đến rất tốt theo RMR.');
  } else {
    const Nc1 = z => { const l = S[r.lopAt(z)], N = has(l.N) ? +l.N : r.Nz(d.Zlk-z), v = svAt(d, r, z); return min(2, .77*log10(1920/max(v,1)))*min(N,100); };
    if (!dinh) { let s = 0, k1 = 0; for (let k=0;k<20;k++) { const z = ze-B*(k+.5)/20, t = S[r.lopAt(z)].loai; if (t === 1 || t === 4) { s += Nc1(z); k1++; } } const N1 = k1 ? s/k1 : 0, I = max(.5, 1-.125*(2*Db/3)/B); out.N1 = N1; out.I = I;
      if (N1 > 0) out.cat = 30*(out.q/1000)*I*sqrt(B*1000)/N1; else out.ghi.push('Thiếu số liệu SPT dưới móng tương đương.'); }
    S.forEach(l => { if (l.loai !== 2 || l.day_ >= ze) return; const t = min(l.mat, ze), k1 = max(1, Math.ceil((t-l.day_)/.5)), h = (t-l.day_)/k1; let s = 0, thieu = false, tac = 0;
      for (let k=0;k<k1;k++) { const z = t-h*(k+.5), dz = ze-z, ds = Vt/((B+dz)*(Lg+dz)), v = max(1, svAt(d, r, z)); if (ds < .1*v) continue; tac += h; if (!has(l.Cce)) { thieu = true; continue; }
        const c = +l.Cce, rr = has(l.Cre) ? +l.Cre : c/6, p = has(l.sp) ? max(+l.sp, v) : v, f = v+ds; s += h*1000*(f <= p ? rr*log10(f/v) : rr*log10(p/v)+c*log10(f/p)); }
      if (thieu) { out.thieu = true; out.ghi.push('Lớp sét '+l.ten+' chưa nhập Cc/(1+e₀): chưa tính được lún cố kết.'); }
      if (tac) out.chi.push({ten:l.ten, h:tac, s}); out.set += s; });
  }
  out.tong = out.cat+out.set+out.da+dan; return out;
}
function svAt(d, r, z) { let s = 0; const top = min(+d.Zdat, +d.Zlk); r.S.forEach(l => { s += l.ga*max(0, min(top,l.mat)-max(z,l.day_)); }); return s-(+d.gw)*max(0, min(top,+d.Znuoc)-z); }

/* cọc chịu ngang: dầm trên nền đàn hồi Winkler, phần tử dầm + lò xo nút */
const PM = (sD, h) => { const a = [.8,.4,.3], b = [1,.85,.7], w = clamp((sD-3)/2,0,1); let s = 0; for (let i=0;i<h;i++) { const k = min(i,2); s += a[k]+(b[k]-a[k])*w; } return s/h; };
function esAt(d, r, z) { // kPa
  if (z > r.Ztd) return 0; const i = r.lopAt(z), l = r.S[i]; if (has(l.Es)) return l.Es*1000;
  const N = has(l.N) ? +l.N : r.Nz(d.Zlk-z), X = l.loai, x = +d.Zdat-z;
  if (X === 2) return 67*(has(l.Su) ? +l.Su : +d.kSu*N);
  if (X === 3 || X === 5) return 67*(has(l.qu) ? 1000*l.qu : 11.5*min(N,100))/2;
  const u = z < +d.Znuoc, k = N < 10 ? 0 : N <= 30 ? 1 : 2; return (u ? [4.7,12.6,31.4] : [9.4,25.1,62.9])[k]*1000*max(0,x);
}
function ngang(d, r, H, M0, nap) {
  const Pm = r.n <= 1 ? 1 : has(d.Pm) ? +d.Pm : PM(r.sD, max(1, +d.nHang)), EI = ecBT(d)*1000*PI*r.D**4/64*num(d.kEI), ne = 160, h = r.L/ne, nd = 2*(ne+1), bw = 3;
  const K = Array.from({length:nd}, () => new Float64Array(2*bw+1)), f = new Float64Array(nd), add = (i,j,v) => { K[i][j-i+bw] += v; };
  const c = EI/h**3, ke = [[12,6*h,-12,6*h],[6*h,4*h*h,-6*h,2*h*h],[-12,-6*h,12,-6*h],[6*h,2*h*h,-6*h,4*h*h]];
  for (let e=0;e<ne;e++) for (let i=0;i<4;i++) for (let j=0;j<4;j++) add(2*e+i, 2*e+j, c*ke[i][j]);
  const ks = []; for (let i=0;i<=ne;i++) { const z = d.Zbe-i*h, t = i===0||i===ne ? h/2 : h, zz = i===0 ? z-h/4 : i===ne ? z+h/4 : z; const k = esAt(d, r, zz)*Pm*(+d.hsTT===1&&r.tt!==2 ? 1 : r.S[r.lopAt(zz)].hs); ks.push(k); add(2*i,2*i,k*t); }
  f[0] = H; f[1] = M0; const fix = nap === 1; if (fix) K[1][bw] += 1e6*EI/h;
  for (let i=0;i<nd;i++) for (let j=i+1;j<=min(nd-1,i+bw);j++) { const m = K[j][i-j+bw]/K[i][bw]; if (!m) continue; for (let k=i;k<=min(nd-1,i+bw);k++) K[j][k-j+bw] -= m*K[i][k-i+bw]; f[j] -= m*f[i]; }
  const u = new Float64Array(nd); for (let i=nd-1;i>=0;i--) { let s = f[i]; for (let j=i+1;j<=min(nd-1,i+bw);j++) s -= K[i][j-i+bw]*u[j]; u[i] = s/K[i][bw]; }
  const pt = []; let Mx = 0, zM = 0, Vx = abs(H);
  for (let i=0;i<=ne;i++) { const e = min(i,ne-1), s = i===ne ? [2,3] : [0,1], v = [u[2*e],u[2*e+1],u[2*e+2],u[2*e+3]]; let q = 0, m = 0; for (let j=0;j<4;j++) { q += c*ke[s[0]][j]*v[j]; m += c*ke[s[1]][j]*v[j]; } if (i===ne) { q=-q; m=-m; }
    pt.push({z:d.Zbe-i*h, y:u[2*i]*1000, M:-m, V:q, p:ks[i]*u[2*i]}); if (abs(m) > Mx) { Mx = abs(m); zM = d.Zbe-i*h; } Vx = max(Vx, abs(q)); }
  return {pt, r0:u[1], y0:abs(u[0])*1000, Mx, zM, Vx, Pm, EI};
}
/* nội lực thân cọc ứng với một tổ hợp đáy bệ: H và mô men đầu cọc theo hai phương, cộng véc tơ */
function ngangTH(d, r, c, n) {
  const A = ngang(d, r, c.Hx/n, c.mdx, 2), B = ngang(d, r, c.Hy/n, c.mdy, 2), T = abs(c.Hx) >= abs(c.Hy) ? A : B, o = {pt:[], y0:sqrt(A.y0**2+B.y0**2), Mx:0, zM:0, Vx:0, Pm:A.Pm, EI:A.EI, ten:c.ten};
  A.pt.forEach((p,i) => { const q = B.pt[i], w = {z:p.z}; for (const k of ['y','M','V','p']) w[k] = (T.pt[i][k] < 0 ? -1 : 1)*sqrt(p[k]**2+q[k]**2); o.pt.push(w); if (abs(w.M) > o.Mx) { o.Mx = abs(w.M); o.zM = p.z; } o.Vx = max(o.Vx, abs(w.V)); });
  return o;
}
function latTT(d, r, ld, tt, H) {
  const c = +d.tai.cach === 2 ? ld.combos.filter(q => q.tt === tt && q.md !== null) : []; if (!c.length) return ngang(d, r, H, 0, 1);
  const L = c.map(q => ngangTH(d, r, q, ld.n)), k = L.reduce((a,b) => b.Mx > a.Mx ? b : a); k.Vx = max(...L.map(q => q.Vx)); k.y0 = max(...L.map(q => q.y0)); return k;
}
/* cự ly tịnh cốt thép: TCVN 11823-5 Điều 10.3.1.1, 10.3.1.5, 13.4.5.2. Kẹp đôi: hai thanh chập sát nhau theo chu vi */
function gocThanh(nb, db, rs, bo) { const o = [], m = bo === 2 ? nb/2 : nb, dl = bo === 2 ? Math.asin(min(1, db/2/rs)) : 0;
  for (let i=0;i<Math.ceil(m-1e-9);i++) { const a = 2*PI*i/Math.ceil(m-1e-9); if (bo === 2 && !(2*i+1 >= nb)) o.push(a-dl, a+dl); else o.push(a); } return o; }
function cuLy(d, nb, db, bo) {
  const ag = has(d.ag) ? +d.ag : 20, rs = d.D*500-num(d.lop)-num(d.dDai)-db/2, nh = bo === 2 ? Math.ceil(nb/2) : nb, dtd = bo === 2 ? db*Math.SQRT2 : db;
  const yc = max(1.5*dtd, 1.5*ag, 38, 5*ag, 125), dl = bo === 2 ? Math.asin(min(1, db/2/rs)) : 0, kc = nh > 1 ? 2*rs*sin(PI/nh-dl)-db : 9999;
  return {ag, rs, nh, dtd, yc, kc, dat: kc >= yc-1e-6, bo};
}
function boTri(d) {
  const nb = num(d.nThanh), db = num(d.dThanh), bo = +d.bo === 2 ? 2 : 1, D = d.D*1000; if (!(nb >= 4) || !(db > 0) || !(D/2-num(d.lop)-num(d.dDai)-db/2 > 0)) return null;
  const o = cuLy(d, nb, db, bo), As = nb*PI*db*db/4, tm = thepMin(d), As0 = max(As, tm.mu*PI*D*D/4), Ab = x => PI*x*x/4; o.le = bo === 2 && nb%2 === 1; o.goiY = []; o.mu = As/(PI*D*D/4); o.muMin = tm.mu; o.tm = tm; o.it = o.mu < o.muMin-1e-9; o.ok = o.dat && !o.le && !o.it;
  o.dai = has(d.bDai) && num(d.bDai) > 0 ? num(d.bDai)-num(d.dDai) : null; o.ycDai = max(5*o.ag, 125);
  let m = nb; while (m > 4 && !cuLy(d, m, db, 1).dat) m--; o.nMax = cuLy(d, m, db, 1).dat ? m : 0;
  if (!o.ok) {
    if (o.it) { const n1 = Math.ceil(As0/Ab(db)-1e-9), n2 = n1+n1%2, c = cuLy(d, n1, db, 1), e = cuLy(d, n2, db, 2); if (c.dat) o.goiY.push({n:n1, db, bo:1, kc:c.kc, As:n1*Ab(db)}); if (e.dat) o.goiY.push({n:n2, db, bo:2, kc:e.kc, As:n2*Ab(db)}); }
    else if (bo === 1 || o.le) { const n2 = nb+nb%2, c = cuLy(d, n2, db, 2); if (c.dat) o.goiY.push({n:n2, db, bo:2, kc:c.kc, As:n2*Ab(db)}); }
    if (!o.dat || o.it) for (const b of [1,2]) for (const x of [20,22,25,28,32,36,40]) { if (x <= db) continue; let n = max(6, Math.ceil(As0/Ab(x)-1e-9)); if (b === 2) n += n%2; const c = cuLy(d, n, x, b); if (c.dat) { o.goiY.push({n, db:x, bo:b, kc:c.kc, As:n*Ab(x)}); break; } }
  }
  return o;
}
/* hàm lượng thép dọc tối thiểu ở đoạn đầu cọc, TCVN 11823-5; đoạn không có đất đỡ ngang thiết kế như cột (11823-10 Điều 8.3.9.3) */
function thepMin(d) {
  const cot = .135*d.fc/d.fy, tu = d.Zbe-d.Zdat > .01, k = has(d.hlt) && +d.hlt ? +d.hlt : tu ? 4 : 1;
  return {k, tu, mu:[0,.008,.005,.0075,cot][k], dieu:['','Điều 13.4.5.2, cọc đúc tại chỗ','Điều 13.4.6.2.2, vùng động đất 2','Điều 13.4.6.3.4, vùng động đất 3','0,135·f′c/fy, đoạn cọc không có đất đỡ ngang tính như cột'][k],
    doan:['','từ đầu cọc tới 3 m dưới điểm ngàm trong đất','một phần ba chiều dài cọc phía trên và không ngắn hơn 2,4 m','hai phần ba chiều dài cọc phía trên','đoạn cọc tự do'][k]};
}
/* tiết diện tròn BTCT: đường tương tác P-M */
function tietDien(d) {
  const D = d.D*1000, fc = +d.fc, fy = +d.fy, E = 200000, Ag = PI*D*D/4, nb = num(d.nThanh), Ab = PI*num(d.dThanh)**2/4, As = nb*Ab, rs = D/2-num(d.lop)-num(d.dDai)-num(d.dThanh)/2;
  if (!(nb >= 4) || !(rs > 0)) return null;
  const b1 = clamp(.85-.05*(fc-28)/7, .65, .85), R = D/2, bars = gocThanh(nb, num(d.dThanh), rs, +d.bo === 2 ? 2 : 1).map(a => R-rs*Math.cos(a)), dt = max(...bars), pts = [];
  const P0 = .85*fc*(Ag-As)+fy*As, cap = .75*.8*P0/1000;
  const at = c => { const a = min(D, b1*c), th = Math.acos(clamp(1-a/R,-1,1)), Ac = R*R*(th-sin(th)*Math.cos(th)), S = 2/3*(R*sin(th))**3; let P = .85*fc*Ac, M = .85*fc*S;
    bars.forEach(y => { const e = .003*(c-y)/c, s = clamp(E*e,-fy,fy)-(y < a ? .85*fc : 0); P += s*Ab; M += s*Ab*(R-y); });
    const et = .003*(dt-c)/c, ph = et >= .005 ? .9 : et <= .002 ? .75 : .75+.15*(et-.002)/.003; return {P:min(cap, ph*P/1000), M:ph*M/1e6, ph, et, c, Pn:P/1000}; };
  pts.push({P:-.9*fy*As/1000, M:0, ph:.9}); for (let i=0;i<=160;i++) pts.push(at(D*.02*pow(400, i/160))); pts.push({P:cap, M:0, ph:.75});
  const Mr = P => { if (P > cap || P < pts[0].P) return 0; let m = 0; for (let i=0;i<pts.length-1;i++) { const a = pts[i], b = pts[i+1]; if ((a.P-P)*(b.P-P) <= 0 && a.P !== b.P) m = max(m, a.M+(P-a.P)/(b.P-a.P)*(b.M-a.M)); else if (a.P === P) m = max(m, a.M); } return m; };
  const Dr = 2*rs, de = D/2+Dr/PI, dv = max(.9*de, .72*D), Av = 2*PI*num(d.dDai)**2/4, sd = num(d.bDai), Vc = .083*2*sqrt(fc)*D*dv/1000, Vs = sd > 0 ? Av*min(fy, +d.fyDai || fy)*dv/sd/1000 : 0, Vn = min(Vc+Vs, .25*fc*D*dv/1000);
  return {pts, Mr, cap, As:As/100, mu:As/Ag, muMin:thepMin(d).mu, tm:thepMin(d), dv, Vc, Vs, Vr:.9*Vn, rs, bt: boTri(d), AvMin:.083*sqrt(fc)*D*sd/fy, Av};
}
/* nén uốn, cắt thân cọc. nguonM 2: các cặp N, M đầu cọc nhập từ phần mềm; 1: M tự tính từ lực ngang H */
function than(d, r) {
  const t = tietDien(d); if (!t) return null; const g = r.g; let cap, lat = null, Vu = null, Hcp = null;
  if (+d.nguonM === 2) {
    cap = (d.noiLuc || []).filter(q => +q.tt === r.tt && has(q.N)).map(q => ({ten:q.ten || 'N = '+q.N, P:+q.N, M:has(q.Mx) || has(q.My) ? sqrt(num(q.Mx)**2+num(q.My)**2) : null, V:has(q.V) ? abs(+q.V) : null}));
    if (!cap.length) return null; const v = cap.filter(q => q.V !== null).map(q => q.V); if (v.length) Vu = max(...v);
  } else {
    if (!(g.Nmax > 0)) return null; const P2 = min(g.Nmin || 0, g.Nmax); if (g.H > 0) lat = latTT(d, r, r.ld, r.tt, g.H);
    // Nmin bằng 0 hoặc để trống: kiểm tra với N = 0, thiên an toàn
    cap = [['Nmax',g.Nmax+r.DD],['Nmin',P2]].map(q => ({ten:q[0], P:q[1], M:lat ? lat.Mx : null})); if (lat) Vu = lat.Vx;
  }
  cap.forEach(q => { q.Mr = t.Mr(q.P); q.dc = q.M === null ? null : q.Mr > 0 ? q.M/q.Mr : q.M === 0 && q.P <= t.cap && q.P >= t.pts[0].P ? 0 : 9.99; });
  if (+d.nguonM !== 2 && !lat) { const u = ngang(d, r, 100, 0, 1); Hcp = min(100*min(...cap.map(q=>q.Mr))/u.Mx, 100*t.Vr/u.Vx); }
  const co = cap.filter(q => q.dc !== null), xau = co.reduce((a,q) => !a || q.dc > a.dc ? q : a, null);
  return {td:t, lat, cap, xau, thieu:!co.length, Vu, Hcp, dcPM:xau ? xau.dc : null, dcV:Vu === null ? null : Vu/t.Vr};
}
/* tệp lưu từ bản cũ: chuyển M ở bảng tải trọng thành cặp N, M; chưa có H thì chuyển sang nhập N, M */
function nangCap(m) {
  if (!m || m.noiLuc !== undefined || !m.tai) return m; m.noiLuc = [];
  (m.tai.c1 || []).slice(0,2).forEach((c,i) => { if (has(c.M) && +c.M > 0) ['Nmax','Nmin'].forEach(k => { if (has(c[k])) m.noiLuc.push({ten:k, tt:i+1, N:+c[k], Mx:+c.M, My:'', V:c.H ?? ''}); }); });
  const H = +m.tai.cach === 2 ? (m.tai.th || []).some(c => num(c.Hx) || num(c.Hy)) : (m.tai.c1 || []).some(c => num(c.H)); if (!H) m.nguonM = 2; return m;
}
/* lớp chứa mũi cọc và khoảng chiều dài cọc ứng với lớp i (đếm từ 0) */
function viTriMui(d, r) { const i = r.lopAt(r.Zm-1e-6), l = r.S[i]; return {i, l, ngam:(l.ngoai ? r.S[i-1].mat : l.mat)-r.Zm}; }
const daiLop = (d, l) => ({a:max(0, d.Zbe-l.mat), b:d.Zbe-l.day_});
/* chiều sâu lỗ khoan so với mũi cọc: TCVN 11823-10 Điều 4.2, Bảng 1, móng sâu */
function khoan(d, r) {
  const S = r.S, that = S.filter(l => !l.ngoai), day = that[that.length-1].day_, m = viTriMui(d, r), da = m.l.loai === 5, [B, Lg] = groupDim(d, r.ld), lo = max(3, 3*r.D), gap = da ? null : S.find(l => l.loai === 5 && l.mat < r.Zm+1e-6) || null, z0 = r.Zm-max(6, 2*B), z = da ? r.Zm-lo : gap ? max(z0, gap.mat-lo) : z0, yc = r.Zm-z, co = r.Zm-day;
  const lop = S.filter(l => l.day_ < r.Zm-1e-6 && l.mat > z+1e-6 && l.mat > day+1e-6).map(l => { const t = min(l.mat, r.Zm), b = max(l.day_, z, day), N = r.spt.map(p => [d.Zlk-p.z, p.N]).filter(p => p[0] <= t+1e-6 && p[0] >= b-1e-6).map(p => p[1]); return {ten:l.ten, mota:l.mota || l.loaiT, loai:l.loai, t, b, N}; });
  const N = lop.flatMap(l => l.N), cuoi = null;
  return {da, lo, gap:gap && gap.mat-lo > z0 ? gap.mat : null, uoc:+d.tai.cach !== 2 && r.n > 1, B, Lg, yc, co, z, day, thieu:max(0, yc-co), dat:co >= yc-1e-6, lop, N, cuoi, sauL:d.Zlk-day, canL:d.Zlk-z, Lmax:d.Zbe-(day+yc), rong:Lg > 30, ngam:m.ngam, tenMui:m.l.ten};
}
function chkInput(d, r) {
  const L = [], W = [], S = r.S, nL = S.length;
  if (r.Zm < S[nL-1].day_-1e-9) L.push('Mũi cọc sâu hơn đáy hố khoan: thiếu số liệu lớp dưới mũi');
  if (+d.Zbe <= r.Zm || r.Ztd > +d.Zlk) L.push('Cao độ đáy bệ không cao hơn mũi cọc, hoặc cao hơn mặt lỗ khoan khi có đất phía trên chưa khai báo');
  if (r.guard >= 400) L.push('Quá nhiều đoạn chia: tăng bước chia');
  if (S.some(l => !(l.ga > 0) || !(l.loai >= 1 && l.loai <= 6))) L.push('Có lớp thiếu loại đất hoặc γtn');
  if (d.layers.some(l => !(num(l.day) > 0) && (l.ten || has(l.ga)))) L.push('Có lớp đã nhập tên hoặc γ nhưng chưa có chiều dày');
  if (r.spt.some((p,i) => i && p.z <= r.spt[i-1].z)) L.push('SPT chưa xếp theo độ sâu tăng dần hoặc trùng độ sâu');
  if (+d.cachMui === 2) { const i = num(d.lopMui) || nL; if (i > nL || num(d.ngam) <= 0 || num(d.ngam) > (S[min(i,nL)-1]||{}).day) L.push('Chiều dài ngàm lớn hơn chiều dày lớp đặt mũi, hoặc số thứ tự lớp không có'); }
  if (r.seg.some(o=>o.thieuQu) || ((r.tM===5||r.mM===1||r.mM===4) && !(r.quM > 0) && +d.keMui === 1)) L.push('Lớp đá hoặc IGM dính (cách 1, 4) trong phạm vi cọc hoặc dưới mũi chưa nhập qu');
  if (r.spt.length < 2 && r.seg.some(o=>o.canSPT)) L.push('Thiếu số liệu SPT: cần ít nhất 2 điểm, hoặc nhập N60, Su, qu cho từng lớp');
  if ([3,5,6].includes(r.tM) && r.mM < 3) { if (+d.muiKhoi === 2 && !(has(d.sv)&&has(d.td))) L.push('Chọn đá có khe nứt nhưng chưa nhập sv, td'); if (+d.muiKhoi === 3 && !(has(d.GSI)&&has(d.mi))) L.push('Chọn đá nứt nẻ mạnh nhưng chưa nhập GSI, mi'); }
  if (!r.nhap || !r.g.Nmax || !r.g.SV) L.push('Chưa nhập Nmax hoặc ΣV cho trạng thái giới hạn này');
  const c = (k,t) => k && W.push(t), any = f => r.seg.some(f);
  c(r.n > 1 && r.sD < 2.4999, 'Khoảng cách cọc nhỏ hơn 2,5D, dưới phạm vi bảng η');
  c(any(o=>o.X===1&&o.N>50) || (r.tM===1&&r.NM>50), 'Cát có N60 > 50: nên xét là IGM rời (loại 4) hoặc thử tải');
  c(any(o=>o.X===1&&num(S[o.i].m)>=.8), 'Có lớp tính theo cát bụi, đất bột (m = 0,8): ma sát bên cao hơn cát sạch, cần thí nghiệm hạt xác nhận hàm lượng bụi');
  c(any(o=>o.X===2&&o.Su>2.5*d.pa), 'Sét có Su > 2,5pa: đã chặn ở 2,5pa, nên xét là IGM dính');
  c(any(o=>o.X===2&&o.Su<12.5&&o.Lt0>0), 'Có lớp sét rất yếu (Su < 12,5 kPa): xem xét ma sát âm và ổn định thành hố khoan');
  c(any(o=>o.Y===2)||r.mM===2, 'IGM dính tính theo cận dưới (không có qu): cần thử tải trước khi thi công đại trà');
  c(any(o=>o.Y>2)||r.mM>2, 'IGM dính dùng cách 3 hoặc 4: chỉ hợp lệ khi có thử tải tại công trình');
  c(any(o=>(o.X===5||o.Y===1)&&num(S[o.i].RQD)<20), 'RQD dưới 20% hoặc chưa nhập ở lớp IGM dính cách 1, đá: φj lấy 0,45, cần thử tải');
  c(any(o=>(o.Y===1||o.Y===2)&&(o.Su<500||o.Su>5000)), 'qu ≤ 0,5 MPa hoặc > 5 MPa ở lớp IGM dính: ngoài phạm vi đường cong α');
  c(!has(d.Nmui)&&!has(S[r.iM].N)&&([1,4,6].includes(r.tM)||r.mM===2||r.mM===3||(r.tM===2&&!has(S[r.iM].Su)))&&r.spt.length&&r.spt[r.spt.length-1].z<d.Zlk-r.Zm+2*r.D, 'SPT chưa đủ sâu đến 2D dưới mũi cọc');
  c(r.tM===2&&r.SuM>0&&r.SuM<24, 'Sét dưới mũi có Su < 24 kPa: Nc đã nhân 0,67');
  c(r.dc>.95&&r.dc<=1, 'D/C cọc đơn trong khoảng 0,95 đến 1,0: dự trữ nhỏ');
  c(+d.apEta===1&&min(r.etaR,r.etaD)<1, 'Đang nhân η vào cả sức kháng cọc đơn: thiên an toàn, ngoài phạm vi của η');
  c(+d.keMui===1&&+d.muiKhoi===1&&(r.tG===3||r.tG===5), 'Có sức kháng mũi trong đá, IGM dính: phải xác nhận đá dưới mũi liền khối và đáy hố sạch');
  c(r.kY<1, `Mũi cọc cách đỉnh lớp ${r.lyY&&r.lyY.ten} yếu hơn dưới 1,5D: qp đã giảm theo Điều 8.3.5.3`);
  c(+d.keMui===1&&+d.muiKhoi===1&&[3,5,6].includes(r.tG)&&r.Ds<1.5*r.D, 'Chiều sâu ngàm trong đá, IGM dính chưa lớn hơn 1,5D: chưa đủ điều kiện dùng qp = 2,5qu (Điều 8.3.5.4.3)');
  c(r.n>1&&r.sD<6, 'Khoảng cách tim cọc nhỏ hơn 6D: hồ sơ thiết kế phải nêu rõ trình tự khoan cọc (Điều 8.1.2)');
  c(S.some(l=>l.tren)&&r.tt===2, 'Các lớp nằm trên lớp hóa lỏng cũng không tính ma sát bên (Điều 7.4); cần xét thêm lực kéo xuống do hóa lỏng');
  c(+d.thuTai===1, 'Đang dùng φ của cọc có thử tải tĩnh: phải có số lượng cọc thử và số liệu thử tải phù hợp');
  c(r.n>1&&!has(d.SuKhoi)&&[2,3,6].includes(r.tM), 'Mũi trong sét hoặc IGM dính: nhập Su, Z để kiểm tra khối tương đương');
  c(r.g.Nmin < 0 && +d.tai.cach===1 && !(r.g.SVmin < 0) && r.n > 1, 'Có cọc chịu nhổ: nếu cả nhóm chịu nhổ, nhập ΣV nhỏ nhất (âm) để kiểm tra nhóm');
  c(r.seg.some(o=>o.hs<1), 'Có lớp giảm ma sát (hóa lỏng, ống vách): xem cột hệ số giảm');
  return {loi:L, cb:W};
}
function run(d) {
  const ns = ngoaiSuy(d); if (ns) d = ns.d;
  const S = layers(d); if (!S.length || !(+d.D > 0)) return null; const out = {tt:{}, ngoai:ns, dx:d};
  for (const tt of [1,2]) { const r = axial(d, tt, undefined, S); if (!r) return null; const c = chkInput(d, r);
    const x = {r, ...c, khoi:khoi(d,r), yeu:yeu(d,r), nho:nhoNhom(d,r), than:than(d,r)};
    x.muc = [['Cọc đơn chịu nén', r.dc], ['Nhóm cọc chịu nén', r.n > 1 ? r.dcn : null], ['Cọc đơn chịu nhổ', r.g.Nmin < 0 ? r.dcNho : null], ['Nhóm cọc chịu nhổ', x.nho && x.nho.dc], ['Khối tương đương', x.khoi && x.khoi.dc], ['Nhóm cọc trên lớp yếu', x.yeu && x.yeu.dc], ['Thân cọc nén uốn', x.than && !x.than.thieu ? x.than.dcPM : null], ['Thân cọc chịu cắt', x.than && !x.than.thieu ? x.than.dcV : null]];
    x.ok = r.nhap && !c.loi.length ? x.muc.every(m => m[1] === null || m[1] === undefined || m[1] <= 1) : x.than && (x.than.dcPM > 1 || x.than.dcV > 1) ? false : null; out.tt[tt] = x; }
  const r = out.tt[1].r; out.lun = lun(d, r); const g3 = r.ld.g[3];
  out.sd = g3.H > 0 && +d.nguonM !== 2 ? latTT(d, r, r.ld, 3, g3.H) : null;
  const cb = out.tt[1].cb, td = tietDien(d);
  if (td && td.mu < td.muMin-1e-9) cb.push(`Cốt thép dọc đầu cọc ${(td.mu*100).toFixed(2).replace('.',',')}% ít hơn mức tối thiểu ${(td.muMin*100).toFixed(2).replace('.',',')}% (${td.tm.dieu})`);
  if (td && td.tm.tu && td.tm.k !== 4 && td.mu < .135*d.fc/d.fy) cb.push('Cọc có đoạn tự do do xói: đoạn này phải thiết kế như cột, thép dọc tối thiểu 0,135·f′c/fy');
  if (td && td.mu > .08) cb.push('Cốt thép dọc thân cọc vượt 8% diện tích tiết diện');
  if (td && td.bt && !td.bt.dat) { const t = `Cự ly tịnh cốt thép dọc ${td.bt.kc.toFixed(0)} mm nhỏ hơn yêu cầu ${td.bt.yc.toFixed(0)} mm (TCVN 11823-5 Điều 13.4.5.2): giảm số thanh, tăng đường kính hoặc bố trí kẹp đôi`; cb.push(t); out.tt[2].cb.push(t); }
  if (td && td.bt && td.bt.le) cb.push('Bố trí kẹp đôi nhưng số thanh dọc là số lẻ');
  if (td && td.bt && td.bt.dai !== null && td.bt.dai < td.bt.ycDai) cb.push(`Cự ly tịnh giữa các vòng đai ${td.bt.dai.toFixed(0)} mm nhỏ hơn ${td.bt.ycDai.toFixed(0)} mm: chỉ chấp nhận trong vùng cấu tạo kháng chấn theo Điều 13.4.6`);
  if (out.sd && has(d.yMax) && out.sd.y0 > +d.yMax) cb.push('Chuyển vị ngang đỉnh cọc ở TTGH sử dụng vượt giới hạn cho phép');
  if (out.lun && has(d.sMax) && out.lun.tong > +d.sMax) cb.push('Độ lún ở TTGH sử dụng vượt giới hạn cho phép');
  if (out.lun && out.lun.don && out.lun.don.s+out.lun.don.dan > +d.sMax && has(d.sMax)) cb.push('Độ lún cọc đơn ở TTGH sử dụng vượt giới hạn cho phép');
  if (out.lun && out.lun.thieu) cb.push('Còn lớp sét chưa nhập Cc/(1+e₀): độ lún chưa đầy đủ');
  if (+d.tai.cach === 2 && (d.duAn || d.hangMuc || d.loKhoan) && d.duAn !== 'Ví dụ minh họa' && d.tai.th.some(c => +c.V === 42000 && +c.Mx === 9000 && +c.My === 14000)) for (const t of [1,2]) out.tt[t].cb.push('Tổ hợp V = 42.000, Mx = 9.000, My = 14.000 là số mẫu có sẵn của app: thay bằng tải trọng của công trình');
  out.khoan = khoan(d, r); const kh = out.khoan, so1 = v => v.toFixed(1).replace('.',','), nk = kh.dat ? '' : kh.co <= 0 ? `Mũi cọc sâu hơn đáy lỗ khoan ${so1(-kh.co)} m` : `Lỗ khoan chỉ sâu hơn mũi cọc ${so1(kh.co)} m, Bảng 1 Điều 4.2 cần ${so1(kh.yc)} m`;
  if (nk) for (const t of [1,2]) out.tt[t].cb.push(`${nk}: bước tiếp theo cần khoan sâu thêm khoảng ${so1(kh.thieu)} m để xác nhận địa tầng dưới mũi`);
  if (ns) for (const t of [1,2]) out.tt[t].cb.unshift(`KẾT QUẢ CÓ NGOẠI SUY: ${so1(ns.dai)} m cọc nằm dưới đáy lỗ khoan, địa chất giả định giống lớp ${ns.ten}${ns.N === null ? '' : ', N60 = '+String(+ns.N.toFixed(1)).replace('.',',')}. Chỉ dùng để dự kiến chiều dài cọc`);
  if (+d.tai.cach === 2 && r.ld.n > 1) for (const t of [1,2]) if (r.ld.combos.some(c => c.tt === t && c.md === null)) out.tt[t].cb.push('Có tổ hợp chưa nhập Hx, Hy: N của tổ hợp đó chưa kể mô men ngàm đầu cọc');
  if (!(g3.SV > 0)) cb.push('Chưa nhập tải trọng sử dụng: chưa tính độ lún');
  for (const t of [1,2]) { const x = out.tt[t]; if (x.r.nhap && (!x.than || x.than.thieu)) x.cb.push(`Chưa nhập ${+d.nguonM === 2 ? 'N, M đầu cọc' : 'lực ngang H'}: chưa kiểm toán nén uốn thân cọc`);
    if (x.than && +d.nguonM === 2) { const n = max(...x.than.cap.map(q=>q.P)); if (x.r.g.Nmax > 0 && n > x.r.g.Nmax+1) x.cb.push(`Bảng nén uốn có N = ${n.toFixed(0)} kN, lớn hơn Nmax = ${x.r.g.Nmax.toFixed(0)} kN đang dùng để kiểm toán sức chịu tải: hai nơi phải cùng một bộ nội lực`); } }
  out.r = r; out.S = S; return out;
}
/* sức kháng theo chiều sâu mũi; L nhỏ nhất đạt cả cọc đơn và nhóm */
function theoSau(d, tts, buoc, them) {
  const goc = layers(d), z0 = goc[goc.length-1].day_, zc = min(z0-(them || 0), +d.Zmui), ns = ngoaiSuy(d, zc); if (ns) d = ns.d;
  const S = layers(d), day = ns ? zc : z0, Zt = min(+d.Zbe,+d.Zdat), rs = [];
  for (let z = Math.floor((Zt-max(3,2*d.D))*1)/1; z >= day; z -= buoc || .5) rs.push(z);
  return rs.map(z => { const o = {z}; for (const t of tts) { const r = axial(d, t, z, S); o[t] = {RR:r.RR, Q:r.Qmax, dc:r.dc, dcn:r.n>1?r.dcn:0, RRe:min(r.RRe,r.RT), q:r.SQ/r.n}; } return o; });
}
root.PILE = {ngoaiSuy, viTriMui, daiLop, khoan, dongBo, nangCap, than, matBang, taoCoc, docHang, boTri, gocThanh, DAT, tenLoai, chuan, lun, lunDon, mongTD, LOAI, VL, PHI0, run, axial, layers, loads, theoSau, ngang, demCoc, beCung, tietDien, asTot, has, num, PM, lin};
})(typeof window !== 'undefined' ? window : globalThis);
