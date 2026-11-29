from pathlib import Path
import json,shutil,html,hashlib,zipfile,re,subprocess,base64

R=Path(__file__).resolve().parent
REPO=R.parent/'portfolio-project15'
BASE='00a2e5e5426b87c661473393e338267cd9b12fe5'
SLUG='26-riyadh-pavement-value-engineering'
assert subprocess.check_output(['git','rev-parse','HEAD'],cwd=REPO,text=True).strip()==BASE
selected=['index.html','app.js','model.js','style.css','build.cjs','create_preview.py','prepare_release.py','README.md','VALIDATION.md','LINKEDIN.md','default-results.json','tests/model.test.cjs']
source=REPO/'source/project-26-value-engineering'
for name in selected:
    target=source/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(R/name,target)
destination=REPO/'projects'/SLUG;destination.mkdir(parents=True,exist_ok=True)
for name in ['index.html','preview.png']:shutil.copy2(R/'dist'/name,destination/name)
index=REPO/'index.html'
text=index.read_text().replace('Twenty-five interactive','Twenty-six interactive').replace('twenty-five interactive','twenty-six interactive')
card='<article><div class="number">26</div><div><h2><a href="projects/'+SLUG+'/">Riyadh Logistics Park | Pavement Value Engineering Studio</a></h2><p>Appraise three pavement concepts through construction cost, quality evidence, delivery time and discounted future upkeep.</p><span>SAR 150M park · SAR 8.1M yard package · simulation</span></div><a class="open" href="projects/'+SLUG+'/">Open project</a></article>'
if 'projects/'+SLUG+'/' not in text:text=text.replace('</section><footer>',card+'</section><footer>')
index.write_text(text)
readme=REPO/'README.md';text=readme.read_text().replace('Twenty-five interactive','Twenty-six interactive').replace('all 25 studies','all 26 studies')
paragraph='\nProject 26 adds a Pavement Value Engineering Studio for Riyadh Logistics Park. It compares three pavement concepts by initial construction cost, quality evidence, delivery time and discounted life-cycle costs. Editable source and checks are in `source/project-26-value-engineering/`. The publication sequence is recorded in `PORTFOLIO_SEQUENCE.md`.\n'
if 'Project 26 adds' not in text:text+=paragraph
readme.write_text(text)
links=REPO/'LINKEDIN_LINKS.md';text=links.read_text()
row='| 26 | Riyadh Logistics Park — Pavement Value Engineering Studio | [Open dashboard](https://whcgdggj2s-byte.github.io/construction-portfolio/projects/'+SLUG+'/) |'
if '| 26 |' not in text:text=text.replace('\n\nProjects 16–21', '\n'+row+'\n\nProjects 16–21')
links.write_text(text)
recovery=REPO/'RECOVERY.md';text=recovery.read_text().replace('contains 25 fictional','contains 26 fictional').replace('25 dashboard pages and their preview assets: 52 files','26 dashboard pages and their preview assets: 54 files')
if 'Project 26 recovery package' not in text:text+='\n## Project 26 recovery package\n\n`downloads/Sultan_Project_26_Value_Engineering_Recovery.zip` contains the self-contained dashboard, preview, editable source, validation notes, model tests and SHA-256 checksums. It complements the earlier 21-project recovery archive and the 22–25 KPI archive. Clone the latest repository for all 26 published pages.\n'
recovery.write_text(text)
(REPO/'PORTFOLIO_SEQUENCE.md').write_text('''# Portfolio publication sequence

User preference recorded 29 November 2026: publish four KPI dashboards, then one normal construction decision dashboard. Repeat this five-project pattern. A normal dashboard can compare cost, quality and time but should have its own task and visual structure rather than a four-KPI monitoring layout.

| Projects | Type | State |
|---|---|---|
| 22–25 | Four KPI dashboards: Yanbu, Abha, Dammam, Jazan | Published |
| 26 | Normal dashboard: Riyadh Logistics Park pavement value engineering | Current release |
| 27–30 | Four KPI dashboards, with different scopes and designs | Future work, not created |
| 31 | One normal construction decision dashboard | Future work, not created |

Every dashboard requires a dedicated project overview, clearly fictional data, a distinct design, useful charts and percentages, cost/quality/time context, responsive layouts and a stable public link. Each four-KPI study should cover safety, cost, quality and time. Carry the sequence forward when the user requests more dashboards; this file does not schedule or automatically create future work.
''')
payload={'website/index.html':(R/'dist/index.html').read_bytes().replace(b'href="../../"',b'href="#main"'),'website/preview.png':(R/'dist/preview.png').read_bytes()}
for name in selected:payload['editable-source/'+name]=(R/name).read_bytes()
payload['RESTORE.txt']=b'Project 26: Riyadh Logistics Park pavement value engineering. All data fictional. Open website/index.html directly or serve the website folder with a static web server. The HTML has no external runtime dependencies. Build instructions are in editable-source/README.md. Check SHA256SUMS.txt after extraction. For the entire 26-project portfolio, clone https://github.com/whcgdggj2s-byte/construction-portfolio. Preserve earlier recovery archives too. Scenario JSON exports are browser data and should be saved separately.\n'
payload['SHA256SUMS.txt']=''.join(hashlib.sha256(v).hexdigest()+'  '+k+'\n' for k,v in sorted(payload.items())).encode()
archive=REPO/'downloads/Sultan_Project_26_Value_Engineering_Recovery.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,9) as z:
    for name,data in payload.items():z.writestr(name,data)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for line in z.read('SHA256SUMS.txt').decode().splitlines():
        digest,name=line.split('  ',1);assert hashlib.sha256(z.read(name)).hexdigest()==digest
files=[REPO/'index.html']+[x for x in sorted((REPO/'projects').rglob('*')) if x.is_file()]
sha=lambda data:hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
entries=[{'path':str(x.relative_to(REPO)),'sha':sha(x.read_bytes())} for x in files]
assert len(entries)==54
workflow=REPO/'.github/workflows/portfolio-reliability.yml';text=workflow.read_text();text=re.sub(r'FILES=json.loads\(.*\)',lambda _:'FILES=json.loads('+json.dumps(json.dumps(entries,separators=(',',':')))+')',text).replace('"project_pages":25','"project_pages":26');workflow.write_text(text)
before=subprocess.check_output(['git','ls-tree','-r',BASE,'projects/'],cwd=REPO,text=True)
for line in before.splitlines():
    metadata,name=line.split('\t');assert sha((REPO/name).read_bytes())==metadata.split()[2],name
new=[];contents=[]
for x in sorted(REPO.rglob('*')):
    if not x.is_file() or '.git' in x.parts:continue
    name=str(x.relative_to(REPO))
    untracked=subprocess.run(['git','ls-files','--error-unmatch',name],cwd=REPO,capture_output=True).returncode
    if untracked or subprocess.run(['git','diff','--quiet',BASE,'--',name],cwd=REPO).returncode:
        data=x.read_bytes();encoding='base64' if x.suffix in ['.png','.zip'] else 'utf-8'
        new.append({'path':name,'encoding':encoding,'bytes':len(data),'sha':sha(data)})
        contents.append({'path':name,'encoding':encoding,'content':base64.b64encode(data).decode() if encoding=='base64' else data.decode(),'sha':sha(data)})
(R/'release-manifest.json').write_text(json.dumps({'base_commit':BASE,'base_tree':'626fdb3b26c548fbf4da0c8c1299360d55a203bd','files':new,'public_files':entries,'archive_bytes':archive.stat().st_size},indent=2)+'\n')
(R/'release-payload.json').write_text(json.dumps(contents,ensure_ascii=False))
print(json.dumps({'changed_or_added_files':len(new),'previous_25_project_files_unchanged':True,'public_files':len(entries),'archive_bytes':archive.stat().st_size}))
