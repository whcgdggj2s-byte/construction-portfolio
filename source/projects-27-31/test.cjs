'use strict';
const {cases,setup,validate}=require('./cases.cjs');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const views=require('./views.cjs'),ui=fs.readFileSync(path.join(__dirname,'ui.js'),'utf8');
const root=process.argv[2],near=(a,b)=>assert(Math.abs(a-b)<1e-5,[a,b].join(' vs '));
const result=(id,i=0,changes={})=>{const c=cases[id-27],v={...setup(c,i),...changes};assert.equal(validate(c,v,i),'');return c.calc(v,i)};
let n=0,rendered=0;
function check(c,i,changes={}){
 const v={...setup(c,i),...changes},r=result(c.id,i,changes);n++;
 const visit=x=>{if(typeof x==='number')assert(Number.isFinite(x));if(x&&typeof x==='object')Object.values(x).forEach(visit)};visit(r);
 if(c.id===27){near(r.cost,v.civil+v.plant+v.cables+v.other);near(r.safety*v.due,v.closed*100);near(r.quality*v.checked,v.passed*100);assert.equal(r.actual.at(-1),v.actual);assert.equal(r.planned.at(-1),v.planned)}
 if(c.id===28){
 assert.equal(r.into+r.reuse,v.fill);assert.equal(r.out+r.reuse,v.cut);assert(r.reuse<=r.approved);
 assert.equal(r.trips,Math.ceil(r.into/v.truck)+Math.ceil(r.out/v.truck));
 assert(r.duration*v.cycles*v.fleet>=r.trips);assert((r.duration-1)*v.cycles*v.fleet<r.trips);
 assert(r.need*v.days*v.cycles>=r.trips);assert((r.need-1)*v.days*v.cycles<r.trips);
 near(r.cost,v.rate*r.trips+v.borrow*r.into+v.process*r.reuse+v.tip*r.out)}
 if(c.id===29){
 let rent=0,buy=v.price*1e6;assert.equal(r.curve.length,36);
 for(const row of r.curve){
 const factor=(1+v.rate/100)**(-row.n/12);
 rent+=v.rent*1000*factor;buy+=v.service*1000*factor;
 near(rent,row.rent);near(buy-v.price*1e6*Math.max(0,v.resale-v.loss*row.n)*factor/100,row.buy);
 }
 assert.equal(r.n,v.months);near(r.save,r.rent-r.buy);near(r.margin+r.lowest,v.cap*1e6)}
 if(c.id===30){
 let issued=0,site=0,stored=0;for(const w of r.weeks){issued+=w.release;
 assert.equal(w.before,w.shipped+site);assert(w.before<=v.storage&&w.before>=0);
 assert(w.installed<=v.lifts&&w.shipped<=v.dispatch&&w.release<=v.release&&w.plant>=0);
 if(w.w<v.start)assert.equal(w.installed,0);
 site=w.site;stored+=site;assert.equal(site,w.before-w.installed);assert.equal(issued,site+w.plant+w.done)}
 assert.equal(r.weeks.at(-1).done,v.count);assert.equal(stored,r.unitWeeks);
 assert.equal(r.byTarget,r.weeks.filter(w=>w.w<=v.deadline).reduce((s,w)=>s+w.installed,0));
 near(r.cost,(v.price*v.count+r.duration*v.weekly)*1000+v.holding*stored)}
 if(c.id===31){assert.equal(r.total,r.passed+r.failed+r.pending);assert.equal(r.open,r.failed+r.pending);
 assert.equal(r.bill,1000*(r.failed*v.cost+r.pending*v.fresh));
 for(const row of r.rows){assert(row.pending>=0);assert.equal(row.days,Math.ceil((row.pending+row.f)/row.rate)+(row.f?row.lead:0));if(row.open)for(const prior of row.waits)assert(row.start>=r.rows[prior].end)}
 if(r.open)assert.equal(r.end,r.rows.at(-1).end)}
 for(const w of [375,1366]){
 const html=vm.runInNewContext(ui+'\n'+views[c.id].toString()+'\n;[view(v,r,false),view(v,r,true),inputForm(v),methodPage(),overviewFooter()].join("")',{C:c,window:{innerWidth:w},v,r,week:0,idx:i});
 assert(!/undefined|NaN|Infinity|<script\b|\[object Object\]/.test(html),'Rendered values in project '+c.id);rendered+=5}
}
for(const c of cases){
 assert.equal(c.skills.length,5);
 for(let i=0;i<c.presets.length;i++)check(c,i);
 assert(validate(c,{},0));assert(validate(c,setup(c),-1));
 if(root){
 const dir=path.join(root,'projects',c.slug);
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),png=fs.readFileSync(path.join(dir,'preview.png'));
 new vm.Script(html.match(/<script>([\s\S]*)<\/script>/)[1]);assert(!/<script [^>]*src=|<link rel="stylesheet"/.test(html));
 assert(html.includes('/'+c.slug+'/preview.png"'));assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630)}
}
assert.equal(cases.filter(c=>c.subject.includes('KPI')).length,1);
assert.deepEqual(result(27).flags,[true,false,false,false]);near(result(27).delta,4.8);
assert(validate(cases[0],{...setup(cases[0]),passed:189},0));
check(cases[0],0,{passed:0,closed:0,actual:100,planned:100});
for(const usable of [0,1,70,99,100])for(const fill of [1000,154000,180000,600000])check(cases[1],0,{usable,fill});
assert.equal(result(28).trips,5858);assert.equal(result(28).need,27);assert.equal(result(28).duration,49);assert.equal(result(28).cost,4141080);
for(const rate of [0,6,20])for(const months of [1,9,15,18,36])check(cases[2],0,{rate,months});
check(cases[2],0,{loss:0,rate:0,resale:100,service:0});check(cases[2],0,{months:36,resale:45,loss:2});
assert.equal(result(29).crossover,15);assert.equal(Math.round(result(29).save),308983);assert.equal(result(29,1).choice,'Rent');
assert.deepEqual([0,1,2].map(i=>result(30,i).duration),[12,11,12]);assert.equal(result(30).byTarget,110);
for(const storage of [5,60])for(const start of [1,6])for(const dispatch of [5,30])check(cases[3],0,{storage,start,dispatch,count:180});
assert.deepEqual([0,1,2,3].map(i=>result(31,i).end),[20,17,25,0]);assert.equal(result(31).bill,162000);assert.deepEqual(result(31).critical,[0,2,5]);
assert(validate(cases[4],{...setup(cases[4]),p5:1},0));check(cases[4],0,{r1:1,d1:20,f1:9});
console.log(n+' scenarios passed, '+rendered+' rendered section checks, 5 models.');
