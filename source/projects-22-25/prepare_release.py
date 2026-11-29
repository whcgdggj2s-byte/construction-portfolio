from pathlib import Path
import json,shutil,html,hashlib,zipfile,re,subprocess
R=Path(__file__).resolve().parent
REPO=R.parent/'portfolio-project15'
catalog=json.loads((R/'catalog.json').read_text())
source=REPO/'source/projects-22-25'
source.mkdir(parents=True,exist_ok=True)
selected=['models.js','components.js','app.js','style.css','build.cjs','create_previews.py','README.md','VALIDATION.md','catalog.json','export-results.json']
selected += [str(x.relative_to(R)) for x in sorted((R/'views').glob('*.js'))]+[str(x.relative_to(R)) for x in sorted((R/'themes').glob('*.css'))]+['tests/models.test.cjs','prepare_release.py']
for name in selected:
 target=source/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(R/name,target)
for p in catalog:
 target=REPO/'projects'/p['slug'];target.mkdir(parents=True,exist_ok=True)
 for name in ['index.html','preview.png']:shutil.copy2(R/'dist'/p['slug']/name,target/name)
index=REPO/'index.html';page=index.read_text().replace('Twenty-one interactive','Twenty-five interactive').replace('twenty-one interactive','twenty-five interactive')
descriptions={22:'Four KPIs for safe civil, mechanical and electrical delivery.',23:'Permit compliance, cost forecast, density tests and weekly commitments.',24:'Safe receiving, procurement commitments, quality acceptance and on-time deliveries.',25:'Pre-opening hazards, final cost forecast, snag closure and handover milestones.'}
cards=''.join('<article><div class="number">'+str(p['id'])+'</div><div><h2><a href="projects/'+p['slug']+'/">'+html.escape(p['title']+' | '+p['subtitle'])+'</a></h2><p>'+descriptions[p['id']]+'</p><span>SAR '+str(p['budget'])+'M simulation</span></div><a class="open" href="projects/'+p['slug']+'/">Open project</a></article>' for p in catalog)
if 'projects/22-yanbu-pumping-kpis/' not in page:page=page.replace('</section><footer>',cards+'</section><footer>')
index.write_text(page)
readme=REPO/'README.md';text=readme.read_text().replace('Twenty-one interactive','Twenty-five interactive').replace('all 21 studies','all 25 studies')
if 'Projects 22–25' not in text:text+='\nProjects 22–25 add four distinct safety/cost/quality/time KPI dashboards: Yanbu pumping, Abha roads, Dammam cold storage and Jazan school readiness. Their editable source, build scripts and model tests are in `source/projects-22-25/`. A portable four-project recovery archive is in `downloads/`.\n'
readme.write_text(text)
links=REPO/'LINKEDIN_LINKS.md';text=links.read_text();rows='\n'.join('| '+str(p['id'])+' | '+p['title']+' — '+p['subtitle']+' | [Open dashboard]('+p['url']+') |' for p in catalog)
if '| 22 |' not in text:text=text.replace('\n\nProjects 16–21', '\n'+rows+'\n\nProjects 16–21');links.write_text(text)
recovery=REPO/'RECOVERY.md';text=recovery.read_text().replace('contains 21 fictional','contains 25 fictional').replace('21 dashboard pages and their preview assets: 44 files','25 dashboard pages and their preview assets: 52 files')
if 'Four additional KPI dashboards' not in text:text+='\n## Four additional KPI dashboards · 29 November 2026\n\nThe earlier 21-project archive remains its historical checkpoint. `downloads/Sultan_Four_KPI_Dashboards_22-25.zip` adds the four self-contained new dashboards, their previews, editable source, model tests and checksums. Keep both recovery packages, or clone the latest repository for all 25 published pages. Download JSON inside each dashboard to preserve browser-only scenario changes.\n'
recovery.write_text(text)
downloads=REPO/'downloads';downloads.mkdir(exist_ok=True)
payload={}
for p in catalog:
 for name in ['index.html','preview.png']:payload['website/projects/'+p['slug']+'/'+name]=(REPO/'projects'/p['slug']/name).read_bytes()
payload['website/index.html']=(R/'dist/index.html').read_bytes().replace(b'href="./',b'href="./projects/')
for name in selected:payload['editable-source/'+name]=(R/name).read_bytes()
payload['RESTORE.txt']=b'Four additional KPI dashboards, projects 22-25. All data is fictional. Open website/index.html or serve the website folder with a static web server. For the complete portfolio, retain the earlier Sultan_21_Project_Recovery.zip too, or clone the current public repository. Source instructions are in editable-source/README.md. Run SHA-256 checks against SHA256SUMS.txt after extraction. No external runtime services are required.\n'
payload['SHA256SUMS.txt']=''.join(hashlib.sha256(v).hexdigest()+'  '+k+'\n' for k,v in sorted(payload.items())).encode()
archive=downloads/'Sultan_Four_KPI_Dashboards_22-25.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,9) as z:
 for name,data in payload.items():z.writestr(name,data)
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 for line in z.read('SHA256SUMS.txt').decode().splitlines():
  digest,name=line.split('  ',1);assert hashlib.sha256(z.read(name)).hexdigest()==digest
files=[REPO/'index.html']+[x for x in sorted((REPO/'projects').rglob('*')) if x.is_file()]
entries=[{'path':str(x.relative_to(REPO)),'sha':hashlib.sha1(b'blob '+str(x.stat().st_size).encode()+b'\0'+x.read_bytes()).hexdigest()} for x in files]
assert len(entries)==52
workflow=REPO/'.github/workflows/portfolio-reliability.yml';text=workflow.read_text();text=re.sub(r'FILES=json.loads\(.*\)',lambda _: 'FILES=json.loads('+json.dumps(json.dumps(entries,separators=(',',':')))+')',text).replace('"project_pages":21','"project_pages":25');workflow.write_text(text)
before=subprocess.check_output(['git','ls-tree','-r','HEAD','projects/'],cwd=REPO,text=True)
for line in before.splitlines():
 metadata,name=line.split('\t');sha=metadata.split()[2];f=REPO/name;actual=hashlib.sha1(b'blob '+str(f.stat().st_size).encode()+b'\0'+f.read_bytes()).hexdigest();assert actual==sha,name
new=[]
for x in sorted(REPO.rglob('*')):
 if not x.is_file() or '.git' in x.parts:continue
 name=str(x.relative_to(REPO))
 status=subprocess.run(['git','ls-files','--error-unmatch',name],cwd=REPO,capture_output=True).returncode
 if status or subprocess.run(['git','diff','--quiet','HEAD','--',name],cwd=REPO).returncode:
  new.append({'path':name,'encoding':'base64' if x.suffix in ['.png','.zip'] else 'utf-8','bytes':x.stat().st_size})
(R/'release-manifest.json').write_text(json.dumps({'base_commit':'f551bc1f029de3ce105e3104e867c4bc994ac53c','base_tree':'cabc481235c3f19e6d282d1c34453fc34cb3ca17','files':new,'public_files':entries,'archive_bytes':archive.stat().st_size},indent=2)+'\n')
print(json.dumps({'changed_or_added_files':len(new),'all_original_project_files_unchanged':True,'public_files':len(entries),'archive_bytes':archive.stat().st_size}))
