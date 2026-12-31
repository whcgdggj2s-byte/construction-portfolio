'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {cases,setup,validate}=require('./cases.cjs'),views=require('./views.cjs');
const ui=fs.readFileSync(path.join(__dirname,'ui.js'),'utf8');
let renders=0;
function check(id,idx=0,edits={},render=false){
 const C=cases[id-32],v={...setup(C,idx),...edits};
 assert.equal(validate(C,v,idx),'');
 const r=C.calc(v,idx);
 if(id===33){
  assert.ok(r.blend.bars<=r.normal.bars);
  for(const l of r.layouts){
   assert.equal(l.x*7100+l.y*4700+l.z*2300,l.used);
   assert.equal(l.used+l.off,r.length);
   assert.ok(l.off>=v.trim);
  }
  for(const [dim,key] of [['x','a'],['y','b'],['z','c']])
   assert.equal(r.layouts.reduce((n,l)=>n+l[dim]*l.total,0),v[key]*v.bays);
  assert.equal(r.layouts.reduce((n,l)=>n+l.total,0),r.blend.bars);
 }
 if(id===34)for(const z of r.rows){
  assert.equal(z.ef,z.es+z.dur);assert.equal(z.lf,z.ls+z.dur);
  assert.equal(z.float,z.lf-z.ef);assert.equal(z.critical,z.float===0);
  assert.ok(z.float>=0);
  const pred=r.rows.filter(q=>z.pred.split(', ').includes(q.code));
  const next=r.rows.filter(q=>q.pred.split(', ').includes(z.code));
  assert.equal(z.es,Math.max(0,...pred.map(q=>q.ef)));
  assert.equal(z.lf,Math.min(r.days,...next.map(q=>q.ls)));
 }
 if(render)for(const w of [360,1280]){
  const html=vm.runInNewContext(ui+'\n'+views[id].toString()+'\n;[view(v,r,false),view(v,r,true),inputForm(v),methodPage(),overviewFooter()].join("")',{C,v,r,idx,window:{innerWidth:w}});
  assert.ok(html.length>2000);assert.doesNotMatch(html,/undefined|NaN|Infinity/i);renders++;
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
const k=check(32);
assert.deepEqual([k.total,k.planned,k.remaining,k.gap,k.needed,k.late,k.cost],[8400,9600,3600,-1200,106,2,268.5]);
assert.ok(validate(cases[0],{...setup(cases[0]),passed:121},0));
assert.equal(check(32,0,{pace:106}).late,0);
assert.equal(check(32,0,{s0:2000,s1:2000,s2:2000,s3:2000,s4:2000,s5:2000},true).days,0);
const bars=check(33);
assert.deepEqual([bars.pieces,bars.normal.bars,bars.blend.bars,Math.round(bars.saved*100)],[3200,1800,1280,4392648]);
assert.equal(Math.ceil(bars.net*1000/(bars.usable*40)),bars.blend.bars/40);
assert.equal(check(33,0,{trim:200}).blend.bars,1280);
assert.ok(check(33,0,{trim:210}).blend.bars>1280);
for(const stock of [8,9,10.5,11.8,12,15])for(const trim of [0,100,210,400])check(33,0,{stock,trim});
for(let lag=0;lag<=20;lag++){
 const r=check(34,0,{lag});
 assert.equal(r.days,43+Math.max(0,lag-3));assert.equal(r.free,3);
 assert.equal(r.effect,46000*Math.max(0,lag-3));
 if(lag>3)assert.deepEqual(r.critical,['A','F','H','J']);
 if(lag===3)assert.ok(r.critical.includes('F')&&r.critical.includes('G'));
}
assert.equal(check(34).effect-check(34,3).effect,135000);
const s=check(35);
assert.equal(Math.round(s.net),647200);assert.equal(s.payback,14);
assert.ok(check(35,0,{use:77}).net<0&&check(35,0,{use:78}).net>0);
for(const years of [5,9,10,15,25]){
 const p=check(35,0,{discount:0,loss:0,years});
 assert.ok(Math.abs(p.net-((3600*1700*.82*.24-130000)*years-8600000-(years>=10?450000:0)))<1e-5);
}
assert.equal(check(35,0,{use:0},true).payback,0);
console.log('Passed all 16 presets,',renders,'view sets, input validation, project calculations and boundary cases.');
