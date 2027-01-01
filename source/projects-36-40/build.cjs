const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {cases,setup,validate}=require("./cases.cjs"),views=require("./views.cjs");
const primary="https://whcgdggj2s-byte.github.io/construction-portfolio/";
const read=s=>fs.readFileSync(path.join(__dirname,s),"utf8");
const text=t=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const icons={
36:"M2 16L16 3l14 13M6 12v17h20V12M12 29V18h8v11M4 29h24",
37:"M3 27h26M4 22l5-7 5 3 5-12 5 8 4-5M4 5h3m4 0h3m10 0h4M4 23h3m4 0h3m4 0h3m4 0h3",
38:"M5 7h22v18H5zM9 3v4m7-4v4m7-4v4M9 11v10m5-10v10m5-10v10m5-10v10M7 25v4m18-4v4",
39:"M16 2C13 8 6 14 6 20a10 10 0 0 0 20 0c0-6-7-12-10-18zM10 20a6 6 0 0 0 6 6m-2-10h4m-2-2v4",
40:"M3 8l13-6 13 6-13 6zM3 15l13 6 13-6M3 22l13 6 13-6"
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
<meta name="theme-color" content="${c.id===39?'#0e1628':'#f2f6f9'}">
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

