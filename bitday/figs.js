/* Hình vẽ SVG */
(function(root){
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f=(v,n=2)=>{if(v===null||v===undefined||!Number.isFinite(+v))return '–';const [a,b]=Math.abs(v).toFixed(n).split('.');return (+v<0&&+(+v).toFixed(n)!==0?'−':'')+a.replace(/\B(?=(\d{3})+$)/g,'.')+(b?','+b:'')};
const SANG={'--bg':'#fff','--ink':'#15201f','--mute':'#566360','--line':'#cfd6d4','--acc':'#c63f16','--wat':'#1f74a8','--con':'#dfe3e2','--ok':'#1d6f45','--soilink':'#1c1a14','--s1':'#ecd28f','--s2':'#a9bfa0','--s3':'#c9a184','--s4':'#d9b48a','--s5':'#a7a6b0','--s6':'#bfa795','--be':'#b9c1bf','--th':'#12383a'};
const xong=(s,w,h,p,ten)=>{const o=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${ten}" font-family="Be Vietnam Pro,Arial,sans-serif" font-size="13">${s}</svg>`;return p?o.replace(/var\((--[\w-]+)\)/g,(_,k)=>SANG[k]||'#000'):o};
const MD={1:'--s2',2:'--s1',3:'--s4',4:'--s3',5:'--s5',6:'--s6'};
function hinh(r,W,H,p,u,dv){const d=r.d,has=root.BT.has,x=r.x,z0=d.zb-x,zg=has(d.zg)?+d.zg:has(d.zlk)&&r.lop.length?+d.zlk:null;
 const tren=Math.max(d.mn,r.dc?+d.zt:d.mn,zg??d.mn)+.9,sau=[z0-3.4];if(r.dc)sau.push(r.zc-1);const day=Math.min(...sau,-1e9<z0?z0-3.4:0),pad=8,Y=z=>pad+(tren-z)/(tren-day)*(H-2*pad);
 const tr=86,ph=W<480?84:112,cw=W-tr-ph,hw=cw*.6,X0=tr+(cw-hw)/2,X1=X0+hw,s=[];
 const mat=zg??d.zb;
 // đất
 const dat=(a,b,h,l)=>{h=Math.min(h,mat,l===undefined?h:h);if(h<=l)return;if(r.lop.length&&r.hp===2){r.lop.forEach(q=>{const t=Math.min(q.t,h),b2=Math.max(q.b,l);if(t>b2)s.push(`<rect x="${a}" y="${Y(t)}" width="${b-a}" height="${Y(b2)-Y(t)}" fill="var(${MD[q.loai]})"/>`)});const m=Math.min(...r.lop.map(q=>q.b));if(m>l)s.push(`<rect x="${a}" y="${Y(Math.min(m,h))}" width="${b-a}" height="${Y(l)-Y(Math.min(m,h))}" fill="var(--s6)" opacity=".5"/>`)}else s.push(`<rect x="${a}" y="${Y(h)}" width="${b-a}" height="${Y(l)-Y(h)}" fill="var(--s4)"/>`)};
 if(d.mn>mat)[[tr,X0],[X1,W-ph]].forEach(([a,b])=>s.push(`<rect x="${a}" y="${Y(d.mn)}" width="${b-a}" height="${Y(mat)-Y(d.mn)}" fill="var(--wat)" opacity=".28"/>`));
 dat(tr,X0,mat,day);dat(X1,W-ph,mat,day);const m0=mat;dat(X0,X1,Math.min(z0,m0),day);
 [[tr,X0],[X1,W-ph]].forEach(([a,b])=>s.push(`<path d="M${a} ${Y(d.mn)}H${b}" stroke="var(--wat)" stroke-width="2" stroke-dasharray="${d.mn>mat?'':'6 4'}"/>`));
 // cọc
 const nc=Math.max(2,Math.min(5,Math.round(Math.sqrt(d.n*r.L/r.B)))),rong=Math.max(7,Math.min(hw/(nc*2),d.D/r.L*hw)),zm=has(d.Lp)?d.zb-d.Lp:null,duoi=zm!==null&&zm>day+.3?zm:day;
 for(let i=0;i<nc;i++){const cx=X0+hw*(i+.5)/nc;s.push(`<rect x="${cx-rong/2}" y="${Y(d.zb+.25)}" width="${rong}" height="${Y(duoi)-Y(d.zb+.25)}" fill="var(--be)" stroke="var(--soilink)" stroke-width=".8"/>`);s.push(`<!--${i}-->`)}
 // bịt đáy, chừa cọc
 for(let i=0;i<=nc;i++){const a=i?X0+hw*(i-.5)/nc+rong/2:X0,b=i<nc?X0+hw*(i+.5)/nc-rong/2:X1;s.push(`<rect x="${a}" y="${Y(d.zb)}" width="${b-a}" height="${Y(z0)-Y(d.zb)}" fill="var(--th)"/>`)}
 // bệ (nét đứt)
 const hb=Math.min(2.2,Math.max(.8,(tren-d.zb)*.3));s.push(`<rect x="${X0+hw*.1}" y="${Y(d.zb+hb)}" width="${hw*.8}" height="${Y(d.zb)-Y(d.zb+hb)}" fill="none" stroke="var(--mute)" stroke-dasharray="5 4"/><text x="${(X0+X1)/2}" y="${(Y(d.zb+hb)+Y(d.zb+.25))/2+4}" text-anchor="middle" fill="var(--mute)">bệ móng</text>`);
 // cọc ván
 const zt=r.dc?+d.zt:tren-.4,zc=r.dc?r.zc:z0-1.8;[X0,X1].forEach(a=>s.push(`<path d="M${a} ${Y(zt)}V${Y(zc)}" stroke="var(--ink)" stroke-width="4"${r.dc?'':' stroke-dasharray="10 4"'}/>`));
 s.push(`<path d="M${X0} ${Y(d.mn-.5)}H${X1}" stroke="var(--ink)" stroke-width="3"/>`);
 // mũi tên
 const mt=(a,y1,y2,c,k=2.4)=>{const g=y2>y1?-7:7;return `<path d="M${a} ${y1}V${y2}M${a-5} ${y2+g}L${a} ${y2}L${a+5} ${y2+g}" stroke="var(${c})" stroke-width="${k}" fill="none" stroke-linejoin="round"/>`};
 const yu=Y(z0),al=Math.min(40,(H-pad-yu)*.62);for(let i=0;i<=nc;i++){const cx=X0+hw*i/nc,q=i===0?cx+hw/nc*.22:i===nc?cx-hw/nc*.22:cx;s.push(mt(q,yu+al,yu+3,'--acc',3))}
 const nU=`U = ${f(r.U/u,0)} ${dv}`,wu=nU.length*7.6+12;s.push(`<rect x="${(X0+X1)/2-wu/2}" y="${yu+al+3}" width="${wu}" height="21" rx="3" fill="var(--bg)"/><text x="${(X0+X1)/2}" y="${yu+al+18}" text-anchor="middle" font-weight="700" fill="var(--acc)">${nU}</text>`);
 // cao độ trái
 let cuoi=-99;const nh=[[d.mn,'mực nước','--wat'],[d.zb,'đáy bệ','--ink'],[z0,'đáy BTBĐ','--ink']];if(r.dc)nh.push([r.zc,'mũi cọc ván','--ink']);if(zm!==null&&zm>day+.3)nh.push([zm,'mũi cọc','--ink']);if(zg!==null&&Math.abs(zg-d.mn)>.01)nh.push([zg,'mặt đất','--ink']);
 nh.sort((a,b)=>b[0]-a[0]).forEach(([z,t,c])=>{const y=Y(z),yy=Math.min(H-14,Math.max(y,cuoi+32,14));cuoi=yy;s.push(`<path d="M${tr-2} ${y}L${tr-8} ${yy}H${tr-12}" stroke="var(${c})" fill="none"/><text x="${tr-14}" y="${yy}" text-anchor="end" fill="var(${c})" font-weight="600">${(z>0?'+':'')+f(z,2)}</text><text x="${tr-14}" y="${yy+13}" text-anchor="end" font-size="11.5" fill="var(--mute)">${t}</text>`)});
 // phải: kích thước H, x
 const xr=W-ph+10;s.push(`<path d="M${xr} ${Y(d.mn)}V${Y(z0)}M${xr-4} ${Y(d.mn)}h8M${xr-4} ${Y(z0)}h8" stroke="var(--ink)"/><text x="${xr+8}" y="${(Y(d.mn)+Y(d.zb))/2}" fill="var(--ink)">H = ${f(r.H,2)}</text><path d="M${xr-4} ${Y(d.zb)}h8" stroke="var(--ink)"/><text x="${xr+8}" y="${(Y(d.zb)+Y(z0))/2+6}" fill="var(--acc)" font-weight="700" font-size="17">x = ${f(x,2)}</text>`);
 s.push(`<text x="${(X0+X1)/2}" y="${Y(d.mn-.5)-7}" text-anchor="middle" fill="var(--mute)" font-size="12">${hw>210?'hố ':''}${f(r.L,hw>210?2:1)} × ${f(r.B,hw>210?2:1)} m${hw>210?', đã hút nước':''}</text>`);
 if(zm!==null&&zm<=day+.3)s.push(`<text x="${xr}" y="${H-24}" fill="var(--mute)" font-size="12">mũi cọc</text><text x="${xr}" y="${H-9}" fill="var(--mute)" font-size="12">${f(zm,2)} ↓</text>`);
 return xong(s.join(''),W,H,p,'Mặt cắt hố móng và lớp bê tông bịt đáy')}
function duong(r,W,H,p){const D=r.do,xm=Math.min(D[D.length-1].x,Math.max(3,Math.ceil((Math.max(r.xr||0,r.x)+1.2)*2)/2)),Q=D.filter(q=>q.x<=xm+1e-9),ym=Math.max(r.K*1.25,Math.max(...Q.map(q=>q.FS)))*1.06,x0=D[0].x,X=v=>44+(v-x0)/(xm-x0)*(W-60),Y=v=>H-40-v/ym*(H-58),s=[];
 const b=ym>3?1:ym>1.6?.5:.25;for(let v=0;v<=ym;v+=b)s.push(`<path d="M44 ${Y(v)}H${W-16}" stroke="var(--line)"/><text x="38" y="${Y(v)+4}" text-anchor="end" fill="var(--mute)">${f(v,b<.5?2:1)}</text>`);
 const bx=xm-x0>5?1:.5;for(let v=Math.ceil(x0/bx)*bx;v<=xm+1e-9;v+=bx)s.push(`<text x="${X(v)}" y="${H-22}" text-anchor="middle" fill="var(--mute)">${f(v,1)}</text>`);
 s.push(`<text x="${W-16}" y="${H-5}" text-anchor="end" fill="var(--mute)">chiều dày x (m)</text><path d="M44 ${Y(r.K)}H${W-16}" stroke="var(--acc)" stroke-width="2" stroke-dasharray="7 4"/><text x="${50}" y="${Y(r.K)-6}" fill="var(--acc)" font-weight="600">yêu cầu ${f(r.K,2)}</text>`);
 s.push(`<path d="M${Q.map(q=>X(q.x).toFixed(1)+' '+Y(q.FS).toFixed(1)).join('L')}" fill="none" stroke="var(--ink)" stroke-width="2.6"/>`);
 if(r.x>=x0&&r.x<=xm){const cx=X(r.x),cy=Y(r.FS),t=cx>W-190;s.push(`<circle cx="${cx}" cy="${cy}" r="6" fill="var(${r.ok1?'--ok':'--acc'})" stroke="var(--bg)" stroke-width="2"/><text x="${t?W-18:cx+12}" y="${cy+(t?46:26)}" text-anchor="${t?'end':'start'}" font-weight="700" fill="var(--ink)">x = ${f(r.x,2)}; hệ số ${f(r.FS,2)}</text>`)}
 return xong(s.join(''),W,H,p,'Hệ số an toàn đẩy nổi theo chiều dày')}
root.FIG={e,f,hinh,duong};
})(typeof window!=='undefined'?window:globalThis);
