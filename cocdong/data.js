/* số liệu mặc định và số liệu mẫu */
(function(root){
const T=(ten,loai,day,ga,o)=>Object.assign({ten,mota:'',loai,dat:loai===1?'tho':'',day,ga,Su:'',N:'',m:'',qu:'',RQD:'',khe:'',cach:'',al:'',hs:'',Es:'',Cce:'',Cre:'',sp:'',phiF:'',alD:'',be:''},o||{});
const spt=(z0,s)=>s.map((n,i)=>Array.isArray(n)?{z:z0+2*i,n:n[0],x:n[1]}:{z:z0+2*i,n,x:''});
/* v 1: cùng định dạng phần địa chất, tải trọng với app Tính cọc khoan nhồi */
const base=()=>({v:1,duAn:'',hangMuc:'',loKhoan:'',nguoiTinh:'',nguoiKT:'',ngay:'',Zlk:4.54,Zdat:4.54,Zbe:3,Znuoc:3,ER:60,kSu:6,hsTT:1,pa:101,gw:9.81,cpt:[],
kieu:1,D:.4,t:'',ho:1,anMon:'',dongKho:1,fc:35,gc:24.53,fy:400,nThanh:12,dThanh:22,dDai:8,bDai:150,fyDai:240,lop:50,sce:'',fpu:'',mtAn:2,
loaiKC:2,xien1:'',xetManh:1,Kmanh:'',betaD:'',sauNgam:'',Mcr:'',tk:[],tkN:[],s:1.2,n:20,nHang:4,tiepXuc:1,setMat:2,cachMui:3,Lc:23.4,Zmui:-20.4,Nns:'',
ppSet:1,ppCat:1,ctSet:1,phiCach:1,Ks:'',kiemSoat:1,nhoTT:1,muiDa:1,sv:'',td:'',keMui:1,Zneg:'',DD:'',SuKhoi:'',Zkhoi:'',keTren:2,cachN:1,buoc:1,cachW:1,gaDC:1.25,Nmui:'',
phi:root.PILE.PHI0.map(r=>r.slice()),
kEI:1,Pm:'',kDoc:'',nguonM:1,noiLuc:[],yMax:38,sMax:50,SVtt:'',
Wr:35,hb:2,hsBua:'',vlDem:1,tDem:200,hDau:'',Rn:'',sNen:'',sKeo:'',eDo:'',cDo:'',Nbmax:10,loaiBua:1,QT:77,qMu:8,qDan:'',ef:'',Ptk:'',kDat:'',Fs:3,keHd:2,ePh:'',C1:'',C2:'',C3:'',
doan:'12-12',a2:.207,a1:.293,kDong:1.5,mnA:76.8,mnFy:245,mnH:340,hw:10,Lw:1600,Fexx:420,mauSo:1,
layers:[T('kQ',2,.7,16),T('2b',2,2.6,16),T('3',1,3.7,18.5),T('4',1,28.7,18.5),T('7',1,1.3,18.5),T('7',1,5.7,18.5),T('8',1,7.3,18.5)],
spt:spt(2,[6,7,7,12,13,13,8,9,10,16,19,21,22,22,18,20,23,75,75,75,75,62,67,74,75]),
tai:{cach:2,goc:1,lx:5.7,ly:4.6,hang:'5-5-5-5',kh:'1,2',kc:'1,2',xh:'',xn:'',c1:[0,1,2].map(()=>({Nmax:'',Nmin:'',SV:'',SVmin:'',H:'',M:''})),
 th:[{ten:'Cường độ I',tt:1,V:9000,Hx:300,Hy:120,Mx:900,My:1500},{ten:'Đặc biệt (động đất)',tt:2,V:7200,Hx:600,Hy:400,Mx:1500,My:2400},{ten:'Sử dụng I',tt:3,V:7000,Hx:220,Hy:90,Mx:700,My:1100}]},
coc:[1.8,.6,-.6,-1.8].flatMap(y=>[-2.4,-1.2,0,1.2,2.4].map(x=>({x,y})))});
const mau={
 goc:{ten:'Cọc vuông 40×40, địa chất như app cọc khoan nhồi (tải giả định)',f:()=>base()},
 phc:{ten:'Cọc ly tâm D600 trong sét và cát (số liệu giả định)',f:()=>{const d=Object.assign(base(),{hangMuc:'',loKhoan:'',kieu:3,D:.6,t:100,ho:1,fc:80,sce:7.85,Mcr:245.2,fpu:1420,nThanh:24,dThanh:9,dDai:5,bDai:100,fyDai:490,lop:'',s:1.8,n:12,nHang:3,Lc:28,Zbe:2,Zlk:3,Zdat:3,Znuoc:1.5,Wr:80,hb:2,QT:180,qMu:15,doan:'14-14',mnA:'',mnFy:'',mnH:'',hw:12,Lw:1840,
  layers:[T('1',2,9,16.5,{Su:18,mota:'Sét chảy dẻo',Cce:.18,Cre:.03}),T('2',2,8,18.6,{Su:55,mota:'Sét dẻo cứng',Cce:.1,Cre:.02}),T('3',1,22,19,{dat:'min',mota:'Cát hạt mịn, chặt vừa'})],
  spt:spt(2,[2,2,3,3,8,9,11,12,18,21,24,26,28,31,33,35,36,38,40]),
  tai:Object.assign(base().tai,{lx:6.8,ly:5,hang:'4-4-4',kh:'1,8',kc:'1,8',th:[{ten:'Cường độ I',tt:1,V:13000,Hx:400,Hy:160,Mx:1500,My:2600},{ten:'Đặc biệt (động đất)',tt:2,V:10000,Hx:900,Hy:600,Mx:2600,My:4200},{ten:'Sử dụng I',tt:3,V:9600,Hx:280,Hy:120,Mx:1100,My:1900}]}),
  coc:[1.8,0,-1.8].flatMap(y=>[-2.7,-.9,.9,2.7].map(x=>({x,y})))});root.PILE.hanPHC(d);return d}},
 mox:{ten:'Mố, hai hàng cọc phía sông xiên 6:1 (tải giả định)',f:()=>{const d=Object.assign(base(),{loaiKC:1});Object.assign(d.tai,{hang:'5-5-5-5',xh:'6-6-0-0',th:[{ten:'Cường độ I',tt:1,V:9000,Hx:60,Hy:900,Mx:1800,My:300},{ten:'Đặc biệt (động đất)',tt:2,V:7200,Hx:400,Hy:1100,Mx:2300,My:900},{ten:'Sử dụng I',tt:3,V:7000,Hx:40,Hy:600,Mx:1200,My:200}]});root.PILE.ganXien(d);return d}},
 trux:{ten:'Trụ, cọc xiên 4 hướng 6:1 (tải giả định)',f:()=>{const d=base();Object.assign(d.tai,{xh:'6-0-0-6',xn:'6'});root.PILE.ganXien(d);return d}},
 ke400:{ten:'Kè ven sông, cọc PHC D400 loại C, L = 22 m (M, V, H tham khảo)',f:()=>{const d=Object.assign(base(),{mauSo:'',nguonM:2,hangMuc:'Kè ven sông',loKhoan:'LK1',kieu:3,D:.4,t:75,ho:1,fc:60,gc:24.5,ER:80,Zlk:3.87,Zdat:1,Zbe:3.47,Znuoc:3.47,Lc:21.85,Zmui:-18.38,
  s:2.1,n:1,nHang:1,ppSet:1,ppCat:2,ctSet:2,sce:9.81,Mcr:88.3,fpu:1420,nThanh:10,dThanh:10.7,dDai:4,bDai:100,fyDai:490,lop:'',Wr:35,hb:2.5,QT:80,qMu:5,loaiBua:1,Ptk:356.6,kDat:1.4,doan:'11-11',mnA:'',mnFy:'',mnH:'',hw:10,Lw:1260,
  layers:[T('dd',2,5.5,19.21,{Su:40,alD:.516,mota:'Đất đắp, sét ít dẻo'}),T('2a',2,2,18.38,{Su:30,alD:.564,mota:'Sét, N = 5'}),T('2a',2,2,18.38,{Su:60,alD:.441,mota:'Sét, N = 11'}),T('2a',2,2,18.38,{Su:20,alD:.608,mota:'Sét, N = 4'}),T('4',1,2.2,19.17,{N:18.27,mota:'Cát, N = 13,7 (N60 = 18,3 với ER 80%)'}),
   T('5a',2,1.8,19.48,{Su:60,alD:.441,mota:'Sét, N = 11,75'}),T('5a',2,2,19.48,{Su:150,alD:.321,mota:'Sét, N nội suy 30, trị đo trong đoạn là 12'}),T('5b',2,2,19.87,{Su:190,alD:.289,mota:'Sét, N = 38,25'}),T('5b',2,6.5,19.87,{Su:200,alD:.279,mota:'Sét, N = 39, cần đối chiếu hình trụ lỗ khoan'})],
  spt:spt(2,[10,13,5,11,4,29,11,12,36,39,39,39,39]),coc:[]});
  d.tai=Object.assign(d.tai,{cach:1,th:[],hang:'',kh:'',kc:'',lx:'',ly:''});d.tai.c1[0]=Object.assign({},d.tai.c1[0],{Nmax:240,SV:240});root.PILE.hanPHC(d);root.PILE.dongBo(d);root.PILE.thamKhao(d);return d}},
 kenhom:{ten:'Kè ven sông, nhóm 22 cọc PHC D400, hàng phía sông xiên 6:1 (sơ đồ cọc và tải giả định)',f:()=>{const b=mau.ke400.f(),d=Object.assign(b,{mauSo:1,loaiKC:1,nguonM:1,noiLuc:[],n:22,nHang:2,s:1.6,tk:b.tk.filter(q=>q[0].startsWith('layers')),tkN:b.tkN.slice(0,1)});Object.assign(d.tai,{cach:2,goc:1,lx:22.2,ly:2.8,hang:'11-11',kh:'1,6',kc:'2,1',xh:'6-0',xn:'',c1:base().tai.c1,th:[{ten:'Cường độ I',tt:1,V:4850,Hx:0,Hy:380,Mx:480,My:0},{ten:'Đặc biệt (động đất)',tt:2,V:3900,Hx:150,Hy:480,Mx:640,My:300},{ten:'Sử dụng I',tt:3,V:3450,Hx:0,Hy:255,Mx:320,My:0}]});root.PILE.taoCoc(d);root.PILE.ganXien(d);root.PILE.thamKhao(d);return d}},
};
root.MAU=mau;root.LOP=T;root.BASE=base;
})(typeof window!=='undefined'?window:globalThis);
