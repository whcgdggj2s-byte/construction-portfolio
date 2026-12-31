'use strict';
// All quantities, dates, prices and production rates are fictional scenario inputs.
// A field is [key, name, unit, lower, upper, step, initial value].
const cases = [
{
 id:27, slug:"27-jubail-substation-kpis", title:"Jubail Power Substation", subject:"Civil & Electrical KPI Dashboard", budget:240, city:"Jubail", detail:"Performance review", short:"Track action closeout, costs, inspections and installation progress across civil and electrical works.",
 scope:"A new substation will serve an industrial expansion in Jubail. The SAR 240M project includes foundations, cable trenches, a control building, transformers and switchgear.",
 time:"Work started on 1 July 2026. The team is targeting handover by 30 June 2027. This review compares cumulative results with the plan at the selected month end.",
 ask:"Which work packages need attention before the next review?", date:"31 Dec 2026", tag:"Construction performance", choice:"Reporting month", 
 groups:[
 ["Safety & quality",[
 ["closed","Actions closed on time","actions",0,5000,1,57],["due","Safety actions due","actions",1,5000,1,60],
 ["passed","First inspection passes","checks",0,5000,1,176],["checked","Initial inspections","checks",1,5000,1,188]]],
 ["Cost to date",[
 ["civil","Civil works","SAR M",0,500,.1,39.8],["plant","Electrical equipment","SAR M",0,500,.1,65.4],
 ["cables","Cables & installation","SAR M",0,500,.1,21.6],["other","Controls & testing","SAR M",0,500,.1,10],
 ["allowed","Budget for completed work","SAR M",0.1,240,.1,132]]],
 ["Physical progress",[
 ["actual","Accepted work","%",0,100,.1,55],["planned","Scheduled work","%",0,100,.1,59]]]],
 presets:[["31 Dec 2026",{}],["30 Nov 2026",{closed:45,due:49,passed:154,checked:161,civil:35.2,plant:52.8,cables:15,other:7.4,allowed:110.4,actual:46,planned:48}],["31 Oct 2026",{closed:38,due:40,passed:114,checked:118,civil:30.2,plant:38.4,cables:9.4,other:4.9,allowed:84,actual:35,planned:35}]],
 validate(v,idx){if(v.closed>v.due||v.passed>v.checked)return "Closed actions and passed inspections cannot exceed their respective totals.";
 if(v.actual<[46,35,24][idx]||v.planned<[48,35,24][idx])return "Cumulative progress cannot be lower than the previous month. Check the trend before applying your changes.";
 if(v.civil+v.plant+v.cables+v.other<=0)return "Enter at least one package cost.";},
 calc(v,idx){
 const spend=[v.civil,v.plant,v.cables,v.other],cost=spend.reduce((a,b)=>a+b,0), quality=100*v.passed/v.checked,safety=100*v.closed/v.due;
 const delta=+(cost-v.allowed).toFixed(6),gap=+(v.actual-v.planned).toFixed(6);
 const planned=[6,14,24,35,48,59].slice(0,6-idx),actual=[5,13,24,35,46,55].slice(0,6-idx);
 planned[planned.length-1]=v.planned;actual[actual.length-1]=v.actual;
 return {cost,spend,delta,safety,quality,gap,actual,planned,months:["Jul","Aug","Sep","Oct","Nov","Dec"].slice(0,6-idx),flags:[safety>=95,delta<=0,quality>=95,gap>=0]};
 },
 method:[
 ["Safety","Divide actions closed by their due date by all safety actions due. The scenario target is at least 95%. This measures follow-up on safety actions. It does not measure incident frequency."],
 ["Cost","Add the four recorded packages. Compare them with the separately entered budget for work completed by this review date. The full project budget is SAR 240M."],
 ["Quality","Divide first-time passes by initial inspections. Exclude repeat checks. The target is at least 95%."],
 ["Time","Subtract planned physical completion from accepted physical completion. A negative gap in percentage points indicates work behind plan. Earlier chart points stay fixed when the selected snapshot is edited."]],
 skills:["Key Performance Indicators","Project Controls","Cost Management","Quality Management","Data Visualization"]
},
{
 id:28,slug:"28-madinah-earthworks",title:"Madinah Rail Depot",subject:"Earthworks & Haulage Planner",budget:310,city:"Madinah",detail:"Haul plan",short:"Balance excavation and fill, then check truck capacity and haul costs.",
 tag:"Earthworks planning",date:"01 Feb 2027",choice:"Ground scenario",
 scope:"A maintenance depot needs a level platform for workshops and rail sidings. This SAR 310M simulation isolates the earthworks package for processing, importing, disposing and transporting soil.",
 time:"The haul window opens on 1 February 2027. The base plan allows 45 working days. Excavation and placement are assumed to keep pace with the trucks.",
 ask:"Can the planned fleet finish the haul within budget and on time?",
 groups:[
 ["Material balance",[
 ["cut","Excavated material","m³",1000,600000,100,180000],["fill","Required fill","m³",1000,600000,100,154000],["usable","Approved for reuse","%",0,100,1,70]]],
 ["Fleet & programme",[
 ["truck","Volume per trip","m³",5,30,1,14],["fleet","Available trucks","trucks",1,120,1,24],["cycles","Trips per truck per day","trips",1,10,1,5],["days","Allowed haul window","days",1,180,1,45]]],
 ["Rates & allowance",[
 ["process","On-site processing","SAR/m³",0,200,1,8],["borrow","Imported fill, before haul","SAR/m³",0,300,1,44],["tip","Disposal, before haul","SAR/m³",0,250,1,7],["rate","Haul per loaded trip","SAR",1,2000,1,260],["budget","Package allowance","SAR M",0.1,100,.1,4.4]]]],
 presets:[["Base estimate",{}],["Higher reuse",{usable:85}],["Limited fleet",{fleet:18}],["Low approval rate",{usable:52}]],
 calc(v){
 const approved=Math.round(v.cut*v.usable/100),reuse=Math.min(v.fill,approved),out=v.cut-reuse,into=v.fill-reuse,inTrips=Math.ceil(into/v.truck),outTrips=Math.ceil(out/v.truck), trips=inTrips+outTrips,cap=v.fleet*v.cycles;
 const duration=Math.ceil(trips/cap),need=Math.ceil(trips/v.days/v.cycles),costs=[reuse*v.process,into*v.borrow,out*v.tip,trips*v.rate],cost=costs.reduce((a,b)=>a+b,0),head=Math.round(v.budget*1e6)-cost;
 return {approved,reuse,out,into,inTrips,outTrips,trips,cap,duration,need,costs,cost,head,share:100*reuse/v.fill,late:duration-v.days};
 },
 method:[
 ["One consistent unit","All quantities use equivalent compacted cubic metres. Convert field survey quantities to the same basis before comparing them. The example assumes equal equivalent loads for both routes."],
 ["Material balance","Reuse is the smaller of approved excavation and required fill. The remaining excavation leaves site. Imported material covers the unfilled balance. Only material assumed to meet the project specification enters the reuse calculation."],
 ["Working days","Round loaded trips up for each route separately. Both directions share one fleet. A cycle includes the return leg and there is no backhaul credit. Round the total trips divided by daily fleet capacity up to whole working days."],
 ["Package cost","Apply the processing rate to reused material. Add import and disposal fees and the haul rate for each loaded trip. The allowance excludes common excavation and compaction, fixed fleet charges, traffic management and tax. More trucks affect time only in this per-trip scenario."]],
 skills:["Earthworks","Quantity Takeoff","Construction Planning","Cost Estimation","Logistics Management"]
},
{
 id:29,slug:"29-jeddah-piling-rig",title:"Jeddah Waterfront",subject:"Piling Rig Rent or Buy",budget:480,city:"Jeddah",detail:"Cost comparison",short:"Compare renting and buying a piling rig over different periods of use.",
 tag:"Equipment economics",date:"01 Mar 2027",choice:"Commercial scenario",
 scope:"The foundation team on a SAR 480M waterfront development needs a piling rig for a continuous run of work. Both options assume the same approved machine, capacity, operator and inspection standard.",
 time:"Work starts on 1 March 2027. The base programme needs one rig for 18 months. Try a shorter job or an extension to see when the choice changes.",
 ask:"How long must the rig stay on site before buying costs less than renting?",
 groups:[
 ["Utilisation & budget",[
 ["months","Months on hire or in use","months",1,36,1,18],["rate","Annual discount rate","%",0,20,.5,6],["cap","Equipment allowance today","SAR M",.1,50,.1,4.2]]],
 ["Rent or own",[
 ["rent","Monthly rental","SAR k",10,700,1,230],["price","Purchase price","SAR M",.5,20,.1,5.4],["service","Monthly ownership costs","SAR k",0,400,1,62]]],
 ["Resale assumptions",[
 ["resale","Initial resale value","% of price",45,100,1,75],["loss","Monthly loss in resale share","pp",0,2,.1,1]]]],
 presets:[["Base estimate",{}],["Short contract",{months:9}],["Extended programme",{months:30}],["Rental discount",{rent:190}]],
 calc(v){
 const i=(1+v.rate/100)**(1/12)-1,P=v.price*1e6,curve=[];
 for(let n=1;n<=36;n++){
 const factor=(1+i)**-n,ann=i?(1-factor)/i:n;
 const rent=v.rent*1000*ann, service=v.service*1000*ann,share=Math.max(0,v.resale-v.loss*n),exit=P*share/100,credit=exit*factor;
 const buy=P+service-credit,save=rent-buy;
 curve.push({n,rent,buy,service,share,exit,credit,save});
 }
 const p=curve[v.months-1],lowest=Math.min(p.buy,p.rent);
 return {...p,curve,crossover:curve.find(a=>a.save>.005)?.n||0,choice:Math.abs(p.save)<.005?"Tie":p.save>0?"Buy":"Rent",lowest,margin:v.cap*1e6-lowest,pct:100*Math.abs(p.save)/Math.max(p.rent,p.buy)};
 },
 method:[
 ["Today’s money","The purchase occurs at month zero. Monthly costs fall at month end. Convert the effective annual discount rate to a monthly rate with (1 + annual rate) raised to 1/12, less one. Discount each amount to the start date."],
 ["Purchase and resale","Add the purchase price and discounted owner costs. Subtract the discounted resale proceeds at the end of the selected month. The assumed resale percentage falls by a fixed number of percentage points each month, down to zero."],
 ["Timing","Each point compares a separate contract ending in that month. The first cheaper month is the first whole month in the 36-month range when buying costs less. Check the selected month separately if the curves cross again."],
 ["Equal work scope","Rental includes service. Owner costs cover service and insurance. Operator, fuel and mobilisation costs are assumed equal and excluded. Availability, current inspections and equivalent technical performance are prerequisites. All prices and resale assumptions are fictional."]],
 skills:["Engineering Economics","Life Cycle Cost Analysis","Equipment Management","Cost-Benefit Analysis","Scenario Analysis"]
},

{
 id:30,slug:"30-riyadh-viaduct",title:"Riyadh Rail Viaduct",subject:"Precast Girder Sequencing",budget:760,city:"Riyadh",detail:"Weekly sequence",short:"Coordinate factory releases, delivery slots, storage and erection windows.",
 tag:"Precast logistics",date:"04 Jan 2027",choice:"Delivery plan",
 scope:"A SAR 760M urban rail crossing uses precast girders. This package covers release from the casting yard, haulage and installation. The deck and approach works sit outside this plan.",
 time:"The first delivery week starts on 4 January 2027. The base programme targets erection by the end of week 11. Each week runs Monday to Sunday.",
 ask:"Will a larger erection crew help if deliveries stay at the same rate?",
 groups:[
 ["Production & delivery",[
 ["count","Total girders","units",48,180,1,120],["release","Factory releases","units/week",5,30,1,12],["dispatch","Delivery slots","units/week",5,30,1,10],["storage","Site capacity before lifts","units",5,60,1,22]]],
 ["Erection window",[
 ["start","First erection week","week",1,6,1,2],["lifts","Installation capacity","units/week",5,30,1,12],["deadline","Target completion week","week",4,36,1,11]]],
 ["Package cost",[
 ["price","Supply, haul & lift per girder","SAR k",10,500,1,96],["weekly","Weekly site overhead","SAR k",0,500,1,110],["holding","End-of-week site storage","SAR/unit",0,10000,50,750],["cap","Package allowance","SAR M",.1,200,.1,13]]]],
 presets:[["Current plan",{}],["More delivery slots",{dispatch:14}],["Larger lift crew",{lifts:16,weekly:145}],["Limited storage",{storage:8}]],
 calc(v){
 let plant=0,site=0,done=0,issued=0,peak=0,unitWeeks=0;
 const weeks=[];
 for(let w=1;done<v.count&&w<=60;w++){
 const release=Math.min(v.release,v.count-issued);issued+=release;plant+=release;
 const shipped=Math.min(plant,v.dispatch,v.storage-site);plant-=shipped;site+=shipped;peak=Math.max(peak,site);
 const before=site,installed=w<v.start?0:Math.min(v.lifts,site);
 done+=installed;site-=installed;unitWeeks+=site;
 weeks.push({w,release,shipped,installed,done,site,plant,before});
 }
 if(done!==v.count)throw Error("Check the production rates.");
 const duration=weeks.length,costs=[v.count*v.price*1000,duration*v.weekly*1000,unitWeeks*v.holding],cost=costs.reduce((a,b)=>a+b,0),byTarget=weeks[Math.min(v.deadline,duration)-1].done;
 const limits=[v.release,v.dispatch,v.storage,v.lifts],low=Math.min(...limits),limit=["Factory","Delivery","Storage","Erection"].filter((a,i)=>limits[i]===low).join(" + ");
 return {weeks,peak,unitWeeks,limit,byTarget,doneAt:100*byTarget/v.count,duration,cost,costs,head:v.cap*1e6-cost,late:duration-v.deadline};
 },
 method:[
 ["Weekly sequence","At the start of each week the factory releases accepted units. Delivery uses the smaller of available factory stock, delivery slots and unused site space. Lifts follow deliveries, starting in the selected first erection week."],
 ["Stock and space","No opening stock is assumed. Factory storage is unconstrained. Site capacity applies immediately before lifts. The remaining girders carry into the next week. The smallest weekly ceiling is indicative. The model runs the complete sequence to establish completion."],
 ["Cost allowance","Charge one combined supply, haul and installation rate per unit, site overhead from week one through completion and storage for each unit left on site at the end of each week. Test any additional capacity cost by editing the affected rates."],
 ["Planning scope","Only released girders enter the queue. The example assumes access, engineering approvals, competent teams and approved lift plans. It estimates logistics and cost. Actual lifting methods require a separate engineering review."]],
 skills:["Construction Scheduling","Precast Concrete","Logistics Management","Project Planning","Cost Control"]
},
{
 id:31,slug:"31-khobar-commissioning",title:"Al Khobar Data Centre",subject:"Commissioning & Handover Review",budget:395,city:"Al Khobar",detail:"Test register",short:"Trace failed and pending tests through dependencies to the client handover date.",
 tag:"Systems commissioning",date:"01 Dec 2026",choice:"Review scenario",
 scope:"The team is preparing a SAR 395M data centre for handover. The review covers five system test packages and the final integrated test. Each package needs a complete set of accepted records.",
 time:"The review starts on 1 December 2026. The base plan allows 18 calendar days including the final integrated checks. The model forecasts the earliest finish if all remaining checks pass.",
 ask:"Which unresolved tests control the handover date, and where would an extra team help?",
 groups:[
 ["Review limits",[
 ["days","Handover window","days",1,60,1,18],["budget","Remaining test allowance","SAR k",10,5000,10,400],["cost","Cost per retest","SAR k",1,30,1,6],["fresh","Cost per pending test","SAR k",1,20,1,2]]],
 ...[["Power distribution",44,36,3,3,3],["Cooling plant",36,27,4,3,4],["Standby power",24,13,3,2,4],["Controls",32,22,2,4,2],["Fire systems",30,25,1,4,2],["Integrated test",12,0,0,3,2]].map(([name,qty,p,f,r,d],i)=>[name+" · "+qty+" tests",[
 ["p"+i,"Passed","records",0,qty,1,p],["f"+i,"Failed","records",0,qty,1,f],["r"+i,"Test capacity","checks/day",1,30,1,r],["d"+i,"Repair lead time","days",0,20,1,d]]])],
 presets:[["Current register",{}],["Extra standby team",{r2:5}],["Cooling delay",{d1:13}],["All records accepted",{p0:44,p1:36,p2:24,p3:32,p4:30,p5:12,f0:0,f1:0,f2:0,f3:0,f4:0,f5:0}]],
 validate(v){
 const qty=[44,36,24,32,30,12];
 for(let i=0;i<6;i++)if(v["p"+i]+v["f"+i]>qty[i])return "Passed and failed counts exceed the total for package "+(i+1)+".";
 if(v.p5+v.f5>0&&qty.slice(0,5).some((n,i)=>v["p"+i]!==n))return "Integrated tests can only be logged once all five systems have passed.";
 },
 calc(v){
 const qty=[44,36,24,32,30,12],names=["Power distribution","Cooling plant","Standby power","Controls","Fire systems","Integrated test"];
 const deps=[[],[],[0],[0,1],[],[0,1,2,3,4]],rows=[];
 let total=0,passed=0,failed=0,bill=0;
 for(let i=0;i<6;i++){
 const q=qty[i],p=v["p"+i],f=v["f"+i],pending=q-p-f,open=q-p,rate=v["r"+i],lead=f?v["d"+i]:0;
 const waits=deps[i].filter(k=>rows[k].open>0);
 const start=open?Math.max(0,...waits.map(k=>rows[k].end)):0;
 const days=lead+Math.ceil(open/rate),end=start+days,cost=1000*(f*v.cost+pending*v.fresh);
 rows.push({name:names[i],i,q,p,f,pending,open,rate,lead,start,days,end,waits,cost,share:100*p/q});
 total+=q;passed+=p;failed+=f;bill+=cost;
 }
 const end=Math.max(...rows.map(x=>x.end)),critical=[];
 function visit(r){if(!r.open||critical.includes(r.i))return;critical.push(r.i);r.waits.filter(k=>rows[k].end===r.start).forEach(k=>visit(rows[k]));}
 rows.filter(r=>r.end===end).forEach(visit);
 return {rows,total,passed,failed,pending:total-passed-failed,open:total-passed,share:passed/total*100,bill,head:1000*v.budget-bill,end,late:end-v.days,critical:critical.sort((a,b)=>a-b),ready:rows.filter(r=>!r.open).length};
 },
 method:[
 ["Test register","Each required record is passed, failed or pending. Pending equals required less passed and failed. A failed check needs a repair and one forecast retest. First-pass checks already completed are sunk costs."],
 ["Dependencies","Power, cooling and fire work can run in parallel. Remaining standby tests wait for power. Remaining controls tests wait for power and cooling. Earlier isolated checks can already be accepted. Integrated tests require all five systems to have passed."],
 ["Remaining time","Each open package starts after its outstanding predecessors. Add the repair lead once when failures exist, then divide all remaining checks by daily capacity and round up. Assume separate teams, calendar days and no further failures. The review date is day one."],
 ["Remaining cost","Multiply failed records by the retest rate and pending records by the first-test rate. Repair costs, extra staff and delay penalties are excluded. The highlighted sequence controls the forecast. Only the responsible parties can approve actual handover."]],
 skills:["Commissioning","Quality Assurance","Critical Path Method","MEP Coordination","Project Controls"]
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
