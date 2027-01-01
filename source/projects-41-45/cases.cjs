'use strict';
const cases=[
{
 id:41,slug:"41-dammam-quay-kpis",title:"Dammam Container Terminal",subject:"Quay Construction KPI Dashboard",budget:640,tag:"Marine construction",choice:"Quay scenario",detail:"Quay register",
 short:"Review safety, cost, quality and time across four berths and test the pace needed to accept 600 metres of quay.",
 ask:"Can the team finish the quay by 30 September?",intro:"600 m of quay wall · Four berths · Review on 2 September 2027",
 scope:"A simulated SAR 640M expansion at a container terminal in Dammam covers foundations, quay walls, the apron and utilities. Four 150 m berths each contain six 25 m wall sections. A section counts as complete when accepted.",
 time:"Construction started in May 2026. The plan requires 17 sections by the 2 September 2027 review and all 24 by 30 September. Four full weeks remain. The cost forecast covers the project, while the completion target applies to the quay wall.",
 groups:[
 ["Sections accepted",["North","Inner","South","Outer"].map((b,i)=>["a"+i,b+" berth","of 6",0,6,1,[6,5,3,1][i]])],
 ["Inspection samples",[
 ["safety","Checks before work","of 250",0,250,1,248],["quality","First-pass inspections","of 116",0,116,1,113]]],
 ["Forecast assumptions",[
 ["spent","Cost to date","SAR M",0,900,.1,468.2],["etc","Estimate to complete","SAR M",0,480,.1,176.6],["pace","Sections accepted weekly","sections",1,6,1,2]]]],
 presets:[["September review",{}],["Extra work front",{pace:3,etc:179.2}],["Slower acceptance",{pace:1,etc:185.4}],["On plan",{a1:6,a2:4,quality:115,safety:250,etc:167.8}]],
 validate(v){if(!v.spent&&!v.etc)return "Enter a cost to date or an estimate to complete.";},
 calc(v){
 const berths=["North","Inner","South","Outer"].map((name,i)=>({name,actual:v["a"+i],plan:[6,6,4,1][i],remaining:6-v["a"+i]}));
 const accepted=berths.reduce((n,q)=>n+q.actual,0),remaining=24-accepted,need=Math.ceil(remaining/4),weeks=Math.ceil(remaining/v.pace),cost=Math.round((v.spent+v.etc)*1e6);
 const path=Array.from({length:Math.max(4,weeks)+1},(_,i)=>({w:i,plan:Math.min(24,17+[0,2,4,6,7][Math.min(i,4)]),actual:Math.min(24,accepted+i*v.pace)}));
 return {berths,accepted,remaining,need,weeks,cost,path,gap:(accepted-17)*25,share:accepted*100/24,safe:v.safety*100/250,quality:v.quality*100/116,flags:[v.safety===250,cost<=640e6,v.quality*100/116>=97,accepted>=17]};
 },
 method:[
 ["What counts as progress?","Each 25 m section carries equal weight. Divide accepted sections by 24 to measure physical progress. The baseline is 17 at review, then 19, 21, 23 and 24 at the four weekly cutoffs."],
 ["Safety and quality","Safety measures documented checks before work as a share of 250 planned checks. Quality uses a separate sample of 116 initial trade inspections across the works. The fictional targets are 100% and at least 97%, respectively."],
 ["Cost","Add the recorded cost to the remaining project estimate. A figure above SAR 640M exceeds the budget. Pace changes alone leave the estimate unchanged. The extra work front preset includes a separate cost allowance."],
 ["Forecast finish","Divide open sections by expected weekly acceptances and round up. The result is the first weekly cutoff with 24 accepted sections. The minimum whole weekly rate is the open balance divided by four, rounded up."]],
 skills:["Key Performance Indicators","Project Controls","Civil Engineering","Cost Forecasting","Quality Management"]
},
{
 id:42,slug:"42-jeddah-bus-charging",title:"Jeddah Electric Bus Depot",subject:"Overnight Charging Planner",budget:240,tag:"Electrical infrastructure",choice:"Night profile",detail:"Hourly plan",
 short:"Shift charging into lower-cost hours while keeping track of the depot’s total power and the energy needed before departure.",
 ask:"Can every bus get its planned charge before 6 am?",intro:"10 overnight hours · Fleet charging plus building demand · Energy and cost comparison",
 scope:"A fictional SAR 240M electric bus depot in Jeddah includes parking bays, chargers and maintenance buildings. The planner compares immediate charging with a coordinated night schedule. Every bus has its own controllable charger and is available for the full window.",
 time:"The simulated trial runs from 8 pm on 1 October 2027 until 6 am the following day. The model uses hourly averages and an illustrative planning limit. It does not size electrical equipment or establish a safe operating limit.",
 groups:[
 ["Fleet at the depot",[
 ["buses","Connected buses","buses",10,60,1,32],["energy","Grid energy per bus","kWh",60,280,5,180],["power","Per-bus charging limit","kW",30,150,5,90]]],
 ["Depot and prices",[
 ["limit","Total depot power limit","kW",500,3000,10,1100],["peak","8 pm to 11 pm","SAR/kWh",.1,1,.01,.34],["low","11 pm to 6 am","SAR/kWh",.05,1,.01,.16]]]],
 presets:[["Normal night",{}],["Tighter power limit",{limit:850}],["More overnight capacity",{limit:1200}],["Larger fleet",{buses:46,limit:1350}]],
 validate(v){if(v.low>v.peak)return "Enter a night price equal to or below the evening price.";},
 calc(v){
 const base=[490,435,390,330,280,240,220,240,290,400],energy=v.buses*v.energy,capacity=v.buses*v.power;
 const supply=cap=>base.reduce((s,x)=>s+Math.min(capacity,Math.max(0,cap-x)),0);
 let minCap=500;while(minCap<6000&&supply(minCap)<energy)minCap+=10;
 let unserved=energy,fast=energy;
 const hourly=base.map((load,i)=>{const instant=Math.min(fast,capacity);fast-=instant;return {i,load,tariff:i<3?v.peak:v.low,instant,plan:0,room:Math.min(capacity,v.limit-load)}});
 // In each price band, fill hours with the lowest site demand first.
 const buckets=v.peak===v.low?[hourly]:[hourly.slice(3),hourly.slice(0,3)];
 for(const group of buckets){
 const available=group.reduce((n,h)=>n+h.room,0),fill=Math.min(unserved,available);
 if(!fill)continue;
 let lo=0,hi=v.limit;
 for(let k=0;k<50;k++){
 const mid=(lo+hi)/2;
 const used=group.reduce((n,h)=>n+Math.min(h.room,Math.max(0,mid-h.load)),0);
 if(used<fill)lo=mid;else hi=mid;
 }
 for(const h of group)h.plan=Math.min(h.room,Math.max(0,hi-h.load));
 unserved-=fill;
 }
 let left=energy;
 for(const h of hourly){h.total=h.plan+h.load;h.original=h.instant+h.load;h.left=Math.max(0,left-=h.plan);h.cost=h.plan*h.tariff;}
 const cost=hourly.reduce((s,h)=>s+h.cost,0),before=hourly.reduce((s,h)=>s+h.instant*h.tariff,0),delivered=energy-unserved;
 return {hourly,energy,capacity,unserved,delivered,cost,before,saved:unserved?null:Math.max(0,Math.round((before-cost)*100)/100),minCap,peak:Math.max(...hourly.map(h=>h.total)),fastPeak:Math.max(...hourly.map(h=>h.original)),cheap:Math.min(delivered,hourly.slice(3).reduce((s,h)=>s+h.plan,0))};
 },
 method:[
 ["Charging request","Multiply the bus count by the grid energy per bus, including assumed charging losses. All vehicles are identical, connected throughout and share charging power equally. One kW averaged for one hour supplies one kWh."],
 ["Power and energy","The fixed building demand changes each hour. The managed charging budget is the smaller of available charger power and the remaining depot limit after building demand. An energy gap means the full fleet request cannot be delivered in the model."],
 ["Scheduling rule","The immediate comparison charges at full output until the request is met and ignores the depot limit. The managed plan fills cheaper hours first and distributes power across equally priced hours to keep peak site demand as low as possible."],
 ["Cost comparison","Multiply each hour’s bus energy by its illustrative price. Building energy is the same in both cases and excluded from the bill comparison. No saving is reported if the two plans deliver different energy. Prices and the depot limit are scenario inputs, not utility terms."],
 ["Minimum limit","The planner tests depot limits starting at 500 kW in steps of 10 kW. It reports the first one with enough energy across all 10 hours. Shorter time intervals, charger taper, network fees and equipment selection are outside this exercise."]],
 skills:["Energy Management","Electric Vehicles","Power Distribution","Operations Planning","Cost Analysis"]
},
{
 id:43,slug:"43-makkah-tunnel-risk",title:"Makkah Mountain Tunnel",subject:"Cost Risk & Contingency",budget:840,tag:"Quantitative risk analysis",choice:"Risk profile",detail:"Risk register",
 short:"Explore 10,000 simulated tunnel costs and test how much contingency covers 80% of the outcomes.",
 ask:"How much contingency covers eight out of ten cost outcomes?",intro:"10,000 Monte Carlo trials · Five cost risks · SAR 780M base estimate",
 scope:"A fictional SAR 840M road tunnel project in Makkah covers excavation, lining, access works and electrical systems. The SAR 780M base estimate leaves SAR 60M in the original budget for uncertainty. The slider tests alternative reserves without changing the approved budget.",
 time:"The estimate is reviewed in February 2027 before a planned 30-month build. Assume unchanged completion requirements and quality acceptance criteria. The model estimates cost exposure only. It does not forecast completion dates.",
 groups:[
 ["Chance of each event",[
 ["rock","Difficult excavation","%",0,100,1,48],["lining","Extra lining work","%",0,100,1,35],["haul","Longer haul route","%",0,100,1,30],["access","Restricted access","%",0,100,1,25],["plant","Equipment downtime","%",0,100,1,20]]],
 ["Estimate assumptions",[
 ["factor","Event cost vs original","%",50,150,5,100],["reserve","Proposed reserve","SAR M",0,300,1,60]]]],
 presets:[["Original estimate",{}],["Lower ground risk",{rock:22,lining:20}],["Higher exposure",{rock:68,lining:55,plant:30,factor:115}],["Larger reserve",{reserve:90}]],
 calc(v){
 let seed=42027;
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed+.5)/4294967296};
 const tri=(a,m,b,u)=>u<(m-a)/(b-a)?a+Math.sqrt(u*(b-a)*(m-a)):b-Math.sqrt((1-u)*(b-a)*(b-m));
 const drivers=[["Difficult excavation",v.rock,12,32,68],["Lining work",v.lining,6,19,36],["Longer haul",v.haul,4,13,25],["Restricted access",v.access,5,14,29],["Plant downtime",v.plant,3,12,24]].map(([name,chance,a,m,b])=>({name,chance,a:a*v.factor/100,m:m*v.factor/100,b:b*v.factor/100,n:0,sum:0}));
 const totals=[],n=10000,base=780,cap=base+v.reserve;let sum=0;
 for(let i=0;i<n;i++){
 let total=base+tri(-8,4,26,rand());
 for(const d of drivers){
 const hit=rand()<d.chance/100,u=rand();
 if(hit){const impact=tri(d.a,d.m,d.b,u);total+=impact;d.sum+=impact;d.n++}
 }
 totals.push(total);sum+=total;
 }
 totals.sort((a,b)=>a-b);
 const quant=p=>totals[Math.ceil(n*p/100)-1],target=quant(80),needed=Math.ceil(target-base);
 const low=Math.floor(totals[0]/10)*10,binSize=Math.max(2,Math.ceil((totals[n-1]-low)/20)),bins=Array.from({length:20},(_,i)=>({lo:low+binSize*i,hi:low+binSize*(i+1),hits:0,inside:0}));
 let within=0,approved=0;
 for(const t of totals){
 const bin=bins[Math.min(19,Math.floor((t-low)/binSize))];bin.hits++;
 if(t<=cap){bin.inside++;within++}if(t<=840)approved++;
 }
 return {cap,n,base,within,approved,avg:sum/n,median:quant(50),target,p90:quant(90),needed,cover:within/100,drivers,bins,low,binSize};
 },
 method:[
 ["What the reserve does","The original SAR 840M budget consists of a SAR 780M base and SAR 60M contingency. The proposed reserve is added once to the base. Moving the slider changes how many costs are covered and leaves the simulated outcomes unchanged."],
 ["How the trials work","Each of 10,000 trials adds a general estimate adjustment between −8M and +26M SAR, with +4M most likely. Each of five independent events may then occur once. If it occurs, its cost is drawn from the low, most likely and high amounts in the risk register using a triangular distribution."],
 ["Comparable scenarios","An identical sequence of random draws starts each run. Adjusting an event probability or severity makes comparisons repeatable. The event cost multiplier applies to the five events only. Independent risks can understate exposure when events happen together."],
 ["Reading P50, P80 and P90","Sort the costs from low to high. P80 is the 8,000th cost out of 10,000. The minimum whole-million P80 reserve rounds the difference from the base upward. P50 and P90 apply the same rule at 50% and 90%. Percentages describe this fictional model, with no guarantee of actual outcomes."],
 ["Event contributions","Divide the sum of each event’s impacts by all 10,000 trials. The resulting mean includes zero-cost trials for that event. The register also shows the observed event count and cost bands."]],
 skills:["Monte Carlo Simulation","Risk Management","Cost Estimation","Project Controls","Quantitative Analysis"]
},
{
 id:44,slug:"44-riyadh-fit-out",title:"Riyadh Office Tower",subject:"Floor-by-Floor Fit-Out Planner",budget:395,tag:"Lean construction",choice:"Crew plan",detail:"Trade schedule",
 short:"Sequence five trades on ten floors and test when adding another building services crew stops saving time.",
 ask:"How many services crews shorten the job at the lowest cost?",intro:"10 floors · Five work stages · Target of 45 calendar days",
 scope:"This SAR 395M Riyadh tower simulation focuses on the interior fit-out of ten repeated office floors. Each floor passes through partitions, building services (MEP), ceilings, finishes and acceptance. Only the MEP crew count varies between staffing options.",
 time:"Work starts on 1 November 2027 and is due by 15 December. This model counts consecutive calendar days and assumes no material delays. The final inspection stage stays in every option.",
 groups:[
 ["Days per floor",[
 ["part","Partitions","days",1,10,1,3],["mep","Building services","days",1,12,1,5],["ceil","Ceilings","days",1,10,1,2],["finish","Finishes","days",1,10,1,3],["inspect","Inspection","days",1,4,1,1]]],
 ["Crew and cost plan",[
 ["crews","MEP crews","teams",1,4,1,1],["direct","Base package cost","SAR M",1,40,.1,9.5],["fee","Each additional team","SAR k",0,900,5,185],["over","Site cost per day","SAR k",1,150,1,32]]]],
 presets:[["Single team",{}],["Two MEP crews",{crews:2}],["Slower finishes",{crews:2,finish:6}],["Higher crew fee",{crews:2,fee:650}]],
 calc(v){
 const durations=[v.part,v.mep,v.ceil,v.finish,v.inspect],names=["Partitions","MEP","Ceilings","Finishes","Inspection"];
 function make(n){
 const floors=[];
 for(let i=0;i<10;i++){
 const jobs=[];
 for(let j=0;j<5;j++){
 const count=j===1?n:1,ready=j?jobs[j-1].end:0,free=i<count?0:floors[i-count][j].end;
 const start=Math.max(ready,free);
 jobs.push({floor:i+1,task:names[j],crew:i%count+1,start,end:start+durations[j],duration:durations[j],wait:start-ready});
 }
 floors.push(jobs);
 }
 const days=floors[9][4].end,overhead=v.over*1000*days,extra=(n-1)*v.fee*1000,cost=Math.round(v.direct*1e6)+extra+overhead;
 return {n,floors,days,overhead,extra,cost,late:days-45};
 }
 const options=[1,2,3,4].map(make),picked=options[v.crews-1],base=options[0];
 const rank=(a,b)=>a.cost-b.cost||a.days-b.days||a.n-b.n;
 const best=options.filter(o=>o.late<=0).sort(rank)[0]||null,fastest=[...options].sort((a,b)=>a.days-b.days||rank(a,b))[0],cheapest=[...options].sort(rank)[0];
 return {options,picked,best,fastest,cheapest,base,names,durations,saved:base.cost-picked.cost,gain:base.days-picked.days};
 },
 method:[
 ["Floor sequence","Crews work upward from floor 1. Each stage begins once its predecessor on that floor is complete and its assigned team is available. Different floors can run in parallel. Each trade has one team except MEP, which can have one to four."],
 ["Team assignments","MEP means mechanical, electrical and plumbing. Teams rotate in floor order. With two teams, one serves odd floors and the other even floors. No crew can work on two floors at once."],
 ["Schedule","Day 1 is 1 November. A stage with a three-day duration beginning on day 1 ends on day 3. The next stage can start on day 4. Inspection includes sign-off time and assumes a first-time pass."],
 ["Comparison","Add direct package cost, one fixed allowance per additional MEP team and the daily site cost times the full duration. The base package covers one MEP team. Rank on-time options by total cost, then by earlier finish and fewer teams. If no plan meets day 45, display the fastest available plan."]],
 skills:["Lean Construction","Construction Scheduling","Resource Planning","MEP Coordination","Cost Control"]
},
{
 id:45,slug:"45-al-kharj-cement-stock",title:"Al Kharj Precast Yard",subject:"Cement Inventory Planner",budget:155,tag:"Supply chain planning",choice:"Supply plan",detail:"Stock ledger",
 short:"Track 12 weeks of cement receipts, consumption and late demand to find the lowest-cost reorder point that prevents shortages.",
 ask:"When should the yard reorder cement to avoid a shortage?",intro:"12 weekly reviews · Bulk cement for precast production · Fixed order lots",
 scope:"A fictional SAR 155M precast yard expansion in Al Kharj includes batching facilities, moulds and a stockyard. The study covers one grade of bulk cement. All deliveries are assumed accepted on arrival. Late demand carries forward to the next receipt.",
 time:"The forecast starts on 3 January 2027 and runs for 12 weeks. The last weekly review also plans for the next cycle. The model compares replenishment costs, with adequate storage assumed. Purchase price is common to the plans and excluded from the comparison.",
 groups:[
 ["Stock and orders",[
 ["opening","Starting stock","t",100,600,10,340],["trigger","Reorder point","t",0,600,10,180],["lot","Size of each order","t",80,350,10,200],["lead","Delivery lead time","weeks",1,4,1,2]]],
 ["Demand and costs",[
 ["factor","Production demand","%",60,150,5,100],["admin","Delivery booking fee","SAR/order",0,5000,50,850],["hold","Closing stock cost","SAR/t per week",1,40,1,4],["penalty","Unfilled demand cost","SAR/t per week",5,300,5,85]]],
 ["Weekly consumption", [90,105,100,115,95,120,110,90,125,115,95,110].map((n,i)=>["w"+i,"Week "+(i+1),"t",10,250,5,n])]],
 presets:[["Current policy",{}],["Earlier orders",{trigger:280}],["Delivery delay",{lead:3}],["Higher production",{factor:120,lot:220}]],
 calc(v){
 const demand=Array.from({length:12},(_,i)=>Math.round(v["w"+i]*v.factor/100));
 function plan(trigger){
 const receipts=Array(18).fill(0),ledger=[];let stock=v.opening,back=0,placed=0,late=0,holding=0,shortage=0,ordered=0,volume=0;
 for(let i=0;i<12;i++){
 const initial=stock,arrive=receipts[i],debt=back,request=demand[i];
 const available=initial+arrive,onTime=Math.max(0,Math.min(request,available-debt));
 const net=available-debt-request;stock=Math.max(0,net);back=Math.max(0,-net);
 const pipeline=receipts.slice(i+1).reduce((a,b)=>a+b,0),pos=net+pipeline,order=pos<=trigger?v.lot:0;
 if(order){receipts[i+v.lead]+=order;placed++;ordered+=order}
 holding+=stock*v.hold;shortage+=back*v.penalty;volume+=request;late+=request-onTime;
 ledger.push({w:i+1,initial,arrive,debt,request,onTime,stock,back,net,pipeline,pos,order,due:order?i+1+v.lead:0});
 }
 const booking=placed*v.admin;
 return {trigger,ledger,placed,ordered,late,volume,stock,back,holding,shortage,booking,cost:holding+shortage+booking,service:100*(volume-late)/volume,first:ledger.find(x=>x.back)?.w||0,incoming:receipts.slice(12).reduce((n,x)=>n+x,0)};
 }
 const candidates=Array.from({length:61},(_,i)=>plan(i*10)),current=candidates[v.trigger/10];
 const rank=(x,y)=>x.cost-y.cost||x.trigger-y.trigger;
 const feasible=candidates.filter(x=>x.late===0).sort(rank),best=feasible[0]||null,fallback=[...candidates].sort((x,y)=>x.late-y.late||rank(x,y))[0];
 return {current,best,fallback,candidates,cnt:feasible.length};
 },
 method:[
 ["Weekly sequence","At the start of a week, add due receipts and clear any prior backlog first. Then fill current demand. Unmet tonnes stay on order for production. Weekly consumption is multiplied by the demand factor and rounded to whole tonnes."],
 ["When the yard orders","At week-end, subtract the backlog from closing stock, then add all outstanding deliveries. If this inventory position is at or below the reorder point, place one fixed lot. An order at the close of week 1 with a two-week lead arrives at the start of week 3. No earlier orders are in transit at opening."],
 ["What service means","On-time service is the percentage of requested tonnes available in their original week. A late tonne counts only once in this measure. Backlog costs continue each week that the tonne remains outstanding. No substitution of cement grades is assumed."],
 ["Cost comparison","Charge for stock held and backlog outstanding at each week-end. Include the booking fee on every order, even when the delivery falls after week 12. Totals exclude cement purchase prices and production costs. The model assumes space for delivered lots."],
 ["Reorder search","Test 61 points from zero to 600 tonnes at 10-tonne intervals. Among policies with no late demand, choose the lowest comparison cost. Ties favour the lower point. When every policy misses demand, first minimise late tonnes, then cost."]],
 skills:["Inventory Management","Procurement","Material Requirements Planning","Supply Chain Management","Cost Analysis"]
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
