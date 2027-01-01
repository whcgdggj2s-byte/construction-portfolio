'use strict';
const views={
41:function view(v,r,detail){
 const finish=r.weeks?day("2027-09-02",r.weeks*7):"Complete",mobile=window.innerWidth<620;
 const paceText=r.weeks?diff(r.weeks-4,"week")+" · target 30 Sep":"All sections accepted";
 const data=[
 ["Safety","Pre-work checks",pct(r.safe),"100% required",v.safety+" of 250 logged",r.safe,100,B],
 ["Cost","Forecast total",M(r.cost,1),"SAR 640M limit",balance(640e6-r.cost),100*r.cost/Math.max(670e6,r.cost),640e8/Math.max(670e6,r.cost),P],
 ["Quality","First-pass rate",pct(r.quality),"Target ≥ 97%",v.quality+" of 116 passed",r.quality,97,A],
 ["Time","Quay accepted",pct(r.share),"Target 425 m",r.gap?N(Math.abs(r.gap))+" m "+(r.gap<0?"behind":"ahead"):"On plan",r.share,17*100/24,W]];
 const m=`<div class="measures">${data.map(([head,name,value,goal,sub,p,t,col],i)=>`<section class="panel measure" style="--measure:${col}"><div class="barhead"><b>${head}</b>${check(r.flags[i],r.flags[i]?"Met":"Review")}</div><p>${name}</p><strong>${value}</strong>${track(p,col,t)}<div class="target">${goal}</div><small>${sub}</small></section>`).join("")}</div>`;
 const w=mobile?340:650,h=mobile?240:222,y=n=>h-34-n*(h-52)/24,x=i=>41+(w-55)*i/(r.path.length-1);
 let lines="";
 for(const n of [0,6,12,18,24])lines+=rule(41,y(n),w-14,y(n))+label(33,y(n)+4,n*25,13,stone,"end");
 lines+=linePath(r.path.map((q,i)=>[x(i),y(q.plan)]),G,3,'stroke-dasharray="6 5"')+linePath(r.path.map((q,i)=>[x(i),y(q.actual)]),A,3.5);
 r.path.forEach((t,i)=>{lines+=point(x(i),y(t.actual),A,r.path.length>10?3:4.8);const step=Math.ceil((r.path.length-1)/(mobile?5:9));if(i===r.path.length-1||(i%step===0&&i<=r.path.length-1-step))lines+=label(x(i),h-9,i?"W"+i:"Now",13,stone,"middle")});
 const path=panel("Weekly acceptance forecast","Cumulative metres · one point per week",legend([["Plan",G],["At selected pace",A]])+svg(w,h,lines,"Planned and projected quay length by week")+foot("At the deadline",r.path[4].actual*25+" m of 600 m"));
 const quay=panel("Quay wall by berth","Each block is a 25 m section. The dark marks show planned progress.",legend([["Accepted",A],["Still open","var(--unbuilt)"],["Plan",dark]])+
 `<div class="quays">${r.berths.map(q=>`<div class="berth"><b>${q.name}</b><div class="wall" role="img" aria-label="${q.actual*25} metres accepted against ${q.plan*25} planned">${Array.from({length:6},(_,i)=>`<i class="${i<q.actual?"built":""}"></i>`).join("")}<u style="left:${q.plan/6*100}%"></u></div><strong>${q.actual*25} m</strong></div>`).join("")}</div>`+foot("Accepted length",r.accepted*25+" m of 600 m"));
 const statusRing=panel("Work remaining","Open and accepted sections in the four berths",ring([["Accepted",r.accepted,A],["Open",r.remaining,G]],String(r.remaining),"still open"));
 if(detail)return band(quay,statusRing,"leftwide")+rows(["Berth","Accepted","Plan","Variance","Open sections","Accepted share"],r.berths.map(q=>[q.name,q.actual*25+" m",q.plan*25+" m",((q.actual-q.plan)*25)+" m",q.remaining,pct(q.actual/6*100)]),true,"Quay wall register")+path+
 rows(["End of week","Date","Baseline","Forecast","Still open"],r.path.map(q=>[q.w||"Review",day("2027-09-02",q.w*7),q.plan*25+" m",q.actual*25+" m",(24-q.actual)*25+" m"]),false,"Forecast by week");
 const forecast=side(summaryBox("Forecast acceptance",finish,paceText)+twin(tile("Open length",r.remaining*25+" m",r.remaining+" sections"),tile("Needed each week",r.need+" sections",r.need*25+" m per week"))+
 (r.need&&r.need<=6?tryIt(r.need,r.need===v.pace?"At minimum weekly rate":"Set minimum pace · "+r.need+" per week",r.need===v.pace):`<p>All four berths are complete.</p>`)+range("pace","Sections per week",1,6,v.pace,v.pace*25+" m"),"sea");
 return m+band(quay,forecast,"leftwide")+band(path,statusRing,"leftwide")+tip("Timing and cost are separate.","Changing the weekly rate updates the finish date. Use Inputs to allow for the cost of any extra resources.",r.weeks<=4);
},
42:function view(v,r,detail){
 const mobile=window.innerWidth<620,w=mobile?352:676,h=mobile?254:292,top=18,bot=h-35,l=48,slot=(w-l-10)/10;
 const max=Math.ceil(Math.max(v.limit,r.fastPeak)/500)*500,X=i=>l+slot*(i+.5),Y=k=>bot-k*(bot-top)/max;
 const hour=i=>String((20+i)%24).padStart(2,"0")+":00",ok=!r.unserved,price=x=>"SAR "+N(x,2);
 let art="";
 for(let i=0;i<=4;i++){const n=max*i/4;art+=rule(l,Y(n),w-7,Y(n))+label(l-6,Y(n)+4,N(n),13,stone,"end")}
 for(const q of r.hourly){
 const x=X(q.i)-slot*.325;
 art+=rect(x,Y(q.load),slot*.65,bot-Y(q.load),G,2,"Building · "+N(q.load)+" kW")+rect(x,Y(q.total),slot*.65,Y(q.load)-Y(q.total),A,2,hour(q.i)+" · "+N(q.plan,1)+" kW to buses");
 art+=label(X(q.i),bot+21,mobile?hour(q.i).slice(0,2):hour(q.i),13,stone,"middle");
 }
 art+=rule(l,Y(v.limit),w-7,Y(v.limit),W,"5 4",2)+linePath(r.hourly.map(q=>[X(q.i),Y(q.original)]),B,2.5);
 r.hourly.forEach(q=>art+=point(X(q.i),Y(q.original),B,3.2));
 const chart=panel("Depot power by hour","Average kW in each hour starting at the time shown",legend([["Building",G],["Managed charging",A],["Immediate total",B],["Limit",W]])+svg(w,h,art,"Immediate peak "+N(r.fastPeak)+" kW, managed peak "+N(r.peak)+" kW.")+
 foot("8 pm to 6 am","Managed peak · "+N(r.peak,1)+" kW"));
 const cards=strip([["Energy requested",N(r.energy)+" kWh",v.buses+" buses × "+v.energy+" kWh"],["Energy delivered",N(r.delivered)+" kWh",pct(100*r.delivered/r.energy)+" of fleet request"],["Immediate peak",N(r.fastPeak)+" kW","Includes building demand"],["Managed peak",N(r.peak,1)+" kW",Math.abs(r.peak-v.limit)<.01?"At the selected limit":N(v.limit-r.peak,1)+" kW of headroom"]]);
 const alt=panel("Charging spend","Bus energy only · illustrative prices",barList([["Immediate",r.before,price(r.before),B],[ok?"Managed":"Managed · partial charge",r.cost,price(r.cost),A]],Math.max(r.before,r.cost))+foot("Same energy supplied?",ok?"Yes":"No · "+N(r.unserved)+" kWh short"));
 const share=panel("Charging by price period","Share of energy actually delivered",ring([["Evening",r.delivered-r.cheap,B],["Night",r.cheap,A]],pct(100*r.cheap/r.delivered,0),"at night",n=>N(n)+" kWh"));
 if(detail)return cards+band(alt,share)+rows(["Hour","Building","Price / kWh","Immediate total","Bus charging","Managed total","Energy left","Bus cost"],r.hourly.map(q=>[hour(q.i),N(q.load)+" kW",price(q.tariff),N(q.original)+" kW",N(q.plan,1)+" kW",N(q.total,1)+" kW",N(q.left,1)+" kWh",price(q.cost)]),true,"Hourly charging schedule");
 const control=side(summaryBox(ok?"Saving per night":"Energy still needed",ok?price(r.saved):N(r.unserved)+" kWh",ok?"Full charge delivered by 6 am":"A full charge is not feasible at this limit.",ok?"pos":"neg")+
 foot("Lowest modelled limit",N(r.minCap)+" kW")+foot("Night energy price",price(v.low)+"/kWh")+
 (r.minCap<=3000?tryIt(r.minCap,"Try minimum · "+N(r.minCap)+" kW",v.limit===r.minCap):"<p>Reduce the fleet request to fit the slider range.</p>")+
 range("limit","Depot power limit",500,3000,v.limit,N(v.limit)+" kW",10),"battery");
 return band(chart,control,"leftwide")+cards+band(alt,share)+tip(ok?"Same energy, different timing.":"Energy shortfall.",ok?"The managed plan prioritises the hours after 11 pm. The immediate comparison ignores the depot power limit.":"The planner withholds savings when the two schedules deliver different amounts of energy.",ok);
},

43:function view(v,r,detail){
 const mobile=window.innerWidth<620,w=mobile?350:642,h=mobile?239:262,l=46,bot=h-34,t=20,limit=Math.ceil(Math.max(...r.bins.map(z=>z.hits))/400)*400;
 const x=n=>l+(n-r.low)*(w-l-12)/(20*r.binSize),y=n=>bot-(bot-t)*n/limit,barW=(w-l-12)/20;
 const million=(n,d=1)=>"SAR "+N(n,d)+"M";
 let art="";
 for(let i=0;i<=4;i++){const n=limit*i/4;art+=rule(l,y(n),w-12,y(n))+label(l-6,y(n)+4,N(n),12.5,stone,"end")}
 r.bins.forEach((z,i)=>{
 const start=x(z.lo)+1.5;
 art+=rect(start,y(z.inside),barW-3,bot-y(z.inside),A,1.5,N(z.inside)+" covered · "+z.lo+" to "+z.hi+"M")+
 rect(start,y(z.hits),barW-3,y(z.inside)-y(z.hits),W,1.5,N(z.hits-z.inside)+" above the proposal");
 });
 for(let i=0;i<=20;i+=5){const n=r.low+i*r.binSize;art+=label(x(n),bot+21,n,13,stone,i===20?"end":"middle")}
 const high=r.low+20*r.binSize;
 if(840>=r.low&&840<=high)art+=rule(x(840),t-5,x(840),bot,dark,"6 4",2);
 art+=rule(x(r.target),t-5,x(r.target),bot,P,"",2.5);
 const chart=panel("Distribution of final costs","Height shows the number of trials · cost along the bottom in SAR millions",
 legend([["Covered",A],["Above proposal",W],["80th percentile",P],...(840<=high?[["Approved budget",dark]]:[])])+svg(w,h,art,N(r.within)+" outcomes within "+million(r.cap,0)+". P80 is "+million(r.target,2))+
 foot("Approved budget · SAR 840M",pct(r.approved/100,2)+" covered"));
 const ranks=strip([["Midpoint · P50",million(r.median,2),"Half of trials at or below"],["Planning level · P80",million(r.target,2),"8,000th sorted outcome"],["Higher cover · P90",million(r.p90,2),"9,000th sorted outcome"],["Average cost",million(r.avg,2),"Across all 10,000 trials"]]);
 const drivers=panel("Average cost added by each risk","Includes trials where a risk adds nothing",barList([...r.drivers].sort((a,b)=>b.sum-a.sum).map((d,i)=>[d.name,d.sum,million(d.sum/r.n,2),[A,B,P,W,G][i]]),Math.max(...r.drivers.map(d=>d.sum))));
 if(detail)return ranks+band(chart,drivers)+
 rows(["Risk","Chance","Low (M)","Most likely (M)","High (M)","Occurrences","Mean added"],r.drivers.map(d=>[d.name,pct(d.chance,0),N(d.a,2),N(d.m,2),N(d.b,2),N(d.n),million(d.sum/r.n,2)]),true,"Cost risk register · SAR")+
 rows(["Range · SAR M","Trials","Covered","Over proposal","Total share"],r.bins.map(z=>[z.lo+" to < "+z.hi,N(z.hits),N(z.inside),N(z.hits-z.inside),pct(z.hits/100,2)]),false,"Distribution by cost range");
 const slider=side(summaryBox("Within proposed budget",pct(r.cover,2),N(r.within)+" of 10,000 trials at or below "+million(r.cap,0))+
 foot("Proposed reserve",million(v.reserve,0))+foot("Reserve for 80% coverage",million(r.needed,0))+
 tryIt(r.needed,"Set reserve to "+million(r.needed,0),r.needed===v.reserve)+range("reserve","Contingency (SAR M)",0,300,v.reserve,million(v.reserve,0)),"reserve");
 const gap=r.needed-60;
 return band(slider,chart,"reversed")+ranks+
 tip(gap>0?million(gap,0)+" above the original budget.":"The original budget covers at least 80% of trials.","The model needs "+million(r.needed,0)+" in whole millions above the SAR 780M base to cover at least 8,000 outcomes.",gap<=0)+
 band(drivers,panel("What changes the outcome?","The reserve changes funding. The risk profile changes the simulated costs.",`<p class="prose">Try the lower ground risk scenario. It reduces the chance of difficult excavation and extra lining work. The same random draws are used so you can compare the estimates directly.</p><p class="prose">These probabilities describe the assumptions in this simulation. The register shows every cost range and the frequency of each event.</p>`));
},
44:function view(v,r,detail){
 const p=r.picked,best=r.best||r.fastest,end=n=>day("2027-11-01",n-1),cols=[A,B,W,P,G],mobile=window.innerWidth<620;
 const horizon=Math.ceil(Math.max(p.days,45)/5)*5;
 const tasks=`<div class="fitplan" role="img" aria-label="Trade schedule for ten floors, finishing on day ${p.days}. Day 45 is the target.">
 <div class="fitrow"><b>Floor</b><div class="fitaxis">${Array.from({length:6},(_,i)=>`<span>${i===0?1:horizon*i/5}</span>`).join("")}</div><b>End</b></div>
 ${p.floors.slice().reverse().map(q=>`<div class="fitrow"><b>${String(q[0].floor).padStart(2,"0")}</b><div class="fittime">${q.map((j,i)=>`<span style="left:${j.start/horizon*100}%;width:${j.duration/horizon*100}%;background:${cols[i]}" title="${j.task} · Team ${j.crew} · Days ${j.start+1}–${j.end}"></span>`).join("")}<i style="left:${4500/horizon}%"></i></div><b>${q[4].end}</b></div>`).join("")}</div>`;
 const chart=panel("Floor sequence","Calendar days from 1 Nov 2027 · vertical marks show day 45",legend(r.names.map((name,i)=>[name,cols[i]]))+tasks+foot("Final inspection",end(p.days)+" · "+diff(p.late,"day")));
 const stats=strip([["Selected plan",p.n+" MEP "+(p.n===1?"crew":"crews"),p.days+" calendar days"],["Extra team fees",cash(p.extra),cash(v.fee*1000)+" per extra team"],["Site overhead",cash(p.overhead),cash(v.over*1000)+" per day"],["Package total",M(p.cost,3),"Includes "+M(v.direct*1e6,1)+" direct cost"]]);
 const summary=`<div class="compare">${r.options.map(o=>`<section class="option ${o===p?"active":""}"><div class="barhead"><b>${o.n} ${o.n===1?"crew":"crews"}</b>${check(o.late<=0,o.late<=0?"On time":"Late")}</div><strong>${o.days} days</strong>${track(100*o.days/Math.max(45,r.base.days),o===best?B:A,4500/Math.max(45,r.base.days))}<div class="barhead"><b>${M(o.cost,3)}</b><small>${o===best?r.best?"Best on time":"Fastest":o===p?"Selected":""}</small></div></section>`).join("")}</div>`;
 if(detail)return stats+chart+
 rows(["MEP crews","Days","Final inspection","Extra fees","Site overhead","Total cost","Vs day 45"],r.options.map(o=>[o.n,o.days,end(o.days),cash(o.extra),cash(o.overhead),cash(o.cost),diff(o.late,"day")]),true,"Staffing options")+
 rows(["Floor","Work stage","Team","Start","Finish","Days","Start day","End day"],p.floors.flat().map(j=>[j.floor,j.task,j.crew,end(j.start+1),end(j.end),j.duration,j.start+1,j.end]),true,"Trade assignments");
 const result=side(summaryBox("Selected finish",p.days+" days",end(p.days)+" · "+diff(p.late,"day"))+
 foot("Compared with one crew",r.gain?r.gain+" days saved":"Same duration")+
 foot("Net cost change",r.saved===0?"No change":cash(Math.abs(r.saved))+(r.saved>0?" less":" more"))+
 tryIt(best.n,(r.best?"Lowest on-time cost":"Fastest plan")+" · "+best.n+(best.n===1?" crew":" crews"),best.n===v.crews)+
 range("crews","MEP crews",1,4,v.crews,v.crews+" "+(v.crews===1?"team":"teams")),"fitcontrol");
 const extra=r.options[v.crews];
 const story=extra?extra.days===p.days?"An additional MEP crew would add "+cash(v.fee*1000)+" in fees without moving the finish.":"One more MEP crew would save "+(p.days-extra.days)+" days and "+(extra.cost<p.cost?"reduce total cost by ":extra.cost>p.cost?"raise total cost by ":"leave total cost unchanged")+(extra.cost===p.cost?"":cash(Math.abs(p.cost-extra.cost)))+".":"All four MEP crews are assigned. Check the floor sequence for limits imposed by other trades.";
 return band(chart,result,"leftwide")+summary+tip(r.best?"Lowest on-time cost · "+cash(best.cost):"No option meets day 45.",story,!!r.best)+stats;
},

45:function view(v,r,detail){
 const q=r.current,best=r.best||r.fallback,mobile=window.innerWidth<620,w=mobile?350:640,h=mobile?250:270,left=48,bottom=h-35,top=18;
 const high=Math.max(1,...q.ledger.map(t=>t.net),v.opening),low=Math.min(0,...q.ledger.map(t=>t.net));
 const X=i=>left+(w-left-6)*(i+.5)/12,Y=t=>top+(high-t)/(high-low)*(bottom-top);
 const width=(X(1)-X(0))*.64;
 let art="";
 const ticks=[0,high];if(low<0)ticks.push(low);if(high>2*Math.abs(low))ticks.push(Math.round(high/2));if(low< -2*high)ticks.push(Math.round(low/2));
 const marks=[];
 for(const n of ticks){
 if(marks.some(z=>Math.abs(z-Y(n))<18))continue;
 marks.push(Y(n));art+=rule(left,Y(n),w-5,Y(n),n===0?dark:"var(--grid)") + label(left-6,Y(n)+4,N(n),13,stone,"end");
 }
 q.ledger.forEach((t,i)=>{
 art+=rect(X(i)-width/2,Math.min(Y(0),Y(t.net)),width,Math.max(0,Math.abs(Y(t.net)-Y(0))),t.net<0?W:A,1.5,"Week "+t.w+" · "+t.net+" t");
 if(t.order)art+=`<path d="M${X(i)} ${h-27}l5 5-5 5-5-5z" fill="${P}"/>`;
 art+=label(X(i),h-3,t.w,13,stone,"middle");
 });
 const chart=panel("Closing balance by week","Tonnes on hand above zero · late demand below zero",legend([["Stock",A],["Backlog",W],["Order placed",P]])+svg(w,h,art,q.late+" tonnes required later than planned. "+q.placed+" orders placed.")+
 foot("First shortage",q.first?"Week "+q.first+" · "+q.ledger[q.first-1].back+" t":"None in 12 weeks"));
 const mix=panel("What the policy costs","Booking, holding and late-demand charges only",ring([["Booking",q.booking,P],["Storage",q.holding,A],["Backlog",q.shortage,W]],amount(q.cost),"SAR",cash));
 const stats=strip([["Demand served on time",pct(q.service,1),N(q.volume-q.late)+" of "+N(q.volume)+" t"],["Late demand",N(q.late)+" t","Counted once per tonne"],["Orders placed",q.placed+" lots",N(q.ordered)+" t ordered"],["Policy cost",cash(q.cost),"12 weekly reviews"]]);
 if(detail)return stats+band(chart,mix,"leftwide")+
 rows(["Week","Start","Stock in hand","Due backlog","Arrives","Needed","On time","Closing stock","Backlog","In transit¹","Position¹","Order","Due"],q.ledger.map(t=>[t.w,day("2027-01-03",7*(t.w-1)),t.initial,t.debt,t.arrive,t.request,t.onTime,t.stock,t.back,t.pipeline,t.pos,t.order,t.due?"Week "+t.due:"—"]),true,"Weekly cement ledger · tonnes")+
 `<p class="note">¹ Inventory position and loads in transit are shown before the new order. The next cycle starts with ${q.incoming} t already booked.</p>`+
 rows(["Point","On-time service","Late tonnes","Bookings","Holding cost","Backlog cost","Total"],r.candidates.map(t=>[t.trigger+" t",pct(t.service,2),t.late,t.placed,cash(t.holding),cash(t.shortage),cash(t.cost)]),false,"All 61 reorder points");
 const selection=side(summaryBox(r.best?"Lowest-cost point with no delays":"Least late demand",best.trigger+" tonnes",r.best?r.cnt+" of 61 policies meet all demand on time":"Every reorder point has a shortfall.")+
 foot("Selected policy",cash(q.cost))+foot("Suggested policy",cash(best.cost))+
 tryIt(best.trigger,"Apply "+best.trigger+" t reorder point",best.trigger===q.trigger)+range("trigger","Reorder point",0,600,q.trigger,q.trigger+" t",10),"cement");
 const diffCost=best.cost-q.cost;
 const why=best===q?"The selected point matches the model’s recommendation.":(r.best?"Using "+best.trigger+" t keeps every delivery to production on time":"Using "+best.trigger+" t leaves "+best.late+" t late")+(diffCost===0?" at the same cost.":" and costs "+cash(Math.abs(diffCost))+(diffCost<0?" less.":" more."));
 return band(chart,selection,"leftwide")+stats+tip(q.late?q.late+" tonnes arrived late.":"All demand served on time.",why,!!r.best)+
 band(mix,panel("When to place the order","Review the position after weekly production.",`<p class="prose">Start with the closing stock. Subtract late demand and add shipments already booked. Place a ${v.lot}-tonne order when the result is ${q.trigger} tonnes or less.</p><p class="prose">At the end of week 12, ${q.stock} t remain in storage and ${q.incoming} t are on order. The next cycle inherits ${q.back} t of outstanding demand.</p>`));
}
};
module.exports=views;
