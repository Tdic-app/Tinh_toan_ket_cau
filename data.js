(function(root){
const T=(ten,loai,day,ga,o)=>Object.assign({ten,mota:'',loai,dat:loai===1?'tho':'',day,ga,Su:'',N:'',m:'',qu:'',RQD:'',khe:'',cach:'',al:'',hs:'',Es:'',Cce:'',Cre:'',sp:''},o||{});
const spt=(z0,s)=>s.map((n,i)=>Array.isArray(n)?{z:z0+2*i,n:n[0],x:n[1]}:{z:z0+2*i,n,x:''});
const base=()=>({v:1,duAn:'',hangMuc:'',loKhoan:'',nguoiTinh:'',nguoiKT:'',ngay:'',
Zlk:4.54,Zdat:4.54,Zbe:4,Zmui:-35,Znuoc:4,D:1.2,s:3.6,n:8,nHang:2,tiepXuc:2,setMat:2,cachMui:3,lopMui:'',Lc:39,Nns:'',ngam:3,
apEta:2,dungDich:1,ER:60,kSu:6,m:.6,fc:30,gc:24.53,gw:9.81,fy:400,buoc:2,boDinh:1.5,keMui:1,cachW:1,muiKhoi:1,gaDC:1.25,sv:'',td:'',GSI:'',mi:'',Dd:0,tranRoi:190,svMin:43,tranMui:3,phirc:30,Nmui:'',Zcat:'',giamD:2,Zneg:'',DD:'',SuKhoi:'',Zkhoi:'',motCoc:2,pa:101,keTren:2,cachN:1,thuTai:2,hsTT:1,
phi:root.PILE.PHI0.map(r=>r.slice()),
nThanh:20,dThanh:28,bo:1,hlt:'',ag:20,dDai:12,bDai:150,lop:75,fyDai:400,kEI:1,dauCoc:1,kDoc:'',nguonM:2,noiLuc:[],Pm:'',yMax:38,sMax:50,SVtt:'',
layers:[T('kQ',2,.7,16),T('2b',2,2.6,16),T('3',1,3.7,18.5),T('4',1,28.7,18.5),T('7',1,1.3,18.5),T('7',1,5.7,18.5),T('8',1,7.3,18.5)],
spt:spt(2,[6,7,7,12,13,13,8,9,10,16,19,21,22,22,18,20,23,75,75,75,75,62,67,74,75]),
tai:{cach:1,goc:1,lx:'',ly:'',hang:'',kh:'',kc:'',c1:[{Nmax:5740,Nmin:'',SV:34096,SVmin:'',H:'',M:''},{Nmax:6572.7,Nmin:'',SV:'',SVmin:'',H:'',M:''},{Nmax:'',Nmin:'',SV:'',SVmin:'',H:'',M:''}],
 th:[{ten:'Cường độ I',tt:1,V:42000,Hx:'',Hy:'',Mx:9000,My:14000}]},
coc:[[-3.6,1.8],[0,1.8],[3.6,1.8],[-3.6,-1.8],[0,-1.8],[3.6,-1.8]].map(a=>({x:a[0],y:a[1]}))});
const mau={
 goc:{ten:'Số liệu trong file Excel (07._SCT_coc)',f:()=>base()},
 igm:{ten:'Trụ trong IGM và đá (số liệu giả định)',f:()=>Object.assign(base(),{duAn:'Ví dụ minh họa',nguonM:1,hangMuc:'Trụ T3',loKhoan:'LK-03',Zlk:12,Zdat:9.5,Zbe:8,Zmui:-14,Lc:22,Znuoc:10,D:1.5,s:4.5,n:6,boDinh:1.5,nThanh:24,dThanh:32,
  layers:[T('1',2,4,17.5,{Su:35,mota:'Sét pha, dẻo mềm'}),T('2a',1,7,18.5,{dat:'min',mota:'Cát hạt mịn, chặt vừa'}),T('2b',2,5,18,{mota:'Sét, dẻo cứng',Su:55,Cce:.12,Cre:.02}),T('3',4,5,20.5,{mota:'Đá phong hóa hoàn toàn thành cát sạn'}),T('4',3,7,22,{mota:'Sét bột kết phong hóa mạnh',qu:1.8,RQD:45,khe:1}),T('5',5,8,25,{mota:'Cát bột kết phong hóa nhẹ',qu:14,RQD:70,khe:1,cach:2})],
  spt:spt(2,[5,8,16,19,22,9,11,[50,24],[50,18],[50,15],[50,12],[50,10],[50,9],[50,8]]),
  tai:{cach:2,c1:base().tai.c1,th:[{ten:'Cường độ I',tt:1,V:45000,Hx:900,Hy:400,Mx:6500,My:12000},{ten:'Cường độ III',tt:1,V:38000,Hx:1400,Hy:900,Mx:9500,My:15000},{ten:'Đặc biệt (động đất)',tt:2,V:33000,Hx:3200,Hy:2600,Mx:16000,My:21000},{ten:'Sử dụng I',tt:3,V:33000,Hx:700,Hy:350,Mx:4800,My:8600}]},
  coc:[[-4.5,2.25],[0,2.25],[4.5,2.25],[-4.5,-2.25],[0,-2.25],[4.5,-2.25]].map(a=>({x:a[0],y:a[1]}))})},
};
root.MAU=mau;root.LOP=T;root.BASE=base;
})(typeof window!=='undefined'?window:globalThis);
