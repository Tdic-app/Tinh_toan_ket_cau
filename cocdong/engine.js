/* Bộ tính cọc đóng theo TCVN 11823-10:2017 Điều 7. Đơn vị SI: m, kN, kPa (f'c, fy, qu, qp, qc, Es: MPa; bề dày, thép: mm).
   Lớp đất, SPT, tổ hợp đáy bệ, bệ cứng, mặt bằng cọc, ngoại suy, lỗ khoan, lún, chịu ngang: lấy nguyên từ app Tính cọc khoan nhồi. */
(function (root) {
'use strict';
const LOAI = ['', 'Cát/sỏi', 'Sét', 'IGM dính', 'IGM rời', 'Đá', 'IGM xen kẹp'];
const KIEU = ['', 'Cọc vuông bê tông cốt thép', 'Cọc vuông dự ứng lực', 'Cọc tròn rỗng ly tâm dự ứng lực (PC, PHC)', 'Cọc ống thép'];
const PP = ['α (Tomlinson)', 'β (ứng suất có hiệu)', 'λ (Vijayvergiya và Focht)', 'Nordlund/Thurman', 'SPT (Meyerhof)', 'CPT (Nottingham và Schmertmann)', 'Mũi trên đá'];
/* Bảng 9 TCVN 11823-10:2017, cọc đóng, phân tích tĩnh: thành bên, mũi, nhổ */
const PHI0 = [[.35,.35,.25],[.25,.25,.2],[.4,.4,.3],[.45,.45,.35],[.3,.3,.25],[.5,.5,.4],['',.45,'']];
/* Bảng 9, kiểm soát sức kháng khi đóng */
const KS = {1:['Công thức động FHWA Gates',.4],2:['Phân tích phương trình sóng, kiểm tra búa ở hiện trường',.5],3:['Thử động (PDA) ≥ 2 cọc và ≥ 2% số cọc',.65],4:['Thử tĩnh ≥ 1 cọc, hoặc thử động 100% cọc',.75],5:['Thử tĩnh ≥ 1 cọc và thử động ≥ 2 cọc, ≥ 2%',.8],6:['Công thức ENR',.1]};
const {min, max, sqrt, sin, tan, atan, log10, PI, abs, pow} = Math;
const rad = d => d * PI / 180, has = v => v !== '' && v !== null && v !== undefined && Number.isFinite(+v);
const num = v => has(v) ? +v : 0;
const clamp = (v, a, b) => min(b, max(a, v));
function lin(xs, ys, x) { x = clamp(x, xs[0], xs[xs.length-1]); let i = 0; while (i < xs.length-2 && x >= xs[i+1]) i++; return ys[i] + (x-xs[i])/(xs[i+1]-xs[i])*(ys[i+1]-ys[i]); }
/* bảng số dùng thay cho đọc hình: FHWA-SA-98-074 (chương trình DRIVEN), Bảng 7-1 đến 7-10 */
const NQ = [[15,17.5,20,22.5,25,27.5,30,32.5,35,37.5,40,42.5,45],[4.8,6.2,8.2,12,15,21,30,43,64,98,160,265,475]];
const AT = [[20,20.5,22.5,25,27.5,30,32.5,35,36.5,37.5,40,42.5,45],[.365,.375,.416,.47,.525,.58,.637,.68,.7,.715,.75,.78,.8],[.256,.276,.319,.389,.46,.52,.605,.67,.7,.715,.75,.78,.8],[.177,.19,.242,.318,.4,.49,.578,.66,.7,.715,.75,.78,.8]];
const QL = [[30,31.25,32.5,33.75,35,36.25,37.5,38.75,40,41.25,42.5,43.75],[637.8,1077.3,1915.2,3112.2,5151.9,7785.3,11251.8,15273.7,19994.7,25137,30528.3,35316.3]];
const KD = [[25,30,35,40],[.7,.85,1.15,1.7],[.85,1.15,1.75,3],[1,1.45,2.35,4.3]]; // V = 0,0093; 0,093; 0,93 m³/m
const CFX = [.2,.4,.6,.8,1,1.2,1.4], CFY = [14,18,22,26,30,34,38,42,45], CFT = [[.83,.9,.95,.99,1,1.01,1.02],[.77,.85,.92,.98,1,1.02,1.03],[.71,.8,.89,.97,1,1.02,1.03],[.64,.74,.85,.95,1,1.02,1.04],[.58,.69,.82,.94,1,1.03,1.06],[.5,.63,.77,.92,1,1.05,1.08],[.42,.56,.72,.9,1,1.07,1.1],[.32,.49,.66,.87,1,1.09,1.13],[.24,.43,.62,.84,1,1.12,1.16]];
const DV = [.028,.037,.046,.056,.065,.074,.084,.093,.102,.111,.121,.13,.139,.149,.167,.177];
const DA = [.342,.41,.466,.516,.559,.593,.627,.652,.673,.697,.717,.733,.749,.763,.788,.798], DC_ = [.466,.525,.581,.63,.671,.708,.739,.767,.789,.813,.832,.848,.864,.877,.904,.914];
const TC1 = [[23.69,33.19,42.86,52.58,62.58,73.17,84.17,93.67,101.96,108.96,116.96,125.96,136.95,146.95,160.94,175.94,238.92],[.984,.959,.94,.907,.874,.822,.767,.707,.63,.548,.466,.392,.332,.288,.25,.238,.238]];
const TC4 = [[73.37,83.37,93.67,104.96,114.96,124.96,134.95,146.95,160.94,172.94,184.94,197.93,211.93,238.92],[1,.973,.918,.822,.74,.658,.564,.479,.411,.37,.329,.301,.299,.299]];
const TB1 = [[21.59,33.89,42.59,53.88,65.78,77.57,90.27,102.96,115.96,128.96,141.95,217.92],[.532,.466,.416,.378,.345,.323,.301,.293,.274,.266,.247,.184]];
const TB2 = [[24.19,36.79,49.98,63.88,77.57,92.57,104.96,117.96,133.95,149.95,227.92],[.838,.778,.74,.707,.685,.677,.671,.658,.641,.616,.526]];
const LA = [[0,5,10,15,20,25,30,35,40,50,60,70,80,90],[.5,.336,.245,.2,.173,.15,.136,.132,.127,.118,.113,.11,.11,.11]];
/* α theo Hình 18: ct 1 không có lớp khác phủ trên (c), ct 2 có sét yếu phủ trên (b) */
function alphaT(Su, ld, ct) { const [a,b,x1] = ct === 2 ? [TB1,TB2,20] : [TC1,TC4,40], p = lin(a[0],a[1],Su), q = lin(b[0],b[1],Su), k = clamp((ld-10)/(x1-10),0,1); return p+(q-p)*k; }
/* Kδ khi ω = 0: nội suy theo log V và φ */
function kDelta(ph, V) { const x = clamp(ph,25,40), i = V <= .093 ? 0 : 1, k = clamp(log10(V/[.0093,.093][i]),0,1), a = lin(KD[0],KD[1+i],x), b = lin(KD[0],KD[2+i],x); return a+(b-a)*k; }
/* δ/φ theo Hình 26 */
function tyDelta(V, thep) { const t = thep ? DA : DC_; return V < DV[0] ? max(.2, t[0]-(t[1]-t[0])/(DV[1]-DV[0])*(DV[0]-V)) : lin(DV, t, V); }
function cF(ph, r) { return lin(CFY, CFT.map(q => lin(CFX, q, r)), ph); }
function alphaTip(ph, z) { const x = clamp(ph,20.5,45), a = lin(AT[0],AT[1],x), b = lin(AT[0],AT[2],x), c = lin(AT[0],AT[3],x); return lin([20,30,45],[a,b,c],z); }
/* φf theo N1(60): Bowles 1977. k 1: cận dưới, 2: trung bình của khoảng */
const phiSPT = (N1, k) => lin([0,4,10,30,50], k === 2 ? [25,29.5,32.5,37.5,40.5] : [25,27,30,35,38], N1);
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
/* mô đun đàn hồi bê tông (MPa): TCVN 11823-5 Điều 4.2.4, khối lượng riêng theo TCVN 11823-3 Bảng 6 */
function ecBT(d) { const f = +d.fc, w = f <= 35 ? 2320 : 2240+2.29*f; return .0017*w*w*pow(f, .33); }
/* đặc trưng tiết diện: A vật liệu, Ag bao ngoài, P chu vi, trọng lượng w kN/m */
function sec(d) {
  const D = +d.D, k = +d.kieu, t = num(d.t)/1000; let A, I, Ag, P, Ep = ecBT(d)*1000, ga = +d.gc;
  if (k <= 2) { A = Ag = D*D; I = D**4/12; P = 4*D; }
  else { const tt = k === 4 ? max(0, t-num(d.anMon)/1000) : t, Do = k === 4 ? D-2*num(d.anMon)/1000 : D, di = max(0, D-2*t); A = PI*(Do*Do-di*di)/4; I = PI*(Do**4-di**4)/64; Ag = PI*D*D/4; P = PI*D; if (k === 4) { Ep = 2e8; ga = 78.5; } if (!(tt > 0)) A = 0; }
  const A0 = k <= 2 ? A : PI*(D*D-max(0,D-2*t)**2)/4;
  return {A, A0, Ag, I, P, E:Ep, EA:Ep*A, EI:Ep*I, w:ga*A0, S:I/(D/2), ho:k >= 3 && +d.ho >= 2, V:k >= 3 && +d.ho === 2 ? A0 : Ag, Am:k >= 3 && +d.ho === 2 ? A0 : Ag};
}
/* độ cứng dọc trục đầu cọc theo địa chất: thanh EA trên gối đàn hồi (Randolph và Wroth), như app cọc khoan nhồi */
function cungDoc(d, r, E) {
  const cs = r.cs || 1, ne = 160, h = (r.Ld || r.L)/ne, EA = sec(d).EA, G = z => esAt(d, r, z)/2.6; let K = 2*r.D*G(+d.Zbe-r.L*cs-r.D/2)/.7;
  for (let i=ne-1;i>=0;i--) { const k = 2*PI*G(+d.Zbe-(i+.5)*h*cs)/4*h; K += k/2; K = K*EA/h/(K+EA/h); K += k/2; }
  return K;
}
/* độ mềm đầu cọc tự do: chuyển vị, góc xoay do H = 1 và M = 1 (M cùng chiều lật của H); dùng để giải bệ cứng */
function demCoc(d, n, cs, qf) {
  const S = layers(d); if (!S.length || !(+d.D > 0) || !(+d.fc > 0)) return null; const nL = S.length; let Zm = +d.Zmui;
  if (+d.cachMui === 2) { const i = num(d.lopMui) > 0 ? min(+d.lopMui, nL) : nL; Zm = S[i-1].mat-num(d.ngam); }
  const L = +d.Zbe-Zm; if (!(L > 0)) return null;
  const spt = d.spt.filter(p => has(p.z) && has(p.n)).map(p => ({z:+p.z, N:+p.n*30/(num(p.x) > 0 ? +p.x : 30)*(+d.ER)/60})), D = +d.D, E = 1;
  const r = {cs:cs || 1, S, n, L, D, tt:1, sD:+d.s/D, Ztd:min(+d.Zbe,+d.Zdat), lopAt:z => { let i = 0; while (i < nL-1 && S[i].day_ >= z) i++; return i; }, Nz:z => spt.length < 2 ? 0 : lin(spt.map(p=>p.z), spt.map(p=>p.N), z)};
  const a = ngang(d, r, 1, 0, 2), b = ngang(d, r, 0, -1, 2), Kd = num(d.kDoc) > 0 ? num(d.kDoc)*1000 : cungDoc(d, r, E);
  if (!(b.r0 < 0) || !(a.r0 < 0)) return null; if (!(Kd > 0)) return null; const o = {fH:-a.r0, fM:-b.r0, Kd}; if (!cs) return o;
  const c = qf ? ngang(d, r, 0, 0, 2, qf) : null; return Object.assign(o, {dH:a.pt[0].y/1000, rH:a.r0, dM:-b.pt[0].y/1000, rM:-b.r0, dq:c ? c.pt[0].y/1000 : 0, rq:c ? c.r0 : 0});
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
  const ra = {g, piles, combos, n, sx, sy, xc, yc, xien, lech, dg, cm}; return coXien(d) && combos.length ? loadsXien(d, ra) : ra;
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
/* ---- cọc xiên: bệ tuyệt đối cứng 6 bậc tự do, đầu cọc ngàm. h: 1 xiên về +y (mố: phía sông), 2 −y, 3 +x, 4 −x; m: độ xiên đứng : ngang ---- */
const HX = {1:[0,1,'+y'], 2:[0,-1,'−y'], 3:[1,0,'+x'], 4:[-1,0,'−x']};
const doXien = c => HX[+c.h] && num(c.m) > 0 ? 1/c.m : 0; // tang góc xiên
const coXien = d => +d.tai.cach === 2 && d.coc.some(c => has(c.x) && has(c.y) && doXien(c) > 0);
/* gán độ xiên theo hàng. Mố: chỉ về phía sông. Trụ: hàng +y xiên về +y, hàng −y xiên về −y; hai cột ngoài cùng xiên ra hai bên */
function ganXien(d) {
  const T = d.tai, so = q => String(q ?? '').replace(/\s*:\s*1(?![\d,.])/g,'').replace(/,/g,'.').split(/[\s\-–;]+/).filter(Boolean).map(Number), P = d.coc.filter(c => has(c.x) && has(c.y)), mo = +d.loaiKC === 1, a = so(T.xh), b = mo ? [] : so(T.xn);
  const R = [...new Set(P.map(c => (+c.y).toFixed(3)))].map(Number).sort((p,q) => q-p); if (!P.length) return 'Nhập tọa độ cọc trước';
  if ([...a,...b].some(v => !(v >= 0)) || b.length > 1) return 'Độ xiên chưa đúng, ví dụ 6-0'; if (a.length > 1 && a.length !== R.length) return `Có ${R.length} hàng cọc: cần 1 trị chung hoặc ${R.length} trị, hàng thẳng ghi 0`;
  const g = (R[0]+R[R.length-1])/2, xs = P.map(c => +c.x), x0 = min(...xs), x1 = max(...xs), K = [];
  for (const c of P) { const i = R.findIndex(y => abs(y-c.y) < .002), v = a.length ? a[a.length === 1 ? 0 : i] : 0; let h = 0, m = '';
    if (v > 0) { if (mo) { h = 1; m = v; } else if (abs(R[i]-g) < .002) { if (a.length > 1) return 'Hàng giữa của trụ không có phía để xiên dọc cầu: ghi 0'; } else { h = R[i] > g ? 1 : 2; m = v; } }
    if (!h && b[0] > 0 && x1-x0 > .01) { if (abs(c.x-x1) < .002) { h = 3; m = b[0]; } else if (abs(c.x-x0) < .002) { h = 4; m = b[0]; } } K.push([c,h,m]); }
  K.forEach(([c,h,m]) => { c.h = h; c.m = m; }); return '';
}
const motXien = d => +d.tai.cach === 1 && num(d.xien1) > 0;
function giai(A, b) { const n = b.length; A = A.map((r,i) => [...r, b[i]]);
  for (let i=0;i<n;i++) { let p = i; for (let k=i+1;k<n;k++) if (abs(A[k][i]) > abs(A[p][i])) p = k; if (!(abs(A[p][i]) > 1e-12)) return null; [A[i],A[p]] = [A[p],A[i]]; for (let k=i+1;k<n;k++) { const q = A[k][i]/A[i][i]; if (q) for (let j=i;j<=n;j++) A[k][j] -= q*A[i][j]; } }
  const x = Array(n).fill(0); for (let i=n-1;i>=0;i--) { let s = A[i][n]; for (let j=i+1;j<n;j++) s -= A[i][j]*x[j]; x[i] = s/A[i][i]; } return x; }
const vx = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], vd = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/* tải phân bố vuông góc thân cọc do trọng lượng đoạn cọc nằm trên mặt đất, kN/m theo trục cọc */
const qThan = (d, sn) => { const s = sec(d); return z => sn > 0 && z > min(+d.Zbe,+d.Zdat) ? -num(d.gaDC)*sn*(s.w-(z < +d.Znuoc ? (s.ho ? s.A0 : s.Ag)*d.gw : 0)) : 0; };
let nhoX = null;
function loadsXien(d, L) {
  const kh = JSON.stringify(Object.assign({}, d, {duAn:'', hangMuc:''})); if (nhoX && nhoX.kh === kh) return nhoX.L;
  const n = L.piles.length, ref = L.dg ? [0,0] : [L.xc,L.yc], loai = {}; let loi = false;
  const C = L.piles.map(p => { const c = d.coc[p.i], tg = doXien(c), cs = 1/sqrt(1+tg*tg), sn = tg*cs, u = tg ? HX[+c.h] : [1,0], k = cs.toFixed(9);
    if (!loai[k]) { const m = demCoc(d, n, cs, qThan(d, sn)); if (!m) loi = true; else { const D = m.dH*m.rM-m.dM*m.rH; loai[k] = {m, S:[[m.rM/D,-m.dM/D],[-m.rH/D,m.dH/D]]}; } }
    const t = [u[0]*sn,u[1]*sn,-cs], e1 = [u[0]*cs,u[1]*cs,sn], e2 = vx(t,e1), r = [p.x-ref[0],p.y-ref[1],0];
    return {t, r, cs, sn, tg, k, e:[e1,e2], B:[t,e1,e2].map(v => [...v, ...vx(r,v)]), A:[e1,e2].map(v => [0,0,0,...vx(t,v)])}; });
  if (loi) return Object.assign(L, {xien6:null});
  const K = Array.from({length:6}, () => Array(6).fill(0)), P0 = Array(6).fill(0), cong = (a,b,k) => { for (let i=0;i<6;i++) if (a[i]) for (let j=0;j<6;j++) K[i][j] += k*a[i]*b[j]; };
  C.forEach(c => { const {m,S} = loai[c.k]; cong(c.B[0], c.B[0], m.Kd); c.q0 = [[0,0],[0,0]];
    for (const j of [0,1]) { const v = c.B[1+j], w = c.A[j]; cong(v,v,S[0][0]); cong(v,w,S[0][1]); cong(w,v,S[1][0]); cong(w,w,S[1][1]);
      if (!j && (m.dq || m.rq)) { const Q = -(S[0][0]*m.dq+S[0][1]*m.rq), M = -(S[1][0]*m.dq+S[1][1]*m.rq); c.q0[0] = [Q,M]; for (let i=0;i<6;i++) P0[i] += Q*v[i]+M*w[i]; } } });
  const mx = max(...K.map((r,i) => r[i])); for (let i=0;i<6;i++) K[i][i] += 1e-10*mx;
  const combos = L.combos.map(o => { const dg = L.dg, F = [o.Hx,o.Hy,-o.V,-o.Mx,o.My,0], u = giai(K, F.map((v,i) => v-P0[i])); if (!u) return o;
    const s = b => b.reduce((a,v,i) => a+v*u[i], 0), N = [], dau = [], cy = []; let RMx = 0, RMy = 0;
    C.forEach(c => { const {m,S} = loai[c.k], Ni = m.Kd*s(c.B[0]), q = [0,1].map(j => { const v = s(c.B[1+j]), w = s(c.A[j]); return [S[0][0]*v+S[0][1]*w+c.q0[j][0], S[1][0]*v+S[1][1]*w+c.q0[j][1]]; });
      const Rz = Ni*c.cs-q[0][0]*c.e[0][2]-q[1][0]*c.e[1][2]; RMx += Rz*c.r[1]; RMy += Rz*c.r[0]; N.push(Ni); dau.push({Q1:q[0][0], M1:q[0][1], Q2:q[1][0], M2:q[1][1], H:sqrt(q[0][0]**2+q[1][0]**2), M:sqrt(q[0][1]**2+q[1][1]**2), Rz}); cy.push(1000*sqrt((u[0]-u[5]*c.r[1])**2+(u[1]+u[5]*c.r[0])**2)); });
    const Nx = max(...dau.map(q => abs(q.M))); return Object.assign({}, o, {N, dau, u, y0:max(...cy), Nmax:max(...N), Nmin:min(...N), NmaxT:o.Nmax, NminT:o.Nmin, H:max(...dau.map(q => q.H)), md:Nx, mdx:0, mdy:0, dMx:RMx-o.Mx, dMy:RMy-o.My, chia:C.map((c,i) => { const F3 = [0,1,2].map(j => N[i]*c.t[j]+dau[i].Q1*c.e[0][j]+dau[i].Q2*c.e[1][j]); return F3; })}); });
  const g = Object.assign({}, L.g); for (const t of [1,2,3]) { const q = combos.filter(c => c.tt === t); if (q.length) g[t] = Object.assign({}, g[t], {Nmax:max(...q.map(c => c.Nmax)), Nmin:min(...q.map(c => c.Nmin)), H:max(...q.map(c => c.H))}); }
  const R = Object.assign({}, L, {g, combos, xien6:{C, loai, nX:C.filter(c => c.tg > 0).length, tg:max(...C.map(c => c.tg)), cs:min(...C.map(c => c.cs))}, sc:C.reduce((a,c) => a+c.cs, 0)}); nhoX = {kh, L:R}; return R;
}
/* nội lực thân từng cọc: cộng tác dụng của lực, mô men đầu cọc và trọng lượng đoạn cọc tự do */
function latXien(d, r, ld, tt) {
  const X = ld.xien6, dv = {}, cb = ld.combos.filter(q => q.tt === tt && q.dau), coc = []; if (!cb.length) return null; let xau = null;
  for (const k in X.loai) { const cs = +k, r1 = Object.assign({}, r, {cs}), q = qThan(d, sqrt(max(0,1-cs*cs))); dv[k] = [ngang(d,r1,1,0,2), ngang(d,r1,0,1,2), ngang(d,r1,0,0,2,q)]; }
  const hop = (D, a, i, j) => ['y','M','V','p'].map(z => a[0]*D[0].pt[i][z]+a[1]*D[1].pt[i][z]+(j ? 0 : D[2].pt[i][z]));
  cb.forEach(c => c.dau.forEach((q,i) => { const D = dv[X.C[i].k], n = D[0].pt.length; let Mx = 0, zM = 0, Vx = 0;
    for (let s=0;s<n;s++) { const m1 = q.Q1*D[0].pt[s].M+q.M1*D[1].pt[s].M+D[2].pt[s].M, m2 = q.Q2*D[0].pt[s].M+q.M2*D[1].pt[s].M, v1 = q.Q1*D[0].pt[s].V+q.M1*D[1].pt[s].V+D[2].pt[s].V, v2 = q.Q2*D[0].pt[s].V+q.M2*D[1].pt[s].V, M = sqrt(m1*m1+m2*m2); if (M > Mx) { Mx = M; zM = D[0].pt[s].z; } Vx = max(Vx, sqrt(v1*v1+v2*v2)); }
    const o = {i, coc:ld.piles[i].i+1, ten:c.ten || 'tổ hợp', c, N:c.N[i], Mx, zM, Vx}; coc.push(o); if (!xau || Mx > xau.Mx) xau = o; }));
  const q = xau.c.dau[xau.i], D = dv[X.C[xau.i].k], A = [q.Q1,q.M1], B = [q.Q2,q.M2], ch = abs(q.Q1)+abs(q.M1) >= abs(q.Q2)+abs(q.M2);
  const pt = D[0].pt.map((p,s) => { const a = hop(D,A,s,0), b = hop(D,B,s,1), t = ch ? a : b, w = {z:p.z}; ['y','M','V','p'].forEach((z,j) => { w[z] = (t[j] < 0 ? -1 : 1)*sqrt(a[j]**2+b[j]**2); }); return w; });
  return {pt, coc, Mx:xau.Mx, zM:xau.zM, Vx:max(...coc.map(c => c.Vx)), y0:max(...cb.map(c => c.y0)), Pm:D[0].Pm, EI:D[0].EI, ten:`${xau.ten}, cọc ${xau.coc}`, cs:X.C[xau.i].cs};
}
/* khoảng cách nhỏ nhất giữa trục hai cọc, xét cả chiều dài (cọc xiên có thể giao nhau) */
function gapTruc(d, ld) {
  const X = ld.xien6; if (!X) return null; const Lz = +d.Zbe-(+d.Zmui), S = X.C.map((c,i) => { const p = ld.piles[i], a = [p.x,p.y,0], l = Lz; return {a, v:c.t.map(v => v*l), i:p.i+1}; }); let kq = null;
  const g = (p,q) => { const w = p.a.map((v,j) => v-q.a[j]), a = vd(p.v,p.v), b = vd(p.v,q.v), c = vd(q.v,q.v), e = vd(p.v,w), f = vd(q.v,w), D = a*c-b*b; let best = [Infinity,0];
    const thu = (s,t) => { s = clamp(s,0,1); t = clamp(t,0,1); const u = w.map((v,j) => v+s*p.v[j]-t*q.v[j]), k = sqrt(vd(u,u)); if (k < best[0]) best = [k, -(s*p.v[2]*-1)]; };
    if (D > 1e-9*a*c) { const s = (b*f-c*e)/D, t = (a*f-b*e)/D; if (s >= 0 && s <= 1 && t >= 0 && t <= 1) thu(s,t); } thu(0,f/c); thu(1,(f+b)/c); thu(-e/a,0); thu((b-e)/a,1); return best; };
  S.forEach((p,i) => S.slice(i+1).forEach(q => { const k = g(p,q); if (!kq || k[0] < kq.k-1e-9) kq = {k:k[0], z:+d.Zbe+(-abs(k[1])), cap:[p.i,q.i]}; })); return kq;
}
/* phân bố tuyến tính mà app mố, trụ dùng lệch bao nhiêu so với phản lực thật khi có cọc xiên */
function lechTuyenTinh(ld) { if (!ld.xien6) return null; let m = null; ld.combos.filter(c => c.dau && c.tt !== 3).forEach(c => { const x = c.dau.map(q => q.Rz), Mx = c.Mx-ld.dg*c.V*ld.yc+c.dMx, My = c.My-ld.dg*c.V*ld.xc+c.dMy, T = ld.piles.map(p => c.V/ld.n+(ld.sx > 1e-9 ? My*(p.x-ld.xc)/ld.sx : 0)+(ld.sy > 1e-9 ? Mx*(p.y-ld.yc)/ld.sy : 0)), a = max(...x), b = max(...T), k = a/b-1; if (!m || abs(k) > abs(m.k)) m = {k, a, b, ten:c.ten}; }); return m; }
const K1X = t => lin([0,.2,.25,1/3,.5,1],[1,1.1,1.15,1.25,1.4,1.7],t); // TCVN 9394:2012 Bảng 3
/* sức kháng theo từng độ xiên: cọc dài như nhau nên mũi cọc xiên ở Zbe − L·cosθ, nông hơn cọc thẳng; trả về cọc có D/C lớn nhất */
function axial(d, tt, zm, L0) {
  const r = axial1(d, tt, zm, L0), X = r && r.ld.xien6;
  if (r && !X && motXien(d)) { /* nội lực từ phần mềm, mọi cọc cùng một độ xiên */
    const cs = 1/sqrt(1+1/(d.xien1*d.xien1)), q = axial1(d, tt, +d.Zbe-r.L*cs, L0), k = {cs, q, n:r.n, m:+d.xien1, Zm:q.Zm, Nmax:q.g.Nmax, Nmin:q.g.Nmin, Q:q.Qmax, RR:q.RR, dc:q.dc, Rup:q.Rup, dcNho:q.dcNho}, SR = q.SR*cs;
    return Object.assign({}, q, {SR, dcn:SR > 0 ? q.SQ/SR : 9.99, nqd:r.n*cs, xi:[k], kc:k, Ld:r.L, Zt:q.Zm, sau:q, nong:q, Qtk:q.Qmax}); }
  if (!X) return r;
  const Ld = r.L, cb = r.ld.combos.filter(c => c.tt === tt && c.dau), xi = Object.keys(X.loai).map(k => { const cs = +k, i = X.C.map((c,j) => c.k === k ? j : -1).filter(j => j >= 0), q = cs > 1-1e-9 ? r : axial1(d, tt, +d.Zbe-Ld*cs, L0), N = cb.flatMap(c => i.map(j => c.N[j])), Nmax = N.length ? max(...N) : r.g.Nmax, Nmin = N.length ? min(...N) : r.g.Nmin, Q = Nmax+q.WDD;
    return {cs, k, q, n:i.length, m:cs > 1-1e-9 ? 0 : cs/sqrt(1-cs*cs), Zm:q.Zm, Nmax, Nmin, Q, RR:q.RR, dc:q.RR > 0 ? Q/q.RR : 9.99, Rup:q.Rup, dcNho:Nmin < 0 ? -Nmin/q.Rup : 0}; }).sort((a,b) => b.cs-a.cs);
  const c = xi.reduce((a,b) => b.dc > a.dc ? b : a), u = xi.reduce((a,b) => b.dcNho > a.dcNho ? b : a), SR = xi.reduce((s,x) => s+x.n*x.cs*min(x.q.RRe,x.q.RT), 0), R1 = min(c.q.RRe,c.q.RT), WDD = max(...xi.map(x => x.q.WDD)), SQ = r.g.SV+r.n*WDD;
  return Object.assign({}, c.q, {g:Object.assign({}, r.g, {Nmax:c.Nmax, Nmin:u.Nmin}), Qmax:c.Q, dc:c.dc, Rup:u.Rup, dcNho:u.dcNho, SQ, SR, dcn:SR > 0 ? SQ/SR : 9.99, nqd:R1 > 0 ? SR/R1 : 0, WDDn:WDD, xi, kc:c, Ld, Zt:xi[0].Zm, sau:xi[0].q, nong:xi[xi.length-1].q, Qtk:max(...xi.map(x => x.Q))});
}
/* ---- số liệu tham khảo và độ mảnh ---- */
/* TCVN 7888:2014 Bảng 1 (D600: bản 2008): D, t, {cấp: [mô men uốn nứt kN·m, ứng suất hữu hiệu MPa, bền cắt kN (PHC)]} */
const PHC_ = [[300,60,{A:[24.5,4,99.1],AB:[30,6,111],B:[34.3,8,125.6],C:[39.2,10,136.4]}],[350,60,{A:[34.3,4,118.7],B:[49,8,150.1],C:[58.9,10,162.8]}],[400,65,{A:[54,4,148.1],AB:[64,6,176],B:[73.6,8,187.4],C:[88.3,10,204]}],[450,70,{A:[73.6,4,180.5],B:[107.9,8,227.6],C:[122.6,10,248.2]}],[500,80,{A:[103,4,228.6],AB:[125,6,271],B:[147.2,8,288.4],C:[166.8,10,313.9]}],[600,100,{A:[166.8,3.92,311],B:[245.2,7.85,392.4],C:[284.5,9.81,427.7]}],[700,100,{A:[264.9,4,406.1],AB:[319,6,437],B:[372.8,8,512.1],C:[441.4,10,557.2]}],[800,110,{A:[392.4,4,512.1],AB:[471,6,595],B:[539.6,8,646.5],C:[637.6,10,704.4]}],[1000,130,{A:[735.8,4,762.2],AB:[883,6,774],B:[1030,8,961.4],C:[1177,10,1047]}],[1200,150,{A:[1177,4,1059],AB:[1412,6,1292],B:[1668,8,1337],C:[1962,10,1457]}]];
/* thép chủ: chọn số thanh để ứng suất hữu hiệu trong thép khoảng 0,6fpu = 850 MPa */
function thepUST(D, t, sce, cap) { const Ac = PI*(D*D-(D-2*t)**2)/4, dt = cap === 'A' ? 7.1 : cap === 'C' ? 10.7 : 9, n = max(6, Math.ceil(sce*Ac/850/(PI*dt*dt/4)/2)*2); return {n, dt}; }
function datPHC(d, D, cap, loai) { const h = PHC_.find(q => q[0] === +D); if (!h || !h[2][cap]) return false; const [Mcr, sce] = h[2][cap], T = thepUST(h[0], h[1], sce, cap);
  Object.assign(d, {kieu:3, D:h[0]/1000, t:h[1], fc:loai === 'PC' ? 60 : 80, sce, Mcr, fpu:1420, nThanh:T.n, dThanh:T.dt}); hanPHC(d); return true; }
/* đường hàn vòng theo chu vi ngoài, chọn chiều cao để mối nối chịu uốn không kém thân cọc */
function hanPHC(d) { const D = d.D*1000, L = PI*D, t = suc(d); if (!t.ok) return; const Fe = num(d.Fexx) || 420, can = max(4*t.Mr(0)*1000/D, t.Tr); Object.assign(d, {mnA:'', mnFy:'', mnH:Math.round(D), Lw:Math.floor(L/5)*5, hw:max(8, Math.ceil(can*1000/(.8*.6*Fe*.707*L)*1.03))}); }
/* độ mảnh đoạn cọc tự do: TCVN 11823-5 Điều 7.4.3, TCVN 11823-4 Điều 5.3.2.2.2; chiều sâu ngàm theo AASHTO LRFD C10.7.3.13.4 */
function doManh(d, r) {
  const tu = +d.Zbe-(+d.Zdat); if (+d.xetManh === 2 || !(tu > .01)) return null; const s = sec(d), EI = s.EI, zt = min(+d.Zbe,+d.Zdat), i = r.lopAt(zt-.01), l = r.S[i], roi = l.loai === 1 || l.loai === 4;
  let ng, Es = 0; if (has(d.sauNgam)) ng = num(d.sauNgam); else if (roi) { const z = zt-1.5*r.D; Es = esAt(d, r, z)/max(.01, +d.Zdat-z); ng = Es > 0 ? 1.8*pow(EI/Es,.2) : 5*r.D; } else { let t = 0; for (let k=0;k<10;k++) t += esAt(d, r, zt-(k+.5)*.5*r.D)/10; Es = t; ng = Es > 0 ? 1.4*pow(EI/Es,.25) : 5*r.D; }
  const K = has(d.Kmanh) ? num(d.Kmanh) : 1.2, bd = has(d.betaD) ? num(d.betaD) : .6, lu = tu+ng, rg = sqrt(s.I/s.A), kl = K*lu/rg, thep = +d.kieu === 4, EIe = thep ? EI : .4*EI/(1+bd), Pe = PI*PI*EIe/(K*lu)**2, fk = thep ? 1 : .75, bo = kl < 22;
  return {tu, ng, Es, roi, K, bd, lu, rg, kl, EIe, Pe, fk, bo, f:P => bo || P <= 0 ? 1 : P >= .98*fk*Pe ? 50 : 1/(1-P/(fk*Pe))};
}
/* kiểm tra nứt cọc ƯST ở TTGH sử dụng, so với mô men uốn nứt */
function kiemNut(d, sd, r) { if (![2,3].includes(+d.kieu) || !(num(d.Mcr) > 0)) return null; let M = null, N = 0, ten = '';
  if (+d.nguonM === 2) (d.noiLuc || []).filter(q => +q.tt === 3 && (has(q.Mx) || has(q.My))).forEach(q => { const m = sqrt(num(q.Mx)**2+num(q.My)**2); if (M === null || m > M) { M = m; N = num(q.N); ten = q.ten; } }); else if (sd) M = sd.Mx;
  return M === null ? null : {M, N, ten, Mcr:+d.Mcr, dc:M/d.Mcr}; }
/* điền trị tham khảo vào ô trống; d.tk giữ [đường dẫn, trị] để còn nhắc thay */
const layD = (d, k) => k.split('.').reduce((a,b) => a == null ? a : a[b], d);
function thamKhao(d) {
  const tk = (d.tk || []).filter(q => layD(d,q[0]) === q[1]), nhom = [], dat = (k, v) => { const p = k.split('.'), c = p.pop(), o = p.reduce((a,b) => a[b], d); if (o && !has(o[c]) && v !== null && isFinite(v)) { o[c] = +(+v).toPrecision(3); tk.push([k,o[c]]); return 1; } return 0; }, them = (n, t) => n && nhom.push(t);
  let n = 0; d.layers.forEach((l,i) => { if (+l.loai !== 2 || !has(l.Su)) return; const S = +l.Su, c = S < 25 ? .15 : S < 50 ? .12 : S < 100 ? .09 : .07; n += dat(`layers.${i}.Cce`, c)+dat(`layers.${i}.Cre`, c/5)+dat(`layers.${i}.sp`, S/.22); }); them(n, 'Cc/(1+e₀), Cr/(1+e₀), σ′p của lớp sét theo Su');
  if (+d.tai.cach === 1) { const c = d.tai.c1, a = c[0]; if (has(a.Nmax)) { n = 0; for (const k of ['Nmax','SV']) if (has(a[k])) n += dat(`tai.c1.1.${k}`, a[k])+dat(`tai.c1.2.${k}`, a[k]/1.4); them(n, 'N ở TTGH đặc biệt lấy bằng cường độ, ở TTGH sử dụng bằng cường độ chia 1,4');
      n = 0; [.1,.15,.07].forEach((h,i) => { if (has(c[i].Nmax)) n += dat(`tai.c1.${i}.H`, h*c[i].Nmax); }); them(n, 'lực ngang H bằng 10%, 15%, 7% của Nmax cho cường độ, đặc biệt, sử dụng');
      if (+d.nguonM === 2) { dongBo(d); const L = loads(d), r = axial(d, 1); n = 0; if (r) [1,2,3].forEach(t => { const q = c[t-1]; if (!has(q.Nmax) || !(num(q.H) > 0)) return; let i = d.noiLuc.findIndex(x => +x.tt === t); if (i < 0) { d.noiLuc.push({ten:'Nmax',tt:t,N:'',Mx:'',My:'',V:''}); i = d.noiLuc.length-1; }
          d.noiLuc.forEach((x,i) => { if (+x.tt !== t || has(x.Mx) || has(x.My)) return; const m = ngang(d, Object.assign({}, r, {tt:t}), +q.H, 0, 1); dat(`noiLuc.${i}.N`, q.Nmax); n += dat(`noiLuc.${i}.Mx`, m.Mx); dat(`noiLuc.${i}.V`, q.H); }); }); them(n, 'M, V đầu cọc tính từ H tham khảo, đầu cọc ngàm vào bệ'); } } }
  else { const T = d.tai.th.filter(c => +c.tt === 1 && has(c.V)); if (T.length) [[2,1,1.5,'Đặc biệt'],[3,1/1.4,1/1.4,'Sử dụng']].forEach(([t,v,h,ten]) => { if (d.tai.th.some(c => +c.tt === t && has(c.V))) return; const g = T[0], i = d.tai.th.length, s = (x,k) => +(num(x)*k).toPrecision(3); d.tai.th.push({ten:ten+' (tham khảo)',tt:t,V:s(g.V,v),Hx:s(g.Hx,h),Hy:s(g.Hy,h),Mx:s(g.Mx,h),My:s(g.My,h)}); tk.push([`tai.th.${i}.V`,d.tai.th[i].V]); nhom.push(`tổ hợp ${ten.toLowerCase()} suy từ “${g.ten || 'tổ hợp cường độ'}”`); }); }
  if ([2,3].includes(+d.kieu) && +d.kieu === 3) { const h = PHC_.find(q => q[0] === Math.round(d.D*1000)); if (h && num(d.sce) > 0) { const c = Object.values(h[2]).reduce((a,b) => abs(b[1]-d.sce) < abs(a[1]-d.sce) ? b : a); them(dat('Mcr', c[0]), 'mô men uốn nứt theo Bảng 1 TCVN 7888'); } }
  d.tk = tk; if (nhom.length) d.tkN = [...new Set([...(d.tkN || []), ...nhom])]; return nhom;
}
const conTK = d => (d.tk || []).filter(q => layD(d,q[0]) === q[1]).length;
function phi(d, tt) {
  return d.phi.map((r,i) => tt === 2 ? [1,1,.8] : [+r[0], +r[1], +d.nhoTT === 2 && i < 6 ? .6 : +r[2]]);
}
const gaDD = d => +d.ppSet === 3 ? 1.05 : 1.4;
/* mũi cọc sâu hơn đáy lỗ khoan: kéo dài lớp cuối cùng, N60 lấy trị nhỏ hơn giữa trung bình của lớp cuối và điểm SPT cuối; không sửa số liệu gốc */
function ngoaiSuy(d, zm) {
  const S = layers(d), l = S[S.length-1], z = has(zm) ? zm : +d.Zmui; if (!l || !(z < l.day_-1e-6)) return null;
  const day = l.day_, sau = z-Math.max(2*d.D, 2), k = 60/(+d.ER || 60), P = d.spt.filter(p => has(p.z) && has(p.n)).map(p => ({z:+p.z, N:+p.n*30/(num(p.x) > 0 ? +p.x : 30)/k})), T = P.filter(p => d.Zlk-p.z < l.mat+1e-6), cuoi = P[P.length-1];
  const tu = P.length ? Math.floor(min(T.length ? T.reduce((s,p)=>s+p.N,0)/T.length : cuoi.N, cuoi.N)+1e-9) : null, N = has(d.Nns) ? +d.Nns : tu, spt = d.spt.slice();
  if (N !== null) { const z0 = d.Zlk-day; let h = max(z0+1, cuoi ? cuoi.z+1 : 0); for (; h < d.Zlk-sau; h += 2) spt.push({z:+h.toFixed(3), n:+(N*k).toFixed(3), x:'', ns:1}); spt.push({z:+(d.Zlk-sau).toFixed(3), n:+(N*k).toFixed(3), x:'', ns:1}); }
  const goc = d.layers[l.src];
  return {day, sau, N, tu, ten:l.ten, dai:day-z, d:Object.assign({}, d, {spt, layers:d.layers.concat([Object.assign({}, goc, {day:+(day-sau).toFixed(3), mota:'Ngoại suy từ lớp '+(l.ten || 'cuối')+(l.mota ? ': '+l.mota : ''), ngoai:1})])})};
}
/* sức kháng mũi theo CPT: PT (71), Hình 30, quy tắc đường nhỏ nhất */
function muiCPT(c, z0, D) {
  if (c.length < 2 || c[0].z > z0-8*D && c[0].z > .5 || c[c.length-1].z < z0+.7*D) return null;
  const Z = c.map(p=>p.z), Q = c.map(p=>p.q), q = z => lin(Z,Q,z), h = D/20; let q1 = Infinity, y1 = 0, dau = 0;
  for (let k = 14; k <= 80; k++) { const y = k*h; if (z0+y > Z[Z.length-1]+1e-9) break; let s = 0, u = 0, m = Infinity; for (let i=0;i<k;i++) s += q(z0+(i+.5)*h); for (let i=k-1;i>=0;i--) { m = min(m, q(z0+(i+.5)*h)); u += m; } const v = (s+u)/(2*k); if (v < q1) { q1 = v; y1 = y; dau = m; } }
  let s = 0, m = dau, n = 0; for (let i=0;i<160;i++) { const z = z0-(i+.5)*h; if (z < 0) break; m = min(m, q(z)); s += m; n++; }
  const q2 = n ? s/n : 0; return {q1, q2, y:y1, qp:(q1+q2)/2};
}
/* tính dọc trục cho một TTGH; zm: thay cao độ mũi (dùng khi vẽ theo chiều sâu) */
function axial1(d, tt, zm, L0) {
  const S = L0 || layers(d), nL = S.length; if (!nL) return null;
  const ld = loads(d), g = ld.g[tt], sc = sec(d), D = +d.D, P = sc.P, gw = +d.gw, n = max(1, ld.n), sD = +d.s/D, F = phi(d, tt), pS = +d.ppSet-1, pC = +d.ppCat+2;
  const Zm = has(zm) ? zm : +d.Zmui, Zbe = +d.Zbe, Zdat = +d.Zdat, Znuoc = +d.Znuoc, Ztd = min(Zbe, Zdat), Zneg = has(d.Zneg) ? min(Ztd, +d.Zneg) : Ztd, L = Zbe-Zm;
  /* hệ số nhóm Điều 7.3.9: đất dính 0,65 ở 2,5D đến 1,0 ở 6D khi bệ không tiếp xúc chắc và đất mặt yếu; đất rời 1,0 */
  let etaD = 1; if (n > 1 && +d.tiepXuc !== 1 && +d.setMat !== 1) etaD = min(1, .65+(max(sD,2.5)-2.5)/3.5*.35);
  const spt = d.spt.filter(r => has(r.z) && has(r.n)).map(r => ({z:+r.z, N: +r.n*30/(num(r.x) > 0 ? +r.x : 30)*(+d.ER)/60, ns:!!r.ns}));
  const cpt = (d.cpt || []).filter(r => has(r.z) && has(r.q)).map(r => ({z:+r.z, q:+r.q, fs:num(r.fs)})), fsAt = z => cpt.length < 2 ? 0 : lin(cpt.map(p=>p.z), cpt.map(p=>p.fs), z);
  const lopAt = z => { let i = 0; while (i < nL-1 && S[i].day_ >= z) i++; return i; };
  spt.forEach(p => { p.i = lopAt(d.Zlk - p.z - 1e-6); });
  const Nz = z => spt.length < 2 ? 0 : lin(spt.map(p=>p.z), spt.map(p=>p.N), z);
  const Ndo = (z, i) => { if (spt.length < 2) return 0; const c = spt.filter(p => p.i === i), u = c.length ? c : spt; let b = u[0]; for (const p of u) if (abs(p.z-z) < abs(b.z-z)-1e-6) b = p; return b.N; };
  const bien = [...S.map(l=>l.day_), Znuoc, Zneg, Ztd-8*D, Zm];
  if (+d.cachN === 1) for (let i=0;i<spt.length-1;i++) if (spt[i].i === spt[i+1].i) bien.push(d.Zlk-(spt[i].z+spt[i+1].z)/2);
  let sv0 = 0;
  if (+d.keTren === 1) { const top = min(Zdat, +d.Zlk); S.forEach(l => { sv0 += l.ga*max(0, min(top,l.mat)-max(Ztd,l.day_)); }); sv0 -= gw*max(0, min(Zdat,Znuoc)-Ztd); }
  const CN = s => min(2, .77*log10(1920/max(s,1))), src = i => d.layers[S[i].src] || {}, phiL = (i, N1) => has(src(i).phiF) ? +src(i).phiF : phiSPT(N1, +d.phiCach);
  const suL = (l, N) => l.loai === 2 ? (has(l.Su) ? +l.Su : +d.kSu*N) : min(240, 500*(has(l.qu) ? +l.qu : .0115*min(N,100)));
  const rd = tyDelta(sc.V, +d.kieu === 4), lam = lin(LA[0], LA[1], Ztd-Zm), seg = []; let zt = Ztd, sv = sv0, guard = 0;
  while (zt > Zm+5e-4 && guard++ < 400) {
    let zb = max(Zm, zt-+d.buoc); for (const b of bien) if (b < zt-5e-4) zb = max(zb, b);
    const zc = (zt+zb)/2, i = lopAt(zc), l = S[i], X = l.loai, dz = zt-zb, gE = l.ga-(zc < Znuoc ? gw : 0), sm = sv+gE*dz/2;
    const N = has(l.N) ? +l.N : +d.cachN === 1 ? Ndo(d.Zlk-zc, i) : Nz(d.Zlk-zc), roi = X === 1 || X === 4, cn = CN(sm), N1 = cn*min(N,100);
    const o = {zt, zb, zc, i, ten:l.ten, X, dz, gE, N, N1, sv:sm, phi:0, Su:0, a:0, k:0, q:0, iF:roi ? pC : pS, roi};
    if (X === 5) { o.iF = 6; }
    else if (!roi) { o.Su = suL(l, N); const day = max(l.day_, Zm);
      if (pS === 0) { o.LD = (+d.ctSet === 2 ? min(l.mat,Ztd)-day : Ztd-day)/D; o.k = has(src(i).alD) ? +src(i).alD : alphaT(o.Su, o.LD, +d.ctSet); o.q = o.Su; }
      if (pS === 1) { o.k = num(src(i).be); o.q = sm; o.thieuBe = !has(src(i).be); }
      if (pS === 2) { o.k = lam; o.q = sm+2*o.Su; } }
    else { o.phi = phiL(i, N1);
      if (pC === 3) { o.Kd = kDelta(o.phi, sc.V); o.rd = rd; o.CF = cF(o.phi, rd); o.k = o.Kd*o.CF*sin(rad(rd*o.phi)); o.q = sm; }
      if (pC === 4) { o.k = +d.ho === 2 && +d.kieu >= 3 ? .96 : 1.9; o.q = N1; }
      if (pC === 5) { const Li = Ztd-zc; o.k = num(d.Ks)*(Li < 8*D ? Li/(8*D) : 1); o.q = fsAt(d.Zlk-zc); } }
    const qs = o.k*o.q, hs = +d.hsTT === 1 && tt === 1 ? 1 : l.hs, Lt0 = max(0, min(zt,Zneg)-zb), Lt = Lt0*hs, eta = roi ? 1 : etaD, f = F[o.iF];
    Object.assign(o, {qs, hs, Lt0, Lt, eta, K:X, Rs:qs*P*Lt, fRs:num(f[0])*qs*P*Lt, efRs:eta*num(f[0])*qs*P*Lt, nho:num(f[2])*qs*P*Lt, ndz:qs*P*(zt-Zneg > 1e-6 ? dz : 0)*hs,
      thieuQu:(X === 3 || X === 6) && !has(l.qu), canSPT:!has(l.N) && (roi ? pC !== 5 && !(pC === 3 && has(src(i).phiF)) : X === 2 && !has(l.Su))});
    seg.push(o); sv += gE*dz; zt = zb;
  }
  const sum = k => seg.reduce((s,o)=>s+o[k],0);
  let iM = 0; while (iM < nL-1 && S[iM].day_ >= Zm-5e-4) iM++;
  const lm = S[iM], tM = lm.loai, svM = max(1, sv), z0 = d.Zlk-Zm, Z = Ztd-Zm, roiM = tM === 1 || tM === 4;
  const NM = has(d.Nmui) ? +d.Nmui : has(lm.N) ? +lm.N : (Nz(z0)+Nz(z0+D)+Nz(z0+2*D))/3, N1M = CN(svM)*min(NM,100), SuM = tM === 5 || roiM ? 0 : suL(lm, NM), quM = tM === 5 || tM === 3 || tM === 6 ? num(lm.qu) : 0;
  let Db = 0; for (let k = seg.length-1; k >= 0; k--) { if (seg[k].roi !== roiM || seg[k].X === 5) break; Db += seg[k].dz; }
  const RT = suc(d).cap, ke = +d.keMui !== 2, da = tM === 5, daCung = da && +d.muiDa === 1; let qp = 0, iFm = da ? 6 : roiM ? pC : pS, mt = {};
  if (roiM && pC === 3) { const ph = phiL(iM, N1M), at = alphaTip(ph, Z/D), nq = lin(NQ[0],NQ[1],ph), sg = min(svM,150), ql = lin(QL[0],QL[1],ph), q0 = at*nq*sg; qp = min(q0,ql)/1000; mt = {ph, at, nq, sg, ql, q0}; }
  if (roiM && pC === 4) { const ql = (lm.dat === 'bui' ? .3 : .4)*N1M, q0 = .038*N1M*Db/D; qp = min(q0, ql); mt = {q0, ql}; }
  if (roiM && pC === 5) { const c = muiCPT(cpt, z0, D); mt = {cpt:c}; qp = c ? c.qp : 0; }
  if (!roiM && !da) qp = 9*SuM/1000;
  const fm = num(F[iFm][1]);
  if (da && !daCung && has(d.sv) && has(d.td) && +d.sv > 0) { const Ds = lm.mat-Zm, K = (3+d.sv/D)/(10*sqrt(1+300*d.td/1000/d.sv)), dd = min(3.4, 1+.4*max(0,Ds)/D); qp = 3*min(quM,num(d.fc) || quM)*K*dd; mt = {K, dd}; }
  if (daCung) qp = RT/fm/sc.Am/1000;
  if (!ke) qp = 0;
  const Rp = qp*1000*sc.Am, fRp = fm*Rp, efRp = (roiM || da ? 1 : etaD)*fRp;
  const RRo = sum('fRs')+fRp, RRe = sum('efRs')+efRp, RR = min(RRo, RT);
  const Wb = max(0, sc.w*L-(sc.ho ? sc.A0 : sc.Ag)*gw*max(0,min(Zbe,Znuoc)-Zm)), W = +d.cachW === 2 ? 0 : max(0, sc.w*L-sc.A0*gw*max(0,min(Zbe,Znuoc)-Zm)); // nén: coi nước đầy lòng cọc ống; nhổ (Wb): coi lòng khô
  const DDn = sum('ndz'), DDtt = gaDD(d)*DDn, DD = !has(d.Zneg) && !has(d.DD) ? 0 : has(d.DD) ? +d.DD : DDtt;
  const WDD = +d.gaDC*W+DD, Qmax = g.Nmax+WDD, dc = RR > 0 ? Qmax/RR : 9.99, SQ = g.SV+n*WDD, SR = n*min(RRe,RT), dcn = SR > 0 ? SQ/SR : 9.99, Rup = sum('nho')+.9*Wb;
  const dim = groupDim(d, ld);
  return {tt, S, ld, g, D, P, Ap:sc.Am, sc, L, Zm, Ztd, Zneg, n, sD, etaR:1, etaD, F, spt, cpt, seg, iM, tM, NM, N1M, SuM, quM, svM, Z, Db, qp, mt, daCung, da, iFm, fm, Rp, fRp, efRp, RT, RRo, RRe, RR, W, Wb, DD, DDn, DDtt, WDD, Qmax, dc, SQ, SR, dcn, Rup, dcNho:g.Nmin < 0 ? -g.Nmin/Rup : 0, sRs:sum('Rs'), sfRs:sum('fRs'), seRs:sum('efRs'), Nz, lopAt, sv0, lam, X:dim[0], Y:dim[1], nhap:g.nhap, guard};
}
function groupDim(d, ld) {
  const D = +d.D, s = +d.s, n = max(1, ld.n);
  if (+d.tai.cach === 2 && ld.piles.length) { const X = ld.piles.map(p=>p.x), Y = ld.piles.map(p=>p.y), a = max(...X)-min(...X), b = max(...Y)-min(...Y); return [min(a,b)+D, max(a,b)+D]; }
  const mb = matBangThat(d); if (mb) return [min(mb.a,mb.b)+D, max(mb.a,mb.b)+D];
  const h = max(1, +d.nHang), m = Math.ceil(n/h), a = h === 1 ? 0 : (Math.ceil(n/m)-1)*s, b = (m-1)*s; return [min(a,b)+D, max(a,b)+D];
}
/* phá hoại khối trong đất dính, Điều 7.3.9 */
function khoi(d, r) {
  const dinh = r.seg.filter(o => !o.roi && o.X !== 5); if (r.n <= 1 || r.tM !== 2 && !has(d.SuKhoi)) return null;
  const Z = has(d.Zkhoi) ? +d.Zkhoi : r.Z, {X,Y} = r, Nc = Z/X <= 2.5 ? 5*(1+.2*X/Y)*(1+.2*Z/X) : 7.5*(1+.2*X/Y);
  const hb = dinh.reduce((s,o)=>s+o.dz,0), Sb = has(d.SuKhoi) ? +d.SuKhoi : hb ? dinh.reduce((s,o)=>s+o.dz*o.Su,0)/hb : 0, Sm = has(d.SuKhoi) ? +d.SuKhoi : r.SuM;
  const Hb = has(d.SuKhoi) ? Z : hb, Q = (r.tt === 2 ? 1 : .6)*(2*Hb*(X+Y)*Sb+X*Y*Nc*Sm); return {Nc, Q, Sb, Sm, Hb, X, Y, f:r.tt === 2 ? 1 : .6, dc:r.SQ/Q};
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
  const f = r.tt === 2 ? 1 : .6, q = (r.g.SV+r.n*r.DD)/(B*L); // tải trọng thực tại móng tương đương, không gồm trọng lượng cọc và đất giữa các cọc
  return {hinh:m.hinh, lop:l.ten, H, Su, B, L, ze:m.ze, q, q2, qn, R:f*qn, ct, dc: qn > 0 ? q/(f*qn) : 9.99};
}
/* nhổ nhóm cọc: khối đất */
function nhoNhom(d, r) {
  const T = -min(0, r.g.SVmin); if (!(T > 0) || r.n <= 1) return null;
  const f = r.tt === 2 ? .8 : .5, gw = +d.gw; let Wd = 0, Wk = 0, Rd = 0, Ld = 0;
  r.seg.forEach(o => { const h = (o.zt+o.zb)/2-r.Zm; Wd += o.gE*o.dz*(r.X+h/2)*(r.Y+h/2); Wk += o.gE*o.dz*r.X*r.Y; if (o.X===2||o.X===3) { Ld += o.dz; const s = o.X===2 ? o.Su : o.Su/2; Rd += 2*(r.X+r.Y)*o.dz*s*o.hs; } });
  const dinh = Ld > .5*r.Z, Rk = f*(dinh ? Rd+Wk : Wd), Rc = r.n*r.Rup, R = min(Rk, Rc); return {T, dinh, Rk, Rc, R, dc: T/R, f};
}
/* lún nhóm: Điều 5.2.2, 7.2.3, 8.2.2.4 */
function lun(d, r) {
  const q0 = r.ld.g[3]; if (!(q0.SV > 0)) return null;
  const S = r.S, m = mongTD(r), {B, L:Lg, ze, Db, dinh} = m, eN = q0.SV/r.n, dan = eN*r.L/sec(d).EA*1000*.75, Vt = has(d.SVtt) ? +d.SVtt : q0.SV;
  const out = {B, Lg, N:eN, dan, cat:0, set:0, da:0, ghi:[], chi:[], Db, ze, q:q0.SV/(B*Lg), Vt};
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
function ngang(d, r, H, M0, nap, qf) {
  const Pm = r.n <= 1 ? 1 : has(d.Pm) ? +d.Pm : PM(r.sD, max(1, +d.nHang)), EI = sec(d).EI*num(d.kEI), cs = r.cs || 1, ne = 160, h = (r.Ld || r.L)/ne, nd = 2*(ne+1), bw = 3;
  const K = Array.from({length:nd}, () => new Float64Array(2*bw+1)), f = new Float64Array(nd), add = (i,j,v) => { K[i][j-i+bw] += v; };
  const c = EI/h**3, ke = [[12,6*h,-12,6*h],[6*h,4*h*h,-6*h,2*h*h],[-12,-6*h,12,-6*h],[6*h,2*h*h,-6*h,4*h*h]];
  for (let e=0;e<ne;e++) for (let i=0;i<4;i++) for (let j=0;j<4;j++) add(2*e+i, 2*e+j, c*ke[i][j]);
  const ks = []; for (let i=0;i<=ne;i++) { const z = d.Zbe-i*h*cs, t = i===0||i===ne ? h/2 : h, zz = i===0 ? z-h/4*cs : i===ne ? z+h/4*cs : z; if (qf) { const q = qf(zz)*t; f[2*i] += q; } const k = esAt(d, r, zz)*Pm*(+d.hsTT===1&&r.tt!==2 ? 1 : r.S[r.lopAt(zz)].hs); ks.push(k); add(2*i,2*i,k*t); }
  f[0] = H; f[1] = M0; const fix = nap === 1; if (fix) K[1][bw] += 1e6*EI/h;
  for (let i=0;i<nd;i++) for (let j=i+1;j<=min(nd-1,i+bw);j++) { const m = K[j][i-j+bw]/K[i][bw]; if (!m) continue; for (let k=i;k<=min(nd-1,i+bw);k++) K[j][k-j+bw] -= m*K[i][k-i+bw]; f[j] -= m*f[i]; }
  const u = new Float64Array(nd); for (let i=nd-1;i>=0;i--) { let s = f[i]; for (let j=i+1;j<=min(nd-1,i+bw);j++) s -= K[i][j-i+bw]*u[j]; u[i] = s/K[i][bw]; }
  const pt = []; let Mx = 0, zM = 0, Vx = abs(H);
  for (let i=0;i<=ne;i++) { const e = min(i,ne-1), s = i===ne ? [2,3] : [0,1], v = [u[2*e],u[2*e+1],u[2*e+2],u[2*e+3]]; let q = 0, m = 0; for (let j=0;j<4;j++) { q += c*ke[s[0]][j]*v[j]; m += c*ke[s[1]][j]*v[j]; } if (i===ne) { q=-q; m=-m; }
    pt.push({z:d.Zbe-i*h*cs, y:u[2*i]*1000, M:-m, V:q, p:ks[i]*u[2*i]}); if (abs(m) > Mx) { Mx = abs(m); zM = d.Zbe-i*h*cs; } Vx = max(Vx, abs(q)); }
  return {pt, r0:u[1], y0:abs(u[0])*1000, Mx, zM, Vx, Pm, EI};
}
/* nội lực thân cọc ứng với một tổ hợp đáy bệ: H và mô men đầu cọc theo hai phương, cộng véc tơ */
function ngangTH(d, r, c, n) {
  const A = ngang(d, r, c.Hx/n, c.mdx, 2), B = ngang(d, r, c.Hy/n, c.mdy, 2), T = abs(c.Hx) >= abs(c.Hy) ? A : B, o = {pt:[], y0:sqrt(A.y0**2+B.y0**2), Mx:0, zM:0, Vx:0, Pm:A.Pm, EI:A.EI, ten:c.ten};
  A.pt.forEach((p,i) => { const q = B.pt[i], w = {z:p.z}; for (const k of ['y','M','V','p']) w[k] = (T.pt[i][k] < 0 ? -1 : 1)*sqrt(p[k]**2+q[k]**2); o.pt.push(w); if (abs(w.M) > o.Mx) { o.Mx = abs(w.M); o.zM = p.z; } o.Vx = max(o.Vx, abs(w.V)); });
  return o;
}
function latTT(d, r, ld, tt, H) {
  if (ld.xien6) { const x = latXien(d, r, ld, tt); if (x) return x; }
  const c = +d.tai.cach === 2 ? ld.combos.filter(q => q.tt === tt && q.md !== null) : []; if (!c.length) return ngang(d, r, H, 0, 1);
  const L = c.map(q => ngangTH(d, r, q, ld.n)), k = L.reduce((a,b) => b.Mx > a.Mx ? b : a); k.Vx = max(...L.map(q => q.Vx)); k.y0 = max(...L.map(q => q.y0)); return k;
}
/* vị trí cốt thép (mm, tâm tiết diện là gốc) */
function vTri(d) {
  const n = num(d.nThanh), D = d.D*1000, o = [];
  if (+d.kieu <= 2) { const h = D/2-num(d.lop)-num(d.dDai)-num(d.dThanh)/2, c = 8*h; if (!(h > 0)) return []; for (let i=0;i<n;i++) { let s = c*i/n, k = Math.floor(s/(2*h)+1e-9); s -= k*2*h; o.push([[-h+s,-h],[h,-h+s],[h-s,h],[-h,h-s]][k%4]); } return o; }
  const r = D/2-num(d.t)/2; for (let i=0;i<n;i++) { const a = 2*PI*i/n; o.push([r*sin(a),-r*Math.cos(a)]); } return o;
}
/* đường tương tác nén uốn; cọc vuông xét uốn quanh cạnh và quanh đường chéo, lấy trị nhỏ */
const nho_ = {};
function suc(d) {
  const key = [d.kieu,d.D,d.t,d.fc,d.fy,d.nThanh,d.dThanh,d.dDai,d.bDai,d.lop,d.fyDai,d.sce,d.fpu,d.anMon,d.dongKho].join('|'); if (nho_.k === key) return nho_.v;
  const sc = sec(d), k = +d.kieu, D = d.D*1000, fc = +d.fc, Ab = PI*num(d.dThanh)**2/4, B = k === 4 ? [] : vTri(d), nb = B.length, As = nb*Ab, Ag = sc.A*1e6; let v = {cap:0, ok:false};
  if (k === 4) {
    const fy = +d.fy, t = num(d.t)-num(d.anMon), Do = D-2*num(d.anMon), di = D-2*num(d.t);
    if (t > 0) { const fcN = +d.dongKho === 1 ? .6 : .7, Pn = fy*Ag/1000, Zp = (Do**3-di**3)/6, lam = Do/t, dac = lam <= .07*2e5/fy, Mn = (dac ? fy*Zp : fy*sc.S*1e9*min(1,(.021*2e5/lam+fy)/fy))/1e6, Pr = .8*Pn, Mr0 = Mn, cap = fcN*Pn, pts = [];
      for (let i=0;i<=60;i++) { const P = -cap+2*cap*i/60, a = abs(P)/(P < 0 ? .95*Pn : Pr); pts.push({P, M:Mr0*max(0, a >= .2 ? (1-a)*9/8 : 1-a/2)}); }
      pts.unshift({P:-cap, M:0}); pts.push({P:cap, M:0});
      const Mr = P => { if (P > cap || P < -.95*Pn) return 0; const a = abs(P)/(P < 0 ? .95*Pn : Pr); return Mr0*max(0, a >= .2 ? (1-a)*9/8 : 1-a/2); };
      v = {ok:true, cap, pts, Mr, Tr:.95*Pn, Vr:.58*fy*Ag/2/1000, thep:true, lam, dac, fcN, As:Ag/100, mu:1, Mn}; }
  } else if (nb >= 4 && Ag > 0 && fc > 0) {
    const du = k >= 2, fy = du ? .9*num(d.fpu) : +d.fy, Es = 200000, sce = du ? num(d.sce) : 0, fse = du && As ? sce*(Ag-As)/As : 0, epe = fse/Es, b1 = clamp(.85-.05*(fc-28)/7,.65,.85), R = D/2, ri = k === 3 ? R-num(d.t) : 0;
    const P0 = du ? .85*fc*(Ag-As)-As*(fse-Es*.003) : .85*fc*(Ag-As)+fy*As, cap = .75*.8*P0/1000, Tr = (du ? 1 : .9)*fy*As/1000;
    const duong = cheo => { const H = cheo ? D*Math.SQRT2 : D, ne = 240, h = H/ne, rong = y => k <= 2 ? (cheo ? 2*min(y,H-y) : D) : 2*sqrt(max(0,R*R-(R-y)**2))-2*sqrt(max(0,ri*ri-(R-y)**2)), Y = B.map(p => H/2+(cheo ? (p[0]+p[1])/Math.SQRT2 : p[1])), dt = max(...Y), pts = [{P:-Tr, M:0}];
      const at = c => { const a = min(H,b1*c); let P = 0, M = 0; for (let i=0;i<ne;i++) { const y0 = i*h, z = min(h,a-y0); if (z <= 0) break; const F = .85*fc*rong(y0+z/2)*z; P += F; M += F*(H/2-y0-z/2); }
        Y.forEach(y => { const e = .003*(c-y)/c-epe, s = clamp(Es*e,-fy,fy)-(y < a ? .85*fc : 0); P += s*Ab; M += s*Ab*(H/2-y); });
        const et = .003*(dt-c)/c, tren = du ? 1 : .9, ph = et >= .005 ? tren : et <= .002 ? .75 : .75+(tren-.75)*(et-.002)/.003; return {P:min(cap,ph*P/1000), M:ph*M/1e6, ph, c}; };
      for (let i=0;i<=140;i++) pts.push(at(H*.015*pow(500,i/140))); pts.push({P:cap, M:0}); return pts; };
    const mr = pts => P => { if (P > cap+1e-9 || P < pts[0].P) return 0; let m = 0; for (let i=0;i<pts.length-1;i++) { const a = pts[i], b = pts[i+1]; if ((a.P-P)*(b.P-P) <= 0 && a.P !== b.P) m = max(m, a.M+(P-a.P)/(b.P-a.P)*(b.M-a.M)); else if (a.P === P) m = max(m, a.M); } return m; };
    const p0 = duong(false), m0 = mr(p0), p1 = k <= 2 ? duong(true) : null, m1 = p1 && mr(p1), Mr = P => m1 ? min(m0(P),m1(P)) : m0(P), pts = m1 && m1(0) < m0(0) ? p1 : p0;
    const bv = k === 3 ? 2*num(d.t) : D, dv = max(.72*D, k === 3 ? .9*(D/2+(D-num(d.t))/PI) : .9*(D-num(d.lop)-num(d.dDai)-num(d.dThanh)/2)), Av = 2*PI*num(d.dDai)**2/4, sd = num(d.bDai), Vc = .166*sqrt(fc)*bv*dv/1000, Vs = sd > 0 ? Av*min(num(d.fyDai) || 235, 520)*dv/sd/1000 : 0;
    v = {ok:true, cap, pts, Mr, Tr, dv, bv, Vc, Vs, Vr:.9*min(Vc+Vs,.25*fc*bv*dv/1000), As:As/100, mu:As/Ag, muMin:du ? null : .015, fse, fy, du, sce, M0:m0(0)};
  }
  nho_.k = key; nho_.v = v; return v;
}
const tietDien = d => { const s = suc(d); return s.ok ? s : null; };
/* nén uốn, cắt thân cọc. nguonM 2: các cặp N, M đầu cọc nhập từ phần mềm; 1: M tự tính từ lực ngang H */
function than(d, r) {
  const t = tietDien(d); if (!t) return null; const dm = doManh(d, r), kd = q => { if (dm && q.M !== null && q.dl === undefined) { q.M0 = q.M; q.dl = dm.f(q.P); q.M *= q.dl; } return q; }; const g = r.g; let cap, lat = null, Vu = null, Hcp = null;
  if (+d.nguonM === 2) {
    cap = (d.noiLuc || []).filter(q => +q.tt === r.tt && has(q.N)).map(q => ({ten:q.ten || 'N = '+q.N, P:+q.N, M:has(q.Mx) || has(q.My) ? sqrt(num(q.Mx)**2+num(q.My)**2) : null, V:has(q.V) ? abs(+q.V) : null}));
    if (!cap.length) return null; const v = cap.filter(q => q.V !== null).map(q => q.V); if (v.length) Vu = max(...v);
  } else {
    if (!(g.Nmax > 0)) return null; const P2 = min(g.Nmin || 0, g.Nmax); if (g.H > 0) lat = latTT(d, r, r.ld, r.tt, g.H);
    // Nmin bằng 0 hoặc để trống: kiểm tra với N = 0, thiên an toàn
    cap = [['Nmax',g.Nmax+r.DD],['Nmin',P2]].map(q => ({ten:q[0], P:q[1], M:lat ? lat.Mx : null})); if (lat) Vu = lat.Vx;
    if (lat && lat.coc) { /* cọc xiên: từng cọc có N, M riêng, giữ các cặp khống chế */
      const A = lat.coc.flatMap(c => [{ten:`${c.ten}, cọc ${c.coc}`, P:c.N+r.DD, M:c.Mx}, ...(r.DD ? [{ten:`${c.ten}, cọc ${c.coc}`, P:c.N, M:c.Mx}] : [])]).map(kd), dcA = q => { const m = t.Mr(q.P); return m > 0 ? q.M/m : 9.99; }, ch = (f,s) => { const q = A.reduce((a,b) => f(b) > f(a) ? b : a); return Object.assign({}, q, {ten:`${s}: ${q.ten}`}); };
      cap = [ch(q => q.P,'Nmax'), ch(q => -q.P,'Nmin'), ch(q => q.M,'Mmax'), ch(dcA,'D/C lớn nhất')]; }
  }
  cap.forEach(kd); cap.forEach(q => { q.Mr = t.Mr(q.P); q.dc = q.M === null ? null : q.Mr > 0 ? q.M/q.Mr : q.M === 0 && q.P <= t.cap && q.P >= t.pts[0].P ? 0 : 9.99; });
  if (+d.nguonM !== 2 && !lat) { const u = ngang(d, r, 100, 0, 1); Hcp = min(100*min(...cap.map(q=>q.Mr))/u.Mx, 100*t.Vr/u.Vx); }
  const co = cap.filter(q => q.dc !== null), xau = co.reduce((a,q) => !a || q.dc > a.dc ? q : a, null);
  return {dm, td:t, lat, cap, xau, thieu:!co.length, Vu, Hcp, dcPM:xau ? xau.dc : null, dcV:Vu === null ? null : Vu/t.Vr};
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
/* ---- độ chối. TCVN 9394:2012 Điều 6: búa [tên, hệ số năng lượng Ett/QH, k chọn búa (Bảng 2), ef, h (m)] ---- */
const BUA = {1:['Búa điêzen kiểu ống',.9,6,.8,.5],2:['Búa điêzen kiểu cần',.4,5,.8,.5],3:['Búa treo, nâng bằng tời',1,3,.4,0],4:['Búa hơi, thủy lực đơn động',1,5,.6,0],5:['Búa rơi tự do điều khiển tự động',1,3,.8,0]};
const kCau = n => n > 20 ? 1.4 : n > 10 ? 1.6 : n > 5 ? 1.65 : 1.75; // công trình cầu, theo số cọc trong trụ
const T_ = 9.81;
/* công thức (3): độ chối dư cho phép (mm) ứng với sức kháng R = k·P (kN), và chiều ngược lại */
const eDu = (b, R) => 1000*b.nF*b.Ett/(R*(R+b.nF))*b.va;
const rDu = (b, e) => b.nF/2*(sqrt(1+4*b.Ett*b.va/(b.nF*e/1000))-1);
/* công thức (4): sức kháng từ độ chối dư e và độ chối đàn hồi c (mm) */
function rToan(b, e, c) { const s = e/1000, l = c/1000, t = .25*(.0025/T_/b.F+.25/T_/b.Om)*b.Q/(b.Q+b.q)*sqrt(2*T_*max(0,b.H-b.h)); return (2*s+l)/(s+l)/(2*t)*(sqrt(1+8*b.Ett*(s+l)/(2*s+l)**2*b.Q/(b.Q+b.q)*t)-1); }
/* công thức (4) đúng dạng in: trị cho phép của e + c (mm) */
const eToan = (b, R, c) => { const m = b.Q/(b.Q+b.q), v = sqrt(2*T_*max(0,b.H-b.h)); return 1000*(2*b.Ett*m+R*c/1000)/(R*(2+R/4*(.0025/T_/b.F+.25/T_/b.Om)*m*v)); };
/* ---- ứng suất khi đóng, TCVN 9394:2012 Phụ lục C.1 (kG, cm). Trị đọc lại: C.1 Q/F = 0,8 nén 135; C.4 L = 25, Rn = 800 kéo 0,66; C.6 H = 60 nén 0,87 ---- */
const KP = [50,100,150,200,300,400,500,600,700,800,900,1000,1100,1200], RN = [50,100,150,250,400,600,800,1100], LC = [8,12,16,20,25];
const UC = {
 ong:{QF:[.8,1,1.2,1.4,1.6,1.8,2,2.2,2.4,2.6,2.8,3], K1:[[135,148,161,170,178,186,193,199,205,210,215,220],[73,65,58,51,45,39,33,28,23,19,16,13]], H:[150,175,200,225,250,275,300], K2:[[.58,.76,.84,.92,1,1.08,1.16],[.35,.45,.55,.75,1,1.25,1.55]],
  K3:[[.58,.78,.87,.94,1.05,1.14,1.22,1.29,1.35,1.41,1.47,1.52,1.57,1.62],[.2,.4,.6,.8,1.16,1.36,1.5,1.6,1.67,1.72,1.76,1.8,1.83,1.85]],
  K4:[[[.86,.88,.92,.93,.95,.96,.97,.98],[.91,.92,.94,.96,.97,.98,.99,.99],[.95,.96,.97,.98,.99,1,1,1.01],[.98,.98,.99,1,1,1.01,1.01,1.02],[1,1,1.01,1.01,1.02,1.02,1.03,1.03]],[[1.3,.88,.75,.63,.5,.4,.3,.2],[1.7,1.29,1.11,.93,.74,.59,.44,.3],[2,1.54,1.32,1.1,.88,.7,.53,.35],[2.25,1.75,1.5,1.25,1,.8,.6,.4],[2.58,1.93,1.65,1.37,1.1,.88,.66,.44]]], m:.85},
 hoi:{QF:[1.5,2,2.5,3,3.5,4,4.5,5], K1:[[140,155,165,177,185,196,203,209],[82,64,48,36,28,22,18,15]], H:[20,40,60,80,100,120], K2:[[.55,.71,.87,1,1.12,1.23],[.47,.67,.84,1,1.14,1.27]],
  K3:[[.5,.78,.87,.94,1.05,1.14,1.2,1.32,1.4,1.48,1.56,1.64,1.72,1.79],[.47,.4,.6,.8,1.21,1.48,1.65,1.76,1.84,1.9,1.95,2,2.04,2.08]],
  K4:[[[.92,.92,.93,.93,.93,.94,.95,.96],[.96,.96,.97,.97,.97,.98,.99,1],[.99,.99,1,1,1,1.01,1.02,1.02],[1,1,1.01,1.01,1.01,1.02,1.02,1.03],[1.01,1.01,1.01,1.02,1.02,1.03,1.03,1.04]],[[.9,.64,.56,.48,.4,.32,.24,.16],[1.5,1.18,1.03,.89,.74,.59,.44,.3],[1.9,1.6,1.4,1.2,1,.8,.6,.4],[2.2,1.87,1.64,1.41,1.17,.94,.7,.47],[2.4,2.03,1.82,1.56,1.3,1.04,.78,.52]]], m:.9}};
/* Bảng C.9: vật liệu đệm [tên, Kn, mô đun ở σ = 50, 100, 150, 200, 250 kG/cm²] */
const DEM = {1:['Gỗ thông',.4,[900,1700,2500,3200,3600]],2:['Gỗ sồi, thớ vuông góc hướng nén',.6,[2600,3400,4100,4600,4800]],3:['Ván ép',.7,[2800,3800,4100,4600,4800]],4:['Cao su chịu nhiệt, độ xốp 10%',1,[1100,2300,3200,3700,3900]],5:['Cao su chịu nhiệt, độ xốp 15%',1,[800,1800,2600,3200,3500]],6:['Cao su chịu nhiệt, độ xốp 20%',1,[600,1500,2300,2900,3200]],7:['Cao su chịu nhiệt, độ xốp 25%',1,[500,1300,2000,2700,3000]]};
/* x: loai (1 búa ống, 2 búa cần, 4 búa hơi), Q kG, F cm², H cm, dem, lb cm, L m, Rn T/m² */
function usDong(x) {
  const B = UC[x.loai === 4 ? 'hoi' : 'ong'], D = DEM[x.dem] || DEM[1], qf = x.Q/x.F, lo = [], A = (v,X,t) => { if (v < X[0]-1e-6 || v > X[X.length-1]+1e-6) lo.push(t); };
  A(qf,B.QF,`Q/F = ${qf.toFixed(2).replace('.',',')} kG/cm²`); A(x.H,B.H,`H = ${(x.H/100).toFixed(2).replace('.',',')} m`); if (lo.length) return {lo};
  const k4 = j => lin(LC, B.K4[j].map(h => lin(RN,h,x.Rn)), x.L), K1 = [0,1].map(j => lin(B.QF,B.K1[j],qf)), K2 = [0,1].map(j => lin(B.H,B.K2[j],x.H)), K4 = [k4(0),k4(1)], kp = s => lin([50,100,150,200,250],D[2],s)/D[1]/x.lb;
  let s = 150; const K = x.loai === 2 ? 1 : 1.1; for (let i=0;i<80;i++) s = .5*s+.5*K*K1[0]*K2[0]*lin(KP,B.K3[0],kp(s))*K4[0];
  const Kp = kp(s), K3 = [0,1].map(j => lin(KP,B.K3[j],Kp)); return {qf, K1, K2, K3, K4, Kp, n:s, k:x.loai === 2 ? null : 1.3*K1[1]*K2[1]*K3[1]*K4[1], K};
}
/* Hiley rút gọn */
const eHi = (b, Qu) => 1000*(b.ef*b.Q*b.H/Qu-.5*sqrt(2*b.ef*b.Q*b.H*b.Lp/b.EA));
const rHi = (b, e) => b.ef*b.Q*b.H/(e/1000+.5*sqrt(2*b.ef*b.Q*b.H*b.Lp/b.EA));
/* Hiley đầy đủ: R = W·h·η/(S + C/2), η = k(W + e²Wp)/(W + Wp), C = C1 + C2 + C3; b.hd.a: phần C tỷ lệ với R (mm/kN), b.hd.c: phần không đổi (mm) */
const eHd = (b, R) => 1000*b.Q*b.H*b.hd.eta/R-(b.hd.a*R+b.hd.c)/2;
function rHd(b, e) { const A = b.hd.a/2, B = e+b.hd.c/2, E = 1000*b.Q*b.H*b.hd.eta; return A > 0 ? (-B+sqrt(B*B+4*A*E))/(2*A) : E/B; }
function doChoi(d, r, Rx, H) {
  const u = BUA[+d.loaiBua] || BUA[1], sc = r.sc, Q = num(d.Wr), h = H || num(d.hb); if (!(Q > 0 && h > 0)) return null;
  const qc = sc.w*r.L, q = qc+num(d.qMu), q1 = num(d.qDan), QT = num(d.QT) > 0 ? +d.QT : Q, n = (+d.kieu === 4 ? 500 : 150)*T_, g3 = r.ld.g[3], tu = g3.Nmax > 0 ? g3.Nmax+r.W : r.Qmax-r.DD;
  const b = {u, Q, H:h, h:u[4], QT, q, q1, qc, n, F:sc.Ag, nF:n*sc.Ag, Om:sc.P*max(.1,r.Z), Ett:u[1]*Q*h, ef:has(d.ef) ? +d.ef : u[3], Lp:r.L, EA:sc.EA, va:(QT+.2*(q+q1))/(QT+q+q1), P:has(d.Ptk) ? +d.Ptk : tu, nguonP:has(d.Ptk) ? 'người tính nhập' : g3.Nmax > 0 ? 'Nmax TTGH sử dụng + trọng lượng cọc' : 'Qmax TTGH cường độ, vì chưa có tổ hợp sử dụng', k:has(d.kDat) ? +d.kDat : kCau(r.n), Fs:num(d.Fs) || 3, Rx:r.DDn+Rx};
  b.R3 = b.k*b.P+b.Rx; b.e3 = eDu(b, b.R3); b.RH = b.Fs*b.P+b.Rx; b.eH = eHi(b, b.RH);
  { const D = DEM[+d.vlDem] || DEM[1], Fd = +d.kieu === 4 ? sc.Ag : sc.A0, sg = b.RH/Fd/1000/T_*100, lb = num(d.tDem)/10, Kp = lb > 0 ? lin([50,100,150,200,250],D[2],sg)/D[1]/lb : 0, e2 = has(d.ePh) ? d.ePh*d.ePh : .2, Wp = q+q1;
    const a1 = has(d.C1) || !Kp ? 0 : sg/Kp*10/b.RH, a2 = has(d.C2) ? 0 : 1000*r.L/b.EA, C1 = has(d.C1) ? +d.C1 : a1*b.RH, C2 = has(d.C2) ? +d.C2 : a2*b.RH, C3 = has(d.C3) ? +d.C3 : 2.5;
    b.hd = {Wp, e2, k:b.ef, eta:b.ef*(Q+e2*Wp)/(Q+Wp), C1, C2, C3, C:C1+C2+C3, a:a1+a2, c:C1+C2+C3-(a1+a2)*b.RH}; b.eD = eHd(b, b.RH); } const X = f => [r].reduce((a,x) => max(a, x.Qmax/f+x.DDn+Rx), 0), Ed = Q*h;
  b.Ed = Ed; b.RG = max(X(.4), num(d._Q2)+b.Rx); b.eG = 25/(pow(10,(b.RG*1000+4.45e5)/(211*sqrt(Ed*1e6)))/10); b.Gok = b.RG <= 2500; b.RE = max(X(.1), num(d._Q2)+b.Rx); b.eE = Ed*1000/b.RE-2.5;
  b.e = b.Gok ? min(b.e3, b.eG) : b.e3; b.keHd = +d.keHd === 1; if (b.keHd) b.e = max(0, min(b.e, b.eD)); b.Emin = 1.75*.025*b.P; b.kb = (QT+q)*1/b.Ett; return b;
}
/* thi công: ứng suất khi đóng (Điều 7.8), độ chối (Điều 7.3.8.5), cẩu lắp, mối nối */
const doanCoc = d => String(d.doan ?? '').replace(/,/g,'.').split(/[\s\-–+;]+/).filter(Boolean).map(Number).filter(v => v > 0);
const gates = (Ed, Nb) => (211*sqrt(Ed*1e6)*log10(10*Nb)-4.45e5)/1000; // Ed kN·m, kết quả kN
function thiCong(d, o) {
  const doc = q => q.Ld ? Object.assign({}, q, {L:q.Ld, Zm:q.Zt, Qmax:q.Qtk, nx:q}) : q, r = doc(o.tt[1].r), sc = r.sc, k = +d.kieu, td = suc(d), fc = +d.fc, fy = +d.fy, M = [], T = {muc:M, canh:[]}; if (!td.ok) return T;
  const them = (nhom,ten,gt,gh,dv,ghi,phu) => M.push({nhom,ten,gt,gh,dv,dc:gt === null ? null : gh > 0 ? gt/gh : 9.99,ghi,phu:!!phu});
  /* giới hạn ứng suất, φda = 1,0 */
  let nen, keo, ctN, ctK; if (k === 4) { nen = keo = .9*fy; ctN = ctK = '0,9·φda·fy, PT (76)'; } else if (k === 1) { nen = .85*fc; keo = .7*fy*td.mu; ctN = '0,85·φda·f′c, PT (77)'; ctK = '0,7·φda·fy, PT (78), quy ra trên diện tích cọc (nhân As/Ag)'; } else { const s = num(d.sce); nen = .85*fc-s; keo = +d.mtAn === 1 ? s : .25*sqrt(fc)+s; ctN = 'φda(0,85·f′c − fpe), PT (79)'; ctK = +d.mtAn === 1 ? 'φda·fpe, PT (81), môi trường ăn mòn mạnh' : 'φda(0,25·√f′c + fpe), PT (80)'; }
  Object.assign(T, {nen, keo, ctN, ctK});
  const Wr = num(d.Wr), hb = num(d.hb), hs = num(d.hsBua)/100, Ed = Wr*hb; T.Ed = Ed;
  const lb = num(d.tDem)/10, lb_ = [1,2,4].includes(+d.loaiBua), TC = [], DM = DEM[+d.vlDem] || DEM[1];
  if (Ed > 0 && k !== 4 && lb_ && lb > 0) { /* TCVN 9394 Phụ lục C.1: lúc bắt đầu (đoạn mũi, sức kháng bằng trọng lượng búa, mũ, cọc) và lúc sắp kết thúc */
    const L = doanCoc(d), L0 = L.length ? L[0] : r.L, m = (+d.loaiBua === 4 ? .9 : .85), mh = has(d.hsBua) ? hs/m : 1, F = sc.A0*1e4, Hd = num(d.hDau) || hb, R0 = (num(d.QT || d.Wr)+num(d.qMu)+sc.w*L0)/T_/sc.A0, R1 = has(d.Rn) ? +d.Rn/T_ : r.qp*1000/T_, x = {loai:+d.loaiBua, Q:Wr/T_*1000, F, dem:+d.vlDem || 1, lb};
    [['bắt đầu đóng',Hd,L0,R0],['sắp kết thúc',hb,r.L,R1]].forEach(q => TC.push(Object.assign({ten:q[0], H:q[1], L:q[2], Rn:q[3]*T_}, usDong(Object.assign({H:q[1]*100*mh, L:q[2], Rn:q[3]}, x)))));
    T.C = TC; }
  const Cok = TC.length && TC.every(q => !q.lo), G = T_/100; // kG/cm² ra MPa
  if (TC.length && !Cok) T.canh.push(`Không tính được ứng suất theo Phụ lục C TCVN 9394: ${[...new Set(TC.flatMap(q=>q.lo||[]))].join(', ')} nằm ngoài phạm vi các bảng`);
  if (!Cok && Ed > 0 && lb > 0) { /* búa cứng - đệm - cọc dài vô hạn: nghiệm kín, dùng khi Phụ lục C không áp dụng được */
    const Edem = DM[2][2]/DM[1]*T_/100, rho = sc.w/9.81/sc.A0, c = sqrt(sc.E/rho), Zc = sc.E*sc.A0/c, kc = Edem*1000*(k === 4 ? sc.Ag : sc.A0)/(d.tDem/1000), m = Wr/9.81, v = sqrt(2*9.81*hb*(has(d.hsBua) ? hs : .85)), a = kc/(2*Zc), w2 = kc/m; let F;
    if (a*a < w2) { const w = sqrt(w2-a*a), t = atan(w/a)/w; F = kc*v/w*Math.exp(-a*t)*sin(w*t); } else { const w = sqrt(max(1e-9,a*a-w2)), t = Math.atanh(min(.999999999,w/a))/w; F = kc*v/w*Math.exp(-a*t)*Math.sinh(w*t); }
    T.uoc = {c, Zc, kc, v, F, s:F/sc.A0/1000}; }
  const US = 'Ứng suất khi đóng', CC = q => 'TCVN 9394:2012 Phụ lục C.1 (tham khảo), '+q.ten;
  if (has(d.sNen)) them(US,'Ứng suất nén lớn nhất (phương trình sóng hoặc PDA)',+d.sNen,nen,'MPa',ctN); else if (Cok) TC.forEach(q => them(US,`Ứng suất nén, lúc ${q.ten}`,q.n*G,nen,'MPa',CC(q),true)); else if (T.uoc) them(US,'Ứng suất nén đầu cọc, ước tính sơ bộ',T.uoc.s,nen,'MPa',ctN,true);
  if (has(d.sKeo)) them(US,'Ứng suất kéo lớn nhất (phương trình sóng hoặc PDA)',+d.sKeo,keo,'MPa',ctK); else if (Cok && TC[0].k !== null) TC.forEach(q => them(US,`Ứng suất kéo, lúc ${q.ten}`,q.k*G,keo,'MPa',CC(q),true)); else them(US,'Ứng suất kéo lớn nhất (phương trình sóng hoặc PDA)',null,keo,'MPa',ctK);
  if (Cok && TC.some(q => q.L > 25)) T.canh.push('Cọc dài hơn 25 m: hệ số K4 của Phụ lục C lấy theo 25 m, hết phạm vi bảng');
  if (Cok && M.some(m => m.nhom === US && m.phu && m.dc > 1)) T.canh.push('Ứng suất khi đóng tính theo Phụ lục C TCVN 9394 vượt giới hạn Điều 7.8: giảm chiều cao rơi, dùng đệm dày hơn hoặc mềm hơn, hoặc búa nặng hơn rơi thấp hơn');
  if (!has(d.sNen) || !has(d.sKeo)) T.canh.push(`Chưa có kết quả phương trình sóng hoặc PDA cho ứng suất khi đóng: ${Cok ? 'app dùng cách tra bảng của Phụ lục C TCVN 9394 (tham khảo)' : 'app chỉ nêu giới hạn và trị ước tính sơ bộ'}, chưa đủ để kết luận theo Điều 7.8`);
  /* sức kháng danh định cần đạt khi đóng */
  const ks = KS[+d.kiemSoat] || KS[1], fd = ks[1]; let Rx = 0; if (d.Zdat < d.Zlk-.01 && d.Zbe > +d.Zdat+.01) { const q = axial1(Object.assign({}, d, {Zdat:min(+d.Zlk,+d.Zbe), Zneg:'', DD:''}), 1, r.Zm, r.S); Rx = q ? q.seg.filter(s => s.zc > +d.Zdat).reduce((s,x)=>s+x.Rs,0) : 0; }
  const X = [1,2].map(t => doc(o.tt[t].r)).filter(q => q.nhap && q.g.Nmax > 0), Rn = X.map(q => ({tt:q.tt, R:q.Qmax/(q.tt === 2 ? 1 : fd)+q.DDn+Rx})), k1 = Rn.reduce((a,b) => !a || b.R > a.R ? b : a, null);
  T.ks = ks; T.fd = fd; T.Rx = Rx; T.DDn = r.DDn; T.tinh = r.sRs+r.Rp;
  if (k1) { T.Rndr = k1.R; T.ttR = k1.tt;
    if (Ed > 0) { const enr = +d.kiemSoat === 6, Nb = enr ? 25/max(.01, Ed*1000/k1.R-2.5) : pow(10,(k1.R*1000+4.45e5)/(211*sqrt(Ed*1e6)))/10; T.Nb = Nb; T.ptN = enr ? 'PT (57)' : 'PT (56)'; T.e = 25/Nb; T.vuot = k1.R > 2500; T.enr = max(0, Ed*1000/k1.R-2.5);
      if (has(d.Nbmax)) them('Độ chối','Số nhát búa cần cho 25 mm để đạt Rndr',Nb,+d.Nbmax,'nhát',`${T.ptN}; giới hạn ${d.Nbmax} nhát/25 mm do người tính đặt`,true);
      if (T.vuot) T.canh.push('Sức kháng danh định cần đạt lớn hơn 2.500 kN: Điều 7.3.8.5 không cho dùng công thức động, phải dùng phương trình sóng, thử động hoặc thử tĩnh');
      if (num(d.eDo) > 0) { const g = +d.kiemSoat === 6 ? Ed*1000/(+d.eDo+2.5) : gates(Ed, 25/d.eDo), f = +d.kiemSoat === 6 ? .1 : .4, can = X.reduce((a,q) => max(a, (q.Qmax/(q.tt === 2 ? 1 : f))+q.DDn+Rx),0); T.Rdo = g; T.canDo = can; them('Độ chối',`Sức kháng theo độ chối đo ${String(d.eDo).replace('.',',')} mm/nhát`,can,g,'kN',+d.kiemSoat === 6 ? 'PT (57) ENR, φdyn = 0,10' : 'PT (56) Gates, φdyn = 0,40', can > 2500); } } }
  /* chọn búa và độ chối */
  const Q2 = o.tt[2].r.nhap ? doc(o.tt[2].r).Qmax : 0, dC = Object.assign({}, d, {_Q2:Q2}), b = doChoi(dC, r, Rx); T.dc = b;
  if (b && b.P > 0) { const tg = r.ld.xien6 ? r.ld.xien6.tg : motXien(d) ? 1/d.xien1 : 0; if (tg > 0) { b.k1 = K1X(tg); b.Emin *= b.k1; b.xi = doChoi(dC, r, Rx, b.H/b.k1); b.mX = 1/tg; }
    them('Chọn búa','Năng lượng nhát đập tối thiểu 1,75·a·P',b.Emin,b.Ett,'kN·m','TCVN 9394:2012 Điều 6.2, công thức (1), a = 25 kG·m/T'+(b.k1 ? `; cọc xiên ${String(+b.mX.toFixed(2)).replace('.',',')}:1 nhân k1 = ${b.k1.toFixed(2).replace('.',',')} (Điều 6.3, Bảng 3)` : ''));
    them('Chọn búa','Hệ số (Qn + q)/Ett',b.kb,b.u[2],'1/m','TCVN 9394:2012 Điều 6.2, công thức (2), Bảng 2');
    b.bang = [.6,.8,1,1.2].map(m => { const x = doChoi(dC, r, Rx, m*b.H); return {H:x.H, e3:x.e3, eG:x.eG, eH:x.eH, eD:x.eD, e:x.e}; });
    if (b.e < 2) T.canh.push(`Độ chối khống chế ${b.e.toFixed(1).replace('.',',')} mm/nhát nhỏ hơn 2 mm: nên dùng búa lớn hơn; nếu giữ búa này thì phải đo độ chối đàn hồi và kiểm tra theo độ chối toàn phần (TCVN 9394:2012 Điều 6.11)`);
    if (+d.loaiBua === 1 && abs(b.H-2.8) > .01) T.canh.push(`Điều 6.2 TCVN 9394 lấy H = 2,8 m cho búa điêzen kiểu ống ở giai đoạn cuối; đang nhập ${b.H.toFixed(2).replace('.',',')} m. Độ chối chỉ đúng với chiều cao rơi thực tế khi đo`);
    if (b.Fs < 3) T.canh.push('Fs của Hiley rút gọn nhỏ hơn 3, mức tối thiểu của TCVN 9394 Điều 6.11');
    { const q = r.L <= 10 ? '50 đến 60' : r.L <= 15 ? '40 đến 50' : r.L <= 20 ? '30 đến 40' : '20 đến 30'; b.eMax = q; }
    if (!(num(d.QT) > 0)) T.canh.push('Chưa nhập trọng lượng toàn bộ búa: đang lấy bằng trọng lượng quả búa');
    if (!b.Gok) T.canh.push('Độ chối khống chế chỉ lấy theo TCVN 9394 vì vượt phạm vi công thức Gates: phải xác nhận bằng thử động hoặc thử tĩnh');
    const eD = num(d.eDo), c = num(d.cDo);
    if (eD > 0) { if (eD >= 2) them('Độ chối','Độ chối đo so với độ chối dư cho phép',eD,b.e3,'mm/nhát',`TCVN 9394:2012 Điều 6.11, công thức (3), k = ${String(b.k).replace('.',',')}`);
      else if (c > 0) them('Độ chối','Độ chối toàn phần e + c so với trị cho phép',eD+c,eToan(b,b.R3,c),'mm/nhát','TCVN 9394:2012 Điều 6.11, công thức (4)');
      else T.canh.push('Độ chối đo nhỏ hơn 2 mm: phải nhập độ chối đàn hồi c để kiểm tra theo công thức (4) của TCVN 9394');
      them('Độ chối','Độ chối đo so với Hiley rút gọn',eD,max(.001,b.eH),'mm/nhát',`TCVN 9394:2012 Điều 6.11, Fs = ${String(b.Fs).replace('.',',')}`,true);
      them('Độ chối','Độ chối đo so với Hiley đầy đủ',eD,max(.001,b.eD),'mm/nhát',`ngoài TCVN, Fs = ${String(b.Fs).replace('.',',')}`,!b.keHd); }
    if (!b.keHd && b.eD < b.e) T.canh.push(`Hiley đầy đủ cho độ chối ${max(0,b.eD).toFixed(1).replace('.',',')} mm/nhát, chặt hơn trị khống chế ${b.e.toFixed(1).replace('.',',')} mm/nhát: xem xét dùng trị này, hoặc xác nhận bằng thử động`);
  }
  /* cẩu lắp */
  const L = doanCoc(d), kd = num(d.kDong) || 1.5, a2 = has(d.a2) ? +d.a2 : .207, a1 = has(d.a1) ? +d.a1 : .293, w = sc.w*kd; T.doan = L; T.a1 = a1; T.a2 = a2;
  if (L.length) { const lm = max(...L), M2 = w*lm*lm*max(a2*a2/2, (1-2*a2)**2/8-a2*a2/2), R1 = (1-2*a1)/(2*(1-a1)), M1 = w*lm*lm*max(a1*a1/2, R1*R1/2), Mm = max(M1,M2), Mr = td.Mr(0), S = sc.S; T.cau = {lm, w, M1, M2, Mr};
    them('Cẩu lắp',`Nhấc ngang, 2 móc cách đầu ${String(a2).replace('.',',')}L: 1,25·M`,1.25*M2,Mr,'kN·m',`TCVN 11823-5 Điều 13.4; đoạn dài nhất ${String(lm).replace('.',',')} m, hệ số động ${String(kd).replace('.',',')}`);
    them('Cẩu lắp',`Dựng cọc, 1 móc cách đầu ${String(a1).replace('.',',')}L: 1,25·M`,1.25*M1,Mr,'kN·m','một đầu tựa đất');
    if (k === 2 || k === 3) them('Cẩu lắp','Ứng suất kéo bê tông khi cẩu',max(0,Mm/S/1000-num(d.sce)),.415*sqrt(fc),'MPa','0,415·√f′c, TCVN 11823-5 Bảng 7; f′ci lấy bằng f′c');
    if (k === 1) { T.cau.Mcr = .63*sqrt(fc)*1000*S; if (Mm > T.cau.Mcr) T.canh.push('Mô men khi cẩu lớn hơn mô men nứt: thêm móc cẩu hoặc rút ngắn đoạn cọc để không nứt khi vận chuyển'); }
    const tong = L.reduce((s,v)=>s+v,0); T.tong = tong; const Lx = r.L; T.Lx = Lx; if (tong < Lx-1e-6) T.canh.push(`Tổng chiều dài các đoạn ${tong.toFixed(2).replace('.',',')} m ngắn hơn chiều dài cọc ${Lx.toFixed(2).replace('.',',')} m`);
    /* mối nối: đoạn khai từ mũi lên */
    let z = r.Zm; T.noi = L.slice(0,-1).map(v => (z += v));
    if (T.noi.length) { const Aw = .707*num(d.hw)*num(d.Lw), Th = .8*.6*num(d.Fexx)*Aw/1000, Tb = num(d.mnA) > 0 ? .95*num(d.mnFy)*d.mnA*100/1000 : null, Tn = Tb === null ? Th : min(Th,Tb), tay = num(d.mnH) > 0 ? d.mnH/1000 : +d.D*.8, Mn = k <= 2 ? Tn/2*tay : Tn*tay/4;
      T.mn = {Th, Tb, Tn, Mn, tay, Aw}; const lat = [1,2].map(t => o.tt[t].than && o.tt[t].than.lat).filter(Boolean); T.mn.Mt = lat.length ? T.noi.map(q => max(...lat.map(l => l.pt.reduce((a,p) => abs(p.z-q) < abs(a.z-q) ? p : a).M).map(abs))) : null;
      if (Aw > 0) { if (num(d.hw) < 6) T.canh.push('Chiều cao đường hàn góc nhỏ hơn 6 mm, mức tối thiểu của TCVN 11823-6 (bản nối dày trên 20 mm cần 8 mm)'); them('Mối nối','Chịu kéo: sức kháng thân cọc so với mối nối',td.Tr,Tn,'kN','mối nối phải chịu được bằng thân cọc'); them('Mối nối','Chịu uốn: sức kháng thân cọc so với mối nối',Mr,Mn,'kN·m',k <= 2 ? 'bản nối 4 góc, hai cặp cách nhau một cánh tay đòn' : 'đường hàn vòng, M = T·Dh/4'); } else T.canh.push('Có mối nối nhưng chưa nhập đường hàn: chưa kiểm toán mối nối'); }
  } else T.canh.push('Chưa nhập chiều dài các đoạn cọc: chưa kiểm toán cẩu lắp, mối nối');
  const co = M.filter(m => m.dc !== null && !m.phu); T.ok = co.length ? co.every(m => m.dc <= 1) : null; T.du = has(d.sNen) && has(d.sKeo); return T;
}
function chkInput(d, r) {
  const L = [], W = [], S = r.S, nL = S.length, k = +d.kieu, pS = +d.ppSet, pC = +d.ppCat, c = (q,t) => q && W.push(t), any = f => r.seg.some(f);
  if ((r.Zt ?? r.Zm) < S[nL-1].day_-1e-9) L.push('Mũi cọc sâu hơn đáy hố khoan: thiếu số liệu lớp dưới mũi');
  if (+d.Zbe <= r.Zm || r.Ztd > +d.Zlk) L.push('Cao độ đáy bệ không cao hơn mũi cọc, hoặc cao hơn mặt lỗ khoan khi có đất phía trên chưa khai báo');
  if (r.guard >= 400) L.push('Quá nhiều đoạn chia: tăng bước chia');
  if (S.some(l => !(l.ga > 0) || !(l.loai >= 1 && l.loai <= 6))) L.push('Có lớp thiếu loại đất hoặc γtn');
  if (d.layers.some(l => !(num(l.day) > 0) && (l.ten || has(l.ga)))) L.push('Có lớp đã nhập tên hoặc γ nhưng chưa có chiều dày');
  if (r.spt.some((p,i) => i && p.z <= r.spt[i-1].z)) L.push('SPT chưa xếp theo độ sâu tăng dần hoặc trùng độ sâu');
  if (r.cpt.some((p,i) => i && p.z <= r.cpt[i-1].z)) L.push('CPT chưa xếp theo độ sâu tăng dần hoặc trùng độ sâu');
  if (k >= 3 && !(num(d.t) > 0 && 2*d.t < d.D*1000)) L.push('Chưa nhập bề dày thành cọc');
  if (!(r.RT > 0)) L.push('Chưa đủ số liệu tiết diện, cốt thép để tính sức kháng thân cọc');
  if (r.spt.length < 2 && any(o=>o.canSPT)) L.push('Thiếu số liệu SPT: cần ít nhất 2 điểm, hoặc nhập N60, Su, φf cho từng lớp');
  if (any(o=>o.thieuBe)) L.push('Phương pháp β: nhập β của từng lớp đất dính (đọc Hình 19 theo OCR và chỉ số dẻo) ở thẻ Địa chất');
  if (pC === 3 && any(o=>o.roi)) { if (r.cpt.length < 2) L.push('Phương pháp CPT: chưa nhập số liệu xuyên tĩnh ở thẻ SPT, CPT'); else if (!(num(d.Ks) > 0)) L.push('Phương pháp CPT: nhập hệ số Ks đọc từ Hình 31'); }
  if (pC === 3 && (r.tM === 1 || r.tM === 4) && +d.keMui === 1 && r.cpt.length > 1 && !r.mt.cpt) L.push('CPT chưa đủ sâu: cần tới ít nhất 0,7D dưới mũi cọc');
  if (r.da && +d.muiDa === 2 && +d.keMui === 1 && !(r.quM > 0 && has(d.sv) && has(d.td))) L.push('Mũi trên đá tính theo sức kháng đá: cần qu của lớp đá, sv và td');
  if (!r.nhap || !r.g.Nmax || !r.g.SV) L.push('Chưa nhập Nmax hoặc ΣV cho trạng thái giới hạn này');
  c(r.n > 1 && (+d.s < .75-1e-6 || r.sD < 2.4999), `Khoảng cách tim cọc ${String(+(+d.s).toFixed(3)).replace('.',',')} m nhỏ hơn trị lớn hơn trong 750 mm và 2,5D (Điều 7.1.2)`);
  const lx = +d.tai.lx, ly = +d.tai.ly; c(+d.tai.cach === 2 && lx > 0 && ly > 0 && r.ld.piles.some(p => lx/2-abs(p.x)-d.D/2 < .225-1e-6 || ly/2-abs(p.y)-d.D/2 < .225-1e-6), 'Mép cọc cách mép bệ dưới 225 mm (Điều 7.1.2)');
  { const X6 = r.ld.xien6, v2 = v => v.toFixed(2).replace('.',','), co = d.coc.some(q => doXien(q) > 0);
    if (co && +d.tai.cach === 2 && +d.loaiKC === 1 && d.coc.some(q => doXien(q) > 0 && +q.h !== 1)) L.push('Mố chỉ bố trí cọc xiên ra phía sông (+y): sửa hướng xiên ở thẻ Tải trọng');
    if (d.coc.some(q => +q.h > 0 && !(num(q.m) > 0)) && +d.tai.cach === 2) L.push('Có cọc đã chọn hướng xiên nhưng chưa nhập độ xiên');
    if (co && +d.tai.cach === 2 && r.ld.combos.length && !X6) L.push('Chưa tính được cọc xiên: kiểm tra địa chất dọc cọc');
    if (motXien(d) && (has(d.Zneg) || num(d.DD) > 0)) c(true, 'Có ma sát âm mà vẫn bố trí cọc xiên: TCVN 11823-10 Điều 7.1.4 và 7.3.12 không cho phép. Dùng cọc thẳng hoặc xử lý để không còn ma sát âm');
    if (motXien(d)) c(+d.xien1 < 3-1e-6, 'Cọc xiên thoải hơn 3:1: kiểm tra khả năng nghiêng giá búa trước khi chọn');
    if (X6) { c(has(d.Zneg) || num(d.DD) > 0, 'Có ma sát âm mà vẫn bố trí cọc xiên: TCVN 11823-10 Điều 7.1.4 và 7.3.12 không cho phép. Dùng cọc thẳng hoặc xử lý để không còn ma sát âm');
      const G = gapTruc(d, r.ld); c(G && G.k < +d.s-.01 && G.k < 2.5*d.D, G && `${G.k < 1.42*d.D ? 'Cọc xiên VA NHAU' : 'Trục cọc xiên gần nhau'}: cọc ${G.cap.join(' và ')} còn cách nhau ${v2(G.k)} m ở cao độ ${v2(G.z)} m`);
      c(X6.tg > 1/3+1e-6, 'Cọc xiên thoải hơn 3:1: kiểm tra khả năng nghiêng giá búa trước khi chọn');
      c(+d.nguonM === 2, 'Có cọc xiên: N, M ở bảng nén uốn phải lấy từ mô hình có khai báo cọc xiên'); } }
  { const T = suc(d); c(T.ok && T.du && T.fse > .72*num(d.fpu), `Ứng suất hữu hiệu trong thép ${T.fse && T.fse.toFixed(0)} MPa lớn hơn 0,8fpy: số thanh thép quá ít so với fpe đã nhập, kiểm tra lại theo catalogue`); }
  c(any(o=>o.X===3||o.X===6) || r.tM===3 || r.tM===6, 'Lớp IGM dính tính như đất dính với Su = qu/2, chặn 240 kPa là hết phạm vi đường cong α: thiên an toàn, cần thử động hoặc thử tĩnh');
  c(any(o=>o.X===5), 'Có đoạn cọc nằm trong đá: không kể ma sát bên; cần xem khả năng đóng xuyên, khoan dẫn');
  c(r.daCung, 'Mũi trên đá cứng: sức kháng do kết cấu thân cọc khống chế (Điều 7.3.2); phải dùng thử động để kiểm soát hư hỏng mũi cọc');
  c(any(o=>o.roi&&o.N>50) || ((r.tM===1||r.tM===4)&&r.NM>50), 'Cát có N60 > 50: cọc bê tông có thể không đóng tới được độ sâu này, cần phân tích phương trình sóng');
  c(pC === 1 && any(o=>o.phi>40), 'φf lớn hơn 40°: Kδ lấy theo 40°, giới hạn của Hình 24');
  c(pS === 1 && +d.ctSet === 1 && r.seg.some((o,i) => i && !o.roi && r.seg[i-1].roi), 'Có lớp cát phủ trên sét: app chưa có đường α riêng cho trường hợp này ở Hình 18, đang dùng đường không có lớp khác phủ; muốn dùng trị khác thì nhập α ở thẻ Địa chất');
  c(any(o=>!o.roi&&o.X===2&&o.Su<25&&o.Lt0>0) && !has(d.Zneg), 'Có lớp sét yếu (Su < 25 kPa): xem xét ma sát âm');
  c(!has(d.Nmui)&&!has(S[r.iM].N)&&pC!==3&&!r.da&&r.spt.length&&r.spt[r.spt.length-1].z<d.Zlk-r.Zm+2*r.D, 'SPT chưa đủ sâu đến 2D dưới mũi cọc');
  c(r.sc.ho && +d.ho === 3, 'Cọc hở tính có nút đất: phải xác nhận bằng thử động');
  c(r.dc>.95&&r.dc<=1, 'D/C cọc đơn trong khoảng 0,95 đến 1,0: dự trữ nhỏ');
  c(S.some(l=>l.tren)&&r.tt===2, 'Các lớp nằm trên lớp hóa lỏng cũng không tính ma sát bên; cần xét thêm lực kéo xuống do hóa lỏng');
  c(+d.nhoTT===2 && r.g.Nmin<0, 'Đang dùng φ nhổ của trường hợp có thử tải nhổ tĩnh');
  c(r.g.Nmin < 0 && +d.tai.cach===1 && !(r.g.SVmin < 0) && r.n > 1, 'Có cọc chịu nhổ: nếu cả nhóm chịu nhổ, nhập ΣV nhỏ nhất (âm) để kiểm tra nhóm');
  c(any(o=>o.hs<1), 'Có lớp giảm ma sát: xem cột hệ số giảm');
  const t = suc(d); if (t.ok) { c(k===1&&t.mu<.015-1e-9, `Cốt thép dọc ${(t.mu*100).toFixed(2).replace('.',',')}% ít hơn 1,5% tiết diện, mức tối thiểu của cọc BTCT đúc sẵn (TCVN 11823-5 Điều 13.4.3)`); c(k<=2&&d.D*d.D<.09-1e-9, 'Diện tích tiết diện cọc đúc sẵn nhỏ hơn 90.000 mm² (142.000 mm² trong nước mặn), TCVN 11823-5 Điều 13.4.3'); c(k===1&&num(d.nThanh)%4!==0, 'Số thanh dọc cọc vuông nên là bội số của 4'); c(k===1&&num(d.lop)<50, 'Lớp bảo vệ cọc BTCT đúc sẵn nhỏ hơn 50 mm (75 mm khi có ăn mòn), TCVN 11823-5 Bảng 13'); c(k===2&&num(d.lop)<50, 'Lớp bảo vệ cọc dự ứng lực đúc sẵn nhỏ hơn 50 mm, TCVN 11823-5 Bảng 13'); c((k===2||k===3)&&num(d.sce)<5, 'Ứng suất nén trước sau mất mát nhỏ hơn 5 MPa (TCVN 11823-5 Điều 13.4.4)'); c((k===2||k===3)&&num(d.fc)<35, 'Bê tông cọc dự ứng lực có f′c nhỏ hơn 35 MPa (TCVN 11823-5 Điều 13.4.4)'); k===4 && c(!t.dac, `D/t = ${t.lam.toFixed(0)}: tiết diện ống không đặc chắc, sức kháng uốn đã giảm; phải xét ổn định cục bộ khi nén`); }
  return {loi:L, cb:W};
}
const gopG = (q, r) => Object.assign({}, q, {ld:r.ld, SQ:r.SQ});
function run(d) {
  const ns = ngoaiSuy(d); if (ns) d = ns.d;
  const S = layers(d); if (!S.length || !(+d.D > 0)) return null; const out = {tt:{}, ngoai:ns, dx:d};
  for (const tt of [1,2]) { const r = axial(d, tt, undefined, S); if (!r) return null; const c = chkInput(d, r), x = {r, ...c, khoi:khoi(d,r.nong ? gopG(r.nong,r) : r), yeu:yeu(d,r.sau ? gopG(r.sau,r) : r), nho:nhoNhom(d,r), than:than(d,r)};
    x.muc = [['Cọc đơn chịu nén', r.dc], ['Nhóm cọc chịu nén', r.n > 1 ? r.dcn : null], ['Cọc đơn chịu nhổ', r.g.Nmin < 0 ? r.dcNho : null], ['Nhóm cọc chịu nhổ', x.nho && x.nho.dc], ['Phá hoại khối', x.khoi && x.khoi.dc], ['Nhóm cọc trên lớp yếu', x.yeu && x.yeu.dc], ['Thân cọc nén uốn', x.than && !x.than.thieu ? x.than.dcPM : null], ['Thân cọc chịu cắt', x.than && !x.than.thieu ? x.than.dcV : null]];
    x.ok = r.nhap && !c.loi.length ? x.muc.every(m => !has(m[1]) || m[1] <= 1) : x.than && (x.than.dcPM > 1 || x.than.dcV > 1) ? false : null; out.tt[tt] = x; }
  const r = out.tt[1].r; out.lun = lun(d, r.nong ? gopG(r.nong,r) : r); const g3 = r.ld.g[3], cb = out.tt[1].cb;
  out.sd = g3.H > 0 && +d.nguonM !== 2 ? latTT(d, r, r.ld, 3, g3.H) : null; out.nut = kiemNut(d, out.sd, r); out.tc = thiCong(d, out);
  if ([2,3].includes(+d.kieu)) for (const t of [1,2]) out.tt[t].muc.push(['Nứt thân cọc, TTGH sử dụng', t === 1 && out.nut ? out.nut.dc : null]); if (out.nut && out.nut.dc > 1) cb.push('Mô men ở TTGH sử dụng vượt mô men uốn nứt của cọc');
  if (conTK(d)) for (const t of [1,2]) out.tt[t].cb.unshift(`ĐANG DÙNG SỐ LIỆU THAM KHẢO do app điền (${conTK(d)} ô), phải thay bằng số liệu của công trình: ${(d.tkN || []).join('; ')}`);
  for (const t of [1,2]) { const m = out.tt[t].than && out.tt[t].than.dm; if (m && m.kl > 100) out.tt[t].cb.push('Độ mảnh Klu/r của đoạn cọc tự do lớn hơn 100: phải phân tích bậc hai, không dùng khuếch đại gần đúng'); if (m && !m.bo && out.tt[t].than.cap.some(q => q.dl >= 50)) out.tt[t].cb.push('Lực dọc gần bằng lực oằn của đoạn cọc tự do'); }
  if (out.sd && has(d.yMax) && out.sd.y0 > +d.yMax) cb.push('Chuyển vị ngang đỉnh cọc ở TTGH sử dụng vượt giới hạn cho phép');
  if (out.lun && has(d.sMax) && out.lun.tong > +d.sMax) cb.push('Độ lún ở TTGH sử dụng vượt giới hạn cho phép');
  if (out.lun && out.lun.thieu) cb.push('Còn lớp sét chưa nhập Cc/(1+e₀): độ lún chưa đầy đủ');
  if (d.mauSo && (d.duAn || d.hangMuc)) for (const t of [1,2]) out.tt[t].cb.push('Tải trọng đang là số mẫu có sẵn của app: thay bằng tải trọng của công trình');
  out.khoan = khoan(d, r.sau || r); const kh = out.khoan, so1 = v => v.toFixed(1).replace('.',','), nk = kh.dat ? '' : kh.co <= 0 ? `Mũi cọc sâu hơn đáy lỗ khoan ${so1(-kh.co)} m` : `Lỗ khoan chỉ sâu hơn mũi cọc ${so1(kh.co)} m, Bảng 1 Điều 4.2 cần ${so1(kh.yc)} m`;
  if (nk) for (const t of [1,2]) out.tt[t].cb.push(`${nk}: bước tiếp theo cần khoan sâu thêm khoảng ${so1(kh.thieu)} m để xác nhận địa tầng dưới mũi`);
  if (ns) for (const t of [1,2]) out.tt[t].cb.unshift(`KẾT QUẢ CÓ NGOẠI SUY: ${so1(ns.dai)} m cọc nằm dưới đáy lỗ khoan, địa chất giả định giống lớp ${ns.ten}${ns.N === null ? '' : ', N60 = '+String(+ns.N.toFixed(1)).replace('.',',')}. Chỉ dùng để dự kiến chiều dài cọc`);
  if (+d.tai.cach === 2 && r.ld.n > 1) for (const t of [1,2]) if (r.ld.combos.some(c => c.tt === t && c.md === null)) out.tt[t].cb.push('Có tổ hợp chưa nhập Hx, Hy: N của tổ hợp đó chưa kể mô men ngàm đầu cọc');
  if (!(g3.SV > 0)) cb.push('Chưa nhập tải trọng sử dụng: chưa tính độ lún');
  for (const t of [1,2]) { const x = out.tt[t]; if (x.r.nhap && (!x.than || x.than.thieu)) x.cb.push(`Chưa nhập ${+d.nguonM === 2 ? 'N, M đầu cọc' : 'lực ngang H'}: chưa kiểm toán nén uốn thân cọc`); x.cb.push(...out.tc.canh);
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
/* tệp số liệu dùng chung với app Tính cọc khoan nhồi: phần chung ở ngoài, phần riêng cọc đóng trong khóa "dong" */
const CHUNG = ['v','duAn','hangMuc','loKhoan','nguoiTinh','nguoiKT','ngay','Zlk','Zdat','Zbe','Znuoc','ER','kSu','hsTT','pa','gw','layers','spt','cpt'];
const RT_ = ['hang','kh','kc','lx','ly','xh','xn'];
function dongGoi(d) {
  const o = Object.assign({}, d._nhoi || {}), g = {}; for (const k in d) if (CHUNG.includes(k)) o[k] = d[k]; else if (k !== '_nhoi' && k !== 'tai') g[k] = d[k];
  const t = Object.assign({}, d.tai), q = {}, cu = d._nhoi && d._nhoi._tai || {}; RT_.forEach(k => { q[k] = t[k]; t[k] = cu[k] ?? ''; }); delete o._tai; o.tai = t; g._tai = q; o.dong = g; return o;
}
function moGoi(m, nay) {
  const d = root.BASE(), g = m.dong || null, nh = {}; for (const k in m) if (CHUNG.includes(k)) d[k] = m[k]; else if (k !== 'dong' && k !== 'tai') nh[k] = m[k];
  const rieng = g || nay; if (rieng) for (const k in rieng) if (!CHUNG.includes(k) && !['tai','_nhoi','_tai','mauSo'].includes(k)) d[k] = rieng[k];
  if (g && g.mauSo) d.mauSo = g.mauSo; else delete d.mauSo;
  d.tai = Object.assign(d.tai, m.tai); nh._tai = {}; RT_.forEach(k => { nh._tai[k] = (m.tai || {})[k] ?? ''; d.tai[k] = g ? (g._tai || {})[k] ?? '' : nay && nay.tai ? nay.tai[k] : ''; });
  if (Object.keys(nh).length > 1) d._nhoi = nh; return d;
}
root.PILE = {hanPHC, PHC:PHC_, datPHC, doManh, thamKhao, conTK, motXien, HX, doXien, coXien, ganXien, gapTruc, lechTuyenTinh, K1X, latXien, ngoaiSuy, viTriMui, daiLop, khoan, dongBo, nangCap, than, matBang, taoCoc, docHang, DAT, tenLoai, chuan, lun, mongTD, LOAI, KIEU, PP, KS, PHI0, run, axial, layers, loads, theoSau, ngang, demCoc, beCung, tietDien, suc, sec, vTri, has, num, PM, lin, dongGoi, moGoi, gates, doChoi, BUA, eDu, rDu, rToan, eToan, usDong, DEM, eHd, rHd, eHi, rHi, doanCoc, gaDD, muiCPT, bang:{alphaT, kDelta, tyDelta, cF, alphaTip, phiSPT}};
})(typeof window !== 'undefined' ? window : globalThis);
