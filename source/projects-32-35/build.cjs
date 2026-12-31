const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {cases,setup,validate}=require("./cases.cjs"),views=require("./views.cjs");
const primary="https://whcgdggj2s-byte.github.io/construction-portfolio/";
const read=s=>fs.readFileSync(path.join(__dirname,s),"utf8");
const text=t=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const icons={
32:"M2 11h12m-12 5h8m9-5h11M18 21h12m-28 0h9M18 2L9 18h6l-1 12L24 13h-7z",
33:"M2 7h28M2 11h28M3 10l3-3m6 3 3-3m6 3 3-3M2 17h16M2 21h16M4 20l3-3m6 3 3-3m6 0h8m-8 4h8M20 14v10M2 26v3m28-3v3M2 28h28",
34:"M4 3v26h25M8 5h12v4H8zM13 13h15v4H13zM18 21h10v4H18zM10 9v6h3m2 2v6h3",
35:"M4 13l20-6 5 13-21 6zM6 19l20-6M11 11l4 13m3-15 4 13M16 24v5m-6 0h13M2 9a5 5 0 0 1 8-5M3 2l1 2m9-2-2 2"
};
function build(root,base=primary){
 for(const c of cases){
 const {calc,validate:custom,...data}=c;
 data.publicURL=base+"projects/"+c.slug+"/";
 const title=c.title+" | "+c.subject,desc=c.short+" Interactive SAR "+c.budget+"M construction simulation by Sultan Mohsen Alwajeeh. All data is fictional.";
 const code=`(()=>{'use strict'; const C=${JSON.stringify(data)};\nC.calc=${calc.toString().replace(/^calc\(/,'function(')};\n${custom?'C.validate='+custom.toString().replace(/^validate\(/,'function(')+';':''}
${setup.toString()}
${validate.toString()}
${read('ui.js')}
${views[c.id].toString()}
${read('controls.js')}
})();`;
 new vm.Script(code);
 const page=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${text(title)}</title>
<meta name="description" content="${text(desc)}">
<link rel="canonical" href="${data.publicURL}">
<meta property="og:type" content="website">
<meta property="og:title" content="${text(title)}">
<meta property="og:description" content="${text(desc)}">
<meta property="og:url" content="${data.publicURL}">
<meta property="og:image" content="${data.publicURL}preview.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${text(c.title)} · simulated dashboard overview">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${data.publicURL}preview.png">
<meta name="theme-color" content="${c.id===35?'#0e1628':'#f2f6f9'}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='8' fill='%23133450'/%3E%3Cpath transform='translate(4,4)' d='${icons[c.id]}' stroke='white' fill='none' stroke-width='1.8'/%3E%3C/svg%3E">
<style>${read("style.css")}</style></head>
<body class="p${c.id}"><a class="skip" href="#main">Skip to report</a>
<div class="app"><header>
<div class="mast"><a class="logo" aria-label="Sultan Alwajeeh construction portfolio" href="../../"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[c.id]}"/></svg></a>
<div><p class="supline">Project ${c.id} · ${text(c.tag)}</p><h1>${text(c.title)}</h1>
<p class="sub"><b>${text(c.subject)}</b><i>·</i>SAR ${c.budget}M simulation</p></div></div>
<div class="actions"><details id="export"><summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5"/></svg>Export</summary>
<div><button data-export="csv">Download CSV</button><button data-export="brief">Meeting brief</button><button data-export="backup">Save scenario</button><button data-export="restore">Restore scenario</button><button data-export="print">Print current view</button></div></details><input hidden id="file" type="file" accept=".json,application/json" aria-label="Import scenario">
<button id="present" class="primary" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 3h20M4 3v13h16V3M12 16v5m-4 0h8"/></svg><span id="present-text">Present</span></button></div>
</header>
<div class="navrow"><nav aria-label="Dashboard sections">${["Project overview",c.detail,"Inputs","Method"].map((n,i)=>`<button data-page="${i}">${text(n)}</button>`).join("")}</nav>
<div class="scenario"><label for="choice">${text(c.choice)}</label><div class="selectbox"><select id="choice">${c.presets.map(([l],i)=>`<option value="${i}">${text(l)}</option>`).join("")}</select></div><span id="edited" hidden>Edited</span><button id="reset" data-reset hidden>Reset</button></div></div>
<main tabindex="-1" id="main"><noscript>${text(c.scope)} Enable JavaScript to use this interactive study.</noscript></main>
<footer><b>Sultan Mohsen Alwajeeh</b><span>Independent civil engineering simulation · All data is fictional</span><a href="../../">Construction portfolio</a></footer>
</div><div hidden id="pbar"><button id="prev">Back</button><span id="step"></span><button id="next">Next</button><button id="exit">Exit</button></div>
<div id="notice" role="status" hidden></div>
<script>${code.replace(/<\/script/gi,'<\\/script')}</script></body></html>\n`;
 const dst=path.join(root,"projects",c.slug);fs.mkdirSync(dst,{recursive:true});fs.writeFileSync(path.join(dst,"index.html"),page);
 console.log(c.id,Buffer.byteLength(page),data.publicURL);
 }
}
if(require.main===module)build(process.argv[2]||path.join(__dirname,"dist"),process.argv[3]||primary);
module.exports={icons,build,primary};
