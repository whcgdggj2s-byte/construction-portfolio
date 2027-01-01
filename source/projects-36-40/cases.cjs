'use strict';
// Models are serialised into the five standalone pages. Each calc and validate method is self-contained.
const cases=[
{
 id:36,intro:"Six blocks of 30 homes · 31 January 2027 review · 14 days remaining",slug:"36-jeddah-handover-kpis",title:"Jeddah Garden Villas",subject:"Handover KPI Dashboard",budget:360,tag:"Housing delivery",choice:"Handover plan",detail:"Block review",
 short:"Track handover across 180 villas and test the daily acceptance rate needed to finish on time.",
 ask:"Can the team hand over all 180 homes by 14 February?",
 scope:"This fictional SAR 360M development in Jeddah covers six blocks of 30 villas, local roads and utilities. The review tracks site checks, project cost, inspection quality and final acceptance. Each villa counts once.",
 time:"Construction started in May 2025. At the close of 31 January 2027, the plan calls for 144 accepted homes. The final handover window runs from 1 to 14 February inclusive.",
 groups:[
 ["Homes accepted",Array.from("ABCDEF",(b,i)=>["a"+i,"Block "+b,"of 30",0,30,1,[30,29,25,21,18,15][i]])],
 ["Homes needing corrections",Array.from("ABCDEF",(b,i)=>["s"+i,"Block "+b,"of 30",0,30,1,[0,1,3,6,6,8][i]])],
 ["Checks and final forecast",[
 ["safe","Safety checks on time","of 80",0,80,1,79],["quality","First-time passes","of 100",0,100,1,91],["spent","Cost to date","SAR M",0,600,.1,342.8],["left","Cost to finish","SAR M",0,300,.1,16.6],["pace","Final acceptances per day","homes",1,12,1,2]]]],
 presets:[["Current progress",{}],["Faster handover",{pace:3,left:17.1}],["Extra inspections",{pace:4,left:18.4,safe:80,quality:96}],["Correction backlog",{pace:1,s4:12,s5:12,quality:84,left:21}]],
 validate(v){for(let i=0;i<6;i++)if(v["a"+i]+v["s"+i]>30)return "Block "+"ABCDEF"[i]+" has only 30 villas. Reduce the accepted or correction count.";if(!v.spent&&!v.left)return "Enter a project cost.";},
 calc(v){
 const blocks=Array.from("ABCDEF",(b,i)=>({b,done:v["a"+i],fix:v["s"+i],wait:30-v["s"+i]-v["a"+i]}));
 const sum=k=>blocks.reduce((a,x)=>a+x[k],0),done=sum("done"),fix=sum("fix"),wait=sum("wait"),remain=180-done,days=Math.ceil(remain/v.pace),need=Math.ceil(remain/14),cost=Math.round((v.spent+v.left)*1e6);
 return {blocks,done,fix,wait,remain,days,need,cost,late:days-14,pct:100*done/180,safety:100*v.safe/80,gap:done-144,flags:[v.safe===80,cost<=360e6,v.quality>=95,done>=144]};
 },
 method:[
 ["What counts as accepted?","Each block holds 30 homes. Each home belongs to one group. Homes still awaiting inspection are the balance after subtracting accepted homes and those needing corrections. Squares are grouped by status within each block."],
 ["Safety and quality","Safety covers the latest 80 scheduled walk-throughs. Quality covers a separate sample of 100 initial inspections from the trial stage, including homes corrected later. The two samples stay fixed when block totals change. The illustrative targets are 100% and 95%."],
 ["Cost forecast","Add recorded project cost and the independent estimate to complete. Changing the acceptance rate alone leaves that estimate unchanged. The cost limit is SAR 360 million."],
 ["Time forecast","The target at review is 144 of 180 homes. Round remaining homes divided by daily final acceptances up to whole calendar days. The pace includes corrections and repeat visits. The minimum whole daily rate is the remaining count divided by 14, rounded up."]],
 skills:["Key Performance Indicators","Project Controls","Quality Assurance","Construction Management","Cost Forecasting"]
},
{
 id:37,intro:"40 trial panels · One mounting hole per panel · Compare position with the drawing tolerance",slug:"37-jubail-panel-quality",title:"Jubail Switchgear Plant",subject:"Panel Fit & Process Capability",budget:92,tag:"Manufacturing quality",choice:"Fixture setting",detail:"Sample review",
 short:"Explore 40 panel measurements and see how centring a fixture changes fit, rework and production time.",
 ask:"Would centring the fixture reduce rework on the next batch?",
 scope:"A simulated SAR 92M plant expansion in Jubail includes new equipment for electrical enclosures. This study models the location of a mounting hole in 40 sample panels. The fictional drawing allows the hole centre to sit within 1 mm of its target on either side.",
 time:"The line enters trial production on 3 March 2027. The next batch starts on 10 March, with 400 panels in the base case. The model compares extra correction time with the time available before dispatch. It does not certify component fit or electrical performance.",
 groups:[
 ["Measurement model",[
 ["offset","Fixture offset","mm",-1.2,1.2,.01,.74],["spread","Variation vs trial","%",50,200,5,100],["limit","Tolerance on each side","mm",.5,1.5,.05,1]]],
 ["Next batch",[
 ["batch","Production quantity","panels",40,2000,40,400],["price","Rework per panel","SAR",10,1500,5,240],["mins","Correction time per panel","min",5,120,5,30],["hours","Rework time available","hours",0,120,1,12]]]],
 presets:[["Trial run",{}],["Centred fixture",{offset:0}],["Wider variation",{offset:0,spread:170}],["Tighter tolerance",{limit:.75}]],
 calc(v){
 const u=[-15,26,2,-4,39,-12,8,24,-22,11,-46,17,-19,6,14,-8,30,-2,-11,22,4,-33,-6,15,-24,46,19,-10,12,-39,20,-17,10,-26,33,-20,18,-14,-30,-18];
 const sample=u.map((x,i)=>{const d=Math.round((v.offset+x*v.spread/10000)*10000)/10000;return {id:i+1,d,bad:Math.abs(d)>v.limit+1e-9,raw:x/100}});
 const mean=sample.reduce((a,x)=>a+x.d,0)/40,sd=Math.sqrt(sample.reduce((a,x)=>a+(x.d-mean)**2,0)/39);
 const bad=sample.filter(x=>x.bad).length,rejects=bad*v.batch/40,hours=rejects*v.mins/60;
 const centered=u.filter(x=>Math.abs(x*v.spread/10000)>v.limit+1e-9).length;
 return {sample,mean,sd,ppk:(v.limit-Math.abs(mean))/(3*sd),bad,rejects,hours,cost:rejects*v.price,yield:100*(40-bad)/40,centered,extra:hours-v.hours,low:sample.filter(x=>x.d< -v.limit-1e-9).length};
 },
 method:[
 ["How the trial works","The same 40 fictional position deviations are used in every scenario. Multiply each centred deviation by the variation percentage, then add the fixture offset. Positive and negative values represent opposite sides of the target."],
 ["Fit and tolerance","The shaded band runs from minus to plus the chosen tolerance. A measurement on a boundary passes. First-pass yield is the number inside the band divided by 40. All limits are examples for this exercise."],
 ["Performance index (Ppk)","Take the smaller distance from the sample mean to either limit and divide by three times the overall sample standard deviation, calculated with 39 degrees of freedom. A negative index means the mean is outside the limits. No process stability or long-term capability claim is implied."],
 ["Rework forecast","Apply the observed miss rate to the next batch, assuming one correction per miss. Multiply by time and cost per correction. The projection uses the sample, without fitting a normal distribution. Zero observed misses cannot guarantee zero future defects."]],
 skills:["Statistical Process Control","Quality Control","Process Improvement","Manufacturing","Root Cause Analysis"]
},
{
 id:38,intro:"24 transformers · Two suppliers · Includes delivered prices, order fees and late costs",slug:"38-tabuk-transformer-orders",title:"Tabuk Wind Farm",subject:"Transformer Order Allocation",budget:780,tag:"Strategic procurement",choice:"Supply scenario",detail:"Order options",
 short:"Compare all 25 ways to split an order for 24 transformers across two suppliers, including testing and delay costs.",
 ask:"Is it worth paying more per transformer to avoid a late delivery?",
 scope:"The simulated SAR 780M Tabuk wind farm includes access roads, foundations and electrical works. This package covers 24 identical transformers. Supplier A quotes a lower price per unit. Supplier B can begin deliveries earlier under the original assumptions.",
 time:"Both orders can start on 4 April 2027. Each delivery week ends on Saturday. All units are needed at site by the end of the selected target week. The dashboard compares delivered cost, supplier evidence and timing.",
 groups:[
 ...["A","B"].map((n,i)=>["Supplier "+n,[
 ["price"+n,"Delivered unit price","SAR k",150,850,1,[410,431][i]],["first"+n,"First delivery","week",1,12,1,[5,3][i]],["cap"+n,"Delivery capacity","units/week",1,12,1,[4,3][i]],["ok"+n,"Documents accepted","0 or 1",0,1,1,1]]]),
 ["Package assumptions",[
 ["units","Units from A","of 24",0,24,1,24],["setup","One-time fee for B","SAR k",0,300,5,40],["target","Required by end of","week",3,16,1,8],["delay","Extra site cost per late week","SAR k",0,800,5,150]]]],
 presets:[["Lowest unit price",{}],["Split purchase",{units:16}],["Limited output at A",{capA:3,units:12}],["B approval pending",{okB:0,units:16}]],
 calc(v){
 const options=Array.from({length:25},(_,a)=>{
 const b=24-a,endA=a?v.firstA+Math.ceil(a/v.capA)-1:0,endB=b?v.firstB+Math.ceil(b/v.capB)-1:0;
 const finish=Math.max(endA,endB),late=Math.max(0,finish-v.target),supply=(a*v.priceA+b*v.priceB+(b?v.setup:0))*1000,delay=late*v.delay*1000;
 return {a,b,endA,endB,finish,late,supply,delay,total:supply+delay,eligible:!!((!a||v.okA)&&(!b||v.okB))};
 });
 const rank=(a,b)=>a.total-b.total||a.finish-b.finish||b.a-a.a;
 const eligible=options.filter(o=>o.eligible).sort(rank),best=eligible[0]||null,ontime=eligible.find(o=>!o.late)||null,current=options[v.units];
 const weeks=Array.from({length:Math.max(current.finish,v.target)},(_,i)=>{
 const sent=(qty,s,c)=>Math.min(qty,Math.max(0,(i+2-s)*c));
 const a=sent(current.a,v.firstA,v.capA),b=sent(current.b,v.firstB,v.capB);
 return {wk:i+1,a,b,total:a+b};
 });
 return {options,current,best,ontime,count:eligible.length,weeks,missing:24-weeks[v.target-1].total};
 },
 method:[
 ["Offer evidence","Both offers use the same fictional requirements. A value of 1 means the drawing, test plan and sample report have been accepted. Zero means evidence is pending. A supplier with pending documents may be explored but any split using it is excluded from the shortlist. This is separate from individual factory tests."],
 ["Delivery calendar","Each supplier starts at its own first delivery week. Each can deliver up to its weekly capacity until its quantity is complete. Deliveries can run in parallel. Each week starts on Sunday and ends on Saturday. Zero units means no delivery or fee for that supplier."],
 ["Comparable cost","Multiply each delivered price by its quantity. Include the one-time fee only if B supplies units. Add the weekly site cost for each week the final delivery falls beyond the target. Values exclude tax, financing and unpriced risks."],
 ["Selection rule","Enumerate every whole-unit split from 0 to 24 units at A. Among eligible options the lowest combined cost ranks first, with earlier final delivery breaking ties, then more units at A. The on-time shortlist separately enforces the delivery date."]],
 skills:["Procurement","Supplier Evaluation","Supply Chain Management","Cost Analysis","Project Scheduling"]
},
{
 id:39,intro:"3 km pipeline · Equal water delivery · Compare costs in today’s riyals",slug:"39-al-ahsa-pumping-cost",title:"Al Ahsa Irrigation Network",subject:"Pipe Size & Pumping Cost",budget:128,tag:"Water and energy",choice:"Demand profile",detail:"Cost comparison",
 short:"Compare three pipeline sizes and find when a higher installation cost pays for itself through lower pumping energy.",
 ask:"Which pipe size has the lowest combined cost of installation and electricity?",
 scope:"This fictional SAR 128M irrigation scheme in Al Ahsa includes a reservoir, pumping station and distribution pipes. The comparison covers one 3 km delivery line with three pipe sizes. Each option supplies the same flow for the same hours.",
 time:"The line is due to open in January 2028. The calculation estimates future electricity payments over the selected operating years. The whole installation cost is paid just before opening. The model assumes every option meets the same inspection and delivery requirements.",
 groups:[
 ["Water delivery",[
 ["flow","Flow rate","L/s",50,200,5,120],["hours","Pump operation","hours/year",500,8000,100,4000],["head","Fixed lift and outlet head","m",5,90,1,32],["eff","Overall pump efficiency","%",45,90,1,75]]],
 ["Cost assumptions",[
 ["tariff","Electricity price","SAR/kWh",.05,.8,.01,.24],["years","Savings forecast","years",5,25,1,15],["rate","Discount rate","%",0,18,.5,6]]],
 ["Installed pipeline cost",[
 ["a","250 mm","SAR k",400,8000,10,1800],["b","315 mm","SAR k",400,8000,10,2050],["c","355 mm","SAR k",400,8000,10,2270]]]],
 presets:[["Typical demand",{}],["Short operating hours",{hours:1600}],["Higher flow",{flow:165}],["Longer operating hours",{hours:7300}]],
 calc(v){
 const ann=y=>v.rate?(1-(1+v.rate/100)**(-y))/(v.rate/100):y;
 const pipes=[250,315,355].map((mm,i)=>{
 const friction=[36,12,6][i]*(v.flow/120)**2,head=v.head+friction,kw=9.81*(v.flow/1000)*head/(v.eff/100),kwh=kw*v.hours,annual=kwh*v.tariff,capital=[v.a,v.b,v.c][i]*1000;
 const series=Array.from({length:v.years+1},(_,y)=>capital+annual*ann(y));
 return {mm,i,friction,head,kw,kwh,annual,capital,series,powerPV:annual*ann(v.years),total:series[v.years]};
 });
 const ranked=[...pipes].sort((a,b)=>a.total-b.total||a.capital-b.capital),best=ranked[0],base=pipes[0];
 const payback=best.series.findIndex((s,i)=>s<=base.series[i]+1e-6);
 return {pipes,best,base,payback,saving:base.total-best.total,margin:ranked[1].total-best.total,annualSave:base.annual-best.annual,volume:v.flow*3.6*v.hours};
 },
 method:[
 ["Service held equal","All three options deliver the same annual volume and are assumed to meet the same specification, installation window and water quality requirements. Diameters identify candidate options. This cost comparison uses fictional data and makes no hydraulic design recommendation."],
 ["Head and flow","The assumed friction losses for the 3 km route are 36, 12 and 6 metres at 120 L/s. Scale each loss by the square of flow divided by 120. Add the fixed head. These illustrative losses are inputs to a simplified comparison."],
 ["Electricity","Multiply 9.81 by flow in m³/s and total head in metres, then divide by overall efficiency as a fraction to obtain approximate electrical input in kW. Energy in kWh equals kW times annual hours. Multiply by the assumed price per kWh."],
 ["Value today","Add initial cost and each future year’s power cost discounted to opening. With a zero discount rate, add annual costs directly. The first year when the chosen option costs no more than 250 mm is its crossover. Shared maintenance, replacements, residual value and tariffs that vary over time are excluded."]],
 skills:["Engineering Economics","Hydraulics","Energy Efficiency","Life Cycle Cost Analysis","Civil Engineering"]
},
{
 id:40,intro:"12 service conflicts · Four zones · Select a numbered marker to review an issue",slug:"40-riyadh-bim-coordination",title:"Riyadh Medical Campus",subject:"BIM Clash Coordination",budget:430,tag:"Design coordination",choice:"Review stage",detail:"Issue register",
 short:"Explore 12 service conflicts on a floor plan and see how closing each issue affects zone release and coordination effort.",
 ask:"Which parts of the medical floor can proceed to drawing release?",
 scope:"This fictional SAR 430M campus in Riyadh includes a clinical building and utilities. The plan shows 12 simulated coordination issues on one floor. Building information modelling (BIM) brings the architectural, structural and building services layouts together for review.",
 time:"The team begins the remaining checks on 7 March 2027. It aims to finish by 12 March. The diagram is a simplified coordination exercise. It does not represent construction drawings, project approvals or a live BIM file.",
 issues:[
 ["Duct and transfer beam","Structure",8,"Review the duct route against the latest beam model."],
 ["Cable tray and supply duct","Electrical",5,"Agree on service elevations and update both models."],
 ["Access panel and light","Architecture",3,"Confirm access on the reflected ceiling plan."],
 ["Pipe and column","Structure",6,"Review the riser position with the structural team."],
 ["Duct and ceiling","Mechanical",4,"Coordinate the ceiling zone with the architect."],
 ["Tray and pipe crossing","Electrical",5,"Compare the two service routes at the corridor crossing."],
 ["Valve and access hatch","Mechanical",3,"Check the service access zone in the combined model."],
 ["Pipe sleeve and beam","Structure",9,"Refer the opening request for structural review."],
 ["Conduit and air terminal","Electrical",4,"Align the electrical layout with the ceiling plan."],
 ["Door swing and cabinet","Architecture",3,"Check the cabinet position against the door schedule."],
 ["Return duct and cable tray","Mechanical",6,"Agree on a revised corridor section with both teams."],
 ["Sleeve and partition","Architecture",4,"Review the partition line against the opening register."]],
 groups:[
 ["Coordination resources",[
 ["capacity","Team output","hours/day",2,24,1,6],["rate","Coordination rate","SAR/hour",50,600,10,180],["budget","Remaining allowance","SAR",500,20000,100,7000]]],
 ...Array.from("ABCD",(b,i)=>["Zone "+b+" · 0 open, 1 closed",Array.from({length:3},(_,j)=>{const n=i*3+j+1;return ["f"+n,"Issue "+String(n).padStart(2,"0"),"0 or 1",0,1,1,Number([2,3,5,10,11,12].includes(n))]})])],
 presets:[["Current review",{}],["First review",Object.fromEntries(Array.from({length:12},(_,i)=>["f"+(i+1),0]))],["Structure cleared",{f1:1,f4:1,f8:1}],["Extra reviewer",{capacity:10}]],
 calc(v){
 const issues=this.issues.map(([name,lead,hrs,note],i)=>({id:i+1,zone:"ABCD"[Math.floor(i/3)],name,lead,hrs,note,closed:!!v["f"+(i+1)]}));
 const open=issues.filter(x=>!x.closed),sum=list=>list.reduce((a,x)=>a+x.hrs,0),hours=sum(open),days=Math.ceil(hours/v.capacity);
 const zones=Array.from("ABCD",z=>{const q=open.filter(x=>x.zone===z);return {z,n:q.length,h:sum(q)}});
 const teams=["Structure","Mechanical","Electrical","Architecture"].map(name=>({name,h:sum(open.filter(x=>x.lead===name))}));
 return {issues,open:open.length,done:12-open.length,hours,days,cost:hours*v.rate,zones,teams,ready:zones.filter(q=>!q.n).length};
 },
 method:[
 ["Plan and issue log","Each marker represents one fictional model review finding. Select a marker to see the two elements involved, the lead discipline and a review task. The schematic shows relative locations only. The model does not detect clashes from source files."],
 ["Closing an issue","In this scenario closure means the teams have coordinated their changes and checked the revised combined model. Reopening restores the estimated effort. The project data stays local to the viewer."],
 ["Zone release","A zone is ready for drawing review once all three issues in that zone are closed. Release is a simulation milestone. It provides no permission to build."],
 ["Cost and time remaining","Sum the review hours of open issues. Divide by pooled daily team hours and round up to whole calendar days. This assumes divisible work without approval delays. Multiply the same hours by the rate to estimate remaining cost. Previously spent effort is excluded."]],
 skills:["Building Information Modeling (BIM)","Clash Detection","MEP Coordination","Design Management","Project Planning"]
}
];
function setup(C,idx=0){
 const v={};
 for(const [,fields] of C.groups)for(const f of fields)v[f[0]]=f[6];
 return Object.assign(v,C.presets[idx][1]);
}
function validate(C,v,idx){
 if(!Number.isInteger(idx)||idx<0||idx>=C.presets.length||!v||typeof v!=="object"||Array.isArray(v))return "Select a valid scenario.";
 const fields=C.groups.flatMap(g=>g[1]);
 if(Object.keys(v).length!==fields.length)return "This set of assumptions is incomplete.";
 for(const [key,name,,min,max,step] of fields){
 const n=v[key];
 if(!Number.isFinite(n)||n<min||n>max||Math.abs((n-min)/step-Math.round((n-min)/step))>1e-6)return name+" must be between "+min+" and "+max+" in steps of "+step+".";
 }
 return C.validate?.(v,idx)||"";
}
module.exports={cases,setup,validate};



