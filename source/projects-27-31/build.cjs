const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {cases,setup,validate}=require("./cases.cjs"),views=require("./views.cjs");
const primary="https://whcgdggj2s-byte.github.io/construction-portfolio/";
const read=s=>fs.readFileSync(path.join(__dirname,s),"utf8");
const text=t=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const icons={
 27:"M3 29h26M10 29l5-26h2l5 26M9 9h14l-7-6-7 6zM6 16h20l-5-5m-10 0-5 5M5 19v-3m22 3v-3M12 18l8 9m0-9-8 9",
 28:"M2 24h4m6 0h8m6 0h4v-9l-5-5h-5v11H2m1-12h13l2 8H6L3 9zM9 27a3 3 0 1 0 0-6 3 3 0 1 0 0 6m14 0a3 3 0 1 0 0-6 3 3 0 1 0 0 6M21 11v5h8",
 29:"M2 29h28M5 25h15l2-3H5l-2 2 2 1zM7 22v-7h8l4 7M15 15l8-11m0 1v22m4-26v26M23 8l4 3-4 3 4 3-4 3m-1-16h6",
 30:"M2 11h28v4H2zM4 8h24M9 15v13m14-13v13M6 28h6m8 0h6M15 15l-6 6-6-6m26 0-6 6-6-6",
 31:"M4 4h24v10H4zM4 18h24v10H4zM8 9h2m4 0h1m5 0h4M8 23h2m4 0h1m5 0h4"
};
function build(root,base=primary){
 for(const c of cases){
 const {calc,validate:custom,...data}=c;
 data.publicURL=base+"projects/"+c.slug+"/";
 const title=c.title+" | "+c.subject,desc=c.short+" Interactive SAR "+c.budget+"M construction simulation by Sultan Mohsen Alwajeeh. All data is fictional.";
 const code=`(()=>{'use strict'; const C=${JSON.stringify(data)};\nC.${''}calc=${calc.toString().replace(/^calc\(/,'function(')};\n${custom?'C.validate='+custom.toString().replace(/^validate\(/,'function(')+';':''}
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
<meta name="theme-color" content="${c.id===29?'#0e1628':'#f2f6f9'}">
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
