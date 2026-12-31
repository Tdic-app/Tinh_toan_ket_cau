/* Hình vẽ: mặt cắt, bố trí cáp dọc dầm, biểu đồ. W, H theo px; inn = true là bản in nền trắng */
(function(root){
'use strict';
const f=(v,n=0)=>{if(v===null||v===undefined||!Number.isFinite(+v))return '–';const s=Math.abs(+v).toFixed(n),[a,b]=s.split('.');return (+v<0&&+s!==0?'−':'')+a.replace(/\B(?=(\d{3})+$)/g,'.')+(b?','+b:'')};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mau=i=>i?{ink:'#15201f',mute:'#5a6663',line:'#cfd6d4',bt:'#dfe4e2',ban:'#c3d3cb',bg:'#fff',cap:'#0d6b45',acc:'#c63f16',xanh:'#1f74a8',dac:'#cdd3d1'}:{ink:'var(--ink)',mute:'var(--mute)',line:'var(--line)',bt:'var(--bt)',ban:'var(--ban)',bg:'var(--bg)',cap:'var(--tdic)',acc:'var(--acc)',xanh:'var(--wat)',dac:'var(--dac)'};
const mo=(W,H,t)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${e(t)}" font-family="'Be Vietnam Pro',Arial,sans-serif" font-size="13">`;
const T=(x,y,s,c,a,o='')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${c}" text-anchor="${a||'start'}" ${o}>${s}</text>`,L=(a,b,c,d,s,w=1,o='')=>`<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke="${s}" stroke-width="${w}" ${o}/>`;
/* đa giác nửa phải rồi soi gương */
const day=(P,X,Z)=>{const R=[],l=[];P.forEach(([a,b,u,v])=>{R.push([u/2,a],[v/2,b])});const p=[...R,...R.slice().reverse().map(([x,z])=>[-x,z])];return p.map(([x,z],i)=>(i?'L':'M')+X(x).toFixed(1)+' '+Z(z).toFixed(1)).join('')+'Z'};
const chia=(n,w)=>n===1?[0]:Array.from({length:n},(_,i)=>-w/2+w*i/(n-1));
function matcat(r,W,Hh,inn,dau){const C=mau(inn),{d,E}=r,h=dau?(r.khac?r.hK:r.hD):r.hG,k=d.kt,H=E.H,Ht=E.Ht,bT=d.loai==='T'?d.S*1000:r.coBan?r.be:Math.max(...r.hG.P.map(p=>Math.max(p[2],p[3])));
 const mL=62,mR=104,mT=46,mB=40,s=Math.min((W-mL-mR)/bT,(Hh-mT-mB)/Ht),cx=mL+(W-mL-mR)/2,y0=mT+Ht*s+(Hh-mT-mB-Ht*s)/2,X=x=>cx+x*s,Z=z=>y0-z*s;let o=mo(W,Hh,dau?'Mặt cắt đầu dầm':'Mặt cắt giữa nhịp');
 if(r.coBan)o+=`<rect x="${X(-r.be/2)}" y="${Z(Ht)}" width="${r.be*s}" height="${r.ts*s}" fill="${C.ban}" stroke="${C.ink}"/>`;
 if(d.loai==='T'&&d.S*1000>k.b4){const w=(d.S*1000-k.b4)/2;for(const q of[-1,1])o+=`<rect x="${q<0?X(-d.S*500):X(k.b4/2)}" y="${Z(H)}" width="${w*s}" height="${k.h5*s}" fill="${C.ban}" stroke="${C.ink}" stroke-dasharray="4 3"/>`}
 o+=`<path d="${day(h.P,X,Z)}" fill="${C.bt}" stroke="${C.ink}" stroke-width="1.4" stroke-linejoin="round"/>`;
 if(dau&&r.khac)o+=`<path d="${day(r.hD.P,X,Z)}" fill="none" stroke="${C.mute}" stroke-dasharray="5 4"/>`;
 if(h.V.length)o+=`<path d="${day(h.V,X,Z)}" fill="${C.bg}" stroke="${C.ink}" stroke-width="1.2"/>`;
 if(h.O.length){const D=k.D,n=k.nl,g=n>1?Math.min((k.b3-n*D)/(n+1),100):0;chia(n,(n-1)*(D+g)).forEach(x=>o+=`<circle cx="${X(x)}" cy="${Z(k.zl)}" r="${D/2*s}" fill="${C.bg}" stroke="${C.ink}" stroke-width="1.2"/>`)}
 if(r.sau)r.bo.forEach((b,i)=>{const z=dau?b.z(0):b.ym,cung=r.bo.filter(q=>Math.abs((dau?q.z(0):q.ym)-z)<20),j=cung.indexOf(b),x=chia(cung.length,(cung.length-1)*Math.max(110,1.4*(+d.duct||60)))[j];o+=`<circle cx="${X(x)}" cy="${Z(z)}" r="${Math.max(3.2,(+d.duct||60)/2*s)}" fill="${C.cap}" stroke="${C.bg}" stroke-width=".8"/>`});
 else d.hang.forEach(q=>{const n=+q.n||0;if(!n||(dau&&r.khac&&+q.z<r.zK))return;const wz=Math.max(0,root.DAM.rongT(h.P,+q.z)-100),nb=root.DAM.boc(q.boc).filter(Boolean).reduce((a,b)=>a+b[0],0),bs=new Set();const id=[...Array(n).keys()].sort((a,b)=>{const c=(n-1)/2;return Math.abs(a-c)-Math.abs(b-c)});if(!+q.ngoai){bs.add(0);bs.add(n-1)}for(const i of id){if(bs.size>=nb)break;bs.add(i)}
  const w=Math.min(wz,n<=4?wz*.8:(n-1)*50>wz?wz:(n-1)*50);chia(n,w).forEach((x,i)=>{const v=bs.has(i)&&nb;o+=`<circle cx="${X(x)}" cy="${Z(+q.z)}" r="2.7" fill="${v?C.bg:C.cap}" stroke="${v?C.acc:C.cap}" stroke-width="1.3"/>`})});
 /* kích thước đứng bên phải, đúng tên ô nhập */
 const dx=W-mR+14,A=[];const ten=d.loai==='BR'?['h1','h2','h3','h4']:d.loai==='ST'?['h1','h4','h2','h3']:d.loai==='I'?['h1','h2','h3','h4','h5','h6']:['h1','h2','h3','h4','h5'];let z=0;const gt={...k,...r.hG.w};ten.forEach(t=>{if(+gt[t]>0){A.push([t,z,z+ +gt[t]]);z+=+gt[t]}});if(r.coBan)A.push(['ts',H,Ht]);
 o+=L(dx,Z(0),dx,Z(Ht),C.mute);let yt=1e9;A.forEach(([t,a,b])=>{o+=L(dx-4,Z(a),dx+4,Z(a),C.mute)+L(dx-4,Z(b),dx+4,Z(b),C.mute);let y=(Z(a)+Z(b))/2+4;if(y>yt-14)y=yt-14;yt=y;o+=T(dx+8,y,`${t} ${f(b-a,(b-a)%1?1:0)}`,C.ink)});
 o+=L(26,Z(0),26,Z(H),C.mute)+L(22,Z(0),30,Z(0),C.mute)+L(22,Z(H),30,Z(H),C.mute)+T(20,(Z(0)+Z(H))/2,`H ${f(H)}`,C.ink,'middle',`transform="rotate(-90 20 ${(Z(0)+Z(H))/2})"`);
 o+=L(X(-r.hG.P[0][2]/2),Z(0)+12,X(r.hG.P[0][2]/2),Z(0)+12,C.mute)+T(cx,Z(0)+28,`b1 ${f(k.b1)}`,C.ink,'middle');
 const bt=r.coBan?['Bản '+f(r.be),r.be]:d.loai==='T'?['S '+f(d.S*1000)+', b4 '+f(k.b4),d.S*1000]:['b4 '+f(k.b4),k.b4];o+=L(X(-bt[1]/2),Z(Ht)-10,X(bt[1]/2),Z(Ht)-10,C.mute)+T(cx,Z(Ht)-16,bt[0],C.ink,'middle');
 const zw=d.loai==='BR'?k.zl:H*.55,wn=Math.round(r.bwT);if(!dau&&d.loai!=='BR'){const w=d.loai==='ST'?0:k.b2;if(w)o+=T(X(w/2)+6,Z(zw)+4,`b2 ${f(w)}`,C.ink)}
 return o+'</svg>'}
function doc(r,W,Hh,inn){const C=mau(inn),{d,E}=r,l=52,rr=20,t=30,b=44,xo=r.xo,Lh=E.Ls/2+xo,X=x=>l+(x+xo)/Lh*(W-l-rr),Z=z=>Hh-b-z/E.Ht*(Hh-t-b);let o=mo(W,Hh,'Bố trí cáp trên nửa nhịp');
 o+=`<rect x="${X(-xo)}" y="${Z(E.H)}" width="${X(E.Ls/2)-X(-xo)}" height="${Z(0)-Z(E.H)}" fill="${C.bt}" stroke="${C.ink}"/>`;if(r.coBan)o+=`<rect x="${X(-xo)}" y="${Z(E.Ht)}" width="${X(E.Ls/2)-X(-xo)}" height="${Z(E.H)-Z(E.Ht)}" fill="${C.ban}" stroke="${C.ink}"/>`;
 const dn=r.Ld-xo;if(dn>-xo)o+=`<rect x="${X(-xo)}" y="${Z(E.H)}" width="${X(dn)-X(-xo)}" height="${Z(0)-Z(E.H)}" fill="${C.dac}"/>`;if(r.Lg)o+=`<rect x="${X(E.Ls/2-r.Lg/2)}" y="${Z(E.H)}" width="${X(E.Ls/2)-X(E.Ls/2-r.Lg/2)}" height="${Z(0)-Z(E.H)}" fill="${C.dac}"/>`;
 if(r.sau)r.bo.forEach((q,i)=>{let p='';for(let j=0;j<=50;j++){const x=-xo+(+d.aneo||0)+(E.Ls/2+xo-(+d.aneo||0))*j/50;p+=(j?'L':'M')+X(x).toFixed(1)+' '+Z(q.z(x)).toFixed(1)}o+=`<path d="${p}" fill="none" stroke="${C.cap}" stroke-width="2"/>`+T(X(-xo)-4,Z(q.z(-xo+(+d.aneo||0)))+4,String(i+1),C.cap,'end')});
 if(r.khac){o+=`<rect x="${X(-xo)-2}" y="${Z(r.zK)}" width="${X(r.Lk-xo)-X(-xo)+2}" height="${Z(0)-Z(r.zK)+2}" fill="${C.bg}"/>`+L(X(-xo),Z(r.zK),X(r.Lk-xo),Z(r.zK),C.ink)+L(X(r.Lk-xo),Z(r.zK),X(r.Lk-xo),Z(0),C.ink)}
 if(!r.sau){const hz={};r.nh.forEach(g=>{const gx=r.khac&&g.z<r.zK?r.Lk:0;const j=hz[g.z]=(hz[g.z]||0)+1,y=Z(g.z)-(j-1)*0;const lech=(g.L?j*4.2:0);const yy=Z(g.z)-lech;if(g.L)o+=L(X(gx-xo),yy,X(gx+g.L-xo),yy,C.acc,1.5,'stroke-dasharray="4 3"');o+=L(X(gx+g.L-xo),yy,X(E.Ls/2),yy,C.cap,1.6)})}
 r.MC.filter(m=>/^(Gối|L\/)/.test(m.ten)||m.ten.startsWith('3L')).forEach(m=>{o+=L(X(m.x),Z(E.Ht)-4,X(m.x),Z(0)+6,C.mute,1,'stroke-dasharray="2 4"')+T(X(m.x),Z(0)+20,m.ten,C.ink,m.x>E.Ls/2-.1?'end':'middle')+T(X(m.x),Z(0)+36,f(m.x,2)+' m',C.mute,m.x>E.Ls/2-.1?'end':'middle','font-size="12"')});
 o+=`<path d="M${X(0)} ${Z(r.zK||0)}l-6 10h12z" fill="${C.ink}"/>`;o+=T(l,16,r.sau?'Số ở đầu dầm là số bó cáp':'Nét đứt: đoạn bọc không dính bám',C.mute);return o+'</svg>'}
/* mô hình chống và giằng đầu dầm */
function giang(r,W,Hh,inn){const C=mau(inn),{k,e}=r.SM,H=r.E.H,kh=k===1,x1=kh?e.Lk*1000:0,xC=kh?x1+e.d3s:e.d1s+e.d2s,xF=kh?xC+e.d4s:xC,xE=xF+(kh?260:300),l=64,rr=76,t=20,b=58,s=Math.min((W-l-rr)/xE,(Hh-t-b)/H),X=x=>l+x*s,Z=z=>t+(H-z)*s,zk=kh?H-e.hk:0;let o=mo(W,Hh,'Mô hình chống và giằng đầu dầm');
 o+=`<path d="M${X(xE)} ${Z(0)}L${X(x1)} ${Z(0)}L${X(x1)} ${Z(zk)}L${X(0)} ${Z(zk)}L${X(0)} ${Z(H)}L${X(xE)} ${Z(H)}Z" fill="${C.bt}" stroke="none"/><path d="M${X(xE)} ${Z(0)}L${X(x1)} ${Z(0)}L${X(x1)} ${Z(zk)}L${X(0)} ${Z(zk)}L${X(0)} ${Z(H)}L${X(xE)} ${Z(H)}" fill="none" stroke="${C.ink}" stroke-width="1.4"/>`;
 const zA=kh?zk+e.h4s:e.h3s,zB=H-e.h1s,N={A:[e.d1s,zA],B:[xC,zB],C:[xC,e.h3s]};if(kh){N.D=[xC+e.d6s,zA];N.E=[xF,zB];N.F=[xF,e.h3s]}else{N.B=[xC,e.h3s];N.C=[xC,zB]}
 const M=kh?[['A','B','NAB',0],['A','D','TAD',1],['B','C','TBC',1],['B','D','NBD',0],['B','E','NBE',0],['C','D','NCD',0],['D','E','NDE',0],['C','F','TCF',1],['E','F','TEF',1]]:[['A','C','NAC',0],['A','B','TAB',1],['C','B','TCB',1]];
 M.forEach(([p,q,i,g])=>{const [a,z]=N[p],[c,y]=N[q];o+=L(X(a),Z(z),X(c),Z(y),g?C.xanh:C.acc,2.6,g?'':'stroke-dasharray="7 4"')});
 M.forEach(([p,q,i,g])=>{const [a,z]=N[p],[c,y]=N[q],dung=Math.abs(a-c)<1,ng=Math.abs(z-y)<1,m=(dung||ng)?.5:(i==='NBD'?.42:.5);o+=T(X(a+(c-a)*m)+(i==='TEF'?-6:dung?6:0),Z(z+(y-z)*m)+(ng?-6:dung?4:4),f(e[i]),g?C.xanh:C.acc,i==='TEF'?'end':dung?'start':'middle',`font-weight="600" paint-order="stroke" stroke="${C.bt}" stroke-width="5"`)});
 Object.entries(N).forEach(([n,[x,z]])=>{o+=`<circle cx="${X(x)}" cy="${Z(z)}" r="4" fill="${C.ink}"/>`+T(X(x)+(n==='A'?-9:8),Z(z)+(z>H/2&&n!=='A'&&n!=='D'?-7:n==='D'?-9:16),n,C.ink,n==='A'?'end':'start','font-weight="700"')});
 const yg=Z(zk);o+=`<path d="M${X(e.d1s)} ${yg+2}l-6 11h12z" fill="${C.ink}"/>`+T(X(e.d1s),yg+28,`Vu ${f(e.Vgs)} kN`,C.ink,kh?'middle':'middle');
 const yd=Hh-10,kt=(a,c,t)=>{o+=L(X(a),yd-16,X(c),yd-16,C.mute)+L(X(a),yd-20,X(a),yd-12,C.mute)+L(X(c),yd-20,X(c),yd-12,C.mute)+T((X(a)+X(c))/2,yd,t,C.mute,'middle','font-size="12"')};kt(0,e.d1s,'d1 '+f(e.d1s));if(kh){kt(e.d1s,x1,'d2 '+f(e.d2s));kt(xC,xF,'d4 '+f(e.d4s));kt(x1,xC,'')}else kt(e.d1s,xC,'d2 '+f(e.d2s));
 const xd=X(xE)+10,kv=(a,c,t)=>{o+=L(xd,Z(a),xd,Z(c),C.mute)+L(xd-4,Z(a),xd+4,Z(a),C.mute)+L(xd-4,Z(c),xd+4,Z(c),C.mute)+T(xd+7,(Z(a)+Z(c))/2+4,t,C.mute,'start','font-size="12"')};kv(0,e.h3s,'h3 '+f(e.h3s));kv(e.h3s,H-e.h1s,'h2 '+f(e.h2s));kv(H-e.h1s,H,'h1 '+f(e.h1s));
 if(kh){const x0=X(0)-12;o+=L(x0,Z(zk),x0,Z(H),C.mute)+L(x0-4,Z(zk),x0+4,Z(zk),C.mute)+L(x0-4,Z(H),x0+4,Z(H),C.mute)+T(x0-6,(Z(zk)+Z(H))/2,'hk '+f(e.hk),C.mute,'middle',`font-size="12" transform="rotate(-90 ${x0-6} ${(Z(zk)+Z(H))/2})"`)}
 return o+T(l,12,W<480?'Nét liền: kéo, nét đứt: nén (kN)':'Nét liền: giằng (kéo). Nét đứt: chống (nén). Lực tính bằng kN',C.mute,'start','font-size="12"')+'</svg>'}
/* biểu đồ đường: ds = [{t,k(e),c,w,dash}] */
function duong(r,W,Hh,inn,ten,dv,ds,min0){const C=mau(inn),l=58,rr=12,t=28,b=30,A=r.luoi,Lh=r.E.Ls/2;let lo=min0?0:1e9,hi=-1e9;ds.forEach(q=>A.forEach(e=>{const v=q.k(e);if(Number.isFinite(v)){lo=Math.min(lo,v);hi=Math.max(hi,v)}}));const buoc=(()=>{const x=(hi-lo)/4,p=10**Math.floor(Math.log10(x));return[1,2,2.5,5,10].map(q=>q*p).find(q=>q>=x)})();lo=Math.floor(lo/buoc)*buoc;hi=Math.ceil(hi/buoc)*buoc;
 const X=x=>l+x/Lh*(W-l-rr),Y=v=>t+(hi-v)/(hi-lo)*(Hh-t-b);let o=mo(W,Hh,ten)+T(0,14,`${ten} (${dv})`,C.ink,'start','font-weight="600"');for(let v=lo;v<=hi+1e-9;v+=buoc)o+=L(l,Y(v),W-rr,Y(v),Math.abs(v)<1e-9?C.ink:C.line,1)+T(l-6,Y(v)+4,f(v,buoc<1?1:0),C.mute,'end','font-size="12"');
 ['Gối','L/8','L/4','3L/8','L/2'].forEach((s,i)=>o+=T(X(Lh*i/4),Hh-10,s,C.mute,i===4?'end':i?'middle':'start','font-size="12"'));
 const nh=[];ds.forEach(q=>{let p='';A.forEach((e,i)=>{p+=(i?'L':'M')+X(e.x).toFixed(1)+' '+Y(q.k(e)).toFixed(1)});const m=C[q.c];o+=`<path d="${p}" fill="none" stroke="${m}" stroke-width="${q.w||2}" ${q.d?'stroke-dasharray="6 4"':''}/>`;const e0=A[Math.round(A.length*(q.at||.72))];nh.push([X(e0.x),Y(q.k(e0))+(q.dy||-7),q.t,m])});
 nh.forEach(n=>o+=T(n[0],Math.max(t+4,Math.min(Hh-b-3,n[1])),n[2],n[3],'middle',`font-size="12.5" font-weight="600" paint-order="stroke" stroke="${C.bg}" stroke-width="4"`));return o+'</svg>'}
const BD=(r,W,H,inn)=>{const D=(a,b,c,m)=>duong(r,W,H,inn,a,b,c,m),E=r.E;return[
 D('Ứng suất lúc truyền lực','MPa, nén dương',[{t:'Giới hạn nén',k:()=>E.Lci,c:'acc',d:1,w:1.4,at:.3,dy:14},{t:'Thớ dưới',k:e=>e.s1b,c:'cap'},{t:'Thớ trên',k:e=>e.s1t,c:'xanh'},{t:'Giới hạn kéo',k:()=>-E.Lti,c:'acc',d:1,w:1.4,at:.3,dy:15}]),
 D('Ứng suất khai thác','MPa, nén dương',[{t:'Giới hạn nén 0,6f′c',k:()=>E.Lc2,c:'acc',d:1,w:1.4,at:.3,dy:14},{t:'Thớ trên, Sử dụng I',k:e=>e.s4t,c:'xanh'},{t:'Thớ dưới, Sử dụng III',k:e=>e.s5b,c:'cap',at:.62,dy:-9},{t:'Giới hạn kéo',k:()=>-E.Lts,c:'acc',d:1,w:1.4,at:.3,dy:15}]),
 D('Mô men, Cường độ I','kN·m',[{t:'φMn',k:e=>e.Mr,c:'cap'},{t:'Mu',k:e=>e.Mu,c:'acc',dy:16}],1),
 D('Lực cắt, Cường độ I','kN',[{t:'φVn',k:e=>e.Vr,c:'cap',at:.6},{t:'Vu',k:e=>e.Vu,c:'acc',at:.4}],1)]};
root.HINH={giang,f,e,matcat,doc,BD};
})(typeof window==='undefined'?globalThis:window);
