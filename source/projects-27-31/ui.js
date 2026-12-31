'use strict';
const $=s=>document.querySelector(s);
const $all=s=>Array.from(document.querySelectorAll(s));
const esc=x=>String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const N=(v,d=0)=>Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=(v,d=1)=>N(v,d)+"%";
const M=(n,d=2)=>"SAR "+N(n/1e6,d)+"M";
const cash=n=>"SAR "+N(n);
const k=n=>"SAR "+N(n/1000,0)+"k";
const money=n=>Math.abs(n)>=1000000?M(n):cash(n);
const amount=n=>Math.abs(n)>=1e6?N(n/1e6,2)+"M":Math.abs(n)>=1e3?N(n/1e3,1)+"k":N(n);
const day=(iso,offset)=>new Date(Date.parse(iso+"T00:00:00Z")+86400000*offset).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const pp=n=>N(Math.abs(n),1)+" pp";
const diff=(n,unit)=>Math.abs(n)<1e-7?"On target":N(Math.abs(n))+" "+unit+(Math.abs(n)===1?"":"s")+(n<0?" early":" late");
const balance=n=>Math.abs(n)<.005?"At budget":money(Math.abs(n))+(n<0?" over budget":" under budget");
const status=(v,t)=>`<span class="${v?'pos':'neg'}">${t}</span>`;
const A="var(--accent)",B="var(--second)",G="var(--gray)",W="var(--amber)",P="var(--purple)",D="var(--deep)";
const colors=[A,B,G,W,P,D];
const pill=(text,color=A)=>`<span class="label"><i style="background:${color}"></i>${text}</span>`;
const legend=items=>`<div class="legend">${items.map(([l,c])=>pill(l,c)).join('')}</div>`;
function panel(title,sub,inner,action="",cls=""){
 return `<section class="panel ${cls}"><div class="paneltitle"><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:""}</div>${action}</div>${inner}</section>`;
}
function metric(name,value,foot,cls=""){
 return `<div class="metric ${cls}"><span>${name}</span><strong>${value}</strong><small>${foot}</small></div>`;
}
const strip=(items,cls="")=>`<div class="strip ${cls}" style="--cols:${items.length}">${items.map(a=>metric(...a)).join("")}</div>`;
const check=(ok,txt)=>`<span class="tag ${ok?"good":"bad"}">${ok?"✓":"!"} ${txt}</span>`;
const tip=(head,copy,ok=true)=>`<aside class="callout ${ok?"ok":"warn"}"><strong>${head}</strong><span>${copy}</span></aside>`;
function rows(headers,items,expanded=false,label="Detailed register"){
 return `<details class="records" ${expanded?"open":""}><summary>${label}<small>${items.length} rows</small></summary><div class="tablebox" tabindex="0" role="region" aria-label="${label}"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${items.map(row=>`<tr>${row.map((v,i)=>i?`<td>${v}</td>`:`<th scope="row">${v}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
}
const svg=(w,h,body,desc,cls="")=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(desc)}" class="chart ${cls}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const label=(x,y,s,size=13,color="var(--muted)",align="start",weight=500)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${align}">${esc(s)}</text>`;
const rule=(x,y,x2,y2,stroke="var(--grid)",dash="",width=1)=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash||"none"}"/>`;
const track=(p,color=A,target=null)=>`<div class="track"><div style="width:${Math.max(0,Math.min(100,p))}%;background:${color}"></div>${target===null?"":`<b style="left:${Math.min(100,target)}%"></b>`}</div>`;
function barList(data,max,cls=""){
 return `<div class="bars ${cls}">${data.map(([name,value,text,c])=>`<div><div class="barhead"><span>${name}</span><b>${text}</b></div>${track(100*value/(max||1),c)}</div>`).join('')}</div>`;
}
function ring(parts,center,unit,format=N,cls=""){
 const total=parts.reduce((s,r)=>s+r[1],0);
 let off=0;
 const arcs=parts.map(([name,value,col])=>{
 const p=total?value*100/total:0;
 const arc=`<circle cx="100" cy="100" r="78" pathLength="100" stroke="${col}" stroke-width="23" fill="none" stroke-dasharray="${Math.max(0,p-(p>=99.995?0:Math.min(.46,p*.1)))} 100" stroke-dashoffset="${-off}" transform="rotate(-90 100 100)"><title>${name} · ${format(value)} · ${pct(p)}</title></circle>`;
 off+=p;return arc;
 }).join("");
 return `<div class="ring ${cls}">${svg(200,200,'<circle cx="100" cy="100" r="78" fill="none" stroke="var(--grid)" stroke-width="23"/>'+arcs+label(100,99,center,center.length>7?20:26,"var(--ink)","middle",750)+label(100,120,unit,13,"var(--muted)","middle"),parts.map(z=>z[0]+" "+format(z[1])).join(", "))}<div class="keylist">${parts.map(([l,num,col])=>`<div>${pill(l,col)}<b>${format(num)}</b><small>${pct(total?100*num/total:0)}</small></div>`).join("")}</div></div>`;
}
function lineplot(series,ticks,max,format,selected=-1,note=""){
 const mobile=window.innerWidth<600, w=mobile?388:670,h=mobile?236:230,l=52,r=w-29,t=18,b=h-33;
 const n=series[0][0].length,x=i=>l+i*(r-l)/Math.max(1,n-1),y=a=>b-(a/max)*(b-t);
 let body="";
 for(let k=0;k<5;k++){const a=max*k/4;body+=rule(l,y(a),r,y(a))+label(l-9,y(a)+5,format(a),mobile?14:13,"var(--muted)","end");}
 for(const [i,text] of ticks)body+=label(x(i),b+23,text,mobile?14:13,"var(--muted)","middle");
 let desc=[];
 series.forEach(([data,col,name,dashed],j)=>{
 const path=data.map((a,i)=>(i?"L":"M")+x(i).toFixed(2)+","+y(a).toFixed(2)).join(" ");
 if(!j)body+=`<defs><linearGradient id="fillcurve" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${col}" stop-opacity=".17"/><stop offset="1" stop-color="${col}" stop-opacity=".01"/></linearGradient></defs><path d="${path}L${r},${b} L${l},${b} Z" fill="url(#fillcurve)"/>`;
 body+=`<path d="${path}" fill="none" stroke="${col}" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dashed?'6 6':'none'}"/>`;
 if(selected>=0&&!j)body+=rule(x(selected),t,x(selected),b,"var(--muted)","4 5");
 data.forEach((a,i)=>{const marked=n<=10||i===selected;
 body+=`<circle cx="${x(i)}" cy="${y(a)}" r="${marked?(i===selected?6:4.2):3}" fill="${col}" opacity="${marked?1:0}" stroke="var(--panel)" stroke-width="1.8"><title>${esc(name)} · ${n>10?'Month '+(i+1):ticks[i][1]} · ${format(a,true)}</title></circle>`;});
 desc.push(name+" "+format(data[selected>=0?selected:n-1],true));
 });
 return svg(w,h,body,note+" "+desc.join(", "));
}
function range(id,title,min,max,value,display){
 return `<div class="scrub"><div><label for="${id}">${title}</label><output for="${id}">${display}</output></div><input type="range" id="${id}" min="${min}" max="${max}" value="${value}" step="1" aria-valuetext="${display}"><div><small>${min}</small><small>${max}</small></div></div>`;
}
function overviewFooter(){
 return `<section class="brief"><div><p class="cap">Project overview</p><h2>${C.ask}</h2></div><div><p>${C.scope}</p><p>${C.time}</p></div></section>`;
}
function inputForm(v){
 return `<form id="inputs"><div class="editintro"><div><h2>Edit assumptions</h2><p>Change the figures, then apply them to refresh the analysis. M = million · k = thousand · pp = percentage points.</p></div><button class="secondary" type="button" data-reset>Reset selection</button></div><div class="groups">${C.groups.map(([group,fields],i)=>`<fieldset><legend>${group}</legend>${fields.map(([key,title,unit,min,max,step])=>`<label class="field"><span>${title} <small>${unit}</small></span><input type="number" name="${key}" id="n-${key}" value="${v[key]}" min="${min}" max="${max}" step="${step}" required inputmode="decimal"></label>`).join("")}</fieldset>`).join("")}</div><div class="savebar"><span role="alert" id="validation">Edits are saved in this browser when applied.</span><button type="submit" class="primary">Apply changes</button></div></form>`;
}
function methodPage(){
 return `<div class="basis">${C.method.map(([head,detail])=>panel(head,"",`<p class="prose">${detail}</p>`)).join("")}</div>${overviewFooter()}<div class="note">All quantities, dates, prices and results are illustrative. Edited scenarios stay in this browser. Export a backup to move a scenario between devices.</div>`;
}

