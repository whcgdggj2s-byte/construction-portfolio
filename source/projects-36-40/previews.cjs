'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {cases,setup}=require('./cases.cjs'),{icons}=require('./build.cjs');
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:0});
const txt=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const rgb=['#176bb3','#2955b5','#6645a5','#52dfc7','#006e69'],aux=['#138175','#098276','#087d7c','#aca9fd','#138475'];
function picture(c){
 const i=c.id-36,v=setup(c),d=c.calc(v,0),dark=i===3;
 const bg=['#eff4f8','#f1f5fa','#f4f3f9','#0e1628','#eef5f4'][i],paper=dark?'#17243a':'#fff',ink=dark?'#edf2ff':['#102e43','#103f43','#2b2851','#142b4c','#143f45'][i],stone=dark?'#b1c1de':'#4c6476',grid=dark?'#344762':'#dce5ed',a=rgb[i],b=aux[i],g='#b1c6d9',o='#db873e',violet='#8267bb';
 let html='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Inter,DejaVu Sans,Arial">';
 const rect=(x,y,w,h,f=paper,r=14)=>html+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
 const text=(x,y,t,s=23,k=600,f=ink,pos="start")=>html+=`<text x="${x}" y="${y}" fill="${f}" font-weight="${k}" font-size="${s}" text-anchor="${pos}">${txt(t)}</text>`;
 const line=(x,y,X,Y,f=grid,w=2,d='none')=>html+=`<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${f}" stroke-width="${w}" stroke-dasharray="${d}"/>`;
 const dot=(x,y,r,f)=>html+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const legend=(x,y,k,col)=>{dot(x,y-7,7,col);text(x+17,y,k,20,550,stone)};
 const curve=(arr,x,y,w,h,top,f,dash=false,circles=true)=>{
 const xy=arr.map((n,j)=>[x+w*j/(arr.length-1),y-h*n/top]);
 html+=`<polyline points="${xy.map(q=>q.join(',')).join(' ')}" stroke="${f}" stroke-linejoin="round" stroke-linecap="round" stroke-width="6" fill="none" stroke-dasharray="${dash?'12 11':'none'}"/>`;
 if(circles)xy.forEach(([X,Y])=>{dot(X,Y,8,paper);dot(X,Y,5.5,f)})};
 const ring=(x,y,r,parts,palette,center,foot)=>{const full=2*Math.PI*r,total=parts.reduce((n,z)=>n+z,0);let z=0;
 parts.forEach((part,k)=>{const span=full*part/total;html+=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${palette[k]}" stroke-width="25" stroke-dasharray="${span-3} ${full}" stroke-dashoffset="${-z}" transform="rotate(-90 ${x} ${y})"/>`;z+=span});
 text(x,y+5,center,32,750,ink,'middle');text(x,y+31,foot,16,550,stone,'middle')};
 const num=(x,y,n,k)=>{text(x,y,n,47,740);text(x,y+33,k,21,500,stone)};
 rect(0,0,1200,630,bg,0); rect(42,45,86,86,a,17);
 html+=`<path transform="translate(56 59) scale(1.8)" d="${icons[c.id]}" fill="none" stroke="${dark?bg:'#fff'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
 text(153,81,c.title,49,760);text(155,125,c.subject,29,550,stone);
 text(1155,80,'SAR '+c.budget+'M',35,730,a,'end');text(1155,119,'SIMULATION',20,650,stone,'end');


 if(i===0){
 const cards=[['Safety checks',d.safety.toFixed(2)+'%',b],['Forecast cost',(d.cost/1e6).toFixed(1)+'M',violet],['First pass',v.quality+'%','#148581'],['Accepted',d.pct.toFixed(1)+'%',a]];
 cards.forEach(([k,n,f],j)=>{const x=42+282.5*j;rect(x,166,268,112);rect(x+20,186,6,71,f,3);text(x+40,207,k,22,560,stone);text(x+39,254,n,39,740)});
 rect(42,294,714,256);legend(65,330,'Accepted',a);legend(225,330,'Corrections',o);legend(410,330,'Awaiting inspection',g);
 d.blocks.forEach((q,j)=>{let y=354+j*31;text(66,y+17,q.b,20);for(let s=0;s<30;s++)rect(103+18.25*s,y,15.5,20,s<q.done?a:s<q.done+q.fix?o:g,2);text(730,y+17,q.done+'/30',19,600,ink,'end')});
 rect(772,294,386,256,'#123960');text(799,338,'EXPECTED HANDOVER',21,620,'#c2daf5');text(797,403,'21 Feb 2027',47,730,'#88e5ed');text(797,444,d.late+' days late',24,520,'white');line(798,469,1133,469,'#557899');text(798,517,d.need+' homes/day needed',27,620,'white');
 }
 if(i===1){
 rect(42,166,711,384);text(69,214,'Mounting hole position',29,700);legend(72,255,'Within tolerance',a);legend(332,255,'Rework',o);
 const Y=z=>383-100*z,X=j=>144+14.88*j;
 rect(144,Y(1),581,200,'#e2f4ef',0);
 for(const n of [1,0,-1]){line(144,Y(n),725,Y(n),n?b:g,2,'6 4');text(128,Y(n)+7,(n>0?'+':'')+n,19,550,stone,'end')}
 text(74,411,'mm',18,520,stone);text(141,524,'Panel 1',18,580,stone);text(727,524,'40',18,580,stone,'end');
 d.sample.forEach((q,j)=>{if(j)line(X(j-1),Y(d.sample[j-1].d),X(j),Y(q.d),a,2.6)});
 d.sample.forEach((q,j)=>dot(X(j),Y(q.d),q.bad?7:5.4,q.bad?o:a));
 rect(772,166,386,384);text(795,218,'FIRST-PASS YIELD',21,640,stone);text(794,298,d.yield+'%',70,740,a);text(795,340,40-d.bad+' of 40 panels passed',25,550);
 line(797,380,1130,380);text(795,426,'Performance index',22,530,stone);text(1130,426,d.ppk.toFixed(2),25,720,ink,'end');text(795,475,'Misses in trial',22,530,stone);text(1130,475,d.bad,25,720,ink,'end');text(795,522,'If centred',22,530,stone);text(1130,522,d.centered,25,720,ink,'end');
 }
 if(i===2){
 rect(42,166,421,384);text(68,211,'LOWEST ELIGIBLE COST',20,680,stone);text(68,271,d.best.a+' A + '+d.best.b+' B',45,730,a);
 for(let j=0;j<24;j++){const x=69+46*(j%8),y=298+42*Math.floor(j/8);rect(x,y,39,36,j<d.best.a?a:b,4);text(x+19.5,y+25,j<d.best.a?'A':'B',20,640,'white','middle')}
 text(69,476,'SAR '+fmt(d.current.total-d.best.total)+' less',32,740,a);text(69,519,'than using supplier A alone',23,510,stone);
 rect(480,166,678,384);text(507,214,'Transformers on site',29,720);legend(510,254,'All from A',g);legend(706,254,'Split order',a);legend(914,254,'Deadline',o);
 const best=c.calc({...v,units:d.best.a}).weeks;
 for(const n of [0,6,12,18,24]){line(554,487-n*8,1134,487-n*8,grid,1);text(538,494-n*8,n,18,500,stone,'end')}
 for(const q of d.weeks){const x=550+58*(q.wk-1),k=best[q.wk-1]?.total??24;rect(x+11,487-8*q.total,17,q.total*8,g,2);rect(x+31,487-8*k,17,8*k,a,2);text(x+29,518,q.wk,19,530,stone,'middle')}
 line(550+58*v.target,275,550+58*v.target,491,o,3,'6 5');
 }
 if(i===3){
 rect(42,166,434,384);text(69,222,'LOWEST TOTAL COST',21,660,stone);text(66,290,d.best.mm+' mm pipe',48,740,a);text(68,342,'SAR '+fmt(d.best.total),32,650);text(68,382,v.years+' years of pumping + installation',21,490,stone);line(68,417,448,417);text(68,473,'SAR '+fmt(d.saving)+' saved',28,660,a);text(68,516,'compared with 250 mm',22,510,stone);
 rect(494,166,664,384);text(520,214,'Cumulative cost',30,700);text(1131,214,'SAR millions',21,520,stone,'end');
 d.pipes.forEach((p,j)=>legend(522+196*j,259,p.mm+' mm',[b,a,o][j]));
 [1.8,2.1,2.4,2.7,3].forEach(k=>{const y=486-(k-1.7)*146;line(581,y,1127,y,grid);text(568,y+6,k.toFixed(1),18,540,stone,'end')});
 d.pipes.forEach((p,j)=>curve(p.series.map(q=>q/1e6-1.7),582,486,541,190,1.3,[b,a,o][j],false,false));
 for(let j=0;j<=3;j++)text(584+179*j,522,j?'Year '+5*j:'Start',19,520,stone,j===3?'end':'middle');
 }
 if(i===4){
 rect(42,166,685,384);text(68,211,'Level 2 · Issue locations',28,700);
 for(const [j,q] of d.zones.entries()){
 const x=68+j%2*323,y=236+Math.floor(j/2)*152;
 rect(x,y,308,139,'#e9f3f2',5);text(x+13,y+27,'Zone '+q.z,19,670,ink);text(x+290,y+27,q.n?q.n+' open':'Ready',18,560,stone,'end');
 line(x+1,y+81,x+145,y+81,g,7);line(x+145,y+81,x+146,y+135,g,7);line(x+9,y+106,x+285,y+106,a,3,'6 4');line(x+241,y+39,x+241,y+136,b,3);line(x+144,y+53,x+301,y+53,g,5);
 for(let k=0;k<3;k++){let t=d.issues[j*3+k],u=x+55+k*93,V=y+[81,57,106][k];dot(u,V,22,t.closed?b:'#b65715');text(u,V+7,String(t.id).padStart(2,'0'),19,670,'white','middle')}
 }
 rect(746,166,412,384);text(773,212,'COORDINATION STATUS',21,660,stone);text(773,289,d.done+' of 12 closed',43,730,a);text(773,332,d.ready+' of 4 zones ready',26,550);line(773,367,1132,367);text(773,421,'Review effort',23,550,stone);text(1130,421,d.hours+' hours',25,700,ink,'end');text(773,473,'Time needed',23,550,stone);text(1130,473,d.days+' days',25,700,ink,'end');text(773,522,'Cost left',23,550,stone);text(1130,522,'SAR '+fmt(d.cost),25,700,ink,'end');
 }
 text(44,599,'Sultan Mohsen Alwajeeh',22,650);text(1154,599,'CIVIL ENGINEERING    /    '+c.id,19,660,stone,'end');
 return html+'</svg>';
}
async function previews(root){
 for(const c of cases){
 const dest=path.join(root,'projects',c.slug);fs.mkdirSync(dest,{recursive:true});
 const bytes=await sharp(Buffer.from(picture(c))).png({palette:true,quality:98}).toBuffer();
 fs.writeFileSync(path.join(dest,'preview.png'),bytes);console.log(c.slug,bytes.length);
 }}
if(require.main===module)previews(process.argv[2]||path.join(__dirname,'dist')).catch(e=>{console.error(e);process.exitCode=1});


