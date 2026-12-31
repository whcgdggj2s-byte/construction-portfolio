'use strict';
// Each input is [key, label, unit, min, max, step, initial]. All case data is fictional.
const cases=[
{
 id:32, slug:"32-dammam-cable-kpis", title:"Dammam Power Corridor", subject:"Underground Cable KPI Dashboard",budget:265,tag:"Power infrastructure",choice:"Site scenario",detail:"Section review",
 short:"Track accepted cable route length, permit records, inspection results and the expected final cost.",
 ask:"Which parts of the cable route are holding up completion?",
 scope:"This SAR 265M simulation covers a 12 km underground power connection across Dammam. Six sections link an industrial load centre to a substation. Work includes ducts, cable installation, inspections and surface reinstatement.",
 time:"Work began in July 2026. At the 31 December review, the team has 34 calendar days left to reach the 3 February 2027 target. Only inspected and accepted route lengths count as progress.",
 groups:[
 ["Safety and inspection records",[
 ["permits","Permit checks due","checks",1,5000,1,180],["onTime","Completed before work","checks",0,5000,1,178],
 ["checked","Initial inspections","checks",1,5000,1,120],["passed","First-time passes","checks",0,5000,1,116]]],
 ["Cost and programme",[
 ["spent","Cost to date","SAR M",0,500,.1,182.4],["etc","Forecast cost to finish","SAR M",0,500,.1,86.1],["pace","Daily accepted length","m/day",10,400,1,100]]],
 ["Accepted length by section",["Substation","Service road","Canal crossing","Ring road","Industrial zone","Receiving end"].map((name,i)=>["s"+i,(i+1)+" · "+name,"m",0,2000,10,[2000,1900,1250,750,1600,900][i]])]],
 presets:[["Current review",{}],["Crossings released",{s2:1800,s3:1300,spent:202,etc:61.6,permits:196,onTime:194,checked:132,passed:128}],["Slower production",{pace:75,etc:92.5}],["Higher daily output",{pace:125,etc:87.4}]],
 validate(v){if(v.onTime>v.permits||v.passed>v.checked)return "Completed checks and passes cannot exceed the recorded totals.";if(!v.spent&&!v.etc)return "Enter a cost or remaining estimate.";},
 calc(v){
 const plan=[2000,2000,1800,1300,1500,1000],names=["Substation","Service road","Canal crossing","Ring road","Industrial zone","Receiving end"];
 const sections=names.map((name,i)=>({name,planned:plan[i],actual:v["s"+i],gap:v["s"+i]-plan[i],left:2000-v["s"+i]}));
 const total=sections.reduce((n,q)=>n+q.actual,0),planned=plan.reduce((a,b)=>a+b,0),remaining=12000-total;
 const gap=total-planned,safety=100*v.onTime/v.permits,quality=100*v.passed/v.checked,cost=+(v.spent+v.etc).toFixed(3),days=Math.ceil(remaining/v.pace),needed=Math.ceil(remaining/34);
 const backlog=sections.reduce((s,z)=>s+Math.max(0,-z.gap),0),worst=Math.min(0,...sections.map(z=>z.gap)),flags=[safety>=100,cost<=265,quality>=96,gap>=0];
 return {sections,total,planned,remaining,gap,safety,quality,cost,head:Math.round((265-cost)*1e6),days,needed,late:remaining?days-34:0,completion:total/120,backlog,worst,flags};
 },
 method:[
 ["Safety records","The share of required permit checks recorded before work began. The target is 100%. Any gap requires a review of the underlying records. This indicator alone cannot establish that work is safe."],
 ["Final cost","Add the amount already spent to the entered estimate for unfinished work. Compare this forecast with the SAR 265 million budget. The estimate is an independent input, so changing the daily rate alone leaves costs unchanged."],
 ["Inspection quality","First-time passes divided by initial inspections. Retests do not count as new initial inspections. The illustrative first-pass target is 96%."],
 ["Time and production","Each 2 km section has a fixed month-end plan. Divide total accepted metres by 12,000 for physical completion. The time target is 9,600 m by 31 December. Divide remaining length by daily output across all sections and round up to a full calendar day."],
 ["Reading the route","The section bars show total accepted metres within each section. Gaps in the ground may still exist. A section ahead of its plan can offset a shortfall elsewhere in the total. Separate inspections and approvals are required for energisation."]],
 skills:["Project Controls","Key Performance Indicators","Electrical Construction","Quality Assurance","Cost Forecasting"]
},
{
 id:33,slug:"33-jeddah-rebar-cutting",title:"Jeddah Sports Arena",subject:"Rebar Cutting & Waste Planner",budget:620,tag:"Construction materials",choice:"Cutting scenario",detail:"Cutting register",
 short:"Compare separate cutting with mixed lengths to reduce steel purchases and offcuts for the same bar list.",
 ask:"How many full bars can the fabrication team save by mixing cut lengths?",
 scope:"A SAR 620M arena in Jeddah needs straight reinforcing bars for repeated concrete bays. The simulation compares two ways of filling the same three approved lengths from one size and grade of stock.",
 time:"Fabrication begins on 10 January 2027. Each bay has its own labelled bundle. The shop has 12 working days to prepare the order. The estimate covers steel purchases only.",
 groups:[
 ["Bar list for one bay",[
 ["a","A · 7.10 m","pieces",1,52,1,24],["b","B · 4.70 m","pieces",1,52,1,32],["c","C · 2.30 m","pieces",1,52,1,24],["bays","Identical bays","bays",1,150,1,40]]],
 ["Input stock",[
 ["stock","Full bar length","m",8,15,.1,12],["trim","Reserved length per bar","mm",0,400,10,100],["mass","Mass per metre","kg/m",.5,6,.01,2.47]]],
 ["Supply and production",[
 ["price","Steel purchase price","SAR/t",500,9000,10,2850],["capacity","Bars processed daily","bars/day",20,600,1,130],["budget","Steel allowance","SAR k",1,2000,1,110]]]],
 presets:[["Standard stock",{}],["9 m stock",{stock:9}],["Larger allowance",{trim:250}],["More short pieces",{c:44}]],
 calc(v){
 const length=Math.round(v.stock*1000),usable=length-v.trim,dims=[7100,4700,2300],demand=[v.a,v.b,v.c],patterns=[];
 // Enumerate every nonempty, feasible combination in integer millimetres.
 for(let x=Math.floor(usable/dims[0]);x>=0;x--)for(let y=Math.floor((usable-x*dims[0])/dims[1]);y>=0;y--)for(let z=Math.floor((usable-x*dims[0]-y*dims[1])/dims[2]);z>=0;z--){
 if(!x&&!y&&!z)continue;
 const used=x*dims[0]+y*dims[1]+z*dims[2];patterns.push({x,y,z,used,off:length-used})}
 patterns.sort((l,r)=>r.used-l.used);
 const memo=new Map(),pick=new Map();
 function best(a,b,c){
 if(!a&&!b&&!c)return 0;
 const key=a*10000+b*100+c;if(memo.has(key))return memo.get(key);
 const lower=Math.ceil((7100*a+4700*b+2300*c)/usable);
 let min=Infinity;
 for(const p of patterns){
 if(p.x>a||p.y>b||p.z>c||(a?!p.x:b?!p.y:!p.z))continue;
 const n=1+best(a-p.x,b-p.y,c-p.z);
 if(n<min){min=n;pick.set(key,p);if(min===lower)break}
 }
 memo.set(key,min);return min;
 }
 let [a,b,c]=demand;const mixed=best(a,b,c),counts=new Map();
 while(a+b+c){const p=pick.get(a*10000+b*100+c);counts.set(p,(counts.get(p)||0)+1);a-=p.x;b-=p.y;c-=p.z}
 const layouts=Array.from(counts,([p,n])=>({...p,perBay:n,total:n*v.bays}));
 const separate=demand.map((n,i)=>Math.ceil(n/Math.floor(usable/dims[i]))),single=separate.reduce((n,b)=>n+b,0);
 const pieces=demand.reduce((n,d)=>n+d,0)*v.bays,net=(7100*v.a+4700*v.b+2300*v.c)*v.bays/1000;
 const tonnes=m=>m*v.mass/1000;
 const stats=n=>{const bars=n*v.bays,metres=bars*length/1000,weight=tonnes(metres);return {bars,metres,weight,loss:tonnes(metres-net),yieldPct:100*net/metres,days:Math.ceil(bars/v.capacity),cost:weight*v.price}};
 const normal=stats(single),blend=stats(mixed);
 return {length,usable,layouts,separate,pieces,net,normal,blend,weightSaved:normal.weight-blend.weight,barsSaved:normal.bars-blend.bars,saved:normal.cost-blend.cost,head:v.budget*1000-blend.cost};
 },
 method:[
 ["Equal quantities","Both options produce exactly the same A, B and C pieces in each bay. The reference plan cuts each length from its own stock. The mixed plan allows all three lengths to share a full bar. No stock is shared across bay bundles."],
 ["Finding the minimum","The planner enumerates every combination that fits a bar after the reserved allowance. It then finds the fewest bars needed for the remaining counts. It solves one bay exactly and repeats the result for every identical bay. Several layouts may tie."],
 ["Steel and offcuts","Ordered mass is full bar length × number of bars × kg per metre. Utilisation is required length divided by purchased length. Unused material includes the reserve, cutting losses and any recoverable ends. No scrap credit is assumed."],
 ["Cost and time","Cost equals purchased tonnes × price per tonne. The model holds throughput in full bars per working day constant for both plans, with no extra setup time. Labour, freight and changeover costs are excluded."],
 ["Fabrication limits","The 100 mm reserve in the base case is an illustrative total per stock bar. Use the approved schedule and fabricator’s actual allowances before any real order. No bending, splicing, grade substitution or structural design is modelled."]],
 skills:["Reinforced Concrete","Quantity Takeoff","Construction Materials","Cost Estimation","Waste Reduction"]
},
{
 id:34,slug:"34-riyadh-apron-schedule",title:"Riyadh Airport Apron",subject:"Critical Path & Delay Analysis",budget:540,tag:"Programme controls",choice:"Delivery scenario",detail:"Activity register",
 short:"Trace how a late lighting shipment changes the critical path and the completion date of an airport apron.",
 ask:"How many days of late delivery can the lighting package absorb?",
 scope:"A SAR 540M airport expansion in Riyadh includes an apron for parked aircraft. This study follows a single construction phase with parallel drainage, civil works and lighting packages. The final review requires both pavement markings and lighting to be ready.",
 time:"The phase starts on 1 March 2027. The original 43-day plan targets 12 April. Shortening other activities or changing lead times in Inputs revises the comparison schedule while the target stays fixed.",
 groups:[
 ["Site preparation",[
 ["a","A · Site setup","days",1,20,1,4],["b","B · Earthworks","days",1,30,1,8],["c","C · Drainage","days",1,30,1,10],["d","D · Cable ducts","days",1,30,1,7]]],
 ["Paving and lighting",[
 ["e","E · Base course","days",1,28,1,6],["f","F · Lighting supply","days",1,60,1,29],["g","G · Paving","days",1,35,1,9],["h","H · Lighting fit-out","days",1,25,1,4]]],
 ["Completion and overhead",[
 ["i","I · Markings","days",1,20,1,3],["j","J · Final review","days",1,20,1,3],["lag","Extra supply delay","days",0,20,1,8],["rate","Site overhead per day","SAR k",1,200,1,46],["fee","Expediting fee","SAR k",0,1000,1,0]]]],
 presets:[["Shipping delay",{}],["On-time supply",{lag:0}],["Partial recovery",{lag:3}],["Expedited supply",{lag:2,fee:95}]],
 calc(v){
 const names=["Site setup","Earthworks","Drainage","Cable ducts","Base course","Lighting supply","Paving","Lighting fit-out","Markings","Final review"];
 const needs=[[],[0],[1],[1],[2,3],[0],[4],[3,5],[6],[8,7]];
 const letters="ABCDEFGHIJ";
 function plan(lag){
 const rows=[];
 for(let i=0;i<10;i++){
 const dur=v[letters[i].toLowerCase()]+(i===5?lag:0);
 const es=Math.max(0,...needs[i].map(n=>rows[n].ef));
 rows.push({code:letters[i],name:names[i],pred:needs[i].map(n=>letters[n]).join(", ")||"—",dur,es,ef:es+dur});
 }
 const end=rows[9].ef;
 for(let i=9;i>=0;i--){
 const z=rows[i],next=rows.filter((q,j)=>needs[j].includes(i));
 z.lf=next.length?Math.min(...next.map(s=>s.ls)):end;
 z.ls=z.lf-z.dur;z.float=z.ls-z.es;z.critical=z.float===0;
 }
 return {rows,end}
 }
 const ref=plan(0),current=plan(v.lag),delta=current.end-ref.end,free=ref.rows[5].float;
 const effect=(delta*v.rate+v.fee)*1000;
 return {rows:current.rows,reference:ref.rows,days:current.end,base:ref.end,free,delta,effect,overhead:v.rate*1000*delta,late:current.end-43,critical:current.rows.filter(q=>q.critical).map(q=>q.code),absorbed:v.lag-delta,totalCost:(current.end*v.rate+v.fee)*1000};
 },
 method:[
 ["Two dates to compare","The contract target is 12 April 2027. The comparison schedule uses your current durations with no extra supply delay. The selected forecast adds only the chosen delay to lighting supply. Calendar days include weekends."],
 ["Finding the critical path","Each activity starts when all of its predecessors finish. The forward pass finds the earliest finish. A backward pass identifies how late each activity could start without pushing back completion. Activities with zero spare days are critical. More than one path can be critical."],
 ["Spare time (total float)","Lighting supply can use its total float before it moves the finish date. If it uses exactly that allowance, both branches may control completion. Float is measured against the calculated finish date, independent of the contract target."],
 ["Cost of the delay","Additional overhead equals extra days against the comparison schedule × daily overhead. Add the expediting fee once. The fee and the delay are independent assumptions. The total covers site overhead and the fee only. It excludes damages, penalties and any entitlement assessment."],
 ["Boundaries","This is a fictional, simplified finish-to-start network. The lighting work takes place in a separate area once ducts and equipment are ready. Paving releases and the final review include the assumed quality checks. Resource conflicts and operating restrictions are outside the model."]],
 skills:["Critical Path Method","Construction Scheduling","Delay Analysis","Project Controls","Cost Control"]
},
{
 id:35,slug:"35-yanbu-solar-carports",title:"Yanbu Industrial Campus",subject:"Solar Carport Investment Review",budget:115,tag:"Engineering economics",choice:"Energy scenario",detail:"Cash flow",
 short:"Compare the solar upgrade with standard shade structures and test how on-site electricity use affects its value.",
 ask:"How much solar electricity must the campus use to justify the upgrade?",
 scope:"This SAR 115M campus development in Yanbu already includes standard shaded parking. The study assesses only the extra cost of adding solar generation, including the supporting structures, equipment and electrical connections.",
 time:"The model assumes acceptance at the end of 2027 and the first full year of generation in 2028. The forecast counts future operating years. The base case estimates savings for 15 years after opening.",
 groups:[
 ["Solar upgrade",[
 ["capital","Extra installation cost","SAR M",.5,40,.1,8.6],["size","Installed capacity","kWp",500,12000,50,3600],["yield","First-year output","kWh/kWp",500,2600,10,1700],["loss","Annual output decline","%",0,4,.1,.5]]],
 ["Energy and service",[
 ["use","Output used on site","%",0,100,1,82],["tariff","Avoided electricity price","SAR/kWh",.05,.8,.01,.24],["service","Annual operating cost","SAR k",0,800,5,130],["replace","Year 10 equipment renewal","SAR k",0,3000,10,450]]],
 ["Forecast",[
 ["years","Years of savings after opening","years",5,25,1,15],["discount","Annual discount rate","%",0,20,.5,7]]]],
 presets:[["Campus demand",{}],["Low daytime use",{use:55}],["Shifted daytime loads",{use:94}],["Higher capital cost",{capital:10.8}]],
 calc(v){
 const capital=v.capital*1e6,generated=v.size*v.yield,rows=[];
 let pvFull=0,pvCost=capital,net=-capital,actual=-capital;
 for(let y=1;y<=v.years;y++){
 const energy=generated*(1-v.loss/100)**(y-1),used=energy*v.use/100,saving=used*v.tariff,service=v.service*1000,renewal=y===10?v.replace*1000:0;
 const flow=saving-service-renewal,factor=(1+v.discount/100)**(-y),pv=flow*factor;
 net+=pv;actual+=flow;pvFull+=energy*v.tariff*factor;pvCost+=(service+renewal)*factor;
 rows.push({year:y,calendar:2027+y,energy,used,saving,service,renewal,flow,pv,net,actual});
 }
 const lastNegative=rows.reduce((n,q)=>q.net<-.005?q.year:n,0);
 return {capital,generated,used:rows[0].used,unused:generated-rows[0].used,net,actual,rows,pvFull,pvCost,pvBenefits:pvFull*v.use/100,threshold:100*pvCost/pvFull,benefitRatio:pvFull*v.use/100/pvCost,payback:lastNegative===v.years?0:lastNegative+1,first:rows[0].flow};
 },
 method:[
 ["Extra cost only","The conventional shade structure is already funded. The initial payment covers the incremental solar upgrade, with no debt, subsidies or residual value. All prices and performance assumptions are fictional."],
 ["Power and energy","Installed peak capacity in kilowatts (kWp) × first-year energy per kWp gives annual electricity in kWh. The assumed yield includes normal system losses. Annual output then declines at the entered rate. The model values electricity used on site only. Surplus earns no credit."],
 ["Value today","Each year’s savings are the electricity used on site multiplied by the avoided price. Subtract annual service and year 10 equipment renewal, if included. Discount year-end net savings to the opening date and subtract initial cost. A positive net present value means the upgrade clears the selected return threshold."],
 ["Break-even use","Divide today’s cost of the upgrade and upkeep by today’s savings at 100% on-site use. A result above 100% means no usage level recovers the investment with these assumptions. The slider changes the use share only."],
 ["Forecast and payback","The forecast estimates future savings from the first year of operation. Discounted payback is the first year-end when the cumulative value reaches zero or more and stays there through the forecast, including any renewal. No price inflation, tax or downtime beyond the assumed output is modelled."]],
 skills:["Engineering Economics","Solar Energy","Feasibility Studies","Cost-Benefit Analysis","Financial Modeling"]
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
