/* Hình vẽ SVG: dùng chung cho màn hình và báo cáo */
(function(root){
const CS={ink:'var(--ink)',mute:'var(--mute)',line:'var(--line)',bg:'var(--bg)',acc:'var(--acc)',blue:'var(--wat)',con:'var(--con)',s:['','var(--s1)','var(--s2)','var(--s3)','var(--s4)','var(--s5)','var(--s6)'],lt:'var(--soilink)'};
const CP={ink:'#15201f',mute:'#5a6664',line:'#c9d0ce',bg:'#ffffff',acc:'#d1451b',blue:'#1f74a8',con:'#dfe3e2',s:['','#ecd28f','#a9bfa0','#c9a184','#d9b48a','#a7a6b0','#bfa795'],lt:'#1c1a14'};
const e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const f=(v,n=1)=>v.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n});
const nice=(m,k)=>{const r=m/k,p=10**Math.floor(Math.log10(r)),q=r/p;return (q<=1?1:q<=2?2:q<=2.5?2.5:q<=5?5:10)*p};
const cat=(s,n)=>s.length>n?s.slice(0,Math.max(3,n-1)).trimEnd()+'…':s;
const wrap=(w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'Be Vietnam Pro',Arial,sans-serif" font-size="12">${b}</svg>`;
function axisX(C,x0,x1,m,y0,y1,title,k){const st=nice(m,k||3);let s='';for(let v=0;v<=m+1e-9;v+=st){const x=x0+(x1-x0)*v/m;s+=`<line x1="${x}" x2="${x}" y1="${y0}" y2="${y1}" stroke="${C.line}"/><text x="${x}" y="${y0-6}" text-anchor="middle" fill="${C.mute}">${v>=10000?f(v/1000,0)+'k':f(v,v%1?1:0)}</text>`}return s+`<text x="${x0}" y="${y0-24}" fill="${C.ink}" font-weight="600">${title}</text>`}
const path=(p,c,w,d)=>`<path d="M${p.map(a=>a[0].toFixed(1)+' '+a[1].toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${w||2}" ${d?'stroke-dasharray="'+d+'"':''} stroke-linejoin="round"/>`;
/* mặt cắt cọc, N60, sức kháng theo chiều sâu */
function chinh(d,o,sw,w,h,print,tt){
 const C=print?CP:CS,r=o.r,S=o.S,top=Math.max(d.Zlk,d.Zbe+1.6),bot=S[S.length-1].day_,y0=52,y1=h-14,Y=z=>y0+(top-z)/(top-bot)*(y1-y0);
 const a=48,b=w*.40,n0=b+16,n1=w*.62,q0=n1+22,q1=w-14;let s='';
 S.forEach(l=>{const t=Y(l.mat),k=Y(l.day_);s+=`<rect x="${a}" y="${t}" width="${b-a}" height="${k-t}" fill="${C.s[l.loai]}"/><line x1="${a}" x2="${q1}" y1="${k}" y2="${k}" stroke="${C.line}"/>`;
  const t1=Math.max(t,Y(Math.min(d.Zdat,d.Zlk)));if(k-t1>13&&!l.ngoai)s+=`<text x="${a+6}" y="${Math.min((t1+k)/2+4,k-3)}" fill="${C.lt}" font-size="11.5"><tspan font-weight="700">${e(String(l.ten).slice(0,6))}</tspan> ${e(cat(l.mota||l.loaiT,Math.floor(((b-a)*.76-30)/6)))}</text>`});
 if(o.ngoai){const yn=Y(o.ngoai.day);s+=`<rect x="${a}" y="${yn}" width="${b-a}" height="${y1-yn}" fill="${C.bg}" opacity="${w<500?.3:.45}"/><line x1="${a}" x2="${q1}" y1="${yn}" y2="${yn}" stroke="${C.acc}" stroke-width="2" stroke-dasharray="6 4"/><text x="${a+6}" y="${yn-5}" fill="${print?C.acc:'#b8390f'}" font-size="11" font-weight="700">đáy lỗ khoan</text>`}
 let last=-99;[...new Set([S[0].mat,...S.map(l=>l.day_)])].forEach(z=>{const y=Y(z);if(y-last<13)return;last=y;s+=`<text x="${a-5}" y="${y+4}" text-anchor="end" fill="${C.mute}" font-size="11">${f(z,1)}</text>`});
 const px=a+(b-a)*.76,pw=Math.max(9,Math.min(20,(b-a)*.09)),yb=Y(d.Zbe),ym=Y(r.Zm);
 if(d.Zdat<d.Zlk-.01)s+=`<rect x="${a}" y="${Y(d.Zlk)}" width="${b-a}" height="${Y(d.Zdat)-Y(d.Zlk)}" fill="${C.bg}" opacity=".72"/><line x1="${a}" x2="${b}" y1="${Y(d.Zdat)}" y2="${Y(d.Zdat)}" stroke="${C.acc}" stroke-width="2" stroke-dasharray="6 4"/><text x="${a+6}" y="${Y(d.Zdat)-5}" fill="${C.acc}" font-size="11">${w<500?'sau xói':'mặt đất sau xói'}</text>`;
 s+=`<rect x="${px-pw/2}" y="${yb}" width="${pw}" height="${ym-yb}" fill="${C.con}" stroke="${C.ink}" stroke-width="1.5"/><rect x="${px-pw*1.5}" y="${yb-Math.min(26,yb-y0+10)}" width="${pw*3}" height="${Math.min(26,yb-y0+10)}" fill="${C.con}" stroke="${C.ink}" stroke-width="1.5"/>`;
 s+=`<text x="${w<500?px-pw/2-4:px+pw/2+4}" y="${Math.min(ym+(w<500?-4:4),y1)}" ${w<500?'text-anchor="end"':''} fill="${C.lt}" font-weight="700" font-size="11.5">${f(r.Zm,1)}</text>`;
 if(PILE.has(d.Zneg))s+=`<line x1="${px-pw*2}" x2="${px+pw*2}" y1="${Y(d.Zneg)}" y2="${Y(d.Zneg)}" stroke="${C.acc}" stroke-width="2"/>`;
 if(d.Znuoc<=top&&d.Znuoc>=bot){const y=Y(d.Znuoc);s+=`<path d="M${b-20} ${y-8}h10l-5 8z" fill="${C.blue}"/><line x1="${b-30}" x2="${b}" y1="${y}" y2="${y}" stroke="${C.blue}" stroke-width="2"/>`}
 s+=`<text x="${a}" y="${y0-24}" fill="${C.ink}" font-weight="600">${w<500?'Cao độ (m)':'Địa tầng (cao độ m)'}</text>`;
 s+=axisX(C,n0,n1,100,y0,y1,'N60',2);r.spt.forEach(p=>{const y=Y(d.Zlk-p.z);if(y<=y1+1)s+=`<rect x="${n0}" y="${y-2.5}" width="${(n1-n0)*Math.min(p.N,100)/100}" height="5" fill="${p.ns?C.acc:C.ink}" opacity="${p.ns?.45:.78}"/>`});
 if(sw&&sw.length){const m=Math.max(...sw.map(p=>Math.max(p[tt].RR,p[tt].Q)))*1.05;s+=axisX(C,q0,q1,m,y0,y1,'Sức kháng, tải (kN)',3);const X=v=>q0+(q1-q0)*v/m;
  s+=path(sw.map(p=>[X(p[tt].Q),Y(p.z)]),C.acc,2,'6 4')+path(sw.map(p=>[X(p[tt].RR),Y(p.z)]),C.ink,2.5);
  const R=o.tt[tt].r;s+=`<line x1="${q0}" x2="${q1}" y1="${ym}" y2="${ym}" stroke="${C.mute}" stroke-dasharray="2 3"/><circle cx="${X(R.RR)}" cy="${ym}" r="4.5" fill="${C.ink}"/><circle cx="${X(R.Qmax)}" cy="${ym}" r="4.5" fill="${C.acc}"/>`;
  const k=Math.floor(sw.length*.3),p=sw[k];s+=`<text x="${Math.min(X(p[tt].RR)+8,q1-26)}" y="${Y(p.z)-4}" fill="${C.ink}" font-weight="700">RR</text>`;const u=sw[Math.floor(sw.length*.12)];s+=`<text x="${Math.min(X(u[tt].Q)+6,q1-40)}" y="${Y(u.z)}" fill="${C.acc}" font-weight="700">Qmax</text>`}
 return wrap(w,h,s)}
function ngang(L,w,h,print){const C=print?CP:CS,P=L.pt,t=P[0].z,b=P[P.length-1].z,y0=52,y1=h-12,Y=z=>y0+(t-z)/(t-b)*(y1-y0),pw=(w-52)/3;let s='';
 for(let i=0;i<=5;i++){const z=t+(b-t)*i/5;s+=`<text x="40" y="${Y(z)+4}" text-anchor="end" fill="${C.mute}">${f(z,1)}</text><line x1="46" x2="${w-6}" y1="${Y(z)}" y2="${Y(z)}" stroke="${C.line}"/>`}
 [['y','Chuyển vị (mm)',1],['M','Mô men (kN·m)',0],['V','Lực cắt (kN)',0]].forEach((k,i)=>{const x0=52+i*pw,x1=x0+pw-16,m=Math.max(...P.map(p=>Math.abs(p[k[0]])))||1,xc=(x0+x1)/2,X=v=>xc+v/m*(x1-x0)/2*.96;
  s+=`<text x="${x0}" y="22" font-weight="600" fill="${C.ink}">${k[1]}</text><text x="${x0}" y="40" fill="${C.mute}">lớn nhất ${f(m,k[2])}</text><line x1="${xc}" x2="${xc}" y1="${y0}" y2="${y1}" stroke="${C.mute}"/><path d="M${xc} ${Y(t)}L${P.map(p=>X(p[k[0]]).toFixed(1)+' '+Y(p.z).toFixed(1)).join('L')}L${xc} ${Y(b)}Z" fill="${C.acc}" fill-opacity=".16" stroke="${C.acc}" stroke-width="2"/>`});return wrap(w,h,s)}
function pm(t,pts,w,h,print){const C=print?CP:CS,p=t.pts,mM=Math.max(...p.map(a=>a.M),...pts.map(a=>a.M))*1.12,a=nice(t.cap-p[0].P,6),lo=Math.floor(p[0].P/a)*a,hi=Math.ceil(t.cap/a)*a,x0=64,x1=w-14,y0=30,y1=h-36,X=m=>x0+m/mM*(x1-x0),Y=v=>y1-(v-lo)/(hi-lo)*(y1-y0);let s='';
 for(let v=lo;v<=hi+1;v+=a)s+=`<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v?C.line:C.mute}"/><text x="${x0-6}" y="${Y(v)+4}" text-anchor="end" fill="${C.mute}">${f(v,0)}</text>`;
 const b=nice(mM,4);for(let v=0;v<=mM;v+=b)s+=`<text x="${X(v)}" y="${y1+16}" text-anchor="middle" fill="${C.mute}">${f(v,0)}</text>`;
 s+=`<text x="4" y="14" font-weight="600" fill="${C.ink}">φPn (kN)</text><text x="${x1}" y="${h-4}" text-anchor="end" font-weight="600" fill="${C.ink}">φMn (kN·m)</text><path d="M${p.map(a=>X(a.M).toFixed(1)+' '+Y(a.P).toFixed(1)).join('L')}" fill="${C.con}" fill-opacity=".5" stroke="${C.ink}" stroke-width="2.5"/>`;
 pts.forEach(q=>{s+=`<circle cx="${X(q.M)}" cy="${Y(q.P)}" r="${pts.length>12?3.5:5}" fill="${q.b?C.blue:C.acc}"/><text x="${X(q.M)+9}" y="${Y(q.P)-6}" ${X(q.M)>x1-70?`text-anchor="end" dx="-18"`:''} fill="${q.b?C.blue:C.acc}" font-weight="700">${e(q.t)}</text>`});return wrap(w,h,s)}
/* mặt cắt ngang cọc, đúng tỷ lệ */
function matcat(d,w,print){const C=print?CP:CS,b=PILE.boTri(d);if(!b)return '';const h=w,D=d.D*1000,k=(w-16)/D,c=w/2,db=+d.dThanh,g=PILE.gocThanh(+d.nThanh,db,b.rs,b.bo).map(a=>a-Math.PI/2),P=a=>[c+b.rs*k*Math.cos(a),c+b.rs*k*Math.sin(a)];
 const rd=(b.rs+db/2+d.dDai/2)*k,mau=b.dat?C.ink:C.acc;let s=`<circle cx="${c}" cy="${c}" r="${D/2*k}" fill="${C.con}" fill-opacity=".45" stroke="${C.ink}" stroke-width="1.5"/><circle cx="${c}" cy="${c}" r="${rd}" fill="none" stroke="${C.ink}" stroke-width="${Math.max(1.5,d.dDai*k)}"/>`;
 g.forEach(a=>{const p=P(a);s+=`<circle cx="${p[0]}" cy="${p[1]}" r="${Math.max(2.5,db*k/2)}" fill="${mau}"/>`});
 s+=`<text x="${c}" y="${c-20}" text-anchor="middle" font-size="16" font-weight="700" fill="${C.ink}">${b.bo===2?`${b.nh} × 2D${db}`:`${d.nThanh}D${db}`}</text><text x="${c}" y="${c+4}" text-anchor="middle" font-size="13" fill="${C.ink}">Cự ly tịnh ${f(b.kc,0)} mm</text><text x="${c}" y="${c+25}" text-anchor="middle" font-size="13" font-weight="700" fill="${b.dat?(print?'#1d6f45':'var(--ok)'):C.acc}">${b.dat?'≥':'<'} ${f(b.yc,0)} mm</text>`;return wrap(w,h,s)}
/* mặt bằng nhóm cọc, đúng tỷ lệ, có đường kích thước; q: tổ hợp đang xem */
const pha=t=>'#'+[[212,18],[232,86],[229,90]].map(([a,b])=>Math.round(a+(b-a)*t).toString(16).padStart(2,'0')).join('');
function matbang(d,q,w,print){const C=print?CP:CS,m=PILE.matBang(d);if(!m)return '';const D=+d.D||1,P=m.P,mx=Math.max(...P.map(p=>Math.abs(p.x))),my=Math.max(...P.map(p=>Math.abs(p.y))),co=+d.tai.lx>0&&+d.tai.ly>0,bx=co?d.tai.lx/2:mx+D,by=co?d.tai.ly/2:my+D,ax=Math.max(bx,mx+D/2),ay=Math.max(by,my+D/2);
 const nhoW=w<460,L=nhoW?34:46,R=nhoW?34:46,T=40,B=66,k=Math.min((w-L-R)/(2*ax),430/(2*ay),62/D),h=Math.round(2*ay*k+T+B),cx=L+(w-L-R)/2,cy=T+ay*k,X=x=>cx+x*k,Y=y=>cy-y*k,xL=X(-bx),xR=X(bx),yT=Y(by),yB=Y(-by),r=Math.max(4,D*k/2),so=v=>f(v,3).replace(/0+$/,'').replace(/,$/,'');let s='';
 s+=`<rect x="${xL}" y="${yT}" width="${xR-xL}" height="${yB-yT}" rx="2" fill="${C.con}" fill-opacity=".5" stroke="${C.ink}" stroke-width="2"/>`;
 s+=`<path d="M${xL-6} ${Y(0)}H${xR+6}M${X(0)} ${yT-6}V${yB+6}" stroke="${C.mute}" stroke-width="1" stroke-dasharray="14 4 3 4"/>`;
 /* đường kích thước */
 const dx=(a,y,neo)=>{let t=`<path d="M${X(a[0])} ${y}H${X(a[a.length-1])}${a.map(v=>`M${X(v)} ${y-5}V${y+5}`).join('')}" stroke="${C.mute}" fill="none"/>`;a.slice(1).forEach((v,i)=>{const g=v-a[i],l=so(g),b=l.length*6.2+4;if(g>.001&&g*k>=b)t+=`<text x="${X((v+a[i])/2)}" y="${y+(neo||-5)}" text-anchor="middle" font-size="11.5" fill="${C.ink}">${l}</text>`});return t};
 const dy=(a,x)=>{let t=`<path d="M${x} ${Y(a[0])}V${Y(a[a.length-1])}${a.map(v=>`M${x-5} ${Y(v)}H${x+5}`).join('')}" stroke="${C.mute}" fill="none"/>`;a.slice(1).forEach((v,i)=>{const g=Math.abs(v-a[i]),l=so(g),yy=Y((v+a[i])/2);if(g*k>=l.length*6.2+4)t+=`<text transform="translate(${x-5} ${yy})rotate(-90)" text-anchor="middle" font-size="11.5" fill="${C.ink}">${l}</text>`});return t};
 const hg=new Map();P.forEach(p=>{const y=p.y.toFixed(2);hg.has(y)||hg.set(y,{y:p.y,x:[]});hg.get(y).x.push(p.x)});const H=[...hg.values()].sort((a,b)=>b.y-a.y);H.forEach(a=>a.x.sort((p,q)=>p-q));
 const key=a=>a.x.map(v=>v.toFixed(2)).join(),h2=H.find(a=>key(a)!==key(H[0]));
 s+=dx([-bx,...H[0].x,bx],yT-16)+(h2?dx([-bx,...h2.x,bx],yB+22):'')+dx([-bx,bx],yB+(h2?46:24))+dy([by,...H.map(a=>a.y),-by],xL-14)+dy([by,-by],xR+22);
 const N=q&&q.N,M=N?Math.max(...N):0,I=N?Math.min(...N):0,deu=!N||M-I<1,xep=m.kc!==null&&m.kc<D-1e-6,day=m.kc===null?99:m.kc*k,fs=Math.max(9,Math.min(16,r*.9)),halo=`paint-order="stroke" stroke="${C.bg}" stroke-width="4" stroke-linejoin="round"`;
 P.forEach((p,i)=>{const v=N?N[i]:0,t=deu?.25:(v-I)/(M-I),lon=!deu&&M-v<.5,do_=lon||xep&&m.cap.includes(p.i+1),x=X(p.x),y=Y(p.y);
  s+=(do_?`<circle cx="${x}" cy="${y}" r="${r+4}" fill="none" stroke="${C.acc}" stroke-width="3"/>`:'')+`<circle cx="${x}" cy="${y}" r="${r}" fill="${pha(t)}" stroke="#0f4a4d" stroke-width="1.5"/>`+(r>=7?`<text x="${x}" y="${y+fs*.36}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${t>.66?'#fff':'#0c2a2c'}">${p.i+1}</text>`:'')});
 if(N)P.forEach((p,i)=>{const v=N[i],lon=!deu&&M-v<.5,nho=!deu&&v-I<.5;if(day<40&&!lon&&!nho)return;s+=`<text x="${X(p.x)}" y="${Y(p.y)+r+18>yB?Y(p.y)-r-(lon?9:5):Y(p.y)+r+(lon?18:15)}" text-anchor="middle" font-size="${nhoW?11.5:12.5}" ${lon||nho?'font-weight="700"':''} fill="${lon?C.acc:C.ink}" ${halo}>${f(v,0)}</text>`});
 if(q&&(q.Hx||q.Hy)){const g=Math.atan2(-q.Hy,q.Hx),u=Math.min(64,r*2+26),x2=X(0)+u*Math.cos(g),y2=Y(0)+u*Math.sin(g),t=e=>`${(x2-11*Math.cos(g+e)).toFixed(1)} ${(y2-11*Math.sin(g+e)).toFixed(1)}`;s+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${x2-7*Math.cos(g)}" y2="${y2-7*Math.sin(g)}" stroke="${C.acc}" stroke-width="3"/><path d="M${x2} ${y2}L${t(.42)}L${t(-.42)}Z" fill="${C.acc}"/><text x="${x2+(q.Hx<0?-6:6)}" y="${y2-6}" text-anchor="${q.Hx<0?'end':'start'}" font-weight="700" fill="${C.acc}" ${halo}>H</text>`}
 if(m.lech){const x=X(m.xc),y=Y(m.yc);s+=`<path d="M${x-6} ${y-6}L${x+6} ${y+6}M${x-6} ${y+6}L${x+6} ${y-6}" stroke="${C.blue}" stroke-width="3"/>`}
 s+=`<text x="${xR-7}" y="${Y(0)+15}" text-anchor="end" font-weight="700" font-size="13" fill="${C.ink}" ${halo}>+x</text><text x="${X(0)+7}" y="${yT+15}" font-weight="700" font-size="13" fill="${C.ink}" ${halo}>+y</text>`;
 return wrap(w,h-(h2?0:22),s)}
const thChinh=(L,tt)=>{const q=L.combos.filter(c=>!tt||c.tt===tt);return q.reduce((a,c)=>!a||c.Nmax>a.Nmax?c:a,null)};
root.FIG={matbang,thChinh,matcat,chinh,ngang,pm,f,e};
})(typeof window!=='undefined'?window:globalThis);
