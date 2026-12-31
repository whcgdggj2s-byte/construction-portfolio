'use strict';
const views={
32:function view(v,r,detail){
 const meters=x=>N(x)+" m",gap=x=>x===0?"On plan":meters(Math.abs(x))+(x<0?" behind":" ahead");
 const date=r.days?day("2027-01-01",r.days-1):"Complete",forecast=r.days?diff(r.late,"day"):"Accepted";
 const items=[
 ["Safety","Permit checks on time",pct(r.safety),"Target 100%",N(v.onTime)+" of "+N(v.permits)+" recorded on time",B,r.safety,100],
 ["Cost","Forecast final cost",M(r.cost*1e6,1),"Budget SAR 265M",balance(r.head),W,90*r.cost/Math.max(265,r.cost),90*265/Math.max(265,r.cost)],
 ["Quality","First inspection passes",pct(r.quality),"Target ≥ 96%",N(v.passed)+" of "+N(v.checked)+" passed",P,r.quality,96],
 ["Time","Accepted route",pct(r.completion),"Target 80%",gap(r.gap),A,r.completion,80]];
 const issues=r.sections.filter(s=>s.gap===r.worst).map(s=>s.name);
 const advice=tip(r.worst<0?"Largest gap · "+meters(-r.worst):"Sections on plan",(r.worst<0?issues.join(" and ")+(issues.length>1?" are each ":" is ")+meters(-r.worst)+" short of plan. ":"Every section meets its December plan. ")+(r.remaining?"To meet the date the team needs at least "+N(r.needed)+" m/day across the route.":"Check remaining handover records."),r.worst===0&&r.late<=0);
 if(detail){
 const data=r.sections.map(s=>[s.name,meters(s.planned),meters(s.actual),gap(s.gap),meters(s.left),pct(s.actual/20)]);
 return strip([["Accepted",meters(r.total),"of 12,000 m"],["Still to accept",meters(r.remaining),"At "+N(v.pace)+" m/day"],["Forecast finish",date,forecast],["Minimum pace",N(r.needed)+" m/day","To meet 3 Feb 2027"]])+
 rows(["Section","Planned","Accepted","Difference","Remaining","Accepted share"],data,true,"Route register")+advice+
 `<div class="split">${panel("Cost forecast","Independent cost inputs · SAR millions",ring([["Spent",v.spent,A],["To finish",v.etc,B]],N(r.cost,1)+"M","forecast",x=>N(x,1)))}${panel("Open items","Share of records outside target",barList([["Permit checks",100-r.safety,N(v.permits-v.onTime)+" of "+N(v.permits),W],["First inspections",100-r.quality,N(v.checked-v.passed)+" of "+N(v.checked),P]],100)+`<p class="note">Review outstanding permits and failed inspections individually. The forecast assumes issues are resolved as work proceeds.</p>`)}</div>`+
 rows(["Measure","Result","Threshold","Status"],items.map((z,i)=>[z[0],z[2],z[3],r.flags[i]?"Met":"Review"]),false,"Monthly review");
 }
 const tiles=items.map(([name,label,value,target,caption,col,fill,mark],i)=>`<section class="panel measure" style="--measure:${col}"><div class="barhead"><b>${name}</b>${check(r.flags[i],r.flags[i]?"Met":"Review")}</div><p>${label}</p><strong>${value}</strong>${track(fill,col,mark)}<span class="target">${target}</span><small>${caption}</small></section>`).join("");
 const route=`<div class="corridor">${r.sections.map(s=>`<div><span>${s.name}</span><div class="runway" role="img" aria-label="${s.actual} accepted of 2000 m, plan ${s.planned} m"><b style="width:${s.actual/20}%;background:${s.actual>=s.planned?B:A}"></b><i style="left:${s.planned/20}%"></i></div><b>${meters(s.actual)}</b></div>`).join("")}</div><div class="chartfoot"><span>Planned ${meters(r.planned)}</span><b>Accepted ${meters(r.total)}</b></div>`;
 const clock=`<div class="speed"><div class="dial" role="img" aria-label="${pct(r.completion)} of route accepted" style="--p:${r.completion}%"><div><strong>${N(r.total/1000,2)}</strong><span>of 12 km</span></div></div><div class="result"><span>Projected finish</span><strong>${date}</strong>${status(r.late<=0,forecast)}</div></div><div class="chartfoot"><span>${meters(r.remaining)} remaining</span><b>${r.days} days</b></div>`;
 return `<div class="measures">${tiles}</div><div class="split route">${panel("Progress by section","Accepted length in each 2 km section",route,legend([["Behind",A],["On plan or ahead",B],["Target","var(--ink)"]]))}${panel("Route completion","Target 3 Feb 2027 · 34 days available",clock+range("pace","Daily output",10,400,v.pace,N(v.pace)+" m/day"))}</div>${advice}`;
},
33:function view(v,r,detail){
 const sep=r.normal,mix=r.blend;
 const kg=n=>N(n,2)+" t",days=n=>N(n)+(n===1?" day":" days"),length=n=>N(n/1000,2)+" m";
 const lead=r.saved>.005?"Estimated steel saving":"Same purchase cost";
 const insight=tip("Same "+N(r.pieces)+" pieces in both plans.",r.barsSaved?N(r.barsSaved)+" fewer full bars cut the order by "+kg(r.weightSaved)+". The remaining "+kg(mix.loss)+" includes cutting allowances and recoverable ends.":"Mixing these lengths gives no reduction in stock. Try a different stock length or piece count.",true);
 if(detail){
 const shapes=r.layouts.map((p,i)=>["P"+(i+1),p.x,p.y,p.z,length(p.used),N(p.off)+" mm",p.perBay,N(p.total)]);
 return rows(["Pattern","A","B","C","Used","Unused incl. reserve","Bars per bay","All bays"],shapes,true,"Mixed cutting plan")+
 rows(["Piece","Length","Qty per bay","Total pieces","Separate stock bars"],[["A","7.10 m",v.a],["B","4.70 m",v.b],["C","2.30 m",v.c]].map(([k,n,q],i)=>[k,n,q,N(v.bays*q),N(v.bays*r.separate[i])]),true,"Required lengths")+
 rows(["Plan","Bars","Purchased","Unused","Utilisation","Time","Steel cost"],[sep,mix].map((p,i)=>[i?"Mixed lengths":"Separate lengths",N(p.bars),kg(p.weight),kg(p.loss),pct(p.yieldPct),days(p.days),cash(p.cost)]),true,"Like-for-like comparison")+insight+
 `<div class="split">${panel("Material utilisation","Required steel as a share of purchased length",barList([["Separate",sep.yieldPct,pct(sep.yieldPct),G],["Mixed",mix.yieldPct,pct(mix.yieldPct),A]],100))}${panel("Production time","In working days · 12-day window",barList([["Separate",sep.days,days(sep.days),G],["Mixed",mix.days,days(mix.days),B]],Math.max(12,sep.days)))}</div>`;
 }
 const layouts=r.layouts.map((p,i)=>{
 const pieces=[...Array(p.x).fill(0),...Array(p.y).fill(1),...Array(p.z).fill(2)];
 return `<div class="pattern"><div class="barhead"><b>P${i+1} · ${N(p.total)} full bars</b><span>${N(p.off)} mm unused per bar</span></div><div class="steel" role="img" aria-label="${p.x} A pieces, ${p.y} B pieces, ${p.z} C pieces and ${p.off} millimetres unused">${pieces.map(j=>`<span style="width:${[7100,4700,2300][j]/r.length*100}%;background:${[A,B,P][j]}">${"ABC"[j]}<em>${["7.10","4.70","2.30"][j]} m</em></span>`).join("")}</div></div>`
 }).join("");
 const patterns=`<div class="patterns">${layouts}</div><div class="chartfoot"><span>${N(v.bays)} identical bay bundles</span><b>${N(mix.bars)} bars to order</b></div>`;
 const trade=`<section class="panel purchase"><div class="result"><span>${lead}</span><strong>${money(r.saved)}</strong><small>${pct(100*r.barsSaved/sep.bars)} fewer full bars</small></div>${barList([["Separate lengths",sep.cost,money(sep.cost),G],["Mixed lengths",mix.cost,money(mix.cost),A]],sep.cost)}${range("trim","Reserve per bar",0,400,v.trim,v.trim+" mm",10)}</section>`;
 return `<div class="split cut">${panel("Cutting patterns","One line represents one "+N(v.stock,1)+" m bar. The hatched end includes the reserve.",legend([["A · 7.10 m",A],["B · 4.70 m",B],["C · 2.30 m",P],["Unused",G]])+patterns)}${trade}</div>`+
 strip([["Steel utilisation",pct(mix.yieldPct),pct(sep.yieldPct)+" if cut separately"],["Full bars saved",N(r.barsSaved),N(sep.bars)+" down to "+N(mix.bars)],["Fabrication time",days(mix.days),status(mix.days<=12,diff(mix.days-12,"day"))],["Steel cost",money(mix.cost),status(r.head>=0,balance(r.head))]])+insight;
},
34:function view(v,r,detail){
 const date=d=>day("2027-03-01",d-1);
 const days=d=>N(d)+(d===1?" day":" days");
 const target=status(r.late<=0,diff(r.late,"day"));
 const insight=tip(v.lag?days(r.absorbed)+" absorbed by the schedule.":"Supply is on time.",r.delta>0?"The remaining "+days(r.delta)+(r.delta===1?" moves":" move")+" the finish from "+date(r.base)+" to "+date(r.days)+". The change adds "+cash(r.overhead)+" in site overhead.":r.rows[5].critical?"Lighting supply now has no spare time. Any further delay pushes back the finish.":"Lighting supply still has "+days(r.rows[5].float)+" of spare time before it delays the finish.",r.delta===0);
 if(detail){
 const crit=r.rows.filter(s=>s.critical).map(s=>s.name);
 return rows(["ID","Activity","After","Duration","Start","Finish","Latest start","Float","Critical"],r.rows.map(s=>[s.code,s.name,s.pred,days(s.dur),date(s.es+1),date(s.ef),date(s.ls+1),days(s.float),s.critical?"Yes":"No"]),true,"Activity register")+
 `<div class="split">${panel("Spare time by activity","Calendar days each activity can move without delaying the finish",barList(r.rows.filter(s=>!s.critical).map(s=>[s.name,s.float,days(s.float),A]),Math.max(1,...r.rows.map(s=>s.float)))+`<p class="note">Zero spare time · ${crit.join(", ")}.</p>`)}${panel("Schedule cost","Site overhead and the expediting fee only",barList([["No delay",r.base*v.rate*1000,money(r.base*v.rate*1000),G],["Selected plan",r.totalCost,money(r.totalCost),B]],r.totalCost)+`<div class="chartfoot"><span>Additional cost</span><b>${cash(r.effect)}</b></div>`)}</div>`+
 rows(["Scenario","Finish","Duration","Overhead","Fee","Total"],[["No delay",r.base,0],["Selected",r.days,v.fee*1000]].map(([n,d,f])=>[n,date(d),days(d),cash(d*v.rate*1000),cash(f),cash(d*v.rate*1000+f)]),true,"Cost comparison")+insight;
 }
 const max=Math.ceil(Math.max(43,r.days)/5)*5;
 const lane=(top,z)=>top?`<div class="time-axis">${[0,1,2,3,4,5].map((_,i)=>`<span style="left:${20*i}%">${i*max/5}</span>`).join("")}</div>`:`<div class="agenda-track" role="img" aria-label="${z.name} · ${date(z.es+1)} to ${date(z.ef)} · ${days(z.float)} of float"><i style="left:${4300/max}%"></i><span class="job" style="left:${100*z.es/max}%;width:${100*z.dur/max}%;background:${z.critical?A:G}" title="${date(z.es+1)} to ${date(z.ef)}"></span>${z.code==="F"&&v.lag?`<strong style="left:${100*(z.ef-v.lag)/max}%;width:${100*v.lag/max}%" title="Extra delay · ${days(v.lag)}"></strong>`:""}</div>`;
 const chart=`<div class="activities"><div class="act scale"><span>Activity</span>${lane(true)}<b>Days</b></div>${r.rows.map(z=>`<div class="act"><span><small>${z.code}</small>${z.name}</span>${lane(false,z)}<b>${z.dur}</b></div>`).join("")}</div>`;
 const effect=`<section class="panel timeline-card"><div class="result"><span>Forecast finish</span><strong>${date(r.days)}</strong><small>${target} · Target 12 Apr</small></div><dl class="parts">${[["Delay to supply",days(v.lag)],["Spare time before delay",days(r.free)],["Delay to completion",days(r.delta)],["Additional cost",money(r.effect)]].map(([k,n])=>`<div><dt>${k}</dt><dd>${n}</dd></div>`).join("")}</dl>${range("lag","Extra supply delay",0,20,v.lag,days(v.lag))}</section>`;
 return `<div class="split airport">${panel("Critical path","Days from 1 March 2027 · target at day 43",chart,legend([["Critical",A],["Other",G],["Extra delay",W],["Target",P]]))}${effect}</div>`+insight+strip([["No-delay finish",date(r.base),days(r.base)+" from start"],["Current duration",days(r.days),r.critical.length+" of 10 activities critical"],["Overhead impact",cash(r.overhead),cash(v.rate*1000)+" per day"],["Expediting fee",cash(v.fee*1000),"One-off charge"]]);
},
35:function view(v,r,detail){
 const signed=n=>Math.abs(n)<.5?"SAR 0":(n<0?"−":"+")+money(Math.abs(n));
 const yr=r.payback?"Year "+r.payback:"Not reached";
 const viable=r.net>=-.005;
 const cutoff=r.threshold>100.00001?"Above 100%":pct(r.threshold,2);
 const effect=tip("Break-even use · "+cutoff,r.threshold>100.00001?"Even using all generated electricity on site would leave the upgrade short of its cost.":("At the current price, "+N(Math.ceil(r.threshold-1e-7))+"% is the lowest whole percentage that covers the upgrade and upkeep. Surplus electricity earns no credit."),viable);
 if(detail){
 return strip([["Initial upgrade",M(r.capital),"Paid at opening"],["Savings today",M(r.pvBenefits),"Discounted electricity savings"],["Costs today",M(r.pvCost),"Includes purchase and service"],["Net present value",signed(r.net),v.years+" operating years"]])+
 `<div class="split">${panel("First-year generation","Electricity in the first operating year · MWh",ring([["On site",r.used/1000,A],["Surplus",r.unused/1000,B]],N(r.generated/1000,0),"MWh",n=>N(n,1)))}${panel("Value at opening","Discounted savings and costs",barList([["Electricity savings",r.pvBenefits,money(r.pvBenefits),A],["Total cost",r.pvCost,money(r.pvCost),B]],Math.max(r.pvBenefits,r.pvCost))+`<div class="chartfoot"><span>Benefit / cost ratio</span><b>${N(r.benefitRatio,2)}</b></div>`)}</div>`+effect+
 rows(["Year","Generated kWh","Used kWh","Bill saving","Service","Renewal","Net cash","Today’s value","Cumulative value today"],[["Opening","—","—","—","—","—","−"+cash(r.capital),"−"+cash(r.capital),"−"+cash(r.capital)],...r.rows.map(z=>[z.calendar,N(z.energy),N(z.used),cash(z.saving),cash(z.service),cash(z.renewal),cash(z.flow),cash(z.pv),cash(z.net)])],true,"Annual savings forecast");
 }
 const series=[[-r.capital,...r.rows.map(z=>z.net)],[-r.capital,...r.rows.map(z=>z.actual)]].map(a=>a.map(n=>n/1e6));
 const hi=Math.max(0,...series.flat()),lo=Math.min(...series.flat());
 const mobile=window.innerWidth<620,w=mobile?380:700,h=276,left=mobile?49:59,right=w-23,bottom=237,top=20;
 const rough=(hi-lo)/4,base=10**Math.floor(Math.log10(rough)),step=[1,1.5,2,2.5,3,4,5,6,8,10].find(x=>x*base>=rough)*base;
 const mx=Math.ceil(hi/step)*step,mn=Math.floor(lo/step)*step;
 const x=i=>left+i*(right-left)/v.years,y=a=>bottom-(a-mn)/(mx-mn)*(bottom-top);
 let pic="";
 for(let n=0;n<=Math.round((mx-mn)/step);n++){
 const val=mn+n*step,zero=Math.abs(val)<.00001;
 pic+=rule(left,y(val),right,y(val),zero?"var(--muted)":"var(--grid)",zero?"6 5":"",zero?1.7:1)+label(left-10,y(val)+5,N(zero?0:val,step<.1?3:step<1?2:Number.isInteger(step)?0:1),14,"var(--muted)","end");
 }
 for(let i=0;i<=5;i++){const t=Math.round(i*v.years/5);pic+=label(x(t),bottom+27,t===0?"Start":"Y"+t,14,"var(--muted)","middle")}
 for(const j of [1,0]){
 const arr=series[j],col=[A,B][j],path=arr.map((n,i)=>(i?"L":"M")+x(i)+","+y(n)).join(" ");
 if(!j)pic+=`<defs><linearGradient id="solar" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${A}" stop-opacity=".16"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></linearGradient></defs><path d="${path}L${right},${bottom} L${left},${bottom} Z" fill="url(#solar)"/>`;
 pic+=`<path d="${path}" stroke="${col}" stroke-width="3.5" fill="none" stroke-dasharray="${j?"8 6":"none"}" stroke-linejoin="round"/>`;
 arr.forEach((n,i)=>{pic+=`<circle cx="${x(i)}" cy="${y(n)}" r="${i===v.years?5.8:3}" fill="${col}" stroke="var(--panel)" stroke-width="1"><title>${j?"Cash":"Discounted"} · ${i?"Year "+i:"Opening"} · ${cash(n*1e6)}</title></circle>`});
 }
 const graph=svg(w,h,pic,"Cumulative savings less upgrade costs. Discounted value at the end is "+signed(r.net)+".");
 const verdict=`<section class="panel solar-card"><div class="result"><span>Net present value</span><strong class="${viable?"pos":"neg"}">${signed(r.net)}</strong><small>${Math.abs(r.net)<.5?"At break-even":viable?"Above break-even":"Below break-even"} over ${v.years} years</small></div><div class="meter-note"><span>First-year generation</span><b>${N(r.generated/1000)} MWh</b></div><div class="power-share"><i style="width:${v.use}%"></i></div>${legend([["Used on site "+N(v.use)+"%",A],["Surplus "+N(100-v.use)+"%",B]])}${range("use","Used on site",0,100,v.use,v.use+"%")}</section>`;
 return `<div class="split solar">${verdict}${panel("Cumulative savings after costs","SAR millions · years after the carports open",graph+`<div class="chartfoot"><span>Discounted payback</span><b>${yr}</b></div>`,legend([["Today’s value",A],["Undiscounted",B]]))}</div>`+
 strip([["Solar upgrade",M(r.capital),"Additional investment"],["First-year net cash",money(r.first),"After operating cost"],["Savings forecast",v.years+" years","2028 to "+(2027+v.years)],["Discount rate",pct(v.discount),"Per year"]])+effect;
}
};
module.exports=views;
