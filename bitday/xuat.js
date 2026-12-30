/* Bảng tính chi tiết dùng chung cho trang, Word và Excel. [khóa] trong công thức Excel được thay bằng địa chỉ ô. */
(function(root){
const {f}=FIG,B=BT,has=B.has;
const LO=(h,b)=>`SUMPRODUCT('Dia chat'!$P$5:$P$34,((('Dia chat'!$E$5:$E$34+${h}-ABS('Dia chat'!$E$5:$E$34-${h}))/2-('Dia chat'!$F$5:$F$34+${b}+ABS('Dia chat'!$F$5:$F$34-${b}))/2)+ABS(('Dia chat'!$E$5:$E$34+${h}-ABS('Dia chat'!$E$5:$E$34-${h}))/2-('Dia chat'!$F$5:$F$34+${b}+ABS('Dia chat'!$F$5:$F$34-${b}))/2))/2)`;
const so=(v,n=2)=>f(v,n);
/* [mã, tên, công thức chữ, đơn vị, số lẻ, công thức Excel, thay số] */
const HANG=[
['','Kích thước và số liệu quy đổi'],
['L','Chiều dài hố móng','L (hoặc bệ + 2c)','m',2,'IF([pit]=2,[ba]+2*[ho],[la])'],
['B','Chiều rộng hố móng','B (hoặc bệ + 2c)','m',2,'IF([pit]=2,[bb]+2*[ho],[lb])'],
['a1','Diện tích một cọc','a = π·D²/4','m²',3,'PI()*[D]^2/4'],
['F','Diện tích bê tông bịt đáy','F = L·B – N·a','m²',2,'[L]*[B]-[n]*[a1]',(r,d)=>`${so(r.L)}·${so(r.B)} – ${d.n}·${so(r.a1,3)}`],
['Fu','Diện tích chịu đẩy nổi','F hoặc L·B theo phương pháp','m²',2,'IF([c_net]=1,[F],[L]*[B])'],
['Cp','Tổng chu vi cọc','ΣCp = N·π·D','m',2,'[n]*PI()*[D]'],
['P0','Chu vi danh nghĩa vòng vây','P0 = 2(L + B)','m',2,'2*([L]+[B])'],
['Cs','Chu vi cọc ván tính lực dính','Cs = k·P0','m',2,'[kcv]*[P0]'],
['h0','Cột nước đến đáy bệ','h0 = MNTC – Zb','m',2,'[mn]-[zb]'],
['fcq',"Cường độ chịu nén f'c","f'c, hoặc 0,08·mác",'MPa',1,'IF([fcm]=2,0.08*[mac],[fc])'],
['tpq','Lực dính BTBĐ với cọc','τp','kPa',2,'IF([bond]=1,20,IF([bond]=2,40,IF([bond]=3,47.88,[tp])))'],
['tsq','Lực dính BTBĐ với cọc ván','τs','kPa',2,'IF([bond]=1,14,IF([bond]=2,30,IF([bond]=3,47.88,[ts])))'],
['xr','Chiều dày tối thiểu cần thiết','dò theo bước chiều dày','m',2,"IFERROR(INDEX('Do x'!$A$5:$A$164,MATCH(1,'Do x'!$N$5:$N$164,0)),\"không có\")"],
['x','Chiều dày dùng để kiểm toán','x','m',2,"IF([xm]=2,IF(ISNUMBER([xr]),[xr],MAX('Do x'!$A$5:$A$164)),[xn])"],
['','Lực đẩy nổi và trọng lượng lớp bịt đáy'],
['H','Cột nước đến đáy lớp bịt đáy','H = h0 + x','m',2,'[h0]+[x]',(r)=>`${so(r.h0)} + ${so(r.x)}`],
['U','Lực đẩy nổi','U = β·γn·H·F','kN',0,'[c_b]*[gw]*[H]*[Fu]',(r,d)=>`${so(r.c.b)}·${so(d.gw)}·${so(r.H)}·${so(r.Fu)}`],
['W','Trọng lượng lớp bịt đáy','W = n·γb·F·x','kN',0,'[c_n]*[gam]*[F]*[x]',(r)=>`${so(r.c.n)}·${so(r.g)}·${so(r.F)}·${so(r.x)}`],
['','Lực giữ của cọc ván thép'],
['C1','Lực dính với cọc ván','C1 = Cs·τs·(x – Δ)','kN',0,'[Cs]*[tsq]*MAX(0,[x]-[c_dd])',(r)=>`${so(r.Cs)}·${so(r.ts)}·(${so(r.x)} – ${so(r.c.dd)})`],
['hc','Xét giới hạn theo trọng lượng cọc ván và đất (1: có)','','',0,'IF([lim]=0,[c_cl],IF([lim]=1,1,0))'],
['dc','Đủ số liệu cọc ván (1: đủ)','','',0,'IF(AND(ISNUMBER([Ls]),ISNUMBER([zt]),ISNUMBER([w]),ISNUMBER([fso]),OR([emb]=1,ISNUMBER([zg]))),1,0)'],
['zc','Cao độ mũi cọc ván','Zđ – Ls','m',2,'IF([dc]=1,[zt]-[Ls],0)'],
['Wc','Trọng lượng cọc ván','Wc = Ls·w·P0','kN',0,'IF([dc]=1,[Ls]*[w]*[P0],0)',(r,d)=>r.dc?`${so(d.Ls)}·${so(d.w,4)}·${so(r.P0)}`:''],
['Le','Chiều dài cọc ván ma sát với đất','Le','m',2,'IF([dc]=1,IF([emb]=1,MAX(0,[zb]-[x]-[zc]),MAX(0,[zg]-[sc]-[zc])),0)'],
['C2','Trọng lượng cọc ván và ma sát đất','C2 = Wc + Le·Cs·fs','kN',0,'IF([dc]=1,[Wc]+[Le]*[Cs]*[fso],0)',(r)=>r.dc?`${so(r.Wc,0)} + ${so(r.Le)}·${so(r.Cs)}·${so(r.fs)}`:''],
['Rs','Lực giữ của cọc ván','Rs = min(C1; C2)','kN',0,'IF([hc]*[dc]=1,MIN([C1],[C2]),[C1])'],
['','Lực giữ của cọc móng và kiểm toán nhổ'],
['P1','Lực dính với cọc','P1 = ΣCp·τp·x','kN',0,'[Cp]*[tpq]*[x]',(r)=>`${so(r.Cp)}·${so(r.tp)}·${so(r.x)}`],
['dp','Đủ số liệu tính nhổ (1: đủ)','','',0,"IF([pull]=0,0,IF(N([Lp])<=0,0,IF([pull]=2,IF("+"'Dia chat'!$S$5>=[Lp]-0.01,1,0),IF(ISNUMBER([fpi]),1,0))))"],
['sq','Ma sát tích lũy dọc thân cọc','S = fd·(Lp – x) hoặc Σφup·qs·ΔL','kN/m',2,'IF([dp]=0,0,IF([pull]=2,'+LO('([zb]-[x]-[te])','([zb]-[Lp]+[be]*[D])')+',MAX(0,[Lp]-[x])*[fpi]))'],
['Q1','Ma sát đất của các cọc đơn','Q1 = ΣCp·S','kN',0,'[Cp]*[sq]',(r)=>r.hp&&r.dp?`${so(r.Cp)}·${so(r.sq)}`:''],
['hg','Xét nhổ cả nhóm (1: có)','','',0,'IF(AND(N([ga])>0,N([gb])>0),1,0)'],
['Q2','Ma sát quanh nhóm và trọng lượng đất trong nhóm','Q2 = 2(an + bn)·S + (an·bn – N·a)·(Lp – x)·γđn','kN',0,'IF([hg]*[dp]=1,2*([ga]+[gb])*[sq]+MAX(0,[ga]*[gb]-[n]*[a1])*MAX(0,[Lp]-[x])*[gs],0)'],
['Wp','Trọng lượng cọc trừ đẩy nổi tại mũi','Wp = N·a·[n·γc·Lp – γn·(h0 + Lp)]','kN',0,'IF([dp]=1,[n]*[a1]*([c_n]*[gc]*[Lp]-[gw]*([h0]+[Lp])),0)'],
['P2','Sức chống nhổ của cọc','P2 = min(Q1; Q2) + Wp','kN',0,'IF([dp]=1,MAX(0,IF([hg]=1,MIN([Q1],[Q2]),[Q1])+[Wp]),0)'],
['Rp','Lực giữ của cọc móng','Rp = min(P1; P2)','kN',0,'IF([dp]=1,MIN([P1],[P2]),[P1])'],
['t2','Lực nhổ mỗi cọc cần chịu để đạt K','(K·U/m – W – Rs)/N','kN',0,'MAX(0,[c_K]*[U]/[c_m]-[W]-[Rs])/[n]',(r,d)=>`(${so(r.K)}·${so(r.U,0)}/${so(r.c.m)} – ${so(r.W,0)} – ${so(r.Rs,0)})/${d.n}`],
['t3','Sức chống nhổ mỗi cọc','P2/N','kN',0,'IF([dp]=1,[P2]/[n],"chưa tính")'],
['tL','Chiều dài cọc để huy động hết lực dính, theo ma sát fd','Lp khi Q1 + Wp = P1','m',1,'IF(N([fpi])>0,(([tpq]+[fpi])*PI()*[D]*[x]+[gw]*[a1]*[h0])/([fpi]*PI()*[D]+([c_n]*[gc]-[gw])*[a1]),"")'],
['','Kiểm toán đẩy nổi'],
['R','Tổng lực giữ','R = m·(W + Rs + Rp)','kN',0,'[c_m]*([W]+[Rs]+[Rp])',(r)=>`${so(r.c.m)}·(${so(r.W,0)} + ${so(r.Rs,0)} + ${so(r.Rp,0)})`],
['FS','Hệ số an toàn','R/U, yêu cầu ≥ K','',3,'[R]/[U]',(r)=>`${so(r.R,0)}/${so(r.U,0)}`],
['','Kiểm toán uốn lớp bịt đáy'],
['l','Nhịp tính toán','l','m',2,'IF([sp]=2,SQRT([L]*[B]/[n]),IF(AND([sp]=3,N([ls])>0),[ls],MIN([L],[B])))'],
['p','Áp lực tịnh hướng lên','p = γn·H – γb·x','kPa',2,'[gw]*[H]-[gam]*[x]',(r,d)=>`${so(d.gw)}·${so(r.H)} – ${so(r.g)}·${so(r.x)}`],
['M','Mô men trên 1 m rộng','M = c·p·l²','kN·m/m',1,'[cm]*ABS([p])*[l]^2',(r,d)=>`${so(d.cm,3)}·${so(Math.abs(r.p))}·${so(r.l)}²`],
['s','Ứng suất kéo uốn','σ = 6M/x²','MPa',3,'6*[M]/[x]^2/1000'],
['Rk','Cường độ kéo uốn giới hạn',"φ·k·√f'c",'MPa',3,'[ph]*[kf]*SQRT([fcq])',(r,d)=>`${so(d.ph)}·${so(d.kf)}·√${so(r.fc,1)}`]];
const TEN={fcq:'fc',tpq:'tp',tsq:'ts'},gt=(r,k)=>r[TEN[k]||k];
/* số liệu nhập: [khóa, tên, đơn vị] */
const NHAP=[['','Lựa chọn tính toán'],['met','Phương pháp (1: n = m = 0,9; 2: MnDOT; 3: β = 0,9; 4: tự khai báo)',''],['lim','Giới hạn lực giữ cọc ván (0: theo phương pháp, 1: có, 2: không)',''],['emb','Ma sát đất với cọc ván tính từ (1: đáy BTBĐ, 2: mặt đất ngoài)',''],['pull','Nhổ cọc (0: không xét, 1: ma sát chung, 2: theo lớp đất)',''],['xm','Chiều dày x (1: tự nhập, 2: tự tìm)',''],['bc','Kiểm tra uốn (1: có, 0: không)',''],['sp','Nhịp uốn (1: cạnh ngắn hố, 2: √(F/N), 3: tự nhập)',''],
['','Hệ số của phương pháp'],['c_n','Hệ số trọng lượng bê tông n',''],['c_m','Hệ số điều kiện làm việc m',''],['c_b','Hệ số áp lực nước β',''],['c_dd','Đoạn không tính lực dính cọc ván Δ','m'],['c_net','Diện tích đẩy nổi (1: trừ cọc, 0: cả hố)',''],['c_K','Hệ số yêu cầu K',''],['c_xm','Chiều dày nhỏ nhất','m'],['c_cl','Phương pháp có giới hạn lực giữ cọc ván (1: có)',''],
['','Cao độ và hố móng'],['mn','Cao độ mực nước thi công MNTC','m'],['zb','Cao độ đáy bệ Zb','m'],['pit','Cách nhập kích thước (1: hố, 2: bệ + khoảng hở)',''],['la','Hố, dọc cầu','m'],['lb','Hố, ngang cầu','m'],['ba','Bệ, dọc cầu','m'],['bb','Bệ, ngang cầu','m'],['ho','Khoảng hở mỗi bên c','m'],
['','Bê tông và lực dính'],['gam','Trọng lượng riêng γb','kN/m³'],['fcm',"Cường độ (1: f'c, 2: mác)",''],['fc',"f'c",'MPa'],['mac','Mác bê tông M','kg/cm²'],['bond','Mức lực dính (1: thận trọng, 2: trung bình, 3: MnDOT, 4: tự nhập)',''],['tp','Lực dính với cọc τp, khi tự nhập','kPa'],['ts','Lực dính với cọc ván τs, khi tự nhập','kPa'],
['','Cọc móng'],['n','Số cọc N','cọc'],['D','Đường kính D','m'],['Lp','Chiều dài cọc từ đáy bệ Lp','m'],['fpi','Ma sát đất với cọc fd','kPa'],['ga','Phủ bì nhóm cọc, dọc cầu an','m'],['gb','Phủ bì nhóm cọc, ngang cầu bn','m'],
['','Cọc ván thép'],['Ls','Chiều dài Ls','m'],['zt','Cao độ đỉnh Zđ','m'],['w','Trọng lượng trên 1 m² tường w','kN/m²'],['zg','Cao độ mặt đất ngoài vòng vây','m'],['fso','Ma sát đất với cọc ván fs','kPa'],['kcv','Hệ số chu vi k',''],['sc','Đoạn trừ do xói','m'],
['','Chiều dày và thông số khác'],['xn','Chiều dày x tự nhập','m'],['st','Bước dò chiều dày','m'],['ls','Nhịp uốn tự nhập','m'],['cm','Hệ số mô men c',''],['ph','Hệ số φ khi uốn',''],['kf','Hệ số k trong k·√f\'c',''],['gw','γ nước','kN/m³'],['gc','γ bê tông cọc','kN/m³'],['gs','γ đẩy nổi của đất trong nhóm','kN/m³'],['te','Bỏ ma sát dưới đáy BTBĐ','m'],['be','Bỏ ma sát ở mũi cọc','× D'],['phc','φup đất dính',''],['phs','φup đất rời',''],['phq','φup lớp nhập qs','']];
const kl=v=>v===true?'ĐẠT':v===false?'KHÔNG ĐẠT':v==='thieu'?'THIẾU SỐ LIỆU':'KHÔNG XÉT';
const KT=r=>[['Đẩy nổi',`hệ số ${f(r.FS,2)}`,`≥ ${f(r.K,2)}`,kl(r.ok1)],['Chiều dày nhỏ nhất',`x = ${f(r.x,2)} m`,`≥ ${f(r.c.xm,2)} m`,kl(r.ok3)],['Uốn lớp bịt đáy',`σ = ${f(r.s,2)} MPa`,`≤ ${f(r.Rk,2)} MPa`,r.d.bc?kl(r.ok2):'KHÔNG XÉT'],['Nhổ cọc',`cần ${f(r.t2,0)} kN mỗi cọc`,r.t3===null?'–':`≤ ${f(Math.min(r.t1,r.t3),0)} kN`,kl(r.kn)]];
async function excel(d0,r,X){const d=r.d,w=new X.Workbook();w.calcProperties.fullCalcOnLoad=true;const V={...d,xn:d.x,...Object.fromEntries(Object.entries(r.c).map(([k,v])=>['c_'+k,v]))};
 const s=w.addWorksheet('Bit day',{views:[{showGridLines:false,state:'frozen',ySplit:4}],pageSetup:{paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0}}),g=w.addWorksheet('Dia chat',{views:[{showGridLines:false}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}}),q=w.addWorksheet('Do x',{views:[{state:'frozen',ySplit:4,xSplit:1}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}});
 const F='Times New Roman',o=(h,a,v,z={})=>{const c=h.getCell(a);if(v!==undefined)c.value=v===''?null:v;c.font={name:F,size:z.sz||11,bold:!!z.b,italic:!!z.i,color:{argb:'FF'+(z.c||'000000')}};if(z.f==='FFF2CC')c.protection={locked:false};if(z.f)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+z.f}};c.alignment={horizontal:z.al,vertical:'middle',wrapText:!!z.w};if(z.nf)c.numFmt=z.nf;if(z.bd!==0){const t={style:'thin',color:{argb:'FFA6A6A6'}};c.border={top:t,left:t,right:t,bottom:t}}return c};
 const nf=n=>n?'#,##0.'+'0'.repeat(n):'#,##0';s.columns=[{width:54},{width:42},{width:14},{width:11}];
 o(s,'A1','TÍNH CHIỀU DÀY BÊ TÔNG BỊT ĐÁY',{b:1,sz:14,bd:0});o(s,'A2',[d.duAn,d.hangMuc].filter(Boolean).join(', '),{i:1,bd:0});o(s,'A3','Ô vàng: số liệu nhập. Các ô khác là công thức, đã khoá; đơn vị kN, m, kPa.',{i:1,c:'595959',bd:0});
 const A={};let i=5;const dau=(t)=>{['A','B','C','D'].forEach(c=>o(s,c+i,c==='A'?t:undefined,{b:1,f:'D9E2F3'}));i++};
 const met=[1,2,3,4].map(k=>k<4?B.PP[k]:Object.fromEntries(Object.entries(d.c4).map(([a,b])=>[a,+b])));
 for(const [k,t,u] of NHAP){if(!k){dau(t);continue}A[k]='$C$'+i;o(s,'A'+i,t,{w:t.length>54});o(s,'B'+i,k==='met'?r.c.nguon:undefined,{c:'595959'});let v=V[k];if(v===''||v===undefined)v=null;
  if(k.startsWith('c_')){const e=k.slice(2);o(s,'C'+i,{formula:`CHOOSE(${A.met},${met.map(m=>m[e]).join(',')})`,result:v},{al:'center',nf:'0.00'})}else o(s,'C'+i,v,{al:'center',c:'0000FF',f:'FFF2CC'});o(s,'D'+i,u,{al:'center'});if(t.length>54)s.getRow(i).height=30;i++}
 const hs=i;for(const h of HANG)if(!h[0])i++;else{A[h[0]]='$C$'+i;i++}
 const th=t=>t.replace(/\[([\w]+)\]/g,(m,k)=>{if(!A[k])throw Error('Thiếu ô '+k);return A[k]}),th2=t=>t.replace(/\[([\w]+)\]/g,(m,k)=>`'Bit day'!${A[k]}`);
 i=hs;for(const h of HANG){if(!h[0]){dau(h[1]);continue}let v=gt(r,h[0]);if(h[0]==='xr'&&v===null)v='không có';if(h[0]==='t3'&&v===null)v='chưa tính';if(h[0]==='tL'&&v===null)v='';if(h[0]==='fso')v=r.fs;o(s,'A'+i,h[1],{w:h[1].length>54});o(s,'B'+i,h[2],{c:'595959',w:h[2].length>40});o(s,'C'+i,{formula:th(h[5]),result:v},{al:'center',nf:nf(h[4]),b:['U','Rs','Rp','P2','FS','x','xr'].includes(h[0])});o(s,'D'+i,h[3],{al:'center'});if(h[1].length>54||h[2].length>40)s.getRow(i).height=30;i++}
 dau('Kết luận');const kq=(t,b,fo,v)=>{o(s,'A'+i,t,{b:1});o(s,'B'+i,b,{c:'595959'});o(s,'C'+i,{formula:th(fo),result:v},{al:'center',b:1});o(s,'D'+i,undefined);return '$C$'+i++};const K=KT(r);
 const k1=kq('Đẩy nổi','FS ≥ K','IF([FS]>=[c_K]-0.000001,"ĐẠT","KHÔNG ĐẠT")',K[0][3]),k2=kq('Chiều dày nhỏ nhất','x ≥ xmin','IF([x]>=[c_xm]-0.000001,"ĐẠT","KHÔNG ĐẠT")',K[1][3]),k3=kq('Uốn lớp bịt đáy','σ ≤ φ·k·√f\'c','IF([bc]=0,"KHÔNG XÉT",IF([s]<=[Rk]+0.000001,"ĐẠT","KHÔNG ĐẠT"))',K[2][3]),k4=kq('Nhổ cọc','lực cần chịu ≤ sức chống nhổ và lực dính','IF([pull]=0,"KHÔNG XÉT",IF([dp]=0,"THIẾU SỐ LIỆU",IF([t2]<=MIN([P1],[P2])/[n]+0.001,"ĐẠT","KHÔNG ĐẠT")))',K[3][3]);
 kq('KẾT LUẬN CHUNG','',`IF(OR(${[k1,k2,k3,k4].map(a=>a+'="KHÔNG ĐẠT"').join(',')}),"KHÔNG ĐẠT",IF(OR(${k4}="THIẾU SỐ LIỆU",AND([hc]=1,[dc]=0)),"TẠM ĐẠT","ĐẠT"))`,r.kl);
 const cf=(t,c,b)=>({type:'cellIs',operator:'equal',formulae:[`"${t}"`],style:{font:{color:{argb:'FF'+c}},fill:{type:'pattern',pattern:'solid',bgColor:{argb:'FF'+b}}}});s.addConditionalFormatting({ref:`C${i-5}:C${i-1}`,rules:[cf('ĐẠT','006100','E2EFDA'),cf('KHÔNG ĐẠT','C00000','F8CBAD'),cf('TẠM ĐẠT','7F6000','FFE699'),cf('THIẾU SỐ LIỆU','7F6000','FFE699')]});
 i++;for(const t of ['Lực dính tham khảo: bê tông bịt đáy với cọc 20 đến 69 kPa; với cọc ván thép 14 đến 48 kPa.','Nguồn: TCVN 11823-10:2017 (Bảng hệ số sức kháng cọc khoan, Điều 8.3.5); tham khảo MnDOT LRFD Bridge Design Manual mục 10.4.2.',...r.cb]){s.mergeCells(`A${i}:D${i}`);o(s,'A'+i,t,{c:'595959',w:1,bd:0});if(t.length>105)s.getRow(i).height=30;i++}
 i++;s.mergeCells(`A${i}:D${i}`);o(s,'A'+i,'Giải trình các chỗ nằm ngoài TCVN 11823, theo số liệu lúc xuất file',{b:1,f:'D9E2F3'});i++;for(const a of B.giaiTrinh(r)){s.mergeCells(`A${i}:D${i}`);const t=`${a[0]}. TCVN: ${a[1]}. Trị dùng: ${a[2]}. Căn cứ: ${a[3]}`;o(s,'A'+i,t,{w:1});s.getRow(i).height=t.length>230?46:t.length>115?31:16;i++}
 // địa chất
 o(g,'A1','ĐỊA CHẤT VÀ MA SÁT KHI NHỔ',{b:1,sz:14,bd:0});o(g,'A2','Dùng khi tính nhổ theo lớp đất. Loại: 1 đất dính, 2 cát sạch, 3 cát lẫn bụi, 4 sỏi cuội, 5 nhập qs, 6 bỏ qua.',{i:1,c:'595959',bd:0});
 ['TT','Tên đất','Loại','Dày (m)','Đỉnh (m)','Đáy (m)','Su (kPa)','N60','γ (kN/m³)','qs nhập (kPa)','Giữa lớp (m)','σ′v (kPa)','α hoặc β','qs (kPa)','φup','φup·qs'].forEach((t,j)=>{o(g,String.fromCharCode(65+j)+4,t,{b:1,f:'D9E2F3',al:'center',w:1});g.getColumn(j+1).width=[5,30,7,9,9,9,9,8,10,10,10,10,9,9,8,9][j]});
 o(g,'R4','Cao độ mặt lỗ khoan (m)',{b:1,w:1});o(g,'R5',has(d.zlk)?+d.zlk:null,{f:'FFF2CC',c:'0000FF',al:'center'});o(g,'S4','Chiều dài cọc có địa chất (m)',{b:1,w:1});g.getColumn(18).width=16;g.getColumn(19).width=18;g.getRow(4).height=32;
 const zb=`'Bit day'!${A.zb}`,Lp=`'Bit day'!${A.Lp}`,gw=`'Bit day'!${A.gw}`,ov=(h,b)=>`((($E$5:$E$34+${h}-ABS($E$5:$E$34-${h}))/2-($F$5:$F$34+${b}+ABS($F$5:$F$34-${b}))/2)+ABS(($E$5:$E$34+${h}-ABS($E$5:$E$34-${h}))/2-($F$5:$F$34+${b}+ABS($F$5:$F$34-${b}))/2))/2`;
 const co=r.lop.reduce((a,l)=>a+(l.loai===6||l.q>0?B.giao(l,d.zb,r.zm??d.zb):0),0);o(g,'S5',{formula:`SUMPRODUCT((($C$5:$C$34=6)+($N$5:$N$34>0)>0)*${ov(zb,`(${zb}-N(${Lp}))`)})`,result:co},{al:'center',nf:'0.00'});
 for(let j=0;j<30;j++){const n=5+j,l=r.lop[j],c=(k,v,z)=>o(g,k+n,v,{al:'center',...z}),I={f:'FFF2CC',c:'0000FF'},no=`N($D${n})<=0`;c('A',j+1);c('B',l?l.ten:'',{...I,al:'left'});c('C',l?l.loai:'',I);c('D',l?+l.day:'',I);
  c('E',{formula:j?`F${n-1}`:'N($R$5)',result:l?l.t:0},{nf:'0.00'});c('F',{formula:`E${n}-N(D${n})`,result:l?l.b:0},{nf:'0.00'});c('G',l&&has(l.Su)?+l.Su:'',I);c('H',l&&has(l.N)?+l.N:'',I);c('I',l&&has(l.ga)?+l.ga:'',I);c('J',l&&has(l.qs)?+l.qs:'',I);
  c('K',{formula:`(E${n}+F${n})/2`,result:l?l.zm:0},{nf:'0.00'});c('L',{formula:`IF(${no},0,SUMPRODUCT(($I$5:$I$34-${gw})*($I$5:$I$34>0)*${ov(zb,`K${n}`)}))`,result:l?l.sv:0},{nf:'0.0;-0.0;'});
  const S=`MAX(L${n},1)`,P=`RADIANS(27.5+9.2*LOG10(MAX(1,MIN(2,0.77*LOG10(1915/${S}))*H${n})))`,sp=`101*IF(C${n}=4,0.15*H${n},0.47*H${n}^IF(C${n}=3,0.8,0.6))`;
  c('M',{formula:`IF(${no},0,IF(C${n}=1,IF(N(G${n})<=0,0,0.55-0.1*(MAX(1.5,MIN(G${n}/101,2.5))-1.5)),IF(AND(C${n}>=2,C${n}<=4,N(H${n})>0),MIN((1-SIN(${P}))*(${sp}/${S})^SIN(${P}),TAN(PI()/4+${P}/2)^2)*TAN(${P}),0)))`,result:l&&l.he!==''?l.he:0},{nf:'0.00;-0.00;'});
  c('N',{formula:`IF(${no},0,IF(C${n}=1,M${n}*N(G${n}),IF(AND(C${n}>=2,C${n}<=4),M${n}*L${n},IF(C${n}=5,N(J${n}),0))))`,result:l?l.q:0},{nf:'0.0;-0.0;'});c('O',{formula:`IF(${no},0,IF(C${n}=1,${th2('[phc]')},IF(AND(C${n}>=2,C${n}<=4),${th2('[phs]')},IF(C${n}=5,${th2('[phq]')},0))))`,result:l?l.phi:0},{nf:'0.00;-0.00;'});c('P',{formula:`N${n}*O${n}`,result:l?l.fq:0},{nf:'0.0;-0.0;'})}
 // dò x
 o(q,'A1','DÒ CHIỀU DÀY x',{b:1,sz:14,bd:0});o(q,'A2','Lấy chiều dày đầu tiên thỏa đồng thời đẩy nổi, uốn và chiều dày nhỏ nhất. Không sửa sheet này.',{i:1,c:'595959',bd:0});
 ['x (m)','U','W','C1','C2','Rs','P1','S','P2','Rp','R','FS','σ (MPa)','Thỏa'].forEach((t,j)=>{o(q,String.fromCharCode(65+j)+4,t,{b:1,f:'D9E2F3',al:'center'});q.getColumn(j+1).width=11});
 r.do.forEach((v,j)=>{const n=5+j,c=(k,fo,re,e)=>o(q,k+n,{formula:th2(fo).replace(/@/g,`$A${n}`).replace(/#(\w)/g,(m,a)=>a+n),result:re},{al:'center',nf:nf(e)});
  c('A',`[st]*${j+10}`,v.x,2);c('B','[c_b]*[gw]*([h0]+@)*[Fu]',v.U,0);c('C','[c_n]*[gam]*[F]*@',v.W,0);c('D','[Cs]*[tsq]*MAX(0,@-[c_dd])',v.C1,0);c('E','IF([dc]=1,[Wc]+IF([emb]=1,MAX(0,[zb]-@-[zc]),MAX(0,[zg]-[sc]-[zc]))*[Cs]*[fso],0)',v.C2,0);c('F','IF([hc]*[dc]=1,MIN(#D,#E),#D)',v.Rs,0);c('G','[Cp]*[tpq]*@',v.P1,0);
  c('H','IF([dp]=0,0,IF([pull]=2,'+LO('([zb]-@-[te])','([zb]-[Lp]+[be]*[D])')+',MAX(0,[Lp]-@)*[fpi]))',v.sq,2);c('I','IF([dp]=0,0,MAX(0,IF([hg]=1,MIN([Cp]*#H,2*([ga]+[gb])*#H+MAX(0,[ga]*[gb]-[n]*[a1])*MAX(0,[Lp]-@)*[gs]),[Cp]*#H)+[Wp]))',v.P2,0);c('J','IF([dp]=1,MIN(#G,#I),#G)',v.Rp,0);c('K','[c_m]*(#C+#F+#J)',v.R,0);c('L','#K/#B',v.FS,3);c('M','6*[cm]*ABS([gw]*([h0]+@)-[gam]*@)*[l]^2/@^2/1000',v.s,3);
  c('N','IF(AND(#L>=[c_K]-0.000001,@>=[c_xm]-0.000001,OR([bc]=0,#M<=[Rk]+0.000001)),1,0)',v.ok?1:0,0)});
 /* khoá ô công thức và kết quả, chỉ ô vàng sửa được */
 [s,g,q].forEach(h=>{h.sheetProtection={sheet:true,objects:false,scenarios:false,formatColumns:false,formatRows:false,algorithmName:'SHA-512',hashValue:'wWZg5vhqHWb89GqPfuDE1IaUJVk5ojPAM1U8UHx+M7dVZYlqzNonpoDjQ3x2mI6licwY/UGsWpQEdrn1btHtxA==',saltValue:'c/W/qFjfu6ngjCuRY9Mslg==',spinCount:100000}});
 return await w.xlsx.writeBuffer()}
const CHON={met:r=>r.c.ten,lim:r=>['Theo phương pháp','Có','Không'][r.d.lim],emb:r=>r.d.emb===1?'Đáy lớp bịt đáy':'Mặt đất ngoài vòng vây',pull:r=>['Không xét','Ma sát chung','Theo từng lớp đất'][r.d.pull],bond:r=>['','Thận trọng','Trung bình','Theo MnDOT','Tự nhập'][r.d.bond]};
async function word(d0,r,h,K,blob){const d=r.d,P=(t,z={})=>new K.Paragraph({alignment:z.al,heading:z.hd,spacing:{before:z.tr??60,after:z.sa??60},keepNext:!!z.kn,children:[new K.TextRun({text:t,bold:!!z.b,italics:!!z.i,size:z.sz||24,color:z.c||'000000',font:'Times New Roman'})]});
 const H=t=>P(t,{hd:K.HeadingLevel.HEADING_1,b:1,sz:26,tr:240,sa:100,kn:1});
 const ln={style:K.BorderStyle.SINGLE,size:4,color:'8A8A8A'},vien={top:ln,bottom:ln,left:ln,right:ln};
 const T=(rows,w,al=[])=>new K.Table({width:{size:9360,type:K.WidthType.DXA},columnWidths:w,rows:rows.map((a,i)=>new K.TableRow({tableHeader:i===0,cantSplit:true,children:a.map((v,j)=>new K.TableCell({width:{size:w[j],type:K.WidthType.DXA},borders:vien,margins:{left:80,right:80,top:30,bottom:30},verticalAlign:K.VerticalAlign.CENTER,shading:i===0?{type:K.ShadingType.CLEAR,color:'auto',fill:'D9E2F3'}:undefined,children:[new K.Paragraph({alignment:i===0||al[j]?K.AlignmentType.CENTER:K.AlignmentType.LEFT,children:[new K.TextRun({text:String(v??''),bold:i===0||/^(KHÔNG |TẠM )?ĐẠT$/.test(v),size:22,font:'Times New Roman',color:v==='KHÔNG ĐẠT'?'C00000':'000000'})]})]}))}))});
 const v=[P('THUYẾT MINH TÍNH TOÁN',{al:K.AlignmentType.CENTER,b:1,sz:30,sa:0}),P('CHIỀU DÀY LỚP BÊ TÔNG BỊT ĐÁY',{al:K.AlignmentType.CENTER,b:1,sz:30,tr:0,sa:160})];
 [['Dự án',d.duAn],['Hạng mục',d.hangMuc],['Người tính',d.nguoiTinh],['Người kiểm tra',d.nguoiKT]].forEach(([a,b])=>{if(b)v.push(P(`${a}: ${b}`))});
 v.push(H('1. Kết luận'),P(`Chiều dày lớp bịt đáy kiểm toán x = ${f(r.x,2)} m${r.xr===null?'':`; chiều dày tối thiểu cần thiết ${f(r.xr,2)} m`}. Kết luận chung: ${r.kl}.`,{b:1}),T([['Nội dung','Tính toán','Yêu cầu','Kết luận'],...KT(r)],[2500,2800,2060,2000],[0,1,1,1]));
 v.push(H('2. Phương pháp tính'),P(`${r.c.ten} (${r.c.nguon}). Hệ số trọng lượng bê tông n = ${f(r.c.n,2)}; hệ số điều kiện làm việc m = ${f(r.c.m,2)}; hệ số áp lực nước β = ${f(r.c.b,2)}; đoạn không tính lực dính cọc ván Δ = ${f(r.c.dd,2)} m; hệ số yêu cầu K = ${f(r.c.K,2)}.`));
 v.push(P('Lớp bịt đáy phải đủ nặng và đủ dính với cọc, cọc ván để thắng lực đẩy nổi khi hút cạn nước trong hố móng: m·(W + Rs + Rp) ≥ K·U.'));
 v.push(new K.Paragraph({alignment:K.AlignmentType.CENTER,keepNext:true,spacing:{before:120},children:[new K.ImageRun({data:h.hinh,transformation:{width:460,height:Math.round(460*h.hh/h.hw)}})]}),P('Hình 1. Mặt cắt hố móng',{al:K.AlignmentType.CENTER,i:1}));
 const bo=new Set(['c_n','c_m','c_b','c_dd','c_net','c_K','c_xm','c_cl','xm','bc','sp','fcm','pit','xn','st',...(d.pit===2?['la','lb']:['ba','bb','ho']),d.fcm===2?'fc':'mac',...(d.sp===3?[]:['ls'])]);if(d.pull!==2)['te','be','phc','phs','phq'].forEach(k=>bo.add(k));if(d.pull!==1)bo.add('fpi');if(d.emb===1)bo.add('sc');
 const N=[];NHAP.forEach(([k,t,u])=>{if(!k||bo.has(k))return;let a=d[k];if(k==='tp')a=r.tp;if(k==='ts')a=r.ts;N.push([t.replace(/ \(.*:.*\)$/,'').replace(/, khi tự nhập/,''),CHON[k]?CHON[k](r):has(a)?f(+a,Number.isInteger(+a)?0:+(+a).toFixed(2)===+a?2:4):'chưa có',u])});
 v.push(H('3. Số liệu tính toán'),T([['Số liệu','Trị số','Đơn vị'],...N],[5360,2600,1400],[0,1,1]));
 if(d.pull===2&&r.lop.length)v.push(P('Địa chất và ma sát đơn vị khi nhổ',{b:1,tr:200,kn:1}),T([['Lớp đất','Loại','Đỉnh (m)','Đáy (m)','σ′v (kPa)','α, β','qs (kPa)','φup'],...r.lop.map(l=>[l.ten,B.LOAI[l.loai],f(l.t,2),f(l.b,2),f(l.sv,1),l.he===''?'–':f(l.he,2),f(l.q,1),f(l.phi,2)])],[2360,1400,950,950,1000,850,1000,850],[0,0,1,1,1,1,1,1]));
 v.push(H('4. Tính toán chi tiết'));let nhom=[];const day=()=>{if(nhom.length>1)v.push(T(nhom,[3560,3500,1300,1000],[0,0,1,1]));nhom=[]};
 HANG.forEach(a=>{if(!a[0]){day();v.push(P(a[1],{b:1,tr:180,kn:1}));nhom=[['Đại lượng','Công thức','Trị số','Đơn vị']];return}if(['hc','dc','dp','hg'].includes(a[0]))return;if(!r.dc&&['zc','Wc','Le','C2'].includes(a[0]))return;if(!(r.hp&&r.dp)&&['sq','Q1','Q2','Wp','P2','t3'].includes(a[0]))return;if(!r.hg&&a[0]==='Q2')return;if(!d.bc&&['l','p','M','s','Rk'].includes(a[0]))return;const x=gt(r,a[0]),s=a[6]?a[6](r,d):'';nhom.push([a[1],a[2]+(s?` = ${s}`:''),x===null?'–':f(x,a[4]),a[3]])});day();
 v.push(new K.Paragraph({alignment:K.AlignmentType.CENTER,keepNext:true,spacing:{before:160},children:[new K.ImageRun({data:h.dg,transformation:{width:440,height:Math.round(440*h.dh/h.dw)}})]}),P('Hình 2. Hệ số an toàn đẩy nổi theo chiều dày',{al:K.AlignmentType.CENTER,i:1}));
 if(r.cb.length){v.push(H('5. Lưu ý'));r.cb.forEach(t=>v.push(P('- '+t)))}
 v.push(H(`${r.cb.length?6:5}. Giải trình các chỗ nằm ngoài TCVN`),T([['Vị trí','TCVN','Trị dùng','Lý do và căn cứ'],...B.giaiTrinh(r)],[2300,2200,1900,2960]));
 v.push(H(`${r.cb.length?7:6}. Tài liệu tham khảo`),...['TCVN 11823-10:2017, Điều 8.3.5: ma sát bên và hệ số sức kháng nhổ của cọc khoan nhồi.','MnDOT LRFD Bridge Design Manual, mục 10.4.2 (tham khảo): tính lớp bê tông bịt đáy.'].map(t=>P('- '+t)));
 const D=new K.Document({creator:'',title:'Chiều dày bê tông bịt đáy',styles:{default:{document:{run:{font:'Times New Roman',size:24}}}},sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1134,bottom:1134,left:1418,right:1128}}},footers:{default:new K.Footer({children:[new K.Paragraph({alignment:K.AlignmentType.CENTER,children:[new K.TextRun({children:['Trang ',K.PageNumber.CURRENT,'/',K.PageNumber.TOTAL_PAGES],size:20,font:'Times New Roman'})]})]})},children:v}]});
 return blob?K.Packer.toBlob(D):K.Packer.toBuffer(D)}
root.XUAT={HANG,NHAP,KT,gt,excel,word,kl};
})(typeof window!=='undefined'?window:globalThis);
