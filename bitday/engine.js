/* Bộ tính chiều dày bê tông bịt đáy. Đơn vị trong máy: m, kN, kPa, MPa. */
(function(root){
const has=v=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(+v),pi=Math.PI,{min,max,abs,sqrt}=Math;
const LOAI={1:'Đất dính',2:'Cát sạch',3:'Cát lẫn bụi',4:'Sỏi, cuội',5:'Nhập qs',6:'Bỏ qua'};
const PP={1:{ten:'Hệ số n = m = 0,9',nguon:'Bảng tính nội bộ, mẫu 1',n:.9,m:.9,b:1,dd:0,net:1,K:1,xm:1,cl:0},
2:{ten:'MnDOT, FS ≥ 1,2',nguon:'MnDOT LRFD Bridge Design Manual, mục 10.4.2',n:1,m:1,b:1,dd:.6,net:1,K:1.2,xm:.91,cl:1},
3:{ten:'Triết giảm áp lực nước β = 0,9',nguon:'Bảng tính nội bộ, mẫu 2',n:.9,m:.9,b:.9,dd:0,net:0,K:1,xm:1,cl:0},
4:{ten:'Tự khai báo hệ số',nguon:'Người tính khai báo'}};
const DINH={1:[20,14],2:[40,30],3:[47.88,47.88]},KHOANG={tp:[20,69],ts:[14,48]};
const L=(ten,loai,day,ga,o)=>Object.assign({ten,loai,day,ga,Su:'',N:'',qs:''},o||{});
const base=()=>({v:1,duAn:'',hangMuc:'',nguoiTinh:'',nguoiKT:'',dv:1,met:2,c4:{n:1,m:1,b:1,dd:.6,net:1,K:1.2,xm:1,cl:1},
mn:'',zb:'',pit:1,la:'',lb:'',ba:'',bb:'',ho:1,gam:23.2,fcm:1,fc:20,mac:250,bond:3,tp:47.88,ts:47.88,n:'',D:'',
lim:0,emb:1,sc:1.5,Ls:'',zt:'',w:'',zg:'',fso:7.18,kcv:1,xm:2,x:'',st:.05,
pull:1,Lp:'',fpi:7.18,ga:'',gb:'',zlk:'',layers:[L('',1,'',18)],
bc:1,sp:1,ls:'',cm:.125,ph:1,kf:.45,gw:10,gc:24,gs:6.28,te:1.5,be:1,phc:.35,phs:.45,phq:.4});
const MAU={
 vd1:{ten:'Ví dụ 1: trụ có đủ cọc ván (chiều dài cọc, địa chất giả định)',f:()=>Object.assign(base(),{duAn:'Ví dụ minh họa',hangMuc:'Trụ 1',mn:.9,zb:-6.381,la:14,lb:14,n:8,D:1.5,Ls:18,zt:1.6,w:1.9025,zg:.9,Lp:30,zlk:.9,layers:[L('Bùn sét',1,7,16,{Su:12}),L('Sét pha dẻo mềm',1,8,18,{Su:35}),L('Cát hạt trung chặt vừa',2,12,19.5,{N:22}),L('Cát lẫn bụi, chặt',3,14,20,{N:35})]})},
 vd2:{ten:'Ví dụ 2: trụ có hố móng lớn (chưa có cọc ván, chiều dài cọc)',f:()=>Object.assign(base(),{duAn:'Ví dụ minh họa',hangMuc:'Trụ 2',dv:2,mn:.7,zb:-6,la:25.2,lb:45.6,gam:23.5,fcm:2,mac:250,bond:4,tp:60,ts:40,n:24,D:2.1})}};
const BB={mn:'cao độ mực nước thi công',zb:'cao độ đáy bệ',gam:'trọng lượng riêng bê tông',n:'số cọc',D:'đường kính cọc'};
const thieu=d=>{const q=Object.keys(BB).filter(k=>!has(d[k])).map(k=>BB[k]);
 (+d.pit===2?[['ba','kích thước bệ dọc cầu'],['bb','kích thước bệ ngang cầu'],['ho','khoảng hở']]:[['la','kích thước hố dọc cầu'],['lb','kích thước hố ngang cầu']]).forEach(([k,t])=>{if(!has(d[k])||!(+d[k]>0||k==='ho'))q.push(t)});
 if(!has(+d.fcm===2?d.mac:d.fc))q.push('cường độ bê tông');if(+d.bond===4&&(!has(d.tp)||!has(d.ts)))q.push('lực dính');if(+d.xm===1&&!(+d.x>0))q.push('chiều dày x');return q};
const lop=d=>{let z=+d.zlk;if(!has(d.zlk))return [];const A=[];for(const l of d.layers){if(!(+l.day>0))continue;A.push({...l,loai:+l.loai,t:z,b:z-l.day});z-=+l.day}
 const giao=(t,b,h,l)=>max(0,min(t,h)-max(b,l));
 A.forEach(l=>{l.zm=(l.t+l.b)/2;l.sv=A.reduce((s,q)=>s+(has(q.ga)&&+q.ga>0?(q.ga-d.gw)*giao(q.t,q.b,+d.zb,l.zm):0),0);l.he='';l.q=0;l.phi=0;const s=max(l.sv,1);
  if(l.loai===1){l.phi=d.phc;if(has(l.Su)){const r=l.Su/101;l.he=r<=1.5?.55:.55-.1*(min(r,2.5)-1.5);l.q=l.he*l.Su}}
  else if(l.loai<=4){l.phi=d.phs;if(+l.N>0){const p=(27.5+9.2*Math.log10(max(1,min(2,.77*Math.log10(1915/s))*l.N)))*pi/180,sp=101*(l.loai===4?.15*l.N:.47*l.N**(l.loai===3?.8:.6));l.he=min((1-Math.sin(p))*(sp/s)**Math.sin(p),Math.tan(pi/4+p/2)**2)*Math.tan(p);l.q=l.he*l.sv}}
  else if(l.loai===5){l.phi=d.phq;l.q=+l.qs||0}
  l.fq=l.phi*l.q});return A};
const giao=(l,h,b)=>max(0,min(l.t,h)-max(l.b,b));
function run(d0){const d={...d0},T=thieu(d);for(const k in d)if(typeof d[k]==='string'&&has(d[k])&&!['duAn','hangMuc','nguoiTinh','nguoiKT'].includes(k))d[k]=+d[k];if(T.length)return {thieu:T};
 const c=d.met===4?{...PP[4],...Object.fromEntries(Object.entries(d.c4).map(([k,v])=>[k,+v]))}:PP[d.met],r={c,d};
 r.L=d.pit===2?+d.ba+2*d.ho:+d.la;r.B=d.pit===2?+d.bb+2*d.ho:+d.lb;r.A=r.L*r.B;r.a1=pi*d.D**2/4;r.F=r.A-d.n*r.a1;r.Fu=c.net?r.F:r.A;r.Cp=d.n*pi*d.D;r.P0=2*(r.L+r.B);r.Cs=(has(d.kcv)?d.kcv:1)*r.P0;r.h0=d.mn-d.zb;r.g=+d.gam;
 r.fc=d.fcm===2?.08*d.mac:+d.fc;[r.tp,r.ts]=DINH[d.bond]||[+d.tp,+d.ts];
 if(!(r.F>0))return {sai:1,thieu:['diện tích hố lớn hơn diện tích cọc (kiểm tra kích thước hố, số cọc, đường kính)']};if(!(r.h0>0))return {sai:1,thieu:['mực nước phải cao hơn đáy bệ']};
 r.hc=d.lim===0?c.cl:d.lim===1?1:0;r.dc=['Ls','zt','w','fso'].every(k=>has(d[k]))&&(d.emb===1||has(d.zg))?1:0;
 r.zc=r.dc?d.zt-d.Ls:0;r.Wc=r.dc?d.Ls*d.w*r.P0:0;r.fs=r.dc?+d.fso:0;
 r.lop=lop(d);r.hp=d.pull;r.zm=has(d.Lp)?d.zb-d.Lp:null;
 r.dp=d.Lp>0&&(r.hp===2?r.lop.reduce((s,l)=>s+giao(l,d.zb,r.zm),0)>=d.Lp-.01&&r.lop.every(l=>giao(l,d.zb,r.zm)<=.001||l.loai===6||l.q>0):has(d.fpi))?1:0;
 r.hg=has(d.ga)&&has(d.gb)&&d.ga>0&&d.gb>0?1:0;r.Wp=r.hp&&r.dp?d.n*r.a1*(c.n*d.gc*d.Lp-d.gw*(r.h0+d.Lp)):0;
 r.l=d.sp===2?sqrt(r.A/d.n):d.sp===3&&d.ls>0?+d.ls:min(r.L,r.B);r.Rk=d.ph*d.kf*sqrt(r.fc);r.K=c.K;
 const tai=x=>{const q={x};q.H=r.h0+x;q.U=c.b*d.gw*q.H*r.Fu;q.W=c.n*r.g*r.F*x;q.C1=r.Cs*r.ts*max(0,x-c.dd);q.Le=r.dc?(d.emb===1?max(0,d.zb-x-r.zc):max(0,d.zg-d.sc-r.zc)):0;q.C2=r.Wc+q.Le*r.Cs*r.fs;q.Rs=r.hc&&r.dc?min(q.C1,q.C2):q.C1;
  q.P1=r.Cp*r.tp*x;q.sq=0;q.Q1=0;q.Q2=0;q.P2=0;q.Rp=q.P1;
  if(r.hp&&r.dp){q.sq=r.hp===2?r.lop.reduce((s,l)=>s+l.fq*giao(l,d.zb-x-d.te,r.zm+d.be*d.D),0):max(0,d.Lp-x)*d.fpi;q.Q1=r.Cp*q.sq;if(r.hg)q.Q2=2*(+d.ga+ +d.gb)*q.sq+max(0,d.ga*d.gb-d.n*r.a1)*max(0,d.Lp-x)*d.gs;q.P2=max(0,(r.hg?min(q.Q1,q.Q2):q.Q1)+r.Wp);q.Rp=min(q.P1,q.P2)}
  q.R=c.m*(q.W+q.Rs+q.Rp);q.FS=q.R/q.U;q.p=d.gw*q.H-r.g*x;q.M=d.cm*abs(q.p)*r.l**2;q.s=6*q.M/x**2/1000;
  q.ok1=q.FS>=c.K-1e-6;q.ok2=!d.bc||q.s<=r.Rk+1e-6;q.ok3=x>=c.xm-1e-6;q.ok=q.ok1&&q.ok2&&q.ok3;return q};
 r.tai=tai;r.st=d.st>0?d.st:.05;r.do=[];for(let i=10;i<170;i++)r.do.push(tai(+(r.st*i).toFixed(6)));const z=r.do.find(q=>q.ok);r.xr=z?z.x:null;
 Object.assign(r,d.xm===2?z||r.do[r.do.length-1]:tai(+d.x));
 r.t1=r.P1/d.n;r.t2=max(0,c.K*r.U/c.m-r.W-r.Rs)/d.n;r.t3=r.hp&&r.dp?r.P2/d.n:null;
 r.tL=has(d.fpi)&&d.fpi>0?((r.tp+ +d.fpi)*pi*d.D*r.x+d.gw*r.a1*r.h0)/(d.fpi*pi*d.D+(c.n*d.gc-d.gw)*r.a1):null;
 r.kn=!r.hp?null:!r.dp?'thieu':r.t2<=min(r.t1,r.t3)+.001;
 r.gt=[];if(r.hc&&!r.dc)r.gt.push('cọc ván thép');if(r.hp&&!r.dp)r.gt.push(r.hp===2?'chiều dài cọc và địa chất đến mũi cọc':'chiều dài cọc');
 r.dat=r.ok&&r.kn!==false;r.kl=!r.dat?'KHÔNG ĐẠT':r.gt.length?'TẠM ĐẠT':'ĐẠT';
 const f=(v,n)=>v.toFixed(n).replace('.',','),w=r.cb=[];
 if(r.xr===null)w.push('Không tìm được chiều dày thỏa điều kiện trong phạm vi dò. Xem lại số cọc, chiều dài cọc, cọc ván hoặc hạ mực nước thi công.');
 [['tp','cọc bê tông'],['ts','cọc ván thép']].forEach(([k,t])=>{const [a,b]=KHOANG[k];if(r[k]>b+.01)w.push(`Lực dính bê tông bịt đáy với ${t} ${f(r[k],1)} kPa cao hơn khoảng tham khảo ${a} đến ${b} kPa. Cần có thí nghiệm hoặc nguồn viện dẫn.`);if(r[k]<a-.3)w.push(`Lực dính bê tông bịt đáy với ${t} ${f(r[k],1)} kPa thấp hơn khoảng tham khảo ${a} đến ${b} kPa.`)});
 if(r.gt.length)w.push(`Kết luận mới là tạm tính vì còn thiếu số liệu ${r.gt.join(', ')}. Chiều dày cần thiết có thể tăng khi nhập đủ.`);
 if(!r.hp)w.push('Chưa xét nhổ cọc. Lực dính truyền sang cọc làm cọc chịu kéo, cần kiểm toán riêng.');
 if(r.hp&&r.dp&&r.P2<r.P1)w.push('Sức chống nhổ của cọc nhỏ hơn lực dính, nên sức chống nhổ khống chế phần giữ của cọc.');
 if(r.hp&&r.dp&&!r.hg)w.push('Chưa xét phá hoại nhổ cả nhóm vì chưa nhập kích thước phủ bì nhóm cọc.');
 if(r.dc&&r.zc>=d.zb-r.x)w.push('Mũi cọc ván cao hơn đáy lớp bịt đáy. Kiểm tra lại cao độ và chiều dài cọc ván.');
 if(r.hp===2&&r.lop.some(l=>l.loai===1&&l.Su>252.5))w.push('Có lớp đất dính Su lớn hơn 2,5pa. Nên khai báo là "Nhập qs" theo phương pháp cho IGM.');
 if(d.bc&&d.ph>=1&&r.s>.6*r.Rk)w.push('Ứng suất kéo uốn đã lớn hơn 60% giới hạn trong khi hệ số φ đang lấy 1,0. Cân nhắc giảm φ cho bê tông không cốt thép.');
 if(d.met===3)w.push('β = 0,9 làm giảm áp lực nước 10%. Chỉ dùng khi có căn cứ về đất nền ít thấm.');
 return r}
/* giải trình các chỗ nằm ngoài TCVN: [vị trí, TCVN, trị dùng, lý do và căn cứ]; chỉ in dòng có dùng */
const giaiTrinh=r=>{const d=r.d,f=(v,n=2)=>(+v).toFixed(n).replace('.',','),A=[];
 A.push(['Kiểm toán đẩy nổi, K = '+f(r.c.K),'TCVN 11823 không có bài toán lớp bịt đáy',r.c.ten,d.met===2?'Tham khảo MnDOT LRFD Bridge Design Manual, mục 10.4.2. Chưa đối chiếu TCVN 11815:2017.':d.met===4?'Hệ số do người tính đặt, cần ghi nguồn.':'Theo '+r.c.nguon+' đang dùng tại đơn vị, chưa có số điều tiêu chuẩn. Chưa đối chiếu TCVN 11815:2017.']);
 A.push(['Lực dính bê tông bịt đáy với cọc và cọc ván','Không quy định',`τp = ${f(r.tp)}; τs = ${f(r.ts)} kPa`,d.bond===3?'Tham khảo MnDOT mục 10.4.2: 1,0 kip/ft² = 47,88 kPa.':'Giới hạn do người tính đặt; khoảng tham khảo cọc 20 đến 69 kPa, cọc ván 14 đến 48 kPa.']);
 if(r.hc&&r.dc)A.push(['Ma sát đất với cọc ván','Không quy định cho trường hợp này',`fs = ${f(r.fs)} kPa`,Math.abs(r.fs-7.18)<.03?'Tham khảo MnDOT mục 10.4.2: 0,150 kip/ft² = 7,18 kPa.':'Trị số do người tính đặt.']);
 if(d.bc)A.push(['Giới hạn kéo khi uốn bê tông không cốt thép','Không quy định riêng cho lớp bịt đáy',`${f(d.ph)}·${f(d.kf)}·√f'c = ${f(r.Rk)} MPa`,'Hệ số lấy theo bảng tính AASHTO của đơn vị, chưa xác định được số điều gốc.']);
 if(r.hp===1&&r.dp)A.push(['Ma sát đất với cọc, trị số chung','Điều 8.3.5, TCVN 11823-10:2017 tính theo từng lớp đất',`fd = ${f(d.fpi)} kPa`,(Math.abs(d.fpi-7.18)<.03?'Tham khảo MnDOT mục 10.4.2: 0,150 kip/ft² = 7,18 kPa. ':'Trị số do người tính đặt. ')+'Dùng khi tính sơ bộ; có địa chất thì chọn tính theo lớp đất.']);
 if(r.hp===2&&r.dp)A.push(['Đoạn bỏ ma sát ở mũi cọc','Không yêu cầu khi tính nhổ',`${f(d.be,1)}·D`,'Do người lập app đặt. Làm giảm sức chống nhổ nên thiên về an toàn.'],['Ứng suất σ′v khi tính nhổ','Tính theo trạng thái đất tại chỗ','Tính từ đáy bệ trở xuống','Đất phía trên đã đào. Trị số nhỏ hơn khi kể cả lớp đất đã đào nên thiên về an toàn.']);
 return A};
/* mở tệp của app Tính cọc khoan nhồi */
function tuCoc(m,d){const x={...d,v:1,duAn:m.duAn||'',hangMuc:m.hangMuc||'',nguoiTinh:m.nguoiTinh||'',nguoiKT:m.nguoiKT||'',zb:m.Zbe,D:m.D,n:m.n,zlk:m.Zlk,pull:2,gc:m.gc||24};
 const C=(m.coc||[]).filter(p=>has(p.x)&&has(p.y));if(m.tai&&+m.tai.cach===2&&C.length>1){const X=C.map(p=>+p.x),Y=C.map(p=>+p.y);x.n=C.length;x.ga=+(max(...X)-min(...X)+ +m.D).toFixed(3);x.gb=+(max(...Y)-min(...Y)+ +m.D).toFixed(3)}
 if(+m.cachMui===1&&has(m.Zmui))x.Lp=+(m.Zbe-m.Zmui).toFixed(3);else if(+m.cachMui===3&&has(m.Lc))x.Lp=+m.Lc;else if(has(m.Zmui))x.Lp=+(m.Zbe-m.Zmui).toFixed(3);
 let z=0;const er=(+m.ER||60)/60;x.layers=m.layers.filter(l=>+l.day>0).map(l=>{const a=z,b=z+ +l.day;z=b;const t=+l.loai,S=(m.spt||[]).filter(p=>has(p.n)&&+p.z>a&&+p.z<=b).map(p=>min(50,(+p.x>0?p.n*30/p.x:+p.n)*er)),N=has(l.N)?+l.N:S.length?+(S.reduce((u,v)=>u+v,0)/S.length).toFixed(1):'';
  const lo=t===2?1:t===1?(l.dat==='soi'?4:l.dat==='bui'?3:2):t===4?3:5;return L([l.ten,l.mota].filter(Boolean).join('. '),lo,+l.day,+l.ga,{Su:t===2?(has(l.Su)?+l.Su:N!==''?+((+m.kSu||6)*N).toFixed(1):''):'',N:lo>=2&&lo<=4?N:''})});return x}
root.BT={has,LOAI,PP,DINH,KHOANG,LOP:L,base,MAU,run,lop,tuCoc,giao,giaiTrinh};
})(typeof window!=='undefined'?window:globalThis);
