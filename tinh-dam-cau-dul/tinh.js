/* Tính dầm cầu bê tông dự ứng lực giản đơn theo TCVN 11823:2017. Đơn vị trong máy: N, mm, MPa; mô men kN·m, lực kN ở các dòng kết quả.
   Các bảng SC (trị chung) và COT (theo mặt cắt) dùng cú pháp công thức Excel: app tính bằng chính công thức sẽ xuất ra Excel. */
(function(root){
'use strict';
if(typeof require!=='undefined'&&!root.DAUDAM)require('./daudam.js');
const has=v=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(+v),n0=(v,d)=>has(v)?+v:d;
const LOAI={ST:'Super-T, căng trước',BR:'Bản rỗng, căng trước',I:'Dầm I, căng sau',T:'Dầm T, căng sau'};
/* ===== trình đọc công thức ===== */
const FN={MIN:Math.min,MAX:Math.max,SQRT:Math.sqrt,ABS:Math.abs,EXP:Math.exp,LOG10:Math.log10,TAN:Math.tan,ATAN:Math.atan,SIN:Math.sin,COS:Math.cos,RADIANS:a=>a*Math.PI/180,DEGREES:a=>a*180/Math.PI};
const cache={};
function dich(s){if(cache[s])return cache[s];const T=s.match(/\d+\.?\d*(?:E[+-]?\d+)?|[A-Za-z_][A-Za-z_0-9]*|<=|>=|<>|[-+*/^(),<>=]/g);let i=0;
 const nx=()=>T[i],eat=t=>{if(T[i]!==t)throw Error('Công thức: '+s+' tại '+T[i]);i++};
 const cmp=()=>{let a=add();const o=nx();if(['<','>','<=','>=','=','<>'].includes(o)){i++;const b=add(),A=a;return{'<':e=>A(e)<b(e),'>':e=>A(e)>b(e),'<=':e=>A(e)<=b(e),'>=':e=>A(e)>=b(e),'=':e=>A(e)===b(e),'<>':e=>A(e)!==b(e)}[o]}return a};
 const add=()=>{let a=mul();for(;;){const o=nx();if(o!=='+'&&o!=='-')return a;i++;const b=mul(),A=a;a=o==='+'?e=>A(e)+b(e):e=>A(e)-b(e)}};
 const mul=()=>{let a=una();for(;;){const o=nx();if(o!=='*'&&o!=='/')return a;i++;const b=una(),A=a;a=o==='*'?e=>A(e)*b(e):e=>A(e)/b(e)}};
 const una=()=>{if(nx()==='-'){i++;const a=pow();return e=>-a(e)}return pow()};
 const pow=()=>{const a=atom();if(nx()==='^'){i++;const b=atom();return e=>Math.pow(a(e),b(e))}return a};
 const atom=()=>{const t=T[i++];if(t==='('){const a=cmp();eat(')');return a}if(/^\d/.test(t)){const v=+t;return()=>v}
  if(nx()==='('){i++;const g=[cmp()];while(nx()===','){i++;g.push(cmp())}eat(')');if(t==='IF')return e=>g[0](e)?g[1](e):g[2](e);const f=FN[t];if(!f)throw Error('Hàm '+t);return e=>f(...g.map(x=>x(e)))}
  return e=>{const v=e[t];if(v===undefined)throw Error('Thiếu trị '+t+' trong '+s);return v}};
 const r=cmp();if(i!==T.length)throw Error('Dư: '+s);return cache[s]=r}
/* ===== mặt cắt: đoạn [z0,z1,b0,b1] cộng, khoét trừ ===== */
function hinh(d,dac){const k=d.kt,P=[],V=[],O=[];let z=0;const p=(h,a,b)=>{if(h>0){P.push([z,z+h,a,b]);z+=h}};let w={};
 if(d.loai==='ST'){const hw=k.H-k.h1-k.h2-k.h3;p(k.h1,k.b1,k.b2);p(hw,k.b2,k.b3);p(k.h2,k.b3,k.b4);p(k.h3,k.b5,k.b5);w={h4:hw};
  if(!dac){let y=k.d1;const q=(h,a,b)=>{V.push([y,y+h,a,b]);y+=h};q(k.d2,0,k.c1);q(k.d3,k.c1,k.c2);q(k.H-k.d1-k.d2-k.d3-k.d4,k.c2,k.c3);q(k.d4,k.c4,k.c4)}}
 if(d.loai==='BR'){const h4=k.H-k.h1-k.h2-k.h3;p(k.h1,k.b1,k.b2);p(k.h2,k.b2,k.b2);p(k.h3,k.b2,k.b3);p(h4,k.b3,k.b4);w={h4};if(!dac)for(let i=0;i<k.nl;i++)O.push([k.zl,k.D])}
 if(d.loai==='I'){const h3=k.H-k.h1-k.h2-k.h4-k.h5-k.h6;p(k.h1,k.b1,k.b1);p(k.h2,k.b1,k.b2);p(h3,k.b2,k.b2);p(k.h4,k.b2,k.b3);p(k.h5,k.b3,k.b3);p(k.h6,k.b4,k.b4);w={h3}}
 if(d.loai==='T'){const h3=k.H-k.h1-k.h2-k.h4-k.h5;p(k.h1,k.b1,k.b1);p(k.h2,k.b1,k.b2);p(h3,k.b2,k.b2);p(k.h4,k.b2,k.b3);p(k.h5,k.b4,k.b4);w={h3}}
 if(dac&&(d.loai==='I'||d.loai==='T')&&k.b2d>k.b2){const Q=[];for(const [a,b,u,v] of P){const m=k.b2d;if(u>=m&&v>=m)Q.push([a,b,u,v]);else if(u<=m&&v<=m)Q.push([a,b,m,m]);else{const c=a+(b-a)*(m-u)/(v-u);Q.push([a,c,Math.max(u,m),m],[c,b,m,Math.max(v,m)])}}P.splice(0,P.length,...Q)}
 return{P,V,O,w}}
const rongT=(L,z)=>{for(const [a,b,u,v] of L)if(z>=a&&z<=b&&b>a)return u+(v-u)*(z-a)/(b-a);return 0};
const rong=(h,z)=>Math.max(0,rongT(h.P,z)-rongT(h.V,z)-h.O.reduce((s,[c,D])=>s+(Math.abs(z-c)<D/2?2*Math.sqrt(D*D/4-(z-c)**2):0),0));
/* phần còn lại trên khấc: bỏ phần dưới cao độ zk */
const cat=(h,zk)=>({...h,V:[],O:[],P:h.P.filter(p=>p[1]>zk).map(([a,b,u,v])=>a>=zk?[a,b,u,v]:[zk,b,u+(v-u)*(zk-a)/(b-a),v])});
function dt(h){let A=0,S=0,I=0;const t=(a,b,u,v,g)=>{const m=(a+b)/2,q=(u+v)/2,H=b-a;A+=g*H*(u+v)/2;S+=g*H/6*(a*u+4*m*q+b*v);I+=g*H/6*(a*a*u+4*m*m*q+b*b*v)};
 // Simpson chính xác đến bậc 3: z²·b(z) là bậc 3
 h.P.forEach(x=>t(...x,1));h.V.forEach(x=>t(...x,-1));h.O.forEach(([c,D])=>{const a=Math.PI*D*D/4;A-=a;S-=a*c;I-=Math.PI*D**4/64+a*c*c});
 const y=S/A;let cv=0;const vi=L=>{let s=0;L.forEach(([a,b,u,v],i)=>{s+=2*Math.hypot(b-a,(v-u)/2);if(i)s+=Math.abs(u-L[i-1][3])});return s};
 cv=vi(h.P)+h.P[0][2]+h.P[h.P.length-1][3];const kin=h.V.length?vi(h.V)+h.V[0][2]:h.O.reduce((s,[,D])=>s+Math.PI*D,0);
 return{A,y,I:I-A*y*y,vs:A/(cv+(h.V.length?0:kin/2)+(h.V.length?kin/2:0))}}
const nhoNhat=(h,H)=>{let m=1e9;for(let i=20;i<=80;i++)m=Math.min(m,rong(h,H*i/100));return m};
/* ===== hoạt tải HL-93, nhịp giản đơn ===== */
function xe(L,x){const T=[[35,0],[145,4.3],[145,8.6]],D=[[110,0],[110,1.2]],im=a=>(a<=0||a>=L)?0:(a<=x?a*(L-x)/L:x*(L-a)/L),iv=a=>(a<x||a>L)?0:(L-a)/L;
 const mx=(T,f)=>{let r=0;for(const s of[1,-1])for(const [,q0] of T)r=Math.max(r,T.reduce((t,[p,q])=>t+p*f(x+s*(q-q0)+1e-9*(f===iv)),0));return r};
 const moi=[[35,0],[145,4.3],[145,13.3]];
 return{Mt:mx(T,im),Md:mx(D,im),Ml:9.3*x*(L-x)/2,Vt:mx(T,iv),Vd:mx(D,iv),Vl:9.3*(L-x)**2/2/L,Mf:mx(moi,im),aM:x*(L-x)/2,aV:(L-x)**2/2/L}}
/* ===== hệ số phân bố ngang, Phần 4 ===== */
function pbn(d,g){const S=d.S*1000,L=g.Ls*1000,de=n0(d.de,0)*1000,Nb=+d.Nb,ts=g.tsb,R=[],P=[],h=(t,m,v,c)=>R.push([t,m,v,c]),pv=(t,v,ok)=>P.push([t,v,ok]);
 const don=()=>{const a=S+de-600;return 1.2*(Math.max(0,a)/S+Math.max(0,a-1800)/S)/2},don1=()=>{let m=0;for(let u=-1800;u<=0;u+=10)m=Math.max(m,Math.max(0,1-Math.abs(u)/S)+Math.max(0,1-Math.abs(u+1800)/S));return .6*m},nl=g.nL,nhieu=nl>=2;
 const th=n0(d.cheo,0)*Math.PI/180;let kM=1,kV=1,m1,m2,v1,v2,eM1,eM2,eV1,eV2;
 if(d.loai==='I'||d.loai==='T'){const n=g.Ec/g.Ecs,eg=g.yTB-g.sec.y,Kg=n*(g.sec.I+g.sec.A*eg*eg),q=Kg/(L*ts**3);
  m1=.06+(S/4300)**.4*(S/L)**.3*q**.1;m2=.075+(S/2900)**.6*(S/L)**.2*q**.1;v1=.36+S/7600;v2=.2+S/3600-(S/10700)**2;
  if(Nb===3){m1=Math.min(m1,don1());m2=Math.min(m2,don1())}
  eM2=.77+de/2800;eV2=.6+de/3000;const c1=d.cheo<30?0:.25*q**.25*(S/L)**.5;kM=1-c1*Math.tan(Math.min(th,Math.PI/3))**1.5;kV=1+.2*(1/q)**.3*Math.tan(th);
  pv('S = '+S+' mm trong 1100 đến 4900',0,S>=1100&&S<=4900);pv('ts = '+ts+' mm trong 110 đến 300',0,ts>=110&&ts<=300);pv('Nb = '+Nb+' ≥ 4',0,Nb>=4);if(d.vt==='bien')pv('de = '+de+' mm trong −300 đến 1700',0,de>=-300&&de<=1700);R.Kg=Kg}
 else if(d.loai==='ST'){const D=d.kt.H;m1=(S/910)**.35*(S*D/L/L)**.25;m2=(S/1900)**.6*(S*D/L/L)**.125;v1=(S/3050)**.6*(D/L)**.1;v2=(S/2250)**.8*(D/L)**.1;eM2=.97+de/8700;eV2=.8+de/3050;kM=Math.min(1,1.05-.25*Math.tan(th));kV=1+Math.sqrt(L*D)/(6*S)*Math.tan(th);
  pv('S = '+S+' mm trong 1800 đến 5500',0,S>=1800&&S<=5500);pv('Chiều cao dầm '+D+' mm trong 450 đến 1700',0,D>=450&&D<=1700);pv('L = '+L+' mm trong 6000 đến 43000',0,L>=6000&&L<=43000);if(d.vt==='bien')pv('de = '+de+' mm trong 0 đến 1400',0,de>=0&&de<=1400)}
 else{const b=S,k=Math.max(1.5,2.5*Nb**-.2),r=g.sec.I/g.J;m1=k*(b/(2.8*L))**.5*r**.25;m2=k*(b/7600)**.6*(b/L)**.2*r**.06;v1=.7*(b/L)**.15*r**.05;v2=(b/4000)**.4*(b/L)**.1*r**.05*Math.max(1,b/1200);
  eM1=Math.max(1,1.125+de/9100);eM2=Math.max(1,1.04+de/7600);eV1=Math.max(1,1.25+de/6100);eV2=Math.max(1,1+Math.sqrt(Math.max(0,(de+b-610)/12200)))*Math.min(1,1200/b);kM=Math.min(1,1.05-.25*Math.tan(th));kV=1+L*Math.sqrt(Math.tan(th))/(90*d.kt.H);
  pv('b = '+b+' mm trong 900 đến 1500',0,b>=900&&b<=1500);pv('Nb = '+Nb+' trong 5 đến 20',0,Nb>=5&&Nb<=20);if(d.vt==='bien'){pv('de = '+de+' mm ≤ 600 (Bảng 8, mô men)',0,de<=600);pv('de = '+de+' mm trong 300 đến 600 (Bảng 12, lực cắt)',0,de>=300&&de<=600)}}
 h('Dầm giữa, 1 làn',m1,v1,'Bảng 6, 11');if(nhieu)h('Dầm giữa, từ 2 làn',m2,v2,'Bảng 6, 11');
 if(d.vt==='bien'){if(d.loai==='BR')h('Dầm biên, 1 làn',eM1*m1,eV1*v1,'Bảng 8, 12');else h('Dầm biên, 1 làn, đòn bẩy (m = 1,2)',don(),don(),'Bảng 8, 12');if(nhieu)h('Dầm biên, từ 2 làn',eM2*m2,eV2*v2,'Bảng 8, 12')}
 const U=R.filter(r=>r[0].startsWith(d.vt==='bien'?'Dầm biên':'Dầm giữa')),one=U[0];
 P.forEach(p=>p[0]=p[0].replace(/= -/g,'= −'));return{R,P,kM,kV,Kg:R.Kg,gM:Math.max(...U.map(r=>r[1]))*kM,gV:Math.max(...U.map(r=>r[2]))*kV,gF:one[1]/1.2*kM}}
/* ===== cáp ===== */
const TAO={12.7:98.7,15.2:140};
const boc=s=>String(s||'').replace(/,/g,'.').split(/[;+]/).map(t=>t.trim()).filter(Boolean).map(t=>{const m=t.match(/^(\d+)\s*[x×*]\s*([\d.]+)$/i);return m?[+m[1],+m[2]]:null});
function nhomTao(d){const R=[];d.hang.forEach((h,i)=>{const n=n0(h.n,0),q=boc(h.boc).filter(Boolean),b=q.reduce((s,x)=>s+x[0],0);if(n-b>0)R.push({z:+h.z,n:n-b,L:0,i});q.forEach(([m,L])=>R.push({z:+h.z,n:m,L,i}))});return R}
/* ===== công thức chung ===== */
const SC=[
['Vật liệu',null],
['wc','Khối lượng riêng bê tông dầm','kg/m³','IF(fc>35,2240+2.29*fc,2320)',0,'P5 4.2.4'],
['wci','Khối lượng riêng dùng tính Eci','kg/m³','IF(fci>35,2240+2.29*fci,2320)',0,''],
['wcs','Khối lượng riêng bê tông bản','kg/m³','IF(fcs>35,2240+2.29*fcs,2320)',0,''],
['Ec','Mô đun đàn hồi bê tông dầm','MPa','0.0017*K1c*wc^2*fc^0.33',0,'P5 4.2.4'],
['Eci','Mô đun đàn hồi lúc truyền lực','MPa','0.0017*K1c*wci^2*fci^0.33',0,'P5 4.2.4'],
['Ecs','Mô đun đàn hồi bê tông bản','MPa','0.0017*K1c*wcs^2*fcs^0.33',0,'P5 4.2.4'],
['nb','Tỷ số mô đun bản và dầm','','Ecs/Ec',3,''],
['npi','Tỷ số mô đun Ep/Eci','','Ep/Eci',3,''],
['fpy','Giới hạn chảy của cáp','MPa','0.9*fpu',0,'P5 4.4.1'],
['fr','Cường độ chịu kéo khi uốn','MPa','0.63*SQRT(fc)',2,'P5 4.2.6'],
['al1','Hệ số khối ứng suất α1','','MAX(0.75,0.85-0.02*MAX(0,fcz-70)/7)',3,'P5 7.2.2'],
['be1','Hệ số khối ứng suất β1','','MAX(0.65,MIN(0.85,0.85-0.05*(fcz-28)/7))',3,'P5 7.2.2'],
['kp','Hệ số k của cáp','','2*(1.04-fpy/fpu)',2,'P5 PT 24'],
['Giới hạn ứng suất',null],
['Lci','Nén khi truyền lực','MPa','0.6*fci',2,'P5 9.4.1.1'],
['Lti','Kéo khi truyền lực','MPa','IF(cotKeo=1,0.63*SQRT(fci),MIN(1.38,0.25*SQRT(fci)))',2,'P5 Bảng 7'],
['Lc1','Nén, dự ứng lực và tải thường xuyên','MPa','0.45*fc',2,'P5 Bảng 8'],
['Lc2','Nén, thêm hoạt tải (φw = 1)','MPa','0.6*fc',2,'P5 Bảng 8'],
['Lcs','Nén bản mặt cầu, thêm hoạt tải','MPa','0.6*fcs',2,'P5 Bảng 8'],
['Lts','Kéo, Sử dụng III','MPa','IF(anMon=2,MIN(2.1,0.25*SQRT(fc)),MIN(4.1,0.5*SQRT(fc)))',2,'P5 Bảng 9'],
['Lfa','Nén, Mỏi I cộng nửa tải thường xuyên','MPa','0.4*fc',2,'P5 5.3.1'],
['Lpe','Cáp, trạng thái sử dụng','MPa','0.8*fpy',0,'P5 Bảng 6'],
['Co ngót, từ biến',null],
['ks','Hệ số V/S','','MAX(1,1.45-0.0051*VS)',3,'P5 4.2.3.2'],
['khc','Hệ số độ ẩm, từ biến','','1.56-0.008*Ha',3,'P5 4.2.3.2'],
['khs','Hệ số độ ẩm, co ngót','','2-0.014*Ha',3,'P5 4.2.3.3'],
['kf','Hệ số cường độ, theo f′ci','','35/(7+fci)',3,'P5 4.2.3.2'],
['ktb','Hằng số thời gian (ngày)','','12*(100-0.58*fci)/(0.145*fci+20)',2,'P5 4.2.3.2'],
['k1t','ktd từ truyền lực đến đổ bản','','(tdd-ti)/(ktb+tdd-ti)',3,''],
['k2t','ktd từ truyền lực đến cuối','','(tf-ti)/(ktb+tf-ti)',3,''],
['k3t','ktd từ đổ bản đến cuối','','(tf-tdd)/(ktb+tf-tdd)',3,''],
['psd','ψ(td, ti)','','1.9*ks*khc*kf*k1t*ti^(-0.118)',3,'P5 4.2.3.2'],
['psf','ψ(tf, ti)','','1.9*ks*khc*kf*k2t*ti^(-0.118)',3,'P5 4.2.3.2'],
['psl','ψ(tf, td)','','1.9*ks*khc*kf*k3t*tdd^(-0.118)',3,'P5 4.2.3.2'],
['ebd','Co ngót đến khi đổ bản εbid (×10⁻³)','','0.48*ks*khs*kf*k1t',3,'P5 4.2.3.3'],
['ebf','Co ngót từ đổ bản đến cuối εbdf (×10⁻³)','','0.48*ks*khs*kf*(k2t-k1t)',3,'P5 4.2.3.3'],
['eb0','Co ngót toàn bộ từ khi căng (×10⁻³)','','0.48*ks*khs*kf*k2t',3,'P5 4.2.3.3'],
['fR1','Chùng cáp trước khi truyền lực (căng trước)','MPa','IF(sau=1,0,LOG10(24*MAX(ti,1/24))/40*(fpj/fpy-0.55)*fpj)',1,'xem giải trình']];
/* ===== công thức theo mặt cắt. Nén dương, kéo âm ===== */
const COT=[
['Đặc trưng mặt cắt liên hợp',null],
['Ac','Diện tích liên hợp','mm²','A+Ab*nb',0,'P4 6.2.6'],
['yc','Trọng tâm liên hợp tính từ đáy','mm','(A*yb+Ab*nb*zB)/Ac',1,''],
['Ic','Mô men quán tính liên hợp','mm⁴','I+A*(yb-yc)^2+Ab*nb*tB^2/12+Ab*nb*(zB-yc)^2',0,''],
['Nội lực tiêu chuẩn',null],
['Mg','Mô men trọng lượng dầm','kN·m','wDC1*x*(Ls-x)/2',1,''],
['M2','Mô men bản, dầm ngang (dầm chưa liên hợp)','kN·m','wDC2*x*(Ls-x)/2',1,''],
['M3','Mô men DC giai đoạn liên hợp','kN·m','wDC3*x*(Ls-x)/2',1,''],
['MW','Mô men lớp phủ, tiện ích DW','kN·m','wDW*x*(Ls-x)/2',1,''],
['Mh','Mô men HL-93 tính tay, có xung kích','kN·m','gM*(1.33*MAX(Mt,Md)+Ml)',1,'P3 6.1'],
['Mm','Mô men HL-93 từ Midas','kN·m',0,1,'nhập'],
['ML','Mô men hoạt tải dùng tính','kN·m','IF(nguon=1,Mh,IF(nguon=2,Mm,MAX(Mh,Mm)))+Mp',1,''],
['Mf','Mô men mỏi, xe tải trục sau 9 m, IM 15%','kN·m','gF*1.15*Mfx',1,'P3 6.1.4'],
['Vg','Lực cắt tĩnh tải DC tại gối tính','kN','(wDC1+wDC2+wDC3)*(Ls/2-xv)',1,''],
['VW','Lực cắt DW','kN','wDW*(Ls/2-xv)',1,''],
['Vh','Lực cắt HL-93 tính tay, có xung kích','kN','gV*(1.33*MAX(Vt,Vd)+Vl)',1,''],
['VL','Lực cắt hoạt tải dùng tính','kN','IF(nguon=1,Vh,IF(nguon=2,Vm,MAX(Vh,Vm)))+Vpp',1,''],
['Mu','Mô men Cường độ I','kN·m','1.25*(Mg+M2+M3)+1.5*MW+1.75*ML',1,'P3 Bảng 3, 4'],
['Vu','Lực cắt Cường độ I','kN','1.25*Vg+1.5*VW+1.75*VL',1,'P3 Bảng 3, 4'],
['Mất mát dự ứng lực',null],
['e1','Độ lệch tâm cáp với dầm','mm','yn-zp',1,''],
['e2','Độ lệch tâm, mặt cắt dầm nguyên','mm','yb-zp',1,''],
['e3','Độ lệch tâm, mặt cắt liên hợp','mm','yc-zp',1,''],
['fp0','Ứng suất cáp trước co ngắn đàn hồi','MPa','fpj-fR1-dF-dA',1,'P5 PT 123'],
['aP','Hệ số Aps(1/A + e²/I)','','Apt*(1/An+e1^2/In)',5,''],
['fcg','Ứng suất bê tông tại trọng tâm cáp fcgp','MPa','(fp0*aP-Mg*1000000*e1/In)/IF(sau=1,1,1+npi*aP)',2,'P5 9.5.2.3'],
['ES','Co ngắn đàn hồi','MPa','IF(sau=1,(Nbo-1)/(2*Nbo),1)*npi*MAX(0,fcg)',1,'P5 PT 125, 126'],
['fpt','Ứng suất cáp sau truyền lực','MPa','fp0-ES',1,''],
['Kid','Hệ số mặt cắt Kid','','1/(1+npi*Apt/An*(1+An*e1^2/In)*(1+0.7*psf))',3,'P5 PT 132'],
['SR','Co ngót đến khi đổ bản','MPa','IF(sau=1,0,ebd*Ep/1000*Kid)',1,'P5 PT 131'],
['CR','Từ biến đến khi đổ bản','MPa','IF(sau=1,0,npi*MAX(0,fcg)*psd*Kid)',1,'P5 PT 133'],
['RL','Chùng cáp mỗi giai đoạn','MPa','fpt/30*(MAX(fpt/fpy,0.55)-0.55)',1,'P5 PT 134'],
['Tid','Mất mát đến khi đổ bản','MPa','IF(cachMM=2,0,SR+CR+IF(sau=1,0,RL))',1,''],
['Kdf','Hệ số mặt cắt Kdf','','1/(1+npi*Apt/Ac*(1+Ac*e3^2/Ic)*(1+0.7*psf))',3,'P5 PT 136'],
['SD','Co ngót từ khi đổ bản','MPa','IF(sau=1,eb0,ebf)*Ep/1000*Kdf',1,'P5 PT 135'],
['dcd','Thay đổi ứng suất bê tông Δfcd','MPa','-Apt*Tid*(1/A+e2^2/I)-M2*1000000*e2/I-(M3+MW)*1000000*e3/Ic',2,'P5 PT 137'],
['CD','Từ biến từ khi đổ bản','MPa','npi*MAX(0,fcg)*(psf-IF(sau=1,0,psd))*Kdf+Ep/Ec*dcd*psl*Kdf',1,'P5 PT 137'],
['Tdf','Mất mát từ khi đổ bản','MPa','IF(cachMM=2,10*fpt*Apt/A*(1.7-0.01*Ha)*kf+83*(1.7-0.01*Ha)*kf+17,MAX(0,SD+CD+RL))',1,'P5 PT 130, 9.5.3'],
['Tls','Tổng mất mát','MPa','fR1+dF+dA+ES+Tid+Tdf',1,'P5 PT 121, 122'],
['fpe','Ứng suất cáp có hiệu','MPa','fpt-Tid-Tdf',1,''],
['Ứng suất bê tông (nén dương)',null],
['P1','Lực cáp sau truyền lực','kN','Apt*fpt/1000',0,''],
['s1t','Truyền lực, thớ trên','MPa','P1*1000*(1/An-e1*(H-yn)/In)+Mg*1000000*(H-yn)/In',2,'P5 9.4.1'],
['s1b','Truyền lực, thớ dưới','MPa','P1*1000*(1/An+e1*(yn-zk)/In)-Mg*1000000*(yn-zk)/In',2,'P5 9.4.1'],
['s2t','Sau đổ bản, thớ trên','MPa','s1t-Apt*Tid*(1/A-e2*(H-yb)/I)+M2*1000000*(H-yb)/I',2,''],
['s2b','Sau đổ bản, thớ dưới','MPa','s1b-Apt*Tid*(1/A+e2*(yb-zk)/I)-M2*1000000*(yb-zk)/I',2,''],
['s3t','Thường xuyên, thớ trên dầm','MPa','s2t-Apt*Tdf*(1/Ac-e3*(H-yc)/Ic)+(M3+MW)*1000000*(H-yc)/Ic',2,'P5 Bảng 8'],
['s3b','Thường xuyên, thớ dưới','MPa','s2b-Apt*Tdf*(1/Ac+e3*(yc-zk)/Ic)-(M3+MW)*1000000*(yc-zk)/Ic',2,''],
['s4t','Sử dụng I, thớ trên dầm','MPa','s3t+ML*1000000*(H-yc)/Ic',2,'P5 Bảng 8'],
['s4s','Sử dụng I, thớ trên bản','MPa','IF(coBan=1,nb*(M3+MW+ML)*1000000*(Ht-yc)/Ic,0)',2,'P5 Bảng 8'],
['s5b','Sử dụng III, thớ dưới','MPa','s3b-0.8*ML*1000000*(yc-zk)/Ic',2,'P5 Bảng 9'],
['s6t','Mỏi I cộng nửa thường xuyên, thớ trên','MPa','0.5*s3t+1.5*Mf*1000000*(H-yc)/Ic',2,'P5 5.3.1'],
['fsu','Ứng suất cáp khi khai thác','MPa','fpe+Ep/Ec*ML*1000000*MAX(0,e3)/Ic',0,'P5 Bảng 6'],
['Sức kháng uốn',null],
['dp','Chiều cao có hiệu của cáp dp','mm','Ht-zd',1,''],
['Asx','Thép thường chịu kéo tại mặt cắt','mm²','IF(nib=1,AsK,As)',0,''],
['dsn','Chiều cao có hiệu của thép thường ds','mm','Ht-IF(nib=1,zAK,cAs)',1,''],
['NT','Lực kéo Aps·fpu + As·fy','kN','(Apd*fpu+Asx*fy)/1000',0,''],
['c1','c khi khối nén nằm trong bản','mm','NT*1000/(al1*fcz*be1*bz+kp*Apd*fpu/dp)',1,'P5 PT 26'],
['c2','c khi khối nén xuống cánh dầm','mm','(NT*1000-al1*(fcz*bz-fc*bf2)*tz)/(al1*fc*be1*bf2+kp*Apd*fpu/dp)',1,'P5 PT 25'],
['c3','c khi khối nén xuống bụng dầm','mm','(NT*1000-al1*(fcz*bz*tz+fc*bf2*tf2-fc*bw*(tz+tf2)))/(al1*fc*be1*bw+kp*Apd*fpu/dp)',1,'P5 PT 25'],
['cc','Chiều cao vùng nén c','mm','IF(be1*c1<=tz,c1,IF(be1*c2<=tz+tf2,c2,c3))',1,''],
['aa','Khối ứng suất a','mm','be1*cc',1,''],
['fps','Ứng suất cáp fps','MPa','fpu*(1-kp*cc/dp)',0,'P5 PT 23'],
['N1','Lực nén trong bản','kN','al1*fcz*bz*MIN(aa,tz)/1000',0,''],
['N2','Lực nén trong cánh dầm','kN','al1*fc*bf2*MAX(0,MIN(aa-tz,tf2))/1000',0,''],
['N3','Lực nén trong bụng dầm','kN','al1*fc*bw*MAX(0,aa-tz-tf2)/1000',0,''],
['Mn','Sức kháng uốn danh định Mn','kN·m','(N1*(dp-MIN(aa,tz)/2)+N2*(dp-tz-MAX(0,MIN(aa-tz,tf2))/2)+N3*(dp-tz-tf2-MAX(0,aa-tz-tf2)/2)+Asx*fy/1000*(dsn-dp))/1000',0,'P5 7.3.2'],
['ett','Ứng biến kéo εt (×10⁻³)','','3*(MAX(dsn,dp)-cc)/cc',2,'P5 5.4.2.1'],
['phf','Hệ số sức kháng uốn φ','','MAX(0.75,MIN(1,0.75+0.25*(ett-2)/3))',3,'P5 5.4.2.1'],
['Mr','Sức kháng uốn tính toán φMn','kN·m','phf*Mn',0,'P5 7.3.2'],
['fcp','Ứng suất nén đáy dầm do cáp fcpe','MPa','Apt*fpe*(1/A+e2*(yb-zk)/I)',2,'P5 7.3.3'],
['Mcr','Mô men nứt','kN·m','MAX(0,(1.6*fr+1.1*fcp)*Ic/(yc-zk)/1000000-(Mg+M2)*(Ic/(yc-zk)*(yb-zk)/I-1))',0,'P5 7.3.3'],
['Mmin','Yêu cầu tối thiểu min(Mcr; 1,33Mu)','kN·m','MIN(Mcr,1.33*Mu)',0,'P5 7.3.3'],
['Sức kháng cắt',null],
['Vp','Thành phần đứng của lực cáp Vp','kN','ApS*fpe/1000',1,'P5 8.3.3'],
['dv','Chiều cao chịu cắt dv','mm','MAX((Apd*fps*dp+Asx*fy*dsn)/(Apd*fps+Asx*fy)-aa/2,0.9*(Apd*fps*dp+Asx*fy*dsn)/(Apd*fps+Asx*fy),0.72*(Ht-zk))',0,'P5 8.2.9'],
['Muv','Mô men đi kèm lực cắt','kN·m','MAX(((1.25*(wDC1+wDC2+wDC3)+1.5*wDW)*xv*(Ls-xv)/2+1.75*MLv),ABS(Vu-Vp)*dv/1000)',0,'P5 8.3.4.2'],
['eps','Ứng biến dọc εs (×10⁻³)','','MIN(6,MAX(0,1000*(Muv*1000000/dv+ABS(Vu-Vp)*1000-Apv*0.7*fpu)/(Es*Asx+Ep*Apv)))',3,'P5 PT 80'],
['Avm','Diện tích đai tối thiểu trên 1 mm','mm²/mm','0.083*SQRT(fc)*bv/fyv',3,'P5 8.2.5'],
['bet','Hệ số β','','4.8/(1+0.75*eps)*IF(Avs>=Avm,1,1295/(991+MIN(2000,MAX(300,sxe))))',2,'P5 PT 77, 78'],
['tht','Góc nứt θ','độ','29+3.5*eps',1,'P5 PT 79'],
['Vc','Sức kháng cắt bê tông Vc','kN','0.083*bet*SQRT(fc)*bv*dv/1000',0,'P5 8.3.3'],
['Vs','Sức kháng cắt cốt đai Vs','kN','Avs*fyv*dv/TAN(RADIANS(tht))/1000',0,'P5 8.3.3'],
['Vn','Sức kháng danh định Vn','kN','MIN(Vc+Vs+Vp,0.25*fc*bv*dv/1000+Vp)',0,'P5 8.3.3'],
['Vr','Sức kháng tính toán 0,9Vn','kN','0.9*Vn',0,''],
['vu','Ứng suất cắt vu','MPa','ABS(Vu-0.9*Vp)*1000/(0.9*bv*dv)',2,'P5 8.2.9'],
['smx','Bước đai tối đa','mm','IF(vu<0.125*fc,MIN(600,0.8*dv),MIN(300,0.4*dv))',0,'P5 8.2.7'],
['TL','Lực kéo dọc yêu cầu','kN','IF(x=0,0,Muv*1000/dv/phf)+MAX(0,Vu/0.9-Vp-0.5*MIN(Vs,Vu/0.9))/TAN(RADIANS(tht))',0,'P5 8.3.5'],
['TR','Lực kéo dọc có được','kN','(ApL*fps+Asx*fy)/1000',0,'P5 8.3.5'],
['Truyền lực cắt qua mặt tiếp xúc',null],
['vh','Lực cắt ngang trên 1 mm dài','N/mm','IF(coBan=1,Vu*1000/dv,0)',0,'P5 8.4.2'],
['vnh','Sức kháng danh định','N/mm','MIN(cTX*bvi+muTX*Avf*fyv,K1x*MIN(fc,fcs)*bvi,K2x*bvi)',0,'P5 8.4.1'],
['vrh','Sức kháng tính toán','N/mm','0.9*vnh',0,'P5 8.4.1'],
['Avn','Cốt thép tối thiểu qua mặt tiếp xúc','mm²/mm','IF(coBan=1,MIN(0.35*bvi/fyv,MAX(0,(1.33*vh/0.9-cTX*bvi)/(muTX*fyv))),0)',3,'P5 8.4.4']];
/* ===== kiểm toán ===== */
const KT=[
['Ứng suất lúc truyền lực','Nén thớ dưới','s1b','Lci','MPa',1,2],['Ứng suất lúc truyền lực','Kéo thớ trên','s1t','Lti','MPa',-1,2],
['Ứng suất sau khi đổ bản','Nén thớ trên','s2t','Lc1','MPa',1,2],['Ứng suất sau khi đổ bản','Kéo thớ dưới','s2b','Lts','MPa',-1,2],
['Ứng suất khai thác','Nén thớ trên dầm, tải thường xuyên','s3t','Lc1','MPa',1,2],['Ứng suất khai thác','Nén thớ dưới dầm, tải thường xuyên','s3b','Lc1','MPa',1,2],['Ứng suất khai thác','Nén thớ trên dầm, Sử dụng I','s4t','Lc2','MPa',1,2],
['Ứng suất khai thác','Nén thớ trên bản, Sử dụng I','s4s','Lcs','MPa',1,2,'ban'],['Ứng suất khai thác','Kéo thớ dưới, Sử dụng III','s5b','Lts','MPa',-1,2],['Ứng suất khai thác','Nén thớ trên, Mỏi I','s6t','Lfa','MPa',1,2],
['Ứng suất khai thác','Ứng suất cáp','fsu','Lpe','MPa',1,0],
['Uốn, Cường độ I','Mu ≤ φMn','Mu','Mr','kN·m',1,0],['Uốn, Cường độ I','Cốt thép tối thiểu','Mmin','Mr','kN·m',1,0],
['Cắt, Cường độ I','Vu ≤ φVn','Vu','Vr','kN',1,0],['Cắt, Cường độ I','Diện tích đai tối thiểu','Avm','Avs','mm²/mm',1,3],['Cắt, Cường độ I','Bước đai tối đa','sd','smx','mm',1,0],['Cắt, Cường độ I','Cốt thép dọc chịu kéo','TL','TR','kN',1,0],
['Mặt tiếp xúc dầm và bản','Lực cắt ngang','vh','vrh','N/mm',1,0,'ban'],['Mặt tiếp xúc dầm và bản','Cốt thép tối thiểu','Avn','Avf','mm²/mm',1,3,'ban']];
/* ===== chạy ===== */
const TX={1:['Sạch, không tạo nhám',.52,.6,.2,5.5],2:['Sạch, tạo nhám 6 mm',1.9,1,.3,12.4]};
function run(d){const thieu=[],q=(v,t)=>{if(!has(v)||+v<=0)thieu.push(t)};
 q(d.L,'chiều dài dầm');q(d.Ls,'nhịp tính toán');q(d.S,'khoảng cách dầm');q(d.Nb,'số dầm');q(d.Bxe,'bề rộng xe chạy');q(d.fc,'f′c dầm');q(d.fci,'f′ci');q(d.fcs,'f′c bản');if(d.loai==='I')q(d.ts,'chiều dày bản ts');q(d.fpu,'fpu');q(d.fpj,'ứng suất căng');q(d.H,'độ ẩm');
 for(const k in d.kt)if(k!=='b2d'&&!has(d.kt[k]))thieu.push('kích thước '+k);
 const sau=d.loai==='I'||d.loai==='T',st=TAO[d.dk];
 if(!sau){if(!d.hang.some(h=>+h.n>0))thieu.push('hàng cáp');d.hang.forEach((h,i)=>{const b=boc(h.boc);if(b.includes(null))thieu.push(`cách ghi đoạn bọc hàng ${i+1}`);else if(b.reduce((s,x)=>s+x[0],0)>+h.n)thieu.push(`số tao bọc hàng ${i+1} (nhiều hơn số tao)`)})}
 else if(!d.bo.some(b=>+b.n>0))thieu.push('bó cáp');
 if(!d.dai.some(r=>+r.s>0))thieu.push('cốt đai');
 if(+d.Ls>=+d.L)thieu.push('nhịp tính toán nhỏ hơn chiều dài dầm');
 if(d.loai==='ST'&&+d.khac===1){q(d.hk,'chiều cao đầu khấc hk');q(d.Lk,'chiều dài khấc Lk');if(has(d.hk)&&+d.hk>=+d.kt.H)thieu.push('hk nhỏ hơn H');if(has(d.Lk)&&+d.Lk<=(d.L-d.Ls)/2)thieu.push('Lk lớn hơn khoảng cách từ đầu dầm đến tim gối')}
 const hG=hinh(d,false);if(Object.values(hG.w)[0]<=0)thieu.push('chiều cao H lớn hơn tổng các phần');
 if(thieu.length)return{thieu};
 const H=+d.kt.H,L=+d.L,Ls=+d.Ls,xo=(L-Ls)/2,hD=hinh(d,true),sG=dt(hG),sD=dt(hD),coBan=d.loai!=='T'&&+d.ts>0?1:0,ts=coBan?+d.ts:0,be=n0(d.be,+d.S*1000);
 const khac=d.loai==='ST'&&+d.khac===1,Lk=khac?+d.Lk:0,zK=khac?H-d.hk:0,hK=khac?cat(hD,zK):null,sK=khac?dt(hK):null;
 const Ld=Math.max(n0(d.Ld,0),Lk),Lv=(d.loai==='I'||d.loai==='T')?n0(d.Lv,0):0,Lg=d.loai==='BR'?n0(d.Lg,0):0;
 const E={Es:200000,Ep:+d.Ep,fc:+d.fc,fci:+d.fci,fcs:+d.fcs,fpu:+d.fpu,fpj:+d.fpj,fy:+d.fy,fyv:+d.fyv,Ha:+d.H,ti:+d.ti,tdd:+d.td,tf:+d.tf,K1c:1,sau:sau?1:0,cotKeo:+d.cotKeo,anMon:+d.anMon,cachMM:sau?1:+d.cachMM,nguon:+d.nguon,coBan,Ls,H,Ht:H+ts,As:n0(d.As,0),cAs:n0(d.cAs,60),sxe:n0(d.sx,300),Nbo:sau?d.bo.filter(b=>+b.n>0).length:1,AsK:khac?n0(d.st.AsAD,0):0,zAK:khac?zK+n0(d.st.h4,136):0,Lk};
 E.VS=n0(d.VS,sG.vs);
 /* vùng nén */
 if(d.loai==='T'){E.bz=+d.S*1000;E.tz=+d.kt.h5;E.fcz=Math.min(+d.fc,+d.fcs);E.bf2=(d.kt.b2+d.kt.b3)/2;E.tf2=+d.kt.h4}
 else{E.bz=be;E.tz=ts;E.fcz=ts?+d.fcs:+d.fc;if(d.loai==='ST'){E.bf2=d.kt.b5-d.kt.c4;E.tf2=+d.kt.h3}else if(d.loai==='I'){E.bf2=(d.kt.b3*d.kt.h5+d.kt.b4*d.kt.h6)/(d.kt.h5+d.kt.h6);E.tf2=d.kt.h5+d.kt.h6}else{E.bf2=(rong(hG,H)+rong(hG,d.kt.zl+d.kt.D/2))/2;E.tf2=H-d.kt.zl-d.kt.D/2}}
 [E.cTX,E.muTX,E.K1x,E.K2x]=TX[d.mtx].slice(1);E.bvi=n0(d.bvi,d.loai==='I'?+d.kt.b4:d.loai==='ST'?d.kt.b5-d.kt.c4:+d.kt.b4);
 const sc=[];for(const r of SC)if(r[1]!==null&&r[0]!=='fR1'){E[r[0]]=dich(r[3])(E)}
 E.fR1=d.chung==1?dich(SC[SC.length-1][3])(E):0;
 /* đặc trưng theo mặt cắt */
 const duct=n0(d.duct,0),Aduct=Math.PI*duct*duct/4,bwD=n0(d.bv,nhoNhat(hG,H)),bwE=nhoNhat(hD,H),bwK=khac?Math.min(...[.1,.3,.5,.7].map(u=>rong(hK,zK+u*d.hk))):0,xK=khac?Lk-xo:-1,xM=khac?Math.max(xK,(Lk*1000+n0(d.st.d3,100)+n0(d.st.d4,1050)+50)/1000-xo):-1;
 const tron=(a,b,t)=>a+(b-a)*t;
 const mc=x=>{if(x<xK-1e-9)return{A:sK.A,y:sK.y,I:sK.I,bw:bwK,t:1};const xd=x+xo,g=Math.abs(Ls/2-x)<Lg/2-1e-9;let t=xd<Ld-1e-9||g?1:xd<Ld+Lv?1-(xd-Ld)/Lv:0;const s={A:tron(sG.A,sD.A,t)};const Sg=tron(sG.A*sG.y,sD.A*sD.y,t),Ig=tron(sG.I+sG.A*sG.y**2,sD.I+sD.A*sD.y**2,t);s.y=Sg/s.A;s.I=Ig-s.A*s.y**2;s.bw=tron(bwD,bwE,t);s.t=t;return s};
 /* cáp */
 const nh=sau?[]:nhomTao(d),lt=60*d.dk/1000,Lx=L/2-n0(d.aneo,0),bo=sau?d.bo.filter(b=>+b.n>0).map((b,i)=>{const s0=n0(b.s0,0),y1=+b.y1,ym=+b.ym,ah=n0(b.ah,0),R=Lx-s0,t2=x=>Math.max(0,Ls/2-x-s0),z=x=>ym+(y1-ym)*(t2(x)/R)**2,g=x=>Math.atan(2*(y1-ym)*t2(x)/R/R/1000),gE=Math.atan(2*(y1-ym)/R/1000);
  const Ap=b.n*st,fr=x=>{const u=Math.max(0,x+xo-n0(d.aneo,0));return E.fpj*(1-Math.exp(-(d.Kl*u+d.mu*(gE-g(x)+ah*u/Lx))))},Fm=fr(Ls/2),p=Fm/Lx,DE=E.Ep*d.tut/1000,ls=Math.sqrt(DE/p),an=x=>{const u=Math.max(0,x+xo-n0(d.aneo,0));return ls<=Lx?Math.max(0,2*p*(ls-u)):2*p*(Lx-u)+(DE-p*Lx*Lx)/Lx};
  return{ten:'Bó '+(i+1),ah,Fm,p,Ap,z,g,fr,an,ls,gE,n:+b.n,y1,ym}}):[];
 const E0={...E};let fpsM=1700,fpeM=1100;
 const kd=H>600?1.6:1;
 const capTai=x=>{const xd=x+xo,o={};if(sau){const Ap=bo.reduce((s,b)=>s+b.Ap,0);o.Apn=o.Apt=o.Apd=Ap;o.zp=o.zd=bo.reduce((s,b)=>s+b.Ap*b.z(x),0)/Ap;o.dF=bo.reduce((s,b)=>s+b.Ap*b.fr(x),0)/Ap;o.dA=bo.reduce((s,b)=>s+b.Ap*b.an(x),0)/Ap;o.ApS=bo.reduce((s,b)=>s+b.Ap*Math.sin(b.g(x)),0);o.Apv=bo.reduce((s,b)=>s+(b.z(x)<E.Ht/2?b.Ap:0),0);o.ApL=Ap}
  else{let a=0,az=0,D=0,Dz=0,n=0,v=0;for(const g of nh){const u=Math.max(0,xd-g.L-(g.z<zK?Lk:0)),ld=(g.L>0?2:kd)*(.15*fpsM-.097*fpeM)*d.dk/1000,t=Math.min(1,u/lt),f=u<=lt?fpeM*t:Math.min(fpsM,fpeM+(u-lt)/(ld-lt)*(fpsM-fpeM)),A=g.n*st;a+=A*t;az+=A*t*g.z;D+=A*f/fpsM*(g.z<H/2);Dz+=A*f/fpsM*g.z*(g.z<H/2);if(u>0)n+=A;if(g.z<E.Ht/2)v+=A*t}
   o.Apn=n;o.Apt=Math.max(a,1e-6);o.zp=a?az/a:nh[0].z;o.Apd=Math.max(D,1e-6);o.zd=D?Dz/D:nh[0].z;o.dF=o.dA=o.ApS=0;o.Apv=v;o.ApL=o.Apd}return o};
 const nL=Math.max(1,Math.floor(+d.Bxe/3.5+1e-9)),nLan=(+d.Bxe>=6&&+d.Bxe<7.2)?2:nL,tsb=d.loai==='T'?+d.kt.h5:ts;
 const J=n0(d.J,d.loai==='BR'?sG.A**4/(40*(sG.I+n0(d.kt.b2,900)**3*H/12*.95))*.85:1);
 const g={Ls,Ec:E.Ec,Ecs:E.Ecs,sec:sG,yTB:d.loai==='T'?H-tsb/2:H+ts/2,tsb,J,nL:nLan},pb=pbn(d,g);
 E.gM=n0(d.gM,pb.gM);E.gV=n0(d.gV,pb.gV);E.gF=n0(d.gF,pb.gF);
 const wA=(sG.A*(L-2*Ld-Lv*2-Lg)+sD.A*(2*Ld+Lg-2*Lk)+(khac?sK.A*2*Lk:0)+(sG.A+sD.A)*Lv)/L*1e-6*d.gc;
 const wB=coBan?ts*be*1e-6*d.gc:d.loai==='T'?Math.max(0,d.S*1000-d.kt.b4)*d.kt.h5*1e-6*d.gc:0;
 E.wDC1=n0(d.w1,wA);E.wban=wB;E.wDC2=n0(d.wb,wB)+n0(d.w2,0);E.wDC3=n0(d.w3,0);E.wDW=n0(d.w4,0);
 /* Midas: 5 điểm 0, L/8, L/4, 3L/8, L/2; nội suy Lagrange, ô trống lấy theo dạng biểu đồ tính tay */
 const tay=x=>{const u=xe(Ls,x);return{M:E.gM*(1.33*Math.max(u.Mt,u.Md)+u.Ml),V:E.gV*(1.33*Math.max(u.Vt,u.Vd)+u.Vl)}};
 const mid=(k,i0,f)=>{const a=(d.midas[k]||[]).map(v=>has(v)?+v:null);if(!has(a[i0]))return null;const t=f(i0*Ls/8)||1;const y=[0,1,2,3,4].map(i=>a[i]!==null&&a[i]!==undefined?a[i]:a[i0]*f(i*Ls/8)/t);return x=>{const u=x/Ls*8;let s=0;for(let i=0;i<5;i++){let l=y[i];for(let j=0;j<5;j++)if(j!==i)l*=(u-j)/(i-j);s+=l}return Math.max(0,s)}};
 const fM=mid('M',4,x=>tay(x).M),fV=mid('V',0,x=>tay(x).V),uP=(k,i0,t)=>mid(k,i0,t);
 const wP=n0(d.wPL,0),fMP=uP('MP',4,x=>x*(Ls-x)),fVP=uP('VP',0,x=>(Ls-x)**2);
 if(+d.nguon!==1){if(!fM)return{thieu:['mô men Midas tại giữa nhịp (hoặc chọn nội lực tính tay)']};if(!fV)return{thieu:['lực cắt Midas tại gối (hoặc chọn nội lực tính tay)']}}
 const dv0=.72*E.Ht/1000;
 const dai=x=>{let r=d.dai.find(r=>!has(r.den)||x<=+r.den+1e-9)||d.dai[d.dai.length-1];return r};
 /* cắt: tại cao độ có ống ghen đã bơm vữa, trừ 1/4 đường kính ống (P5 8.2.9, tr. 62); hai ống ngang nhau trừ cả hai */
 const bvO=(x,s)=>{if(!sau||!duct)return s.bw;const Z=bo.map(b=>b.z(x));let m=s.bw;Z.forEach(z=>{const n=Z.filter(u=>Math.abs(u-z)<duct/2).length,b=tron(rong(hG,z),rong(hD,z),s.t);m=Math.min(m,b-n*duct/4)});return m};
 const cot=x=>{const e={...E,x},s=mc(x),c=capTai(x);Object.assign(e,{A:s.A,I:s.I,yb:s.y,bw:s.bw,bv:bvO(x,s),dac:s.t,nib:x<xK-1e-9?1:0,mD:x<xM-1e-9?1:0,zk:x<xK-1e-9?zK:0},c);
  if(sau){const Ad=bo.length*Aduct,Sd=bo.reduce((t,b)=>t+Aduct*b.z(x),0);e.An=s.A-Ad;e.yn=(s.A*s.y-Sd)/e.An;e.In=s.I+s.A*(s.y-e.yn)**2-bo.reduce((t,b)=>t+Aduct*(b.z(x)-e.yn)**2+Math.PI*duct**4/64,0)}else{e.An=s.A;e.yn=s.y;e.In=s.I}
  const bB=coBan?be:d.loai==='T'?Math.max(0,d.S*1000-d.kt.b4):0,tB=coBan?ts:+d.kt.h5||0,zB=coBan?H+ts/2:H-tB/2;e.Ab=bB*tB;e.tB=tB;e.zB=zB;
  const u=xe(Ls,x);Object.assign(e,{Mt:u.Mt,Md:u.Md,Ml:u.Ml,Mfx:u.Mf,Mm:fM?fM(x):0});e.xv=Math.min(Ls/2,Math.max(x,dv0));const v=xe(Ls,e.xv);Object.assign(e,{Vt:v.Vt,Vd:v.Vd,Vl:v.Vl,Vm:fV?fV(e.xv):0});
  const mp=x=>+d.nguon!==1&&fMP?fMP(x):wP*x*(Ls-x)/2;e.Mp=mp(x);e.Vpp=+d.nguon!==1&&fVP?fVP(e.xv):wP*(Ls-e.xv)**2/2/Ls;
  const mh=e.gM*(1.33*Math.max(v.Mt,v.Md)+v.Ml),mm=fM?fM(e.xv):0;e.MLv=(+d.nguon===1?mh:+d.nguon===2?mm:Math.max(mh,mm))+mp(e.xv);
  const r=dai(x);e.sd=+r.s;e.Avs=r.n*Math.PI*r.d*r.d/4/r.s;e.Avf=n0(r.nb,0)*Math.PI*r.d*r.d/4/r.s;
  if(x===0&&!sau){const q=capTai(n0(d.bg,.15)+c.zd*1.8/1000);e.ApL=q.Apd}
  for(const r of COT)if(r[1]!==null&&r[3]!==0)e[r[0]]=dich(r[3])(e);return e};
 /* hai lượt: lượt đầu lấy fps, fpe giữa nhịp để tính chiều dài triển khai */
 for(let i=0;i<3;i++){const m=cot(Ls/2);if(!Number.isFinite(m.fps))break;fpsM=m.fps;fpeM=m.fpe}
 const X=new Map([[0,'Gối'],[dv0,'Cách gối 0,72h'],[Ls/8,'L/8'],[Ls/4,'L/4'],[3*Ls/8,'3L/8'],[Ls/2,'L/2']]),them=(x,t)=>{if(x>.02&&x<Ls/2-.02&&![...X.keys()].some(k=>Math.abs(k-x)<.05))X.set(x,t)};
 if(khac){them(xK+1e-6,'Mặt khấc');them(xM+1e-6,'Hết vùng nút')}if(!sau){them(Lk+lt-xo,'Hết truyền lực');[...new Set(nh.map(g=>g.L))].filter(l=>l>0).sort((a,b)=>a-b).forEach(l=>them(Lk+l+lt-xo,`Hết bọc ${String(l).replace('.',',')} m`));}
 d.dai.slice(0,-1).forEach(q=>has(q.den)&&them(+q.den+1e-6,`Đổi đai ${(+q.den).toFixed(2).replace(/\.?0+$/,'').replace('.',',')} m`));if(Ld+Lv-xo>0)them(Ld+Lv-xo+1e-6,'Hết đoạn đầu dầm');if(Lg>0)them(Ls/2-Lg/2-1e-6,'Cạnh vách giữa');
 const keys=[...X.keys()].sort((a,b)=>a-b),MC=keys.map(x=>({ten:X.get(x),...cot(x)})),luoi=[];for(let i=0;i<=80;i++)luoi.push(cot(Ls/2*i/80));
 const all=[...MC,...luoi],m=MC[MC.length-1];
 if(!Number.isFinite(m.Mn)||!Number.isFinite(m.s5b))return{thieu:['số liệu hợp lệ (không tính được, kiểm tra kích thước và cáp)'],sai:1};
 const kq=[],kt=(nhom,ten,v,g,dv,dat,vt,nd,le,dk)=>kq.push({nhom,ten,v,g,dv,dat,vt,nd,le:le||'≤',dk});
 for(const [nhom,ten,a,b,dv,dau,nd,dk] of KT){if(dk==='ban'&&!coBan)continue;let w=null,t=-Infinity;for(const e of all){if(nhom.startsWith('Ứng suất')?e.nib:e.mD)continue;if((a==='Avm'||a==='sd')&&e.Vu<=.5*.9*(e.Vc+e.Vp))continue;const v=dau*e[a],g=e[b];if(!(g>0)&&!(v>1e-6))continue;const k=g>1e-9?v/g:v>1e-6?99:0;if(k>t+1e-9){t=k;w=e}}
  if(!w)continue;const v=dau*w[a],g=w[b],dat=v<=g*(1+5e-4)+1e-9;kt(nhom,ten,v,g,dv,dat,w.ten||'x = '+w.x.toFixed(2).replace('.',',')+' m',nd);kq[kq.length-1].ty=g>0?v/g:0}
 /* đầu dầm. Ô cốt thép để trống: đếm cốt đai có trong vùng yêu cầu */
 const demDai=v=>{let x=0,A=0,k=0;while(k++<400){const r=dai(Math.max(0,x/1000-xo+Lk)),s=+r.s;if(!(s>0))break;if(!x)x=s/2;if(x>v)break;A+=r.n*Math.PI*r.d*r.d/4;x+=s}return A};
 const buocMax=v=>{let s=0,dm=99;for(let u=0;u<=v;u+=25){const r=dai(Math.max(0,u/1000-xo+Lk));s=Math.max(s,+r.s);dm=Math.min(dm,+r.d)}return[s,dm]};
 const DD=[];let F={};
 if(!sau){const nT=nh.reduce((s,g)=>s+g.n,0),nB=nh.reduce((s,g)=>s+(g.L>0?g.n:0),0);F={nT,nB};
  kt('Đầu dầm căng trước','Số tao bọc trên tổng số tao',nB/nT*100,25,'%',nB/nT<=.25,'P5 11.4.3',1);
  let hx=null;d.hang.forEach((h,i)=>{const n=+h.n||0,b=boc(h.boc).filter(Boolean).reduce((s,x)=>s+x[0],0);if(n&&(!hx||b/n>hx[0]))hx=[b/n,i+1]});if(nB)kt('Đầu dầm căng trước','Số tao bọc trong một hàng',hx[0]*100,40,'%',hx[0]<=.4,'hàng '+hx[1],1);
  if(nB){const le=d.hang.map((h,i)=>{const n=+h.n||0,q=boc(h.boc).filter(x=>x&&x[0]%2);return n&&(q.length>1||(q.length&&n%2===0))?i+1:0}).filter(Boolean);kt('Đầu dầm căng trước','Bọc đối xứng qua tim dầm',le.length,0,'hàng chưa đạt',!le.length,le.length?'hàng '+le.join(', '):'P5 11.4.3',0,'=');const m={};nh.forEach(g=>{if(g.L)m[g.L]=(m[g.L]||0)+g.n});const x=Math.max(...Object.values(m));kt('Đầu dầm căng trước','Số tao hết bọc tại một mặt cắt',x,Math.max(4,.4*nB),'tao',x<=Math.max(4,.4*nB),'P5 11.4.3',1);
   const no=d.hang.map((h,i)=>+h.n&&!+h.ngoai?i+1:0).filter(Boolean);kt('Đầu dầm căng trước','Tao ngoài cùng mỗi hàng dính bám hoàn toàn',no.length,0,'hàng chưa đạt',!no.length,no.length?'hàng '+no.join(', '):'P5 11.4.3',0,'=')}
  const n1=nh.reduce((s,g)=>s+(g.L?0:g.n),0),P=n1*st*(E.fpj-E.fR1)/1000,hh=d.loai==='BR'?rongT(hG.P,d.hang[0].z):Math.min(H,d.kt.b2),A=.04*P*1000/140;F.co=n0(d.Asn,demDai(hh/4));F.Pdau=P;F.hz=hh;F.Acan=A;kt('Đầu dầm căng trước',`Cốt thép ${d.loai==='BR'?'ngang':'đứng'} chống nứt tách trong ${Math.round(hh/4)} mm`,A,F.co,'mm²',F.co>=A,'P5 10.10.1',0);
  [F.sbo,F.dbo]=buocMax(1.5*H);kt('Đầu dầm căng trước','Bước đai bó quanh cáp trong đoạn 1,5d',F.sbo,150,'mm',F.sbo<=150,'P5 10.10.2',0)}
 else{const c0=cot(0),P=1.2*bo.reduce((s,b)=>s+b.Ap,0)*E.fpj/1000,e=Math.abs(c0.yb-bo.reduce((s,b)=>s+b.Ap*b.y1,0)/bo.reduce((s,b)=>s+b.Ap,0)),sa=bo.reduce((s,b)=>s+b.Ap*Math.sin(b.gE),0)/bo.reduce((s,b)=>s+b.Ap,0),aN=n0(d.aN,200),T=.25*P*(1-aN/H)+.5*P*sa,A=T*1000/d.fyv;F={Pu:P,e,sa,T,A,db:.5*(H-2*e)+5*e*sa};F.vung=Math.min(2.5*F.db,1.5*H);F.co=n0(d.Asn,demDai(F.vung));
  /* nén trước neo 10.9.6.2, bố trí thép 10.9.3.2 */
  const nm=Math.max(...bo.map(b=>b.n)),muc=[...new Set(bo.map(b=>b.y1))].sort((a,b)=>a-b),sn=muc.length>1?Math.min(...muc.slice(1).map((y,i)=>y-muc[i])):9999,nn=muc.length,Pb=1.2*nm*st*E.fpj/1000,K=sn<2*aN?1+(2-sn/aN)*(.3+nn/15):1,Ab=aN*aN-Aduct,lc=1.15*aN,fca=.6*Pb*1000*K/(Ab*(1+lc*Math.max(0,1/aN-1/bwE))),gca=.7*.8*E.fci,[sv,dn]=buocMax(F.vung),r1=dai(Math.max(0,-xo));
  Object.assign(F,{aN,nm,sn,nn,Pb,K,Ab,lc,fca,gca,sv,dn,tb:bwE,Aduct,Tm:.02*P,Am:.02*P*1000/d.fyv,A1:demDai(150)});
  kt('Vùng neo căng sau','Cốt thép chống nứt vỡ (lực xé)',A,F.co,'mm²',F.co>=A,'P5 PT 160',0);
  kt('Vùng neo căng sau','Bước thép chống nứt vỡ',sv,Math.min(24*dn,300),'mm',sv<=Math.min(24*dn,300),'P5 10.9.3.2',0);
  kt('Vùng neo căng sau','Thép sát mặt neo chịu lực ép vỡ mép 2% Pu',F.Am,F.A1,'mm²',F.A1>=F.Am,'P5 10.9.3.2',0);
  kt('Vùng neo căng sau','Nén bê tông trước neo',fca,gca,'MPa',fca<=gca*1.0005,'P5 PT 157',1);if(!has(d.aN)&&fca>gca*1.0005)kq[kq.length-1].chua=1;
  /* ứng suất cáp sau khi đóng neo: ma sát coi phân bố đều theo chiều dài */
  F.bo=bo.map(b=>{const dai_=b.ls<=Lx,DE=E.Ep*d.tut/1000,du=dai_?0:(DE-b.p*Lx*Lx)/Lx;return{ten:b.ten,n:b.n,y1:b.y1,g:b.gE,ah:b.ah,Fm:b.Fm,ls:b.ls,s0:dai_?E.fpj-2*b.p*b.ls:E.fpj-2*b.p*Lx-du,s1:dai_?E.fpj-b.p*b.ls:E.fpj-b.p*Lx-du}});
  const lon=k=>F.bo.reduce((t,b,i)=>b[k]>t[0]?[b[k],i+1]:t,[0,0]),t=lon('s0'),u=lon('s1');
  kt('Vùng neo căng sau','Ứng suất cáp tại neo sau khi đóng',t[0],.7*E.fpu,'MPa',t[0]<=.7*E.fpu*1.0005,'P5 Bảng 6, bó '+t[1],0);
  kt('Vùng neo căng sau','Ứng suất cáp xa neo sau khi đóng',u[0],.74*E.fpu,'MPa',u[0]<=.74*E.fpu*1.0005,'P5 Bảng 6, bó '+u[1],0)}
 let SM=null;
 if(d.loai==='ST'){const D=root.DAUDAM,k=khac?1:0,S=d.st||{},v0=xe(Ls,0),vh=E.gV*(1.33*Math.max(v0.Vt,v0.Vd)+v0.Vl),vm=fV?fV(0):0,B=D.MD[k];const e={...E,hk:+d.hk,d1s:xo*1000,d2s:n0(d.Ld,0)*1000-xo*1000-n0(S.d3,100),bS:n0(S.b,B.b),h1s:n0(S.h1,100),h3s:n0(S.h3,201),h4s:n0(S.h4,136),d3s:n0(S.d3,100),d4s:n0(S.d4,1050),laA:n0(S.laA,260),laS:n0(S.la,340),NuS:n0(S.Nu,0),VL0:(+d.nguon===1?vh:+d.nguon===2?vm:Math.max(vh,vm))+(+d.nguon!==1&&fVP?fVP(0):wP*Ls/2),AssCD:n0(S.AssCD,0),dbS:+d.dk,fpeS:fpeM,ApSo:nh.reduce((s,g)=>s+(!g.L&&g.z<(zK||H/2)?g.n*st:0),0),Aln:n0(S.nn,2)*Math.PI*n0(S.dn,0)**2/4,sln:n0(S.sn,150),Ald:n0(S.nd,2)*Math.PI*n0(S.dd,0)**2/4,sld:n0(S.sd,150)};
  for(const n of['AsAD','AsBC','AsCF','AsEF','AsAB','AsCB'])e[n]=n0(S[n],0);
  for(const r of D.BANG[k])if(r[1]!==null)e[r[0]]=dich(r[3])(e);SM={k,e};
  if(khac?(e.h5s<=0||e.h6s<=0):e.d2s<=0)return{thieu:[khac?'kích thước đầu khấc hợp lệ (h5 và h6 trong mô hình phải dương)':'chiều dài đoạn đặc đầu dầm lớn hơn'],sai:1};
  for(const [t,a,b,dv,nd,As] of D.KT[k]){kt(D.TEN[k],t,e[a],e[b],dv,e[a]<=e[b]*1.0005,b==='VrK'?'P5 PT 195, 196':b==='deK'||a==='AsN'?'P5 13.2.4.1':/^ro/.test(b)?'P5 6.3.6':'P5 6.3',nd);if(As&&!has(S[As])&&e[a]>e[b])kq[kq.length-1].chua=1}}
 /* độ vồng, độ võng: tích phân độ cong trên nửa nhịp đối xứng */
 const vo81=(f)=>{const n=luoi.length-1,dx=Ls/2/n*1000;let t=0,y=0;const th=[];let s=0;const k=luoi.map(f);for(let i=n;i>0;i--)s+=(k[i]+k[i-1])/2*dx;let q=s;for(let i=0;i<n;i++){const q2=q-(k[i]+k[i+1])/2*dx;y+=(q+q2)/2*dx;q=q2}return y};
 const vo=f=>{let y=0;for(let i=1;i<MC.length;i++){const a=MC[i-1],b=MC[i],u=a.x*1000,v=b.x*1000,p=f(a),q=f(b);y+=(v-u)/6*(u*(2*p+q)+v*(p+2*q))}return y};
 const V={p:-vo(e=>-e.P1*1000*e.e1/E.Eci/e.In),g:-vo(e=>e.Mg*1e6/E.Eci/e.In),b:-vo(e=>e.M2*1e6/E.Ec/e.I),t:-vo(e=>(e.M3+e.MW)*1e6/E.Ec/e.Ic)};
 const mL=[0,1.2,1,.85,.65][Math.min(4,nLan)],gd=mL*nLan/d.Nb,Dl=(w)=>vo(e=>{return gd*(w?.25*1.33*e.Mt+e.Ml:1.33*e.Mt)*1e6/E.Ec/e.Ic});V.LL1=Dl(0);V.LL2=Dl(1);V.LL=Math.max(V.LL1,V.LL2);V.gd=gd;V.PL=vo(e=>e.Mp*1e6/E.Ec/e.Ic);V.so81=[vo81(e=>e.Mg*1e6/E.Eci/e.In),vo81(e=>-e.P1*1000*e.e1/E.Eci/e.In)];
 V.v1=V.p+V.g;V.v2=V.v1*(1+E.psd);V.v3=V.v2+V.b;V.v4=V.v1*(1+E.psf)+V.b*(1+E.psl)+V.t*(1+E.psl);kt('Độ võng','Do xe tại giữa nhịp, giới hạn L/800',V.LL,Ls*1000/800,'mm',V.LL<=Ls*1000/800,'P2 5.2.6.2',1);if(V.PL>0)kt('Độ võng','Do xe và người đi bộ, giới hạn L/1000',V.LL+V.PL,Ls,'mm',V.LL+V.PL<=Ls,'P2 5.2.6.2',1);
 kq.forEach(k=>{if(k.ty===undefined)k.ty=k.le==='='?(k.dat?0:2):k.g>0?k.v/k.g:k.v>0?99:0});
 /* đường ứng suất, lưu ý, giải trình */
 const cb=[];
 if(!has(d.J)&&d.loai==='BR'&&!has(d.gM))cb.push('Hằng số xoắn J đang ước tính gần đúng; nên nhập trị tính bằng phần mềm. J chỉ ảnh hưởng hệ số phân bố với số mũ 0,05 đến 0,25.');
 if(sau&&F.sn<F.aN)cb.push('Khoảng cách tim neo nhỏ hơn bề rộng bản neo; công thức gần đúng PT 157 không còn phù hợp.');
 if(sau&&F.nn<bo.length)cb.push('Có neo đặt cùng cao độ; nén trước neo mới xét ảnh hưởng của các neo theo phương đứng.');
 if(sau)cb.push('Vùng cục bộ ngay sau bản neo (lò xo, thép bó) theo Điều 10.9.7 do nhà cung cấp neo thiết kế, thí nghiệm; app chưa kiểm.');
 const GT=[];const gt=(a,b,c,e)=>GT.push([a,b,c,e]);if(khac)gt('P5, PT 195, 196, sức kháng cắt gờ khấc, tr. 147','Vn = 0,2f′c·bw·de và Vn = 5,5bw·de','Vn không lớn hơn hai trị này','AASHTO bản 9, Điều 5.8.4.2.2, tr. 5-105 lấy trị nhỏ hơn trong hai trị 0,2f′c·b·de và 0,8 ksi·b·de (5,5 MPa)');
 gt('P5, PT 80, εs khi tính cắt','0,5|Vu − Vp|','|Vu − Vp|','AASHTO LRFD bản 7, PT 5.8.3.4.2-4; bản 9, PT 5.7.3.4.2-4. Trị in cho εs nhỏ hơn, thiếu an toàn');
 if(!has(d.gV)||!has(d.gM)){if(d.loai==='I'||d.loai==='T')gt('P4, Bảng 11, lực cắt dầm giữa, từ 2 làn','0,2 + S/7600 − (S/10700)²','0,2 + S/3600 − (S/10700)²','AASHTO LRFD bản 7, 4 và 9, Bảng 4.6.2.2.3a-1. Trị in thiếu an toàn');
  if(d.loai==='ST'&&d.S>3.5)gt('P4, Bảng 6 và 11, hộp mở rộng','1800 ≤ S ≤ 3500','1800 ≤ S ≤ 5500','AASHTO LRFD bản 7, 4 và 9, Bảng 4.6.2.2.2b-1; Bảng 8 của TCVN cũng ghi 5500');
  if(+d.Nb===3&&sau)gt('P4, Bảng 6, Nb = 3','Trị lớn nhất','Trị nhỏ hơn','AASHTO LRFD bản 7, Bảng 4.6.2.2.2b-1');
  if(d.loai==='BR'&&d.vt==='bien'&&(d.de<.3||d.de>.6))gt('P4, Bảng 12, loại f, g, tr. 53','300 ≤ de ≤ 600 mm',`de = ${String(Math.round(d.de*1000)).replace('-','−')} mm`,'Ngoài phạm vi in; Bảng 8 cho mô men chỉ ghi de ≤ 600. Người tính chấp nhận, chủ trì cần quyết định')}
 if(all.some(e=>e.Avs<e.Avm))gt('P5, PT 78, β khi thiếu đai tối thiểu','51/(39 + sxe)','1295/(991 + sxe)','AASHTO LRFD bản 7, PT 5.8.3.4.2-2; bản 9, PT 5.7.3.4.2-2; bản in giữ hệ số tính bằng inch. Trị in thiên về an toàn');
 gt('P5, PT 134, chùng cáp, tr. 95','fpt lấy không quá 0,55fpy','fpt không nhỏ hơn 0,55fpy','Dịch ngược: AASHTO LRFD bản 7, PT 5.9.5.4.2c-1; bản 9, PT 5.9.3.4.2c-1, tr. 5-138 ghi fpt lấy không nhỏ hơn 0,55fpy. Theo câu chữ bản in thì mất mát luôn bằng 0 hoặc âm, thiếu an toàn');
 if(E.fR1)gt('P5, Điều 9.5, chùng cáp trước khi truyền lực','Không có công thức','log(24t)/40·(fpj/fpy − 0,55)fpj','AASHTO LRFD 2004, PT 5.9.5.4.4b-2, cho tao chùng thấp; từ bản sửa đổi 2005 AASHTO bỏ công thức này (PCI Journal, số mùa thu 2012, bài về mất mát dự ứng lực theo AASHTO LRFD). Kể vào làm tăng mất mát, thiên về an toàn');
 if(sau)gt('P5, Điều 9.5.2.1, tụt neo','Không cho công thức phân bố','Giảm tuyến tính theo chiều dài ảnh hưởng của ma sát','AASHTO LRFD bản 9, Điều 5.9.3.2.1 cũng không cho công thức. Dùng cân bằng biến dạng: diện tích biểu đồ mất mát bằng Ep·Δ');
 if(!sau&&F.nB)gt('P5, Điều 11.4.3, tr. 138','Mất dính bám tại một mặt cắt không quá 40% tổng số cáp hoặc 4 tao','Số tao kết thúc đoạn bọc không quá 40% số tao bọc hoặc 4 tao','Câu in mâu thuẫn với giới hạn 25% ở tr. 137. AASHTO LRFD bản 7 và bản 4, Điều 5.11.4.3: 40% số tao bọc hoặc 4 tao, lấy trị lớn hơn');
 gt('P5, PT 139, 140, co ngót chênh lệch của bản','Làm tăng ứng suất cáp','Không kể','Người tính chọn bỏ qua phần lợi này, tổng mất mát lớn hơn');
 if(khac){cb.push('Vùng khấc và đoạn sát sau khấc kiểm bằng mô hình chống và giằng. Uốn, cắt theo mặt cắt chỉ kiểm từ x = '+xM.toFixed(2).replace('.',',')+' m trở vào.')}if(coBan&&d.dai.some(q=>!has(q.nb)))kq.forEach(k=>{if(k.nhom.startsWith('Mặt tiếp xúc')&&!k.dat)k.chua=1});
 const NC={1:'tạm lấy theo bản tính',2:'tham khảo công trình khác',3:'theo bản vẽ'},nc={doc:1,dai:1,dau:1,...(d.nct||{})},NG=[['Cốt thép dọc',NC[nc.doc]],['Cốt đai',NC[nc.dai]],[sau?'Cốt thép vùng neo':'Cốt thép đầu dầm',has(d.Asn)||d.loai==='ST'?NC[nc.dau]:'đếm từ cốt đai, '+NC[nc.dai]]];
 const tam=NG.some(q=>!q[1].endsWith('theo bản vẽ'));if(tam)cb.unshift('Cốt thép chưa lấy từ bản vẽ: '+NG.filter(q=>!q[1].endsWith('theo bản vẽ')).map(q=>q[0].toLowerCase()+' '+q[1]).join('; ')+'. Kết luận liên quan đến cốt thép là tạm tính.'+(d.ncGhi?' Nguồn: '+d.ncGhi+'.':''));
 if(khac){const e=SM.e,de=e.deK,As=Math.max(e.AsN,e.TAD*1000/.9/E.fy),An=e.NuS*1000/.9/E.fy,Ah=e.Aln/e.sln*2/3*de;cb.push(`Đai ngang của gờ khấc: Điều 13.2.4 (dầm chìa) yêu cầu Ah ≥ 0,5(As − An) = ${Math.round(.5*(As-An))} mm² trong 2/3 chiều cao gờ; lưới thép ngang đang nhập cho ${Math.round(Ah)} mm². App tính theo mô hình chống và giằng như Điều 13.2.5.1 cho phép nên không đưa vào kết luận; cần xem lại khi có bản vẽ.`)}
 const dat=kq.every(k=>k.dat);
 return{thieu:0,d,E,MC,luoi,m,kq,dat,SM,NG,tam,khac,Lk,zK,hK,sK,xK,xM,hong:kq.filter(k=>!k.dat),hG,hD,sG,sD,pb,bo,nh,F,V,cb,GT,Ld,Lv,Lg,xo,lt,wA,wB,J,nL:nLan,bwT:nhoNhat(hG,H),sau,coBan,ts,be,st,fps:fpsM,fpe:fpeM,Lx}}
/* ===== số liệu mẫu ===== */
const base=()=>({loai:'ST',duAn:'',cau:'',nguoiTinh:'',nguoiKT:'',vt:'bien',L:'',Ls:'',S:'',Nb:'',Bxe:'',de:'',cheo:0,kt:{H:''},Ld:'',Lv:0,Lg:0,bv:'',VS:'',J:'',ts:'',be:'',bvi:'',fc:50,fci:45,fcs:35,gc:24.5,H:80,ti:3,td:90,tf:27375,fpu:1860,Ep:197000,dk:15.2,fpj:1395,chung:1,cachMM:1,hang:[],bo:[],duct:'',mu:.25,Kl:.00066,tut:6,aneo:.15,aN:'',w1:'',wb:'',w2:'',w3:'',w4:'',wPL:'',gM:'',gV:'',gF:'',nguon:1,midas:{M:['','','','',''],V:['','','','',''],MP:['','','','',''],VP:['','','','','']},fy:400,fyv:400,As:'',cAs:60,dai:[{den:'',d:12,n:2,s:150,nb:2}],sx:300,Asn:'',bg:.15,mtx:1,cotKeo:1,anMon:1,khac:0,hk:'',Lk:'',st:{},nct:{doc:1,dai:1,dau:1},ncGhi:''});
const KTM={ST:{H:1750,b1:660,b2:704,b3:1014,b4:1214,b5:2280,h1:20,h2:75,h3:100,c1:430,c2:576,c3:770,c4:820,d1:270,d2:50,d3:264,d4:30},BR:{H:650,b1:975,b2:995,b3:935,b4:960,h1:10,h2:90,h3:60,D:300,zl:325,nl:2},I:{H:1650,b1:650,b2:200,b3:850,b4:650,h1:250,h2:200,h4:110,h5:120,h6:80,b2d:650},T:{H:1730,b1:650,b2:170,b3:770,b4:1800,h1:200,h2:160,h4:100,h5:180,b2d:500}};
const MAU={
ST:{ten:'Super-T không khấc, L = 38,3 m, dầm giữa',f:()=>({...base(),loai:'ST',cau:'Dầm Super-T 38,3 m, dầm giữa',vt:'giua',L:38.3,Ls:37.5,S:2.44,Nb:6,Bxe:13.5,cheo:18,
 kt:{H:1750,b1:660,b2:704,b3:1020,b4:1220,b5:2420,h1:20,h2:75,h3:75,c1:432,c2:590,c3:823,c4:903,d1:210,d2:50,d3:297,d4:30},Ld:2.075,ts:200,be:2440,H:81.7,ti:3,td:100,tf:10950,
 hang:[{z:60,n:11,boc:'2x3.4; 2x6; 1x8',ngoai:1},{z:110,n:13,boc:'2x1.7; 2x6; 3x8',ngoai:1},{z:160,n:12,boc:'4x3.4; 2x6; 2x8',ngoai:0},{z:210,n:6,boc:'2x1.7; 2x3.4',ngoai:0},{z:1690,n:2,boc:'2x1',ngoai:0}],
 wb:12.55,w2:1.72,w3:3.05,w4:4.34,nguon:1,midas:{...base().midas,M:[0,1285.7,2071.4,2493.7,2623.5],V:[380.2,305,240.8,193.9,162.4]},As:1571,cAs:168,mtx:1,
 dai:[{den:1.65,d:16,n:6,s:100,nb:4},{den:9.3,d:16,n:2,s:150,nb:4},{den:'',d:12,n:2,s:150,nb:4}],nct:{doc:3,dai:3,dau:3},ncGhi:'Bản vẽ cốt thép thường và cáp dầm Super-T L = 38,3 m, loại 1; đai từ 9,3 m lấy D12 theo hình vẽ, bảng thống kê ghi D16',st:{...root.DAUDAM.MD[0]}})},
STB:{ten:'Super-T không khấc, L = 38,3 m, dầm biên',f:()=>{const d=MAU.ST.f();return{...d,cau:'Dầm Super-T 38,3 m, dầm biên',vt:'bien',de:.9,be:2520,kt:{...d.kt,b5:2510},ncGhi:d.ncGhi.replace('loại 1','loại 2')}}},
STK:{ten:'Super-T có khấc, L = 38,3 m',f:()=>({...({...base(),loai:'ST',cau:'Dầm Super-T 38,3 m, dầm biên phía gờ chắn',L:38.3,Ls:37.6,S:2.3,Nb:6,Bxe:11.5,de:-1.05,kt:{...KTM.ST},Ld:2.075,bv:220,VS:84.1,ts:222.5,be:2280,H:81,ti:3,td:100,tf:10950,hang:[{z:75,n:11,boc:'2x3.4; 2x6; 1x8',ngoai:1},{z:125,n:11,boc:'2x1.7; 2x6; 3x8',ngoai:1},{z:175,n:11,boc:'2x3.4; 2x6; 3x8',ngoai:1},{z:225,n:13,boc:'4x1.7; 3x8',ngoai:0},{z:1690,n:2,boc:'2x1',ngoai:0}],w1:20.63,wb:12.7,w2:1.88,w3:4.573,w4:7.413,wPL:2,nguon:1,midas:{M:[0,917,1441,1733,1815.5],V:[315.8,246,198.3,164,137],MP:[0,159,262.5,330,353.7],VP:[30.9,26,22.6,13,0]},As:2198,cAs:60,dai:[{den:2.1,d:16,n:6,s:100,nb:4},{den:'',d:16,n:2,s:150,nb:4}],Asn:'',st:{...root.DAUDAM.MD[0]}}),cau:'Dầm Super-T 38,3 m, đầu dầm có khấc',khac:1,hk:800,Lk:.85,w1:'',st:{...root.DAUDAM.MD[1]}})},
BR:{ten:'Bản rỗng, L = 18 m',f:()=>({...base(),loai:'BR',cau:'Dầm bản rỗng 18 m, dầm biên',L:18,Ls:17.3,S:1,Nb:14,Bxe:13.5,de:-.16,cheo:18,kt:{...KTM.BR},Ld:.6,Lg:.5,J:3.84e10,ts:150,be:1000,fc:45,fci:40.5,fcs:30,gc:24.05,H:85,ti:4,td:90,Ep:197000,dk:12.7,hang:[{z:55,n:17,boc:'2x1; 4x3',ngoai:1},{z:100,n:10,boc:'2x2',ngoai:1},{z:595,n:4,boc:'',ngoai:1}],wb:3.48,w2:.626,w3:5.515,w4:.788,fy:400,fyv:400,As:308,cAs:58,dai:[{den:.64,d:16,n:4,s:50,nb:4},{den:3.64,d:16,n:4,s:150,nb:4},{den:'',d:16,n:4,s:300,nb:4}],nct:{doc:3,dai:3,dau:3},ncGhi:'Bản vẽ cốt thép thường và cáp dầm bản rỗng L = 18 m',Asn:'',midas:base().midas})},
I:{ten:'Dầm I33, L = 33 m',f:()=>({...base(),loai:'I',cau:'Dầm I 33 m, dầm biên phía gờ chắn',L:33,Ls:32.2,S:2.4,Nb:6,Bxe:11.25,de:.875,kt:{...KTM.I},Ld:.8,Lv:4.9,ts:200,be:2400,fc:45,fci:40.5,fcs:35,H:85,ti:7,td:60,dk:12.7,duct:72,aN:215,Kl:.001,aneo:.15,bo:[[1340,380,0,0],[1065,245,0,0],[790,110,0,0],[515,110,0,.034],[240,110,0,.034]].map(([y1,ym,s0,ah])=>({n:12,y1,ym,s0,ah})),w1:18.27,wb:11.72,w2:3.26,w3:5.1,w4:2.953,wPL:1.4,As:1206,cAs:64,mtx:2,dai:[{den:.35,d:16,n:4,s:300,nb:4},{den:4.45,d:16,n:4,s:150,nb:4},{den:5.3,d:16,n:2,s:150,nb:2},{den:'',d:16,n:2,s:300,nb:2}],nct:{doc:3,dai:3,dau:3},ncGhi:'Bản vẽ cốt thép thường và cáp dầm I33; đai đoạn đầu gồm G1 với G2 hoặc G3, giả thiết cả hai cắm vào bản mặt cầu; đỉnh dầm tạo nhám 6 mm theo xác nhận của Công ty'})},
T:{ten:'Dầm T33, L = 33 m',f:()=>({...base(),loai:'T',cau:'Dầm T 33 m, dầm biên phía gờ chắn',L:33,Ls:32.2,S:2.4,Nb:6,Bxe:11.25,de:.55,kt:{...KTM.T},Ld:1.5,Lv:1.5,ts:'',be:'',fc:45,fci:40.5,fcs:45,H:80,ti:7,td:60,dk:12.7,duct:60,aneo:.14,bo:[[1400,330,0],[1170,210,0],[940,210,1.8],[710,210,4],[480,90,3.9],[180,90,4.9],[180,90,4.9]].map(([y1,ym,s0])=>({n:7,y1,ym,s0,ah:0})),w1:'',w2:.355,w3:12.2,w4:2.76,nguon:1,As:314,cAs:40,aN:170,dai:[{den:0,d:11,n:4,s:100,nb:''},{den:.7,d:11,n:4,s:150,nb:''},{den:2.6,d:11,n:4,s:200,nb:''},{den:12.1,d:10,n:2,s:200,nb:''},{den:'',d:10,n:2,s:250,nb:''}],Asn:5940,nct:{doc:3,dai:3,dau:3},ncGhi:'Bản vẽ cốt thép thường và cáp dầm T L = 33 m; đoạn đầu dầm 2 nhánh D12 và 2 nhánh D10 quy đổi thành 4 nhánh D11, vùng neo kể thêm khung Z116'})}};
root.DAM={run,LOAI,SC,COT,KT,KTM,MAU,base,TX,TAO,has,hinh,rong,rongT,dich,boc,xe};
})(typeof window==='undefined'?globalThis:window);
if(typeof module!=='undefined')module.exports=globalThis.DAM;
