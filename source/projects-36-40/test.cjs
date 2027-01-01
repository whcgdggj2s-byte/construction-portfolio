'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {cases,setup,validate}=require('./cases.cjs'),views=require('./views.cjs');
const ui=fs.readFileSync(path.join(__dirname,'ui.js'),'utf8');
let renders=0;
function check(id,idx=0,edits={},render=false){
 const C=cases[id-36],v={...setup(C,idx),...edits};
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

const home=check(36);
assert.deepEqual([home.done,home.fix,home.wait,home.need,home.days,home.cost],[138,24,18,3,21,359400000]);
assert.equal(check(36,0,{pace:3}).late,0);
assert.ok(validate(cases[0],{...setup(cases[0]),s0:1},0));
const all={};
for(let i=0;i<6;i++){all['a'+i]=30;all['s'+i]=0}
assert.equal(check(36,0,all,true).days,0);
const trial=check(37);
assert.deepEqual([trial.bad,trial.hours,trial.cost,trial.yield],[4,20,9600,90]);
assert.equal(trial.ppk.toFixed(2),'0.39');
assert.equal(check(37,1).ppk.toFixed(2),'1.50');
assert.equal(check(37,0,{offset:-.74}).bad,4);
assert.equal(check(37,0,{offset:.74}).sample.filter(q=>q.d===1&&q.bad).length,0);
assert.equal(check(37,0,{offset:1.2,limit:.5},true).bad,40);
for(const o of [-1.2,-.3,0,.11,1.2])for(const s of [50,100,170,200]){
 const q=check(37,0,{offset:o,spread:s});assert.ok(Math.abs(q.mean-o)<1e-9);
 assert.ok(Math.abs(q.sd-trial.sd*s/100)<1e-9);
}
const t=check(38);
assert.deepEqual([t.current.total,t.current.late,t.missing,t.count,t.best.a,t.best.b,t.best.total,t.best.finish],[10140000,2,8,25,16,8,10048000,8]);
assert.equal(check(38,3).best.a,24);
assert.equal(check(38,0,{okA:0,okB:0},true).best,null);
for(const cap of [1,3,4,12])for(const units of Array.from({length:25},(_,i)=>i)){
 const q=check(38,0,{capA:cap,units});
 let a=0,b=0;
 for(const wk of q.weeks){
  if(wk.wk>=5)a=Math.min(a+cap,units); if(wk.wk>=3)b=Math.min(b+3,24-units);
  assert.deepEqual([wk.a,wk.b],[a,b]);
 }
 assert.equal(a+b,24);assert.equal(q.best.total,Math.min(...q.options.map(z=>z.total)));
}
const pump=check(39);
assert.deepEqual([0,1,2].map(i=>check(39,i).best.mm),[315,250,355]);
assert.deepEqual([Math.round(pump.saving),pump.payback],[101230,10]);
for(const rate of [0,6,18])for(const flow of [50,120,200]){
 const q=check(39,0,{rate,flow});
 for(const p of q.pipes){
  let sum=p.capital;
  for(let year=1;year<=15;year++){sum+=p.annual/(1+rate/100)**year;assert.ok(Math.abs(p.series[year]-sum)<.0001)}
 }
}
const bim=check(40);
assert.deepEqual([bim.open,bim.ready,bim.hours,bim.days,bim.cost],[6,1,35,6,6300]);
assert.equal(check(40,0,{f1:1}).ready,2);
const closed=check(40,0,Object.fromEntries(Array.from({length:12},(_,i)=>['f'+(i+1),1])),true);
assert.deepEqual([closed.ready,closed.days,closed.cost,closed.open],[4,0,0,0]);
for(let mask=0;mask<4096;mask++){
 const changes=Object.fromEntries(Array.from({length:12},(_,i)=>['f'+(i+1),(mask>>i)&1]));
 const r=check(40,0,changes);
 assert.equal(r.zones.reduce((s,z)=>s+z.n,0),r.open);
 assert.equal(r.teams.reduce((s,z)=>s+z.h,0),r.hours);
 assert.equal(r.ready,[7,56,448,3584].filter(m=>(mask&m)===m).length);
}
console.log("All 20 presets,",renders,"view sets, calendar and cost models, 100 supply checks and 4,096 coordination combinations passed.");

