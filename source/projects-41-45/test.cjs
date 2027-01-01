'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {cases,setup,validate}=require('./cases.cjs'),views=require('./views.cjs');
const ui=fs.readFileSync(path.join(__dirname,'ui.js'),'utf8');
let renders=0;
function check(id,idx=0,edits={},render=false){
 const C=cases[id-41],v={...setup(C,idx),...edits};
 assert.equal(validate(C,v,idx),'');
 const r=C.calc(v,idx);
 if(render)for(const w of [360,1280]){
  const html=vm.runInNewContext(ui+'\n'+views[id].toString()+'\n;[caseIntro(),view(v,r,false),view(v,r,true),inputForm(v),methodPage(),overviewFooter()].join("")',{C,v,r,idx,window:{innerWidth:w}});
  assert.ok(html.length>2000);assert.doesNotMatch(html,/undefined|NaN|Infinity/);renders++;
 }
 return r;
}
for(const C of cases){
 for(let idx=0;idx<C.presets.length;idx++)check(C.id,idx,{},true);
 assert.ok(validate(C,{},0));assert.ok(validate(C,setup(C),-1));
 if(process.argv[2]){
  const dir=path.join(process.argv[2],'projects',C.slug);
  const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
  const scripts=[...html.matchAll(/<script>([^]*?)<\/script>/g)];assert.ok(scripts.length);
  for(const m of scripts)new vm.Script(m[1]);
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+rel="stylesheet"/i);
  const png=fs.readFileSync(path.join(dir,'preview.png'));
  assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
 }
}

const quay=check(41);
assert.deepEqual([quay.accepted,quay.gap,quay.need,quay.weeks,quay.cost],[15,-50,3,5,644800000]);
assert.equal(check(41,0,{pace:3}).weeks,3);
assert.equal(check(41,0,{a0:6,a1:6,a2:6,a3:6},true).weeks,0);
for(let i=1;i<=6;i++){
 const q=check(41,0,{pace:i,a0:0,a1:0,a2:0,a3:0},true);
 assert.equal(q.path.at(-1).actual,24); assert.equal(q.weeks,Math.ceil(24/i));
}
const charge=check(42);
assert.deepEqual([charge.energy,charge.peak,charge.fastPeak,charge.saved,charge.minCap],[5760,1100,3370,1026,910]);
assert.equal(check(42,0,{limit:900},true).saved,null);assert.equal(check(42,0,{limit:910}).unserved,0);
assert.equal(check(42,0,{low:.34},true).saved,0);
for(let buses of [10,32,60])for(let energy of [60,180,280])for(let power of [30,90,150])for(let limit of [500,900,910,1100,1500,3000]){
 const d=check(42,0,{buses,energy,power,limit});
 assert.equal(d.unserved===0,d.minCap<=limit);
 assert.ok(Math.abs(d.hourly.reduce((s,h)=>s+h.plan,0)-d.delivered)<1e-6);
 assert.ok(d.hourly.every(h=>h.total<=limit+1e-7&&h.plan>=0&&h.plan<=d.capacity+1e-7));
 assert.equal(d.saved===null,d.unserved>0);
 assert.equal(d.delivered+d.unserved,buses*energy);
}
const risk=check(43),p80=check(43,0,{reserve:risk.needed});
assert.deepEqual([risk.n,risk.within,risk.needed,p80.within],[10000,7288,68,8072]);
assert.ok(check(43,0,{reserve:risk.needed-1}).cover<80);
assert.equal(risk.target,p80.target);
for(let p of [0,100])for(let factor of [50,150])for(let reserve of [0,300]){
 const q=check(43,0,{rock:p,lining:p,haul:p,access:p,plant:p,factor,reserve},true);
 assert.equal(q.bins.reduce((s,z)=>s+z.hits,0),q.n);
 assert.equal(q.bins.reduce((s,z)=>s+z.inside,0),q.within);
 assert.ok(q.median<=q.target&&q.target<=q.p90&&q.needed<=300);
}
const fit=check(44);
assert.deepEqual([fit.base.days,fit.best.days,fit.best.n,fit.base.cost-fit.best.cost],[59,41,2,391000]);
assert.equal(check(44,2,{},true).best,null);
for(let idx=0;idx<4;idx++)for(let {floors,n,days} of check(44,idx).options){
 assert.equal(days,floors.at(-1).at(-1).end);
 floors.forEach((floor,i)=>floor.forEach((task,j)=>{
  let k=i-(j===1?n:1);
  assert.ok(task.start>=(j?floor[j-1].end:0));
  if(k>=0)assert.ok(task.start>=floors[k][j].end);
  assert.equal(task.start+task.duration,task.end);
 }));
}
const inv=check(45);
assert.deepEqual([inv.current.late,inv.current.cost,inv.best.trigger,inv.best.cost,inv.best.late],[30,11590,210,10520,0]);
assert.equal(check(45,0,{lot:80,lead:4,factor:150},true).best,null);
for(let i=0;i<4;i++){
 const m=check(45,i),v=setup(cases[4],i);
 assert.equal(m.candidates.length,61);
 for(const q of m.candidates){
  assert.equal(v.opening+q.ordered-q.incoming-q.volume,q.stock-q.back);
  assert.equal(q.late,q.ledger.reduce((s,t)=>s+t.request-t.onTime,0));
  assert.ok(q.ledger.every(x=>x.net===x.initial+x.arrive-x.debt-x.request));
  assert.equal(q.cost,q.booking+q.holding+q.shortage);
  if(q.late===0)assert.ok(m.best.cost<=q.cost);
 }
}
console.log("Passed 5 models, 20 presets, "+renders+" layout renders and boundary checks.");

