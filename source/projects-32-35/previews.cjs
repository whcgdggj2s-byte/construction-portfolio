'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {cases,setup}=require('./cases.cjs'),{icons}=require('./build.cjs');
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:0});
const txt=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const rgb=['#2467ac','#00786b','#235dc4','#52dfc7'],aux=['#138175','#235f98','#218a95','#aca9fd'];
function picture(c){
 const i=c.id-32,v=setup(c),d=c.calc(v,0),dark=i===3;
 const bg=['#eff4f8','#eef5f3','#eef3f8','#0e1628'][i],paper=dark?'#17243a':'#fff',ink=dark?'#edf2ff':['#102e43','#103f43','#172f4d','#142b4c'][i],stone=dark?'#b1c1de':'#4c6476',grid=dark?'#344762':'#dce5ed',a=rgb[i],b=aux[i],g='#b1c6d9',o='#db873e',violet='#8267bb';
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
 const cards=[['Permit checks',d.safety.toFixed(1)+'%',b],['Cost forecast',d.cost.toFixed(1)+'M',o],['First-pass rate',d.quality.toFixed(1)+'%',violet],['Route accepted',d.completion+'%',a]];
 cards.forEach(([k,n,f],j)=>{const x=42+282.5*j;rect(x,166,268,112);rect(x+20,186,6,71,f,3);text(x+40,207,k,22,560,stone);text(x+39,254,n,39,740)});
 rect(42,294,640,256);rect(697,294,460,256);
 d.sections.forEach((s,j)=>{const y=334+j*37;text(66,y,s.name,19,580);rect(234,y-15,309,16,grid,3);rect(234,y-15,309*s.actual/2000,16,s.gap<0?a:b,3);line(234+309*s.planned/2000,y-20,234+309*s.planned/2000,y+6,ink,3);text(652,y,fmt(s.actual)+' m',20,640,ink,'end')});
 ring(823,421,84,[d.total,d.remaining],[a,grid],(d.total/1000).toFixed(1)+' km','of 12 km');
 text(949,382,'Still to accept',21,570,stone);text(948,432,fmt(d.remaining)+' m',37,740);text(949,477,d.needed+' m/day needed',19,620,a);
 }else if(i===1){
 rect(42,164,694,386);rect(752,164,404,386,ink);
 text(71,215,'Mixed cutting patterns',28,710);text(704,215,v.stock+' m stock',21,540,stone,'end');
 d.layouts.forEach((q,k)=>{const y=269+95*k;
 text(71,y,'P'+(k+1)+'    '+fmt(q.total)+' bars',21,650);text(705,y,q.off+' mm unused per bar',19,520,stone,'end');
 let x=71;rect(x,y+13,633,42,'#d2dfdf',3);
 [q.x,q.y,q.z].forEach((n,j)=>{for(let p=0;p<n;p++){const w=633*[7100,4700,2300][j]/d.length;
 rect(x,y+13,w-2,42,[a,b,'#795399'][j],2);text(x+w/2,y+42,['7.10','4.70','2.30'][j]+' m',19,620,'white','middle');x+=w}})});
 text(781,222,'ESTIMATED STEEL SAVING',20,620,'#dceeee');text(781,293,'SAR '+fmt(d.saved),50,735,'#78e2c8');text(782,342,d.barsSaved+' fewer full bars',25,550,'white');
 line(782,383,1124,383,'#406769');text(782,435,'Separate',22,540,'#bddad6');text(1122,435,fmt(d.normal.bars)+' bars',24,670,'white','end');text(782,500,'Mixed',22,540,'#bddad6');text(1122,500,fmt(d.blend.bars)+' bars',24,670,'white','end');
 }else if(i===2){
 rect(42,164,706,386);rect(765,164,391,386,'#162f55');
 text(70,210,'Activity sequence',26,720);legend(402,210,'Critical',a);legend(537,210,'Extra delay',o);
 d.rows.forEach((z,j)=>{const y=251+j*30; text(70,y,z.name,19,540);rect(250,y-15,460,16,'#ecf2f8',2);
 rect(250+9.2*z.es,y-15,9.2*z.dur,16,z.critical?a:'#96bace',2);
 if(j===5)rect(250+9.2*(z.ef-v.lag),y-15,v.lag*9.2,16,o,1);});
 line(250+9.2*43,230,250+9.2*43,529,'#8b5075',3);
 text(795,219,'DELAY TO COMPLETION',20,670,'#c1d8ef');text(793,292,d.delta+' days',55,740,'#fff');
 text(795,338,'SAR '+fmt(d.overhead)+' overhead',22,560,'#91edda');line(795,380,1125,380,'#43618c');
 text(795,437,'Late shipment',22,560,'#c1d8ef');text(1123,437,v.lag+' days',23,680,'#fff','end');text(795,500,'Spare time',22,560,'#c1d8ef');text(1123,500,d.free+' days',23,680,'#fff','end');
 }else{
 rect(42,164,419,386);rect(478,164,678,386);
 text(73,222,'NET PRESENT VALUE',21,670,stone);text(71,292,'+SAR '+fmt(d.net),45,725,a);
 text(73,340,'Over '+v.years+' operating years',23,510,ink);
 line(73,380,428,380);text(73,437,'On-site use',22,520,stone);text(429,437,v.use+'%',26,670,ink,'end');text(73,500,'Break-even use',22,510,stone);text(429,500,d.threshold.toFixed(2)+'%',26,670,ink,'end');
 text(510,211,'Savings after costs',26,690);text(1123,210,'SAR millions',20,550,stone,'end');legend(520,252,'Today’s value',a);legend(738,252,'Undiscounted',b);
 const y=x=>369-11*x;
 for(const z of [-10,-5,0,5]){line(565,y(z),1117,y(z),z===0?stone:grid,2,z===0?'5 5':'none');text(553,y(z)+6,z,18,500,stone,'end')}
 for(const [name,col,ds] of [['actual',b,true],['net',a,false]]){
 const val=[-d.capital,...d.rows.map(q=>q[name])].map(n=>n/1e6);
 curve(val,565,369,552,110,10,col,ds,false);dot(1117,y(val.at(-1)),7,col)}
 for(let j=0;j<=5;j++)text(565+110.4*j,520,j?'Y'+j*3:'Start',18,540,stone,'middle');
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

