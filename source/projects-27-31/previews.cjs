'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {cases,setup}=require('./cases.cjs'),{icons}=require('./build.cjs');
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:0});
const txt=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const rgb=['#11749b','#148275','#aeb5ff','#255d9a','#315eca'],aux=['#1b9d81','#4386b2','#48dcc3','#12a49b','#26a594'];
function picture(c){
 const i=c.id-27,v=setup(c),d=c.calc(v,0),dark=i===2;
 const bg=['#eff4f8','#eef5f3','#0e1628','#eef3f8','#eff3f9'][i],paper=dark?'#17243a':'#fff',ink=dark?'#edf2ff':['#102e43','#103f43','#fff','#172f4d','#142b4c'][i],stone=dark?'#b1c1de':'#4c6476',grid=dark?'#344762':'#dce5ed',a=rgb[i],b=aux[i],g='#b1c6d9',o='#db873e',violet='#8267bb';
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
 text(153,81,c.title,50,760);text(155,125,c.subject,29,550,stone);
 text(1155,80,'SAR '+c.budget+'M',35,730,a,'end');text(1155,119,'SIMULATION',20,650,stone,'end');
 if(i===0){
 const cards=[['Safety actions',d.safety.toFixed(1)+'%',b],['Actual spend',d.cost.toFixed(1)+'M',o],['First-pass rate',d.quality.toFixed(1)+'%',a],['Progress',v.actual+'%',violet]];
 cards.forEach(([k,n,f],j)=>{const x=42+282.5*j;rect(x,166,268,117);rect(x+20,188,6,71,f,3);text(x+41,209,k,22,570,stone);text(x+40,259,n,40,740)});
 rect(42,300,654,248);rect(712,300,444,248);text(67,342,'Progress',25,700);legend(395,341,'Actual',a);legend(524,341,'Planned','#809bb4');
 for(let z=0;z<4;z++){line(127,494-42*z,656,494-42*z);text(113,501-z*42,z*20+'%',17,550,stone,'end')}
 curve(d.planned,127,494,529,126,60,'#849db4',true);curve(d.actual,127,494,529,126,60,a);
 d.months.forEach((k,j)=>text(127+j*105.8,526,k,18,550,stone,'middle'));
 ring(834,423,83,d.spend,[a,b,o,violet],d.cost.toFixed(1)+'M','SAR spent');
 ['Civil works','Equipment','Installation','Controls'].forEach((k,j)=>legend(958,378+36*j,k,[a,b,o,violet][j]));
 }else if(i===1){
 rect(42,164,678,384);rect(737,164,419,384,ink);
 text(72,216,'Material balance',29,740);text(683,215,'m³',24,550,stone,'end');
 const total=603/v.cut;
 [['Excavation',v.cut,'Disposal',d.out,o],['Required fill',v.fill,'Imports',d.into,b]].forEach(([k,n,label,count,f],j)=>{
 let y=277+j*138;text(73,y,k,24,580);text(680,y,fmt(n),26,710,ink,'end');
 rect(73,y+16,total*d.reuse,33,a,4);rect(76+total*d.reuse,y+16,total*count-3,33,f,4);
 legend(81,y+84,'Reused  '+fmt(d.reuse),a);legend(426,y+84,label+'  '+fmt(count),f)});
 text(771,217,'Haul window',29,680,'#fff');text(771,306,d.need+' trucks',55,750,'#86e9cd');text(771,347,'to finish in '+v.days+' working days',23,550,'#d8edeb');line(771,383,1119,383,'#417174');
 text(771,435,'Current fleet',22,500,'#c5e1dc');text(1120,435,v.fleet+' trucks',24,700,'white','end');text(771,496,'Forecast',22,500,'#c5e1dc');text(1120,496,d.duration+' days',24,700,'white','end');
 }else if(i===2){
 rect(42,164,422,384);rect(481,164,675,384);
 text(75,216,'LOWER PRESENT COST',20,660,stone);text(72,281,d.choice+' the rig',50,740);text(74,350,'SAR '+fmt(d.save),43,720,b);text(75,390,'estimated saving in '+v.months+' months',22,490,stone);line(75,437,432,437);text(75,492,'First cheaper in month '+d.crossover,23,620);
 text(513,215,'Cost in today’s SAR',26,680);legend(910,215,'Rent',a);legend(1033,215,'Buy',b);
 for(let j=0;j<5;j++){line(562,486-56*j,1113,486-56*j);text(548,494-56*j,2*j+'M',18,550,stone,'end')}
 const month=n=>562+(n-1)*551/35;
 line(month(v.months),256,month(v.months),486,stone,2,"6 7");
 ['rent','buy'].forEach((key,j)=>{const f=[a,b][j];curve(d.curve.map(q=>q[key]),562,486,551,224,8e6,f,false,false);dot(month(v.months),486-224*d[key]/8e6,7,f)});
 [1,6,12,18,24,30,36].forEach(j=>text(month(j),521,'M'+j,18,500,stone,'middle'));
 }else if(i===3){
 rect(42,164,1114,384);
 text(72,216,'Weekly sequence',27,700);legend(440,216,'Delivered',g);legend(604,216,'Installed',a);line(802,195,802,518);
 const dx=58;
 for(let j=0;j<4;j++){line(93,477-j*72,772,477-j*72);text(81,485-j*72,j*4,18,600,stone,'end')}
 d.weeks.forEach((z,j)=>{const x=100+dx*j;rect(x,477-z.shipped*18,19,z.shipped*18,g,2);rect(x+21,477-z.installed*18,19,z.installed*18,a,2);text(x+20,515,'W'+z.w,17,540,stone,'middle')});
 line(91+dx*v.deadline,244,91+dx*v.deadline,487,o,4,"8 6");
 text(842,220,'WEEK '+v.deadline+' TARGET',20,680,stone);num(840,296,d.byTarget+' / '+v.count,'girders installed');line(840,369,1118,369);text(840,438,'Week '+d.duration,42,740,a);text(840,481,'forecast completion',22,540,stone);
 }else{
 rect(42,164,720,384);rect(779,164,377,384);
 text(71,215,'Test records',26,750);legend(329,215,'Passed',a);legend(464,215,'Failed',o);legend(594,215,'Pending',g);
 d.rows.forEach((z,j)=>{const y=277+j*46;text(72,y,z.name,21,540,ink);let x=287;[z.p,z.f,z.pending].forEach((n,q)=>{const w=n*348/z.q;rect(x,y-18,w,20,[a,o,g][q],1.5);x+=w});text(735,y,z.p+' / '+z.q,21,620,ink,'end')});
 text(967,216,'Checks remaining',26,700,ink,'middle');ring(968,358,96,[d.failed,d.pending],[o,b],''+d.open,'open tests');legend(818,515,d.failed+' retests',o);legend(970,515,d.pending+' pending',b);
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
