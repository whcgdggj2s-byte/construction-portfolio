'use strict';
let page=0,idx=0,v=setup(C),show=false,edited=false,timer,restoreWarning=false;
const storage="alwajeeh.project."+C.id+".v1";
const tabs=["Project overview",C.detail,"Inputs","Method"];
function packet(){return {schema:1,project:C.id,idx,values:v}}
function restore(q){
 if(!q||q.schema!==1||q.project!==C.id)throw Error("Use a scenario file from this project.");
 const error=validate(C,q.values,q.idx);if(error)throw Error(error);
 idx=q.idx;v=q.values;
}
function toast(s){const node=$("#notice");node.textContent=s;node.hidden=false;clearTimeout(timer);timer=setTimeout(()=>node.hidden=true,4200)}
function save(){try{localStorage.setItem(storage,JSON.stringify(packet()));return true}catch{toast("Changes applied. Use Export to keep a copy outside this browser.");return false}}
try{const q=localStorage.getItem(storage);if(q)restore(JSON.parse(q))}catch{restoreWarning=true}
function updateIndicator(){
 const d=setup(C,idx);edited=Object.keys(d).some(x=>d[x]!==v[x]);
 $("#choice").value=idx;$("#edited").hidden=!edited;$("#reset").hidden=!edited;
}
function render(keepRange=false){
 updateIndicator();
 const main=$("#main");
 const content=(page===0?caseIntro():"")+(page===2?inputForm(v):page===3?methodPage():view(v,C.calc(v,idx),page===1)+(page===0?overviewFooter():""));
 if(keepRange){
 const old=main.querySelector(".scrub"),tmp=document.createElement("template");tmp.innerHTML=content;
 const neo=tmp.content.querySelector(".scrub");
 if(old&&neo){
 // Preserve the active slider node while refreshing all other figures.
 const oldPanel=old.closest(".panel");const newPanel=neo.closest(".panel");
 oldPanel.querySelectorAll(":scope > :not(.scrub)").forEach(x=>x.remove());
 for(const el of Array.from(newPanel.children))if(!el.classList.contains("scrub"))oldPanel.insertBefore(el,old);
 old.querySelector("output").textContent=neo.querySelector("output").textContent;
 old.querySelector("input").setAttribute("aria-valuetext",neo.querySelector("input").getAttribute("aria-valuetext"));
 const oldPair=oldPanel.closest(".split"),newPair=newPanel.closest(".split");
 Array.from(oldPair.children).forEach((x,i)=>{if(x!==oldPanel)x.replaceWith(newPair.children[i].cloneNode(true));});
 Array.from(main.children).forEach((x,i)=>{if(x!==oldPair)x.replaceWith(tmp.content.children[i].cloneNode(true));});
 return;
 }}
 main.innerHTML=content;
 $all("button[data-page]").forEach(b=>{if(+b.dataset.page===page)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 $("#step").textContent=(page+1)+" / 4 · "+tabs[page];$("#prev").disabled=!page;$("#next").textContent=page===3?"Overview":"Next";
}
function navigate(n){
 page=n;render();$("#main").focus({preventScroll:true});window.scrollTo(0,0);
 const target=$('button[aria-current]');if(target)target.parentElement.scrollLeft=Math.max(0,target.offsetLeft-24);
}
function applyPreset(n){
 selectedPin=1;
 idx=n;v=setup(C,n);save();render();toast(C.presets[n][0]+" applied");
}
$("#choice").addEventListener("change",e=>applyPreset(+e.target.value));
$("#main").addEventListener("input",e=>{
 const n=e.target.valueAsNumber;
 if(e.target.type==="range"&&["pace","offset","units","flow","capacity"].includes(e.target.id)){
 const key=e.target.id;if(!Object.hasOwn(v,key))return;
 v[key]=n;save();render(true);
 }
});
$("#main").addEventListener("submit",e=>{
 e.preventDefault();
 const f=e.target, obj={};
 for(const el of f.querySelectorAll("input[type=number]"))obj[el.name]=el.valueAsNumber;
 const error=validate(C,obj,idx);if(error){$("#validation").textContent=error;$("#validation").className="neg";return}
 v=obj;const saved=save();navigate(0);if(saved)toast("Updated and saved on this device.");
});
function present(to){
 show=to;document.body.classList.toggle("present",to);$("#pbar").hidden=!to;
 $("#present-text").textContent=to?"Exit":"Present";$("#present").setAttribute("aria-pressed",String(to));navigate(to?0:page);
}
$("#main").addEventListener('click',e=>{
 const btn=e.target.closest("button[data-pin],button[data-close],button[data-units],button[data-center]");
 if(!btn)return;
 let focus;
 if(C.id===40&&btn.hasAttribute('data-pin')){
   selectedPin=Number(btn.dataset.pin);focus='button[data-pin="'+selectedPin+'"]';
 }else if(C.id===40&&btn.hasAttribute("data-close")){
   v['f'+selectedPin]=1-v['f'+selectedPin]; save(); focus="button[data-close]";
 }else if(C.id===38&&btn.hasAttribute("data-units")){
   v.units=Number(btn.dataset.units);save();focus="#units";
 }else if(C.id===37&&btn.hasAttribute("data-center")){
   v.offset=0;save();focus="#offset";
 }else return;
 render();$(focus)?.focus({preventScroll:true});
});
const next=()=>navigate((page+1)%4);
const prev=()=>navigate(Math.max(page-1,0));
$("#next").onclick=next;$("#prev").onclick=prev;$("#exit").onclick=()=>present(false);
$("#present").onclick=()=>present(!show);
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){$("#export").open=false;if(show)present(false);return}
 if(!show||e.target.closest("input,select,textarea,summary,[contenteditable]")||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==="ArrowRight"){e.preventDefault();next()}else if(e.key==="ArrowLeft"){e.preventDefault();prev()}
});
function download(data,ext,mime){
 const href=URL.createObjectURL(new Blob([data],{type:mime}));
 const a=document.createElement("a");a.href=href;a.download=C.slug+"."+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),3000);
}
function csv(){
 const data=[["Project",C.title,C.subject],["Basis","Fictional simulation",C.presets[idx][0],edited?"Edited":"Preset"],["Project budget",C.budget,"SAR M"],[],["Input","Value","Unit","Group"]];
 for(const [section,fields] of C.groups)for(const [key,name,unit] of fields)data.push([name,v[key],unit,section]);
 const r=C.calc(v,idx);
 data.push([],["Summary"],...highlights(r).map(line=>[line]));
 const main=document.createElement("div");main.innerHTML=view(v,r,true);
 for(const table of main.querySelectorAll("table")){data.push([],[table.closest("details").querySelector("summary").firstChild.textContent]);for(const tr of table.rows)data.push(Array.from(tr.cells,c=>c.textContent))}
 return "\uFEFF"+data.map(row=>row.map(s=>'"'+String(typeof s==="number"?+s.toFixed(6):s).replace(/"/g,'""')+'"').join(",")).join("\r\n");
}
function highlights(r){
 const div=document.createElement("div");div.innerHTML=view(v,r,false);
 return Array.from(div.querySelectorAll(".metric,.measure,.callout,.chartfoot,.result")).map(el=>Array.from(el.children).filter(n=>!n.matches(".track,.scrub")).map(n=>n.textContent.trim()).filter(Boolean).join(" · "));
}
function brief(){
 const loc=location.protocol==="file:"?C.publicURL:location.origin+location.pathname;
 return [C.title+" | "+C.subject,"Sultan Mohsen Alwajeeh · Fictional portfolio simulation",C.presets[idx][0]+(edited?" · Edited":""),"",C.ask,C.scope,C.time,"",...highlights(C.calc(v,idx)),"","Assumptions",...C.groups.flatMap(([g,fields])=>[g,...fields.map(([k,l,u])=>l+" · "+N(v[k],Number.isInteger(v[k])?0:2)+" "+u)]),"",...C.method.map(x=>x.join(" — ")),"",loc].join("\n");
}
document.addEventListener("click",e=>{
 if(!e.target.closest("#export"))$("#export").open=false;
 const b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-page"))navigate(+b.dataset.page);
 if(b.hasAttribute("data-reset"))applyPreset(idx);
 if(b.dataset.export){
 $("#export").open=false;
 switch(b.dataset.export){
 case "csv":download(csv(),"csv","text/csv;charset=utf-8");break;
 case "brief":download(brief(),"txt","text/plain;charset=utf-8");break;
 case "backup":download(JSON.stringify(packet(),null,2),"json","application/json");break;
 case "restore":$("#file").click();break;
 case "print":window.print();break;
 }}
});
$("#file").onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{if(f.size>65536)throw Error("Select a small scenario JSON file.");restore(JSON.parse(await f.text()));const ok=save();navigate(0);if(ok)toast("Scenario restored.")}
 catch(err){toast(err instanceof SyntaxError?"This file is not a valid scenario.":err.message)}
 finally{e.target.value=""}
};
let mobileClass=window.innerWidth<620;
window.addEventListener("resize",()=>{const now=window.innerWidth<620;if(mobileClass!==now&&page===0)render();mobileClass=now;});
render();
if(restoreWarning)toast("The saved scenario could not be loaded. Showing the base case.");


