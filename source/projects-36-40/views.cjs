'use strict';
const views={
36:function view(v,r,detail){
 const finish=r.days?day("2027-02-01",r.days-1):"Complete";
 const mix=[["Accepted",r.done,A],["Corrections",r.fix,W],["Awaiting inspection",r.wait,G]];
 const summary=strip([["Accepted",N(r.done)+" / 180",pct(r.pct)+" of all villas"],["Corrections",N(r.fix),"Return visit required"],["Awaiting inspection",N(r.wait),"First visit pending"],["Forecast finish",finish,r.days?diff(r.late,"day"):"All homes accepted"]]);
 const board=panel("Villa acceptance","Each square represents one home. Numbers show accepted homes.",legend(mix.map(([s,n,c])=>[s+" · "+n,c]))+
 `<div class="villaboard">${r.blocks.map(t=>`<div class="block"><b>${t.b}</b><div class="homes" role="img" aria-label="Block ${t.b}, ${t.done} accepted, ${t.fix} corrections, ${t.wait} awaiting inspection">${Array.from({length:30},(_,i)=>`<i style="background:${i<t.done?A:i<t.done+t.fix?W:G}"></i>`).join("")}</div><strong>${t.done} / 30</strong></div>`).join("")}</div>`+foot("Accepted at review",r.done+" homes · "+pct(r.pct)));
 if(detail)return summary+band(board,panel("Handover status","All 180 homes by latest inspection status",ring(mix,pct(r.pct),"accepted",N)),"leftwide")+
 rows(["Block","Accepted","Corrections","Awaiting first visit","Remaining","Acceptance"],r.blocks.map(t=>["Block "+t.b,t.done,t.fix,t.wait,30-t.done,pct(t.done/30*100)]),true,"Block register")+
 rows(["Calendar date","Opening balance","Accepted today","Remaining"],Array.from({length:r.days},(_,i)=>{const n=r.remain-i*v.pace;return [day("2027-02-01",i),n,Math.min(n,v.pace),Math.max(0,n-v.pace)]}),false,"Daily handover forecast");
 const measures=[
 ["Safety","Walk-throughs on time",pct(r.safety,2),"Target 100%",v.safe+" of 80 on time",r.safety,100,B],
 ["Cost","Forecast final cost",M(r.cost,1),"Budget SAR 360M",balance(360e6-r.cost),100*r.cost/Math.max(378e6,r.cost),360e8/Math.max(378e6,r.cost),P],
 ["Quality","First inspection passes",pct(v.quality,0),"Target ≥ 95%",v.quality+" of 100 passed",v.quality,95,"#158481"],
 ["Time","Villas accepted",pct(r.pct),"Plan 80%",r.gap?Math.abs(r.gap)+" homes "+(r.gap<0?"behind":"ahead"):"On plan",r.pct,80,A]];
 return `<div class="measures">${measures.map(([name,what,val,target,sub,pc,t,c],i)=>`<section class="panel measure" style="--measure:${c}"><div class="barhead"><b>${name}</b>${check(r.flags[i],r.flags[i]?"Met":"Review")}</div><p>${what}</p><strong>${val}</strong>${track(pc,c,t)}<div class="target">${target}</div><small>${sub}</small></section>`).join("")}</div>`+
 band(board,side(summaryBox("Expected handover",finish,r.days?(r.late?diff(r.late,"day")+" · target 14 Feb 2027":"Meets the handover deadline"):"All 180 homes accepted")+
 `<div class="two">${metric("Remaining",r.remain,"homes") + metric("Time needed",r.days,"calendar days")}</div>`+
 foot("Minimum rate to meet target",r.need+" homes/day")+range("pace","Homes accepted daily",1,12,v.pace,N(v.pace)),"navy"),"leftwide")+
 tip(r.days?"At "+v.pace+(v.pace===1?" home":" homes")+" per day, the finish is "+diff(r.late,"day").toLowerCase()+".":"Handover complete.",r.days?(r.late>0?"Increase daily acceptances to "+r.need+" to finish within 14 days. ":"The forecast fits the handover window. ")+"Estimate any extra staffing cost separately in Inputs.":"No further inspections or corrections remain.",r.late<=0);
},
37:function view(v,r,detail){
 const small=window.innerWidth<620,w=small?355:680,h=small?239:270,left=small?47:52,right=w-15,top=18,bot=h-34;
 const span=Math.ceil(2*Math.max(1.25,v.limit+.25,...r.sample.map(x=>Math.abs(x.d)+.15)))/2;
 const X=i=>left+(right-left)*i/39,Y=n=>top+(span-n)*(bot-top)/(2*span);
 const plus=(n,f=2)=>(n>0?"+":"")+N(n,f);
 let art=`<rect x="${left}" y="${Y(v.limit)}" width="${right-left}" height="${Y(-v.limit)-Y(v.limit)}" fill="var(--soft)"/>`;
 for(const n of [v.limit,0,-v.limit])art+=rule(left,Y(n),right,Y(n),n?B:G,n?"5 4":"",1.5)+label(left-7,Y(n)+5,n?plus(n):"0",13,dark,"end");
 art+=`<polyline fill="none" stroke="${A}" stroke-width="1.7" stroke-linejoin="round" points="${r.sample.map((q,i)=>X(i)+","+Y(q.d)).join(" ")}"/>`;
 for(const [i,t] of r.sample.entries()){
 art+=`<circle cx="${X(i)}" cy="${Y(t.d)}" r="${t.bad?5.2:small?2.9:3.8}" fill="${t.bad?W:A}" stroke="var(--panel)" stroke-width="1.2"><title>Panel ${i+1} · ${plus(t.d,4)} mm · ${t.bad?"Outside":"Inside"}</title></circle>`;
 if([0,9,19,29,39].includes(i))art+=label(X(i),bot+22,i+1,13,"var(--muted)","middle");
 }
 const chart=panel("Hole position by panel","Deviation from target in mm · sample sequence 1–40",legend([["Within limits",A],["Outside limits",W],["Tolerance ±"+N(v.limit,2)+" mm",B]])+svg(w,h,art,r.bad+" of 40 panels outside the tolerance band.")+foot("Mean offset "+plus(r.mean)+" mm","Sample spread (s) "+N(r.sd,3)+" mm"));
 const stats=strip([["Performance index",N(r.ppk,2),"Ppk · overall variation"],["Expected rework",r.rejects+" panels","Out of "+N(v.batch)+" in the next batch"],["Correction cost",cash(r.cost),cash(v.price)+" per panel"],["Correction time",N(r.hours,1)+" h",Math.abs(r.extra)<1e-7?"Uses available time":N(Math.abs(r.extra),1)+" h "+(r.extra>0?"over allowance":"spare")]]);
 if(detail)return stats+band(chart,panel("Sample split","Against the selected tolerance",ring([["Pass",40-r.bad,A],["Above",r.bad-r.low,W],["Below",r.low,P]],pct(r.yield),"first pass")),"leftwide")+
 rows(["Panel","Trial deviation at 100%","After adjustment","Lower limit","Upper limit","Result"],r.sample.map(q=>[String(q.id).padStart(2,"0"),plus(q.raw)+" mm",plus(q.d,4)+" mm",N(-v.limit,2)+" mm",plus(v.limit)+" mm",status(!q.bad,q.bad?"Rework":"Pass")]),true,"All 40 simulated measurements");
 return band(chart,side(summaryBox("First-pass yield",pct(r.yield),(40-r.bad)+" of 40 within the drawing tolerance")+
 `<div class="yieldline">${Array.from({length:40},(_,i)=>`<i style="background:${r.sample[i].bad?W:A}"></i>`).join("")}</div>`+
 foot("Misses at current setting",r.bad+" / 40")+foot("Misses if centred",r.centered+" / 40")+
 `<button class="secondary special" data-center ${v.offset===0?"disabled":""}>Centre fixture at 0 mm</button>`+range("offset","Fixture offset (mm)",-1.2,1.2,v.offset,plus(v.offset),.01)),"leftwide")+stats+
 tip("Centring keeps the same variation.","At zero offset, "+r.centered+" of these 40 readings fall outside tolerance. The next batch is a projection from this small sample.",!r.bad);
},

38:function view(v,r,detail){
 const c=r.current,b=r.best,o=r.ontime;
 const split=t=>t.a+" A + "+t.b+" B";
 const finish=w=>day("2027-04-04",7*w-1);
 const hint=!b?"No eligible suppliers":!c.eligible?"Selection on hold":b===c?"Lowest eligible cost":cash(c.total-b.total)+" above lowest cost";
 const chosen=side(summaryBox("Selected order",c.a+" from A · "+c.b+" from B",c.eligible?"Supplier evidence accepted":"Hold · documents pending")+
 `<div class="orderblocks">${Array.from({length:24},(_,i)=>`<span style="background:${i<c.a?A:B}">${i<c.a?"A":"B"}</span>`).join("")}</div>`+
 foot("Supplier A · "+cash(v.priceA*1000)+" each",v.okA?"Accepted":"Pending")+foot("Supplier B · "+cash(v.priceB*1000)+" each",v.okB?"Accepted":"Pending")+
 `<div class="hint"><b>${hint}</b>${b&&b!==c?`<span>Best split · ${b.a} from A and ${b.b} from B</span>`:""}</div>`+
 range("units","Units ordered from A",0,24,c.a,c.a+" of 24"),"allocation");
 const small=window.innerWidth<620,w=small?345:635,h=238,x=i=>35+i*(w-52)/r.weeks.length,y=t=>196-7.2*t;
 let art="";
 for(let j=0;j<=24;j+=6)art+=label(26,y(j)+4,j,13,dark,"end")+rule(x(0),y(j),x(r.weeks.length),y(j));
 const col=(x(1)-x(0))*.71;
 for(const t of r.weeks){
 const pos=x(t.wk-.5);
 art+=`<rect x="${pos-col/2}" width="${col}" y="${y(t.a)}" height="${t.a*7.2}" fill="${A}" rx="1"/><rect x="${pos-col/2}" width="${col}" y="${y(t.total)}" height="${t.b*7.2}" fill="${B}" rx="1"><title>Week ${t.wk} · ${t.total} delivered</title></rect>`;
 const step=Math.ceil(r.weeks.length/(small?11:20));if(t.wk===1||t.wk===r.weeks.length||((t.wk-1)%step===0&&t.wk<=r.weeks.length-step))art+=label(pos,218,t.wk,13,dark,"middle");
 }
 art+=rule(x(v.target),10,x(v.target),199,W,"6 3",2.6);
 const schedule=panel("Cumulative deliveries","Transformers received at the end of each week",legend([["Supplier A",A],["Supplier B",B],["Target · week "+v.target,W]])+svg(w,h,art,(24-r.missing)+" delivered by week "+v.target)+foot("Due "+finish(v.target),r.missing?r.missing+" units short":"All units on site"));
 const cmp=t=>t?split(t)+" · "+cash(t.total):"None available";
 const summary=strip([["Order and fees",M(c.supply,3),c.b?"Includes "+cash(v.setup*1000)+" fee":"No fee for supplier B"],["Last delivery",finish(c.finish),"Week "+c.finish+" · "+diff(c.finish-v.target,"week")],["Delay cost",cash(c.delay),c.late+" late weeks"],["Combined cost",M(c.total,3),c.eligible?"Eligible order":"Approval pending"]]);
 if(detail)return summary+band(panel("Best eligible orders","Ranking includes weekly delay costs.",foot("Lowest cost",cmp(b))+foot("Lowest cost on time",cmp(o))+foot("Eligible splits",r.count+" of 25")),schedule)+
 rows(["A units","B units","Evidence","Last week","Finish","Supply & fees","Delay cost","Total"],r.options.map(q=>[q.a,q.b,status(q.eligible,q.eligible?"Accepted":"Pending"),q.finish,finish(q.finish),cash(q.supply),cash(q.delay),q===b?"★ "+cash(q.total):cash(q.total)]),true,"All order splits")+
 rows(["Week","Through","Received from A","Received from B","Total received","Balance"],r.weeks.map(q=>[q.wk,finish(q.wk),q.a,q.b,q.total,24-q.total]),false,"Cumulative site receipts");
 const note=b?(c===b?"Your selection is the least expensive eligible order.":c.eligible?"Change the split to save "+cash(c.total-b.total)+" including fees and delay.":"The selected split relies on a supplier with pending evidence.")+" "+(b.late?o?"On-time alternative · "+cmp(o)+".":"No eligible split meets the target.":"The lowest-cost order arrives by week "+b.finish+"."):"At least one supplier needs accepted documents before a split can qualify.";
 return band(chosen,schedule,"reversed")+summary+
 `<div class="offer"><div><p class="cap">Lowest eligible cost</p><h2>${cmp(b)}</h2><p>${note}</p></div>${b&&c!==b?`<button class="primary" data-units="${b.a}">Apply lowest cost</button>`:""}</div>`;
},
39:function view(v,r,detail){
 const small=window.innerWidth<620,w=small?348:650,h=small?255:288,bot=h-38,top=22,l=49;
 const ceiling=Math.max(...r.pipes.map(p=>p.total)),floor=Math.min(...r.pipes.map(p=>p.capital)),gap=ceiling-floor||1;
 const x=t=>l+(w-l-12)*t/v.years,y=n=>bot-(n-floor)*(bot-top)/gap,tones=[B,A,W];
 let art="";
 for(let i=0;i<=4;i++){
 const z=floor+gap*i/4;
 art+=label(l-7,y(z)+4,N(z/1e6,gap<4e6?2:1),small?12:14,"var(--muted)","end")+rule(l,y(z),w-12,y(z));
 }
 for(const p of r.pipes){
 const col=tones[p.i];
 art+=`<polyline points="${p.series.map((n,i)=>x(i)+","+y(n)).join(" ")}" stroke-linejoin="round" stroke="${col}" stroke-width="${p===r.best?4:2.5}" fill="none"/>`;
 p.series.forEach((val,i)=>{art+=`<circle cx="${x(i)}" cy="${y(val)}" r="${i===v.years?5:2.35}" fill="${col}"><title>${p.mm} mm · Year ${i} · ${cash(val)}</title></circle>`});
 }
 for(let j=0;j<=4;j++){const i=Math.round(v.years*j/4);art+=label(x(i),bot+24,i?"Y"+i:"Start",13,"var(--muted)","middle")}
 const chart=panel("Cumulative cost in today’s riyals","SAR millions · installation plus discounted electricity",legend(r.pipes.map(p=>[p.mm+" mm",tones[p.i]]))+svg(w,h,art,r.best.mm+" mm is the lowest cost at year "+v.years)+foot(v.years+" years of projected operation","Flow · "+v.flow+" L/s"));
 const bars=panel("Installed cost and future power","Present value in SAR · the lowest total is highlighted",legend([["Installation",G],["Electricity",A]])+
 `<div class="pipebar">${r.pipes.map(p=>`<div><div class="barhead"><b>${p.mm} mm ${p===r.best?" · Lowest":""}</b><strong>${cash(p.total)}</strong></div><div class="layers"><i style="width:${100*p.capital/ceiling}%;background:${G}"></i><i style="width:${100*p.powerPV/ceiling}%;background:${A}"></i></div></div>`).join("")}</div>`);
 const b=r.best;
 const headline=side(summaryBox("Lowest total cost",b.mm+" mm pipe",cash(b.total)+" over "+v.years+" operating years in today’s money")+
 foot("Installation",cash(b.capital))+foot("Electricity at present value",cash(b.powerPV))+foot("Saving vs next-best option",cash(r.margin))+
 range("flow","Water flow",50,200,v.flow,v.flow+" L/s",5),"energy");
 const stat=strip([["Annual volume",N(r.volume)+" m³","Same for each option"],["Input power",N(b.kw,1)+" kW",N(b.head,1)+" m total head"],["Energy per year",N(b.kwh/1000,1)+" MWh",cash(b.annual)+" per year"],["Saving vs 250 mm",cash(r.saving),b.i===0?"Lowest installed option chosen":r.payback?"Ahead by year "+r.payback:"Ahead from opening"]]);
 if(detail)return stat+band(bars,chart)+rows(["Pipe","Friction loss","Total head","Demand","Annual use","Annual power cost","Installation","Electricity at present value","Total today"],r.pipes.map(p=>[p.mm+" mm",N(p.friction,2)+" m",N(p.head,2)+" m",N(p.kw,1)+" kW",N(p.kwh)+" kWh",cash(p.annual),cash(p.capital),cash(p.powerPV),cash(p.total)]),true,"Three pipe alternatives")+
 rows(["Year","250 mm","315 mm","355 mm"],b.series.map((_,i)=>[i?2027+i:"Opening",...r.pipes.map(p=>cash(p.series[i]))]),false,"Cumulative discounted costs");
 return band(headline,chart,"reversed")+stat+band(bars,panel("What changes the choice?","Use the flow control or choose another demand profile.",`<p class="prose">${b.i===0?"At this demand the power savings from the larger pipes do not cover their total cost difference.":"The "+b.mm+" mm option reduces annual electricity spending by "+cash(r.annualSave)+" relative to 250 mm at this flow. Its discounted total is "+cash(r.saving)+" lower by the end of year "+v.years+"."}</p><p class="prose">The simulation holds the water volume equal across pipe sizes. A higher flow increases friction losses and the electricity required to overcome them.</p>`));
},
40:function view(v,r,detail){
 const ident=t=>String(t.id).padStart(2,"0"),current=r.issues[selectedPin-1],forecast=r.days?day("2027-03-07",r.days-1):"Ready";
 const values=strip([["Issues closed",r.done+" of 12",pct(r.done/12*100)+" resolved"],["Zones ready",r.ready+" of 4","All three issues closed"],["Remaining cost",cash(r.cost),balance(v.budget-r.cost)],["Forecast finish",forecast,r.days?diff(r.days-6,"day"):"All issues closed"]]);
 const workload=panel("Open effort by discipline","Illustrative coordination time remaining",barList(r.teams.map((t,i)=>[t.name,t.h,t.h+" h",[A,P,B,W][i]]),Math.max(...r.teams.map(t=>t.h)))+foot("Total remaining",r.hours+" hours"));
 if(detail)return values+band(workload,panel("Zone release review","Every zone needs all three issues closed.",r.zones.map(t=>foot("Zone "+t.z+" · "+t.h+" h left",check(!t.n,t.n?t.n+" open":"Ready"))).join("")))+
 rows(["Issue","Zone","Conflict","Lead","Effort","Status","Remaining cost"],r.issues.map(q=>[ident(q),q.zone,q.name,q.lead,q.hrs+" h",status(q.closed,q.closed?"Closed":"Open"),cash(q.closed?0:q.hrs*v.rate)]),true,"Coordination register");
 const cells=r.zones.map((q,i)=>{
 const pins=r.issues.filter(t=>t.zone===q.z).map((t,j)=>`<button type="button" data-pin="${t.id}" class="pin p${j} ${t.closed?"resolved":"activepin"}" aria-label="Issue ${ident(t)}, ${t.name}, ${t.closed?"closed":"open"}" aria-pressed="${current.id===t.id}">${ident(t)}</button>`).join("");
 const lines=`<svg class="planline" viewBox="0 0 300 125" preserveAspectRatio="none" aria-hidden="true"><g stroke="var(--plan)" fill="none" stroke-width="2"><path d="M0 37H42V82H153M214 0V51H300M105 0V37H154V125M0 105H99V125M249 125V87H300"/><path d="M0 65H110V91H224V48H300" stroke="var(--gray)" stroke-width="8"/><path d="M54 125V62H160V22H300" stroke="var(--accent)" stroke-width="3" stroke-dasharray="7 5"/><path d="M0 95H264V0" stroke="var(--second)" stroke-width="3"/></g></svg>`;
 return `<div class="zone"><div><b>Zone ${q.z}</b><span>${q.n?q.n+" open":"Ready"}</span></div><div class="drawing">${lines+pins}</div></div>`;
 }).join("");
 const map=panel("Level 2 · Coordination plan","Select an issue number to inspect it. The drawing is schematic.",`<div class="floor">${cells}</div>`+legend([["Open · "+r.open,W],["Closed · "+r.done,B],["Selected outline","#183c66"]]));
 const issue=side(`<div class="barhead"><p class="cap">Issue ${ident(current)} · Zone ${current.zone}</p>${check(current.closed,current.closed?"Closed":"Open")}</div><h2 class="clash">${current.name}</h2><p class="prose">${current.note}</p>`+
 foot("Lead discipline",current.lead)+foot("Remaining effort",current.closed?"0 hours":current.hrs+" hours")+
 `<button class="primary special" data-close>${current.closed?"Reopen issue":"Mark as closed"}</button>`+
 range("capacity","Team hours per day",2,24,v.capacity,v.capacity+" h"),"issue");
 return band(map,issue,"planGrid")+values+band(workload,panel("Drawing release","Zones become ready when all their issues are closed.",r.zones.map(t=>foot("Zone "+t.z+" · "+t.h+" h left",check(!t.n,t.n?t.n+" open":"Ready"))).join("")+foot("Team effort",r.days+" calendar days")));
}
};
module.exports=views;

