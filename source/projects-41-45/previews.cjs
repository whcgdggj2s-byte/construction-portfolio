'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {cases,setup}=require('./cases.cjs'),{icons}=require('./build.cjs');
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:0});
const txt=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const rgb=['#156b98','#55e4ce','#6742a2','#215ba9','#087864'],aux=['#008779','#beb3fc','#027a7e','#128477','#4253a3'];
function picture(c){
 const i=c.id-41,v=setup(c),d=c.calc(v,0),dark=i===1;
 const bg=['#eff4f8','#0e1628','#f4f3f9','#f1f5fa','#eef5f4'][i],paper=dark?'#17243a':'#fff',ink=dark?'#edf2ff':['#102e43','#103f43','#2b2851','#142b4c','#143f45'][i],stone=dark?'#b1c1de':'#4c6476',grid=dark?'#344762':'#dce5ed',a=rgb[i],b=aux[i],g='#b1c6d9',o='#db873e',violet='#8267bb';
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
 const num=(x,y,n,k)=>{text(x,y,n,47,740);text(x,y+33,k,21,500,stone)};
 rect(0,0,1200,630,bg,0); rect(42,45,86,86,a,17);
 html+=`<path transform="translate(56 59) scale(1.8)" d="${icons[c.id]}" fill="none" stroke="${dark?bg:'#fff'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
 text(153,81,c.title,45,760);text(155,125,c.subject,29,550,stone);
 text(1155,80,'SAR '+c.budget+'M',35,730,a,'end');text(1155,119,'SIMULATION',20,650,stone,'end');


 if(i===0){
 const cards=[["Checks complete",d.safe.toFixed(1)+"%",a],["Forecast cost","SAR "+(d.cost/1e6).toFixed(1)+"M",ink],["First-pass quality",d.quality.toFixed(1)+"%",b],["Wall accepted",d.share.toFixed(1)+"%",a]];
 cards.forEach(([k,t,f],j)=>{let x=42+j*282;rect(x,166,270,116);text(x+22,207,k,22,550,stone);text(x+22,256,t,35,750,f)});
 rect(42,296,702,251);text(68,338,"Accepted quay wall",26,700);text(715,338,d.accepted*25+" of 600 m",24,690,a,"end");
 d.berths.forEach((q,j)=>{let y=370+j*44;text(68,y+17,q.name,21,550,stone);for(let t=0;t<6;t++)rect(167+t*78,y,70,22,t<q.actual?a:grid,5);text(715,y+18,q.actual*25+" m",19,680,ink,"end")});
 rect(758,296,400,251,ink);text(786,344,"To finish by 30 September",22,540,"#daeafb");text(786,420,d.need+" sections",46,720,paper);text(786,456,"per week",25,600,"#7eeee1");text(786,509,"Current pace   /   "+v.pace+" per week",22,530,paper);
 }else{
 rect(42,166,728,381);rect(784,166,374,381);
 const side=(title,a1,t1,a2,t2,note)=>{
 text(810,214,title,23,700,a);num(810,289,a1,t1);line(810,350,1129,350);num(810,413,a2,t2);text(810,509,note,20,540,stone)};
 if(i===1){
 text(70,211,"Total depot load",26,700);text(742,211,v.buses+" buses",22,600,stone,"end");
 legend(79,253,"Building",b);legend(234,253,"Charging",a);legend(404,253,"Power limit",o);
 for(let j=0;j<3;j++){let y=475-90*j;line(138,y,738,y);text(126,y+7,fmt(550*j),18,540,stone,"end")}
 d.hourly.forEach((q,j)=>{const x=144+60*j,h=q.load*90/550,h2=q.plan*90/550;rect(x,475-h,48,h,b,3);if(h2>0)rect(x,475-h-h2,48,h2,a,3);if(j%2===0)text(x+22,514,['20:00','22:00','00:00','02:00','04:00'][j/2],18,550,stone,"middle")});line(138,295,738,295,o,3,"7 4");text(84,296-21,"kW",16,600,stone,"middle");
 side("Overnight plan",fmt(d.energy)+" kWh","delivered by 6 am","SAR "+fmt(d.saved),"saved per night","vs. immediate charging");
 }else if(i===2){
 text(70,211,"10,000 cost simulations",26,720);legend(80,255,"Within SAR 840M",a);legend(333,255,"Over budget",o);
 for(let j=0;j<3;j++){let y=468-78*j;line(132,y,731,y);text(122,y+7,fmt(500*j),18,550,stone,"end")}
 d.bins.forEach((q,j)=>{const x=132+j*30,y=468-.156*q.inside;rect(x,468-.156*q.hits,26,.156*(q.hits-q.inside),o,1);rect(x,y,26,.156*q.inside,a,1)});
 for(let j=0;j<=20;j+=5)text(132+30*j,499,d.low+j*d.binSize,18,560,stone,"middle");
 text(428,530,"Total project cost (SAR M)",18,600,stone,"middle");line(132+30*(d.cap-d.low)/d.binSize,273,132+30*(d.cap-d.low)/d.binSize,470,ink,2.5,'7 6');
 side("Budget coverage",d.cover.toFixed(2)+"%","with a SAR 60M reserve","SAR "+d.needed+"M","reserve to cover 80%","Rounded up to SAR 1M");
 }else if(i===3){
 text(70,211,"Two-crew schedule",26,720);text(738,211,d.best.days+" days",23,700,a,"end");
 const colors=[g,a,b,violet,o];
 ['Walls','MEP','Ceilings','Finishes','Checks'].forEach((k,j)=>legend([76,193,297,450,598][j],250,k,colors[j]));
 const dx=603/45;
 for(let j=0;j<=45;j+=9){line(123+j*dx,271,123+j*dx,489);text(123+j*dx,522,'D'+j,17,600,stone,'middle')}
 d.best.floors.forEach((fl,j)=>{const y=275+j*21.9;text(108,y+13,'F'+(j+1),16,540,stone,'end');fl.forEach((z,k)=>rect(123+z.start*dx,y,z.duration*dx-1,16,colors[k],2))});
 side("Second MEP crew",(d.base.days-d.best.days)+" days","saved across 10 floors","SAR "+fmt((d.base.cost-d.best.cost)/1000)+"k","net saving after fees","Compared with one crew");
 }else{
 text(70,211,"Weekly stock balance",26,720);legend(80,253,"Current policy",a);legend(307,253,"Earlier order",b);
 const zero=463;
 for(let j=0;j<=250;j+=50){let y=zero-.67*j;line(140,y,735,y,j===0?stone:grid);text(124,y+6,j+" t",17,550,stone,"end")}
 for(let j=0;j<12;j++)text(147+j*52,516,"W"+(j+1),16,600,stone,"middle");
 curve(d.best.ledger.map(z=>z.net),147,zero,572,167.5,250,b,true);
 curve(d.current.ledger.map(z=>z.net),147,zero,572,167.5,250,a);
 d.current.ledger.forEach((z,j)=>{if(z.net<0)dot(147+j*52,zero-z.net*.67,7,o)});
 side("Reorder decision",d.best.trigger+" t","recommended reorder point","0 t late","over 12 weeks","61 reorder points tested");
 }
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



