'use strict';
const views = {
27:function view(v,r,detail){
 const spend=r.spend.map((n,i)=>[["Civil works","Equipment","Installation","Controls"][i],n,colors[i]]);
 const actions=[
 ["Safety",r.safety>=95?"Keep the closeout review on schedule.":"Review missed action dates with the safety lead.",v.closed+" of "+v.due+" actions on time",N(v.due-v.closed)+" missed the deadline"],
 ["Cost",r.delta>0?"Check package costs against the budget for completed work.":"Review commitments before month end.",M(r.cost*1e6,1)+" spent",balance(-r.delta*1e6)],
 ["Quality",r.quality>=95?"Continue first-pass sampling.":"Review failed inspections by work package before repeating the work.",v.passed+" of "+v.checked+" passed first time",N(v.checked-v.passed)+" required follow-up"],
 ["Time",r.gap<0?"Identify delayed work fronts before reallocating labour.":"Confirm upcoming installation milestones.",pct(v.actual)+" accepted",r.gap===0?"On plan":pp(r.gap)+(r.gap<0?" behind":" ahead")]];
 const info=[
 ["Safety","On-time actions",pct(r.safety),95,r.safety,"≥ 95%",actions[0][2],B],
 ["Cost","Actual spend",M(r.cost*1e6,1),v.allowed/Math.max(r.cost,v.allowed)*90,r.cost/Math.max(r.cost,v.allowed)*90,"≤ "+M(v.allowed*1e6,1),actions[1][3],W],
 ["Quality","First-pass rate",pct(r.quality),95,r.quality,"≥ 95%",actions[2][2],A],
 ["Time","Physical progress",pct(v.actual),v.planned,v.actual,"≥ "+pct(v.planned),actions[3][3],P]];
 if(detail){
 const deltas=r.months.map((m,i)=>[m+" 2026",pct(r.planned[i]),pct(r.actual[i]),N(r.actual[i]-r.planned[i],1)+" pp"]);
 return `<div class="signal-list">${actions.map(([key,action,val,gap],i)=>`<section class="panel"><div class="barhead"><h2>${key}</h2>${check(r.flags[i],r.flags[i]?"On target":"Review")}</div><b>${val}</b><p>${gap}</p><p class="prose">${action}</p></section>`).join("")}</div>
 <div class="split">${panel("Spend by work package","Cumulative cost · SAR millions",barList(spend.map(([a,n,c])=>[a,n,M(n*1e6,1),c]),Math.max(...r.spend)))}${panel("Review priorities","Targets assessed independently",`<div class="focus"><strong>${r.flags.filter(Boolean).length} / 4</strong><div>targets met</div></div><p class="prose">${r.flags.every(Boolean)?"All four measures meet their thresholds. Confirm the inspection and cost records cover the same reporting date.":"Follow up on "+actions.filter((a,i)=>!r.flags[i]).map(a=>a[0].toLowerCase()).join(", ")+". Check supporting records before revising the forecast."}</p>`)}</div>
 ${rows(["Month","Planned","Accepted","Gap"],deltas,true,"Monthly progress register")}${rows(["Package","Cost to date","Share of cost"],spend.map(([s,n])=>[s,cash(n*1e6),pct(n/r.cost*100)]),false,"Cost register")}`;
 }
 const tiles=info.map(([name,what,val,t,p,target,foot,col],i)=>`<div class="panel measure" style="--measure:${col}"><div class="barhead"><b>${name}</b>${check(r.flags[i],r.flags[i]?"On target":"Review")}</div><p>${what}</p><strong>${val}</strong>${track(p,col,t)}<div class="target">Target ${target}</div><small>${foot}</small></div>`).join("");
 return `<div class="measures">${tiles}</div><div class="split wide">
 ${panel("Project progress","Cumulative work completed · 2026",lineplot([[r.actual,A,"Accepted"],[r.planned,G,"Planned",true]],r.months.map((n,i)=>[i,n]),Math.min(100,Math.ceil(Math.max(...r.planned,...r.actual)/20)*20),(n,d)=>pct(n,d?1:0),-1,"Progress to date")+`<div class="chartfoot">${status(r.gap>=0,actions[3][3])}<span>Planned ${pct(v.planned)} · Actual ${pct(v.actual)}</span></div>`,legend([["Actual",A],["Planned",G]]))}
 ${panel("Where the money went","Cumulative costs by package · SAR millions",ring(spend,N(r.cost,1)+"M","SAR spent",n=>N(n,1))+`<div class="chartfoot"><span>Budget for work completed</span><b>${M(v.allowed*1e6,1)}</b></div>`)}
 </div>`;
},
28:function view(v,r,detail){
 const costs=["Soil processing","Imported material","Disposal fees","Transport"].map((s,i)=>[s,r.costs[i],colors[i]]);
 const move=r.need-v.fleet;
 const finding=move>0?"Add "+N(move)+" truck"+(move===1?"":"s")+" to meet the window.":r.trips?"The fleet can cover the planned haul.":"No off-site material movement is needed.";
 const next=tip(finding,`${N(r.trips)} loaded trips at ${N(r.cap)} trips per day. This assumes the same rate per trip at every fleet size.`,move<=0);
 if(detail){
 const routes=[["Imported fill",r.into,r.inTrips],["Off-site disposal",r.out,r.outTrips]];
 return `<div class="split">${panel("Trucks and haul duration","Fleet sensitivity at the selected trips per day",barList([...new Set([Math.max(1,v.fleet-4),v.fleet,Math.max(r.need,1),v.fleet+4])].sort((a,b)=>a-b).map(n=>[n+" trucks"+(n===v.fleet?" · current":""),Math.ceil(r.trips/(v.cycles*n)),N(Math.ceil(r.trips/(v.cycles*n)))+" days",Math.ceil(r.trips/(v.cycles*n))<=v.days?A:W]),Math.max(1,Math.ceil(r.trips/(v.cycles*Math.max(1,v.fleet-4))),v.days)))}
 ${panel("Cost breakdown","Transport applies to each loaded trip",ring(costs,amount(r.cost),"SAR",amount))}</div>${next}
 ${rows(["Route","Volume","Loaded trips","Haul charge"],routes.map(([a,b,c])=>[a,N(b)+" m³",N(c),cash(c*v.rate)]),true,"Haul register")}
 ${rows(["Cost item","Quantity","Rate","Total"],costs.map(([s,n],i)=>[s,N([r.reuse,r.into,r.out,r.trips][i])+(i===3?" trips":" m³"),cash([v.process,v.borrow,v.tip,v.rate][i]),cash(n)]),true,"Package estimate")}
 ${rows(["Item","Compacted equivalent"],[["Excavated",v.cut],["Approved",r.approved],["Reused",r.reuse],["Rejected",v.cut-r.approved],["Approved surplus",r.approved-r.reuse],["Imported",r.into],["Required fill",v.fill]].map(([a,n])=>[a,N(n)+" m³"]),false,"Earthworks quantities")}`;
 }
 const h=162,scale=h/(v.cut+r.into),Y=23,gap=35;
 const a=r.reuse*scale,b=r.out*scale,c=r.into*scale;
 function band(l,t,s,col){if(s<=0)return "";return `<path d="M154,${l} C290,${l} 306,${t} 444,${t} v${s} C306,${t+s} 290,${l+s} 154,${l+s} Z" fill="${col}" opacity=".45"/><path d="M147,${l}h7v${s}h-7zM444,${t}h7v${s}h-7z" fill="${col}"/>`}
 function side(x,y,name,num,align){return label(x,y,name,15,"var(--muted)",align)+label(x,y+23,N(num),19,"var(--ink)",align,720)}
 let flow=band(Y,Y,b,W)+band(Y+b,Y+b+gap,a,A)+band(Y+a+b+gap,Y+a+b+gap,c,B);
 flow+=side(132,Math.max(19,Y+(a+b)/2-9),"Excavation",v.cut,"end")+side(132,Math.max(81,Y+a+b+gap+c/2-6),"Imports",r.into,"end")+side(465,Math.max(19,Y+b/2-9),"Disposal",r.out,"start")+side(465,Y+b+gap+(a+c)/2-6,"Required fill",v.fill,"start");
 if(a>44)flow+=label(299,Y+b+gap/2+a/2-1,N(r.reuse),20,"var(--ink)","middle",760)+label(299,Y+b+gap/2+a/2+18,"reused on site",14,"var(--ink)","middle",600);
 const mobile=window.innerWidth<620;
 const diagram=mobile?barList([["Excavated",v.cut,N(v.cut)+" m³",G],["Reused",r.reuse,N(r.reuse)+" m³",A],["Imported",r.into,N(r.into)+" m³",B],["Disposed",r.out,N(r.out)+" m³",W]],Math.max(v.cut,v.fill)):svg(600,250,flow,N(r.reuse)+" cubic metres reused, "+N(r.into)+" imported and "+N(r.out)+" removed.");
 return `<div class="split earth">
 ${panel("Where the soil goes","Cut and fill · equivalent compacted m³",diagram+legend([["Reused on site",A],["Imported fill",B],["Off-site disposal",W]]))}
 <section class="panel routecard"><div class="barhead"><h2>Haul window</h2>${check(r.late<=0,diff(r.late,"day"))}</div><div class="hero-num">${N(r.duration)} <span>working days</span></div>
 ${barList([["Planned window",v.days,N(v.days)+" days",G],["Forecast",r.duration,N(r.duration)+" days",r.late>0?W:A]],Math.max(r.duration,v.days))}
 <div class="two">${metric("Assigned",N(v.fleet),"trucks") + metric("Minimum needed",N(r.need),"trucks")}</div></section></div>
 ${strip([["Fill from site",pct(r.share),N(r.reuse)+" m³ reused"],["Imported fill",N(r.into)+" m³",N(r.inTrips)+" inbound trips"],["Off-site disposal",N(r.out)+" m³",N(r.outTrips)+" outbound trips"],["Package cost",money(r.cost),status(r.head>=0,balance(r.head))]],"earthstrip")}${next}`;
},
29:function view(v,r,detail){
 const verdict=r.choice==="Tie"?"Same cost":r.choice==="Buy"?"Buy the rig":"Rent the rig";
 const reason=r.choice==="Tie"?"Both costs are equal at the selected duration.":pct(r.pct)+" below the "+(r.choice==="Buy"?"rental":"ownership")+" cost.";
 const above=v.price*1e6>v.cap*1e6;
 if(detail){
 return `${strip([["Upfront purchase",M(v.price*1e6),"Paid at month zero"],["Owner costs",money(r.service),"Discounted monthly costs"],["Resale credit",money(r.credit),pct(r.share)+" of price before discount"],["Net ownership cost",money(r.buy),"In today’s riyals"]])}
 <div class="split">${panel("Ownership cost bridge","Purchase plus service less resale",barList([["Purchase",v.price*1e6,money(v.price*1e6),A],["Add service",r.service,money(r.service),W],["Subtract resale",r.credit,"−"+money(r.credit),B],["Net cost",r.buy,money(r.buy),P]],Math.max(v.price*1e6,r.buy,r.service)))}
 ${panel("Cash needed on day one","Purchase price compared with the allowance",`<div class="focus"><strong>${M(v.price*1e6)}</strong><div>before resale</div></div><p class="prose">${above?"The purchase price exceeds the present cost allowance. Confirm upfront funding separately, even if buying has a lower net cost.":"Check financing and cash availability separately from total discounted cost."}</p>`)}
 </div>${rows(["End month","Rent","Buy, net","Resale credit","Lower cost"],r.curve.map(z=>[z.n,cash(z.rent),cash(z.buy),cash(z.credit),Math.abs(z.save)<.005?"Tie":z.save>0?"Buy":"Rent"]),true,"Present cost by contract length")}`;
 }
 const high=Math.max(...r.curve.flatMap(q=>[q.rent,q.buy]))/1e6,max=Math.max(1,Math.ceil(high/2)*2);
 const graph=lineplot([[r.curve.map(q=>q.rent/1e6),A,"Rent"],[r.curve.map(q=>q.buy/1e6),B,"Buy"]],(window.innerWidth<520?[1,9,18,27,36]:[1,6,12,18,24,30,36]).map(n=>[n-1,"M"+n]),max,(n,full)=>full?M(n*1e6):N(n,n%1?2:0),v.months-1,"Today’s cost by end month.");
 return `<div class="split economics"><section class="panel verdict"><p class="cap">Lower present cost</p><h2>${verdict}</h2><strong>${money(Math.abs(r.save))}</strong><p>Estimated saving over ${v.months} month${v.months===1?"":"s"}</p><p class="reason">${reason}</p>${range("month","Time on site",1,36,v.months,v.months+" mo")}</section>
 ${panel("Rent vs. buy","Cost in today’s money · SAR millions",graph+`<div class="chartfoot"><span>First month buying costs less</span><b>${r.crossover?"Month "+r.crossover:"None in 36 months"}</b></div>`,legend([["Rent",A],["Buy",B]]))}</div>
 ${strip([["Rent",money(r.rent),cash(v.rent*1000)+" / month"],["Buy after resale",money(r.buy),M(v.price*1e6)+" upfront"],["Resale at exit",money(r.exit),pct(r.share)+" of purchase price"],["Lower cost vs. allowance",status(r.margin>=0,money(Math.abs(r.margin))),r.margin<0?"Above allowance":"Within allowance"]],"darkstrip")}
 <p class="note">The forecast includes owner costs and the estimated resale credit. The full purchase price is due upfront.</p>`;
},
30:function view(v,r,detail){
 const date=w=>day("2027-01-04",7*w-1),w=Math.min(week||v.deadline,r.duration),current=r.weeks[w-1];
 const costNames=["Supply & lifts","Site overhead","Storage"];
 if(detail){
 return `<div class="split">${panel("Weekly capacity","Girders available per week, assuming empty site storage",barList([["Factory releases",v.release],["Delivery slots",v.dispatch],["On-site spaces",v.storage],["Lift capacity",v.lifts]].map(([l,n])=>[l,n,n+" units",n===Math.min(v.release,v.dispatch,v.lifts,v.storage)?W:A]),Math.max(v.release,v.dispatch,v.storage,v.lifts)))}
 ${panel("Cost by activity","Whole package · SAR",ring(r.costs.map((x,i)=>[costNames[i],x,colors[i]]),amount(r.cost),"SAR",amount))}</div>
 ${tip("Peak occupancy is "+r.peak+" of "+v.storage+" site spaces.",N(r.unitWeeks)+" girder-weeks accrue storage charges. Stock at the factory is separate.")}
 ${rows(["Week","End date","Released","In factory","Delivered","Before lifts","Installed","On site at close","Total installed"],r.weeks.map(q=>[q.w,date(q.w),q.release,q.plant,q.shipped,q.before,q.installed,q.site,q.done]),true,"Weekly girder register")}
 ${rows(["Activity","Total"],r.costs.map((n,i)=>[costNames[i],cash(n)]),false,"Package estimate")}`;
 }
 const mobile=window.innerWidth<570,H=226,L=28,T=16,U=H-34,R=mobile?378:716,dx=(R-L)/r.duration,high=Math.ceil(Math.max(v.lifts,v.dispatch,v.release)/4)*4;
 let s="";
 for(let i=0;i<=4;i++){let y=U-(U-T)*i/4;s+=rule(L,y,R,y)+label(L-8,y+5,high*i/4,mobile?14:13,"var(--muted)","end");}
 for(const q of r.weeks){
 const x=L+(q.w-.5)*dx;
 if(w===q.w)s+=`<rect x="${x-dx*.47}" y="${T}" width="${dx*.94}" height="${U-T}" fill="${B}" opacity=".13"/>`;
 for(const [idx,qty,c] of [[0,q.shipped,G],[1,q.installed,A]]){
 const height=(U-T)*qty/high;
 s+=`<rect x="${x+(idx?0.025:-0.36)*dx}" y="${U-height}" width="${dx*.335}" height="${height}" rx="1.6" fill="${c}"><title>Week ${q.w} · ${idx?"Installed":"Delivered"} ${qty}</title></rect>`;
 }
 if((q.w-1)%Math.ceil(r.duration/(mobile?8:16))===0)s+=label(x,U+22,"W"+q.w,mobile?13:12,"var(--muted)","middle");
 }
 if(v.deadline<=r.duration)s+=rule(L+dx*v.deadline,T,L+dx*v.deadline,U,W,"5 3",2.5);
 const pic=svg(R+10,H,s,"Weekly deliveries and installations, week "+w+" selected. "+current.shipped+" delivered and "+current.installed+" installed.");
 return `${strip([["Target handover",date(v.deadline),"End of week "+v.deadline],["Forecast finish",date(r.duration),status(r.late<=0,diff(r.late,"week"))],["Installed by target",r.byTarget+" / "+v.count,pct(r.doneAt)+" of all girders"],["Package cost",M(r.cost),status(r.head>=0,balance(r.head))]],"schedule")}
 <div class="split rail">
 ${panel("Weekly delivery and erection","Units per week · "+v.count+" girders",pic+range("week","Inspect week",1,r.duration,w,"Week "+w),legend([["Delivered",G],["Installed",A],["Target W"+v.deadline,W]]))}
 <section class="panel week-detail"><p class="cap">End of week ${w}</p><h2>${date(w)}</h2><div class="week-count"><strong>${current.done}</strong> / ${v.count} installed</div>${track(100*current.done/v.count,B)}
 <dl>${[["Released by factory",current.release],["Delivered",current.shipped],["Installed",current.installed],["Awaiting delivery",current.plant],["Stored on site",current.site]].map(([k,n])=>`<div><dt>${k}</dt><dd>${n}</dd></div>`).join("")}</dl></section></div>
 ${tip("Lowest weekly capacity · "+r.limit,(r.limit.includes("Delivery")?"Review delivery slots before adding a second crew. ":"Check available work space and material before changing crew size. ")+"The site can hold "+v.storage+" girders before each week’s installation.",r.late<=0)}`;
},
31:function view(v,r,detail){
 const finish=r.end?day("2026-12-01",r.end-1):"Complete",target=day("2026-12-01",v.days-1),h=Math.max(r.end,v.days);
 const trail=r.critical.map(i=>r.rows[i].name);
 const path=tip(r.open?"Work controlling the finish":"All test records accepted",r.open?trail.join(" · ")+". The forecast assumes the remaining tests pass on their next attempt.":"Confirm the paperwork and arrange the client’s final review.",r.late<=0);
 const schedule=panel("Remaining test sequence","Calendar days from 1 December · target "+target,
 `<div class="gantt">${r.rows.map(z=>`<div><span>${z.name}</span><div class="lane"><b style="left:${100*z.start/h}%;width:${100*z.days/h}%;background:${r.critical.includes(z.i)?A:G}"></b><i style="left:${100*v.days/h}%"></i></div><b>${z.end?"D"+z.end:"Done"}</b></div>`).join("")}</div>`,legend([["Critical",A],["Other",G],["Target",W]]));
 if(detail){
 return `${schedule}${path}
 ${rows(["System","Required","Passed","Failed","Pending","Repair days","Check days","Waiting for","Est. finish","Test cost"],r.rows.map(z=>[z.name,z.q,z.p,z.f,z.pending,z.lead,z.days-z.lead,z.open?z.waits.map(i=>r.rows[i].name).join(", ")||"None":"—",z.open?day("2026-12-01",z.end-1):"Complete",cash(z.cost)]),true,"Test and dependency register")}
 ${panel("Estimated testing costs","Remaining failed and pending checks, excluding repair work",barList(r.rows.map(z=>[z.name,z.cost,cash(z.cost),z.f?W:B]),Math.max(1,...r.rows.map(z=>z.cost))))}`;
 }
 const bars=`<div class="checks">${r.rows.map(z=>`<div><span>${z.name}</span><div class="stack" aria-label="${z.p} passed, ${z.f} failed, ${z.pending} pending">${[z.p,z.f,z.pending].map((n,i)=>`<b title="${N(n)} ${['passed','failed','pending'][i]}" style="width:${100*n/z.q}%;background:${[A,W,G][i]}"></b>`).join("")}</div><b>${z.p}/${z.q}</b></div>`).join("")}</div>`;
 return `${strip([["Records accepted",pct(r.share),r.passed+" of "+r.total+" passed"],["Tests remaining",N(r.open),r.failed+" failed · "+r.pending+" pending"],["Forecast finish",finish,status(r.late<=0,r.end?diff(r.late,"day"):"No open checks")],["Remaining test cost",cash(r.bill),status(r.head>=0,balance(r.head))]],"quality")}
 <div class="split quality-chart">
 ${panel("Acceptance by system","Passed checks / required checks",bars+legend([["Passed",A],["Failed",W],["Pending",G]]))}
 ${panel("Work left to test","Open records across all six packages",r.open?ring([["Retests",r.failed,W],["Pending",r.pending,B]],N(r.open),"checks",N):'<div class="focus"><strong>100%</strong> of records accepted</div>')}
 </div>${path}${schedule}`;
}
};
module.exports=views;
