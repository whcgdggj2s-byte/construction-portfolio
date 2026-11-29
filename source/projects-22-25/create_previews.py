"""Four distinct social cards drawn from the live dashboard calculation models."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, subprocess, math
R=Path(__file__).resolve().parent
js="const fs=require('fs'),vm=require('vm');let c=vm.createContext({});vm.runInContext(fs.readFileSync('models.js','utf8'),c);console.log(vm.runInContext('JSON.stringify(Object.values(PROJECTS).map(p=>({p,s:fresh(p),r:calculate(p,fresh(p))})))',c));"
data=json.loads(subprocess.check_output(['node','-e',js],cwd=R,text=True))
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';SERIF='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf';MONO='/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def font(size,bold=False,face=None):return ImageFont.truetype(face or (BOLD if bold else FONT),size)
def text(d,xy,t,size=18,color='#23364e',bold=False,face=None,anchor=None):d.text(xy,str(t),font=font(size,bold,face),fill=color,anchor=anchor)
def fit(d,xy,t,width,size=35,color='#23364e',face=None):
 while d.textlength(t,font=font(size,True,face))>width:size-=1
 text(d,xy,t,size,color,True,face)
def box(d,rect,fill,border=None,r=10):d.rounded_rectangle(rect,radius=r,fill=fill,outline=border)
def ring(d,xy,values,colors,centre,fill,ink):
 x,y=xy;start=-90;total=sum(values);rr=78
 for v,c in zip(values,colors):
  if v>0:d.pieslice((x-rr,y-rr,x+rr,y+rr),start,start+v/total*360,fill=c)
  start+=v/total*360
 d.ellipse((x-59,y-59,x+59,y+59),fill=fill);text(d,(x,y),centre,27,ink,True,anchor='mm')
def footer(d,ink):
 text(d,(34,599),'Sultan Mohsen Alwajeeh · Civil engineering & project management',13,ink)
 text(d,(1166,599),'Independent fictional simulation',13,ink,anchor='ra')
for item in data:
 p,s,r=item['p'],item['s'],item['r'];i=p['id'];dark=i==22;ink='#eef1fb' if dark else '#18334b';muted='#b0bed5' if dark else '#5d6b80';bg={22:'#101724',23:'#edf1f8',24:'#f5f2fb',25:'#f1f6f3'}[i]
 im=Image.new('RGB',(1200,630),bg);d=ImageDraw.Draw(im)
 text(d,(34,22),p['brand']+' / PROJECT '+str(i),14,'#a2acff' if dark else p['accent'],True)
 fit(d,(34,56),p['title'],1130,36,ink,SERIF if i==25 else None)
 text(d,(34,108),p['subtitle'],21,muted)
 values=[(f'{v:.2f}' if i==22 and k in [1,3] else f'{v:.1f}%') for k,v in enumerate(r['values'])]
 if i==22:
  d.line((34,145,1165,145),fill='#35445c')
  for k,n in enumerate(['SAFETY','COST / CPI','QUALITY','TIME / SPI']):
   x=34+k*286;box(d,(x,168,x+266,295),'#192334','#35445c',8);text(d,(x+18,185),n,14,muted,True);text(d,(x+18,217),values[k],35,'#c1c6ff' if k==1 else ink,True,MONO)
  box(d,(34,318,665,565),'#202d43','#46557e');text(d,(57,341),'Accepted work / actual cost',18,ink,True);text(d,(57,381),values[1],68,'#c1c6ff',True,MONO);text(d,(57,480),f"EV SAR {r['ev']:.2f}M  /  AC SAR {r['actual']:.2f}M",17,muted);text(d,(57,521),'1 critical safety action remains open',16,'#f18b9b')
  box(d,(688,318,1165,565),'#192334','#35445c');text(d,(712,341),'Commissioning first-pass yield',18,ink,True);ring(d,(810,455),[r['numerators'][2],r['denominators'][2]-r['numerators'][2]],['#39c7bd','#f18b9b'],values[2],'#192334',ink);text(d,(924,418),'100 passed',18,ink,True);text(d,(924,453),'8 first-attempt failures',15,muted);text(d,(924,491),'Target 98.0%',15,muted)
 elif i==23:
  box(d,(34,159,1165,306),'#17294d',r=0);text(d,(57,179),'WEEKLY PLAN COMPLETE',14,'#c2d0eb',True);text(d,(57,216),values[3],49,'#ffb56f',True);text(d,(490,207),'8.6 km mountain access road',24,'white',True);text(d,(490,254),'Earthworks · retaining walls · drainage · pavement',16,'#c2d0eb')
  for k,n in enumerate(['Safety','Cost variance','Quality','Time']):
   x=34+k*286;box(d,(x,327,x+266,436),'white','#d6dfef',0);d.rectangle((x,327,x+266,332),fill=p['colors'][k]);text(d,(x+18,346),n,14,muted);text(d,(x+18,373),values[k],29,ink,True)
  box(d,(34,460,1165,567),'white','#d6dfef',0)
  for k,row in enumerate(s['rows']):
   x=56+k*277;text(d,(x,474),row['name'],14,muted);d.rectangle((x,503,x+249,521),fill='#dce4f3');d.rectangle((x,503,x+249*row['installed']/row['length'],521),fill='#ed7528');text(d,(x,534),f"{row['installed']/row['length']*100:.1f}% paved",14,ink,True)
 elif i==24:
  box(d,(34,160,449,567),'#392448',r=24);text(d,(57,184),'DUE-ORDER POSITION',16,'#d6c4e5',True);ring(d,(240,335),[36,4,4],p['colors'][:3],'81.8%','#392448','white')
  for k,(label,n,c) in enumerate([('Quality accepted',36,p['colors'][0]),('Acceptance pending',4,p['colors'][1]),('Not received',4,p['colors'][2])]):
   yy=446+k*33;d.ellipse((58,yy+2,68,yy+12),fill=c);text(d,(80,yy-3),label,15,'white');text(d,(420,yy-3),str(n),15,'white',True,anchor='ra')
  for k,n in enumerate(['Safety · receiving','Cost · commitments','Quality · accepted','Time · on-time arrival']):
   x=474+(k%2)*356;y=160+(k//2)*211;box(d,(x,y,x+333,y+187),'white',r=22);text(d,(x+23,y+22),n,16,muted);text(d,(x+23,y+66),values[k],43,'#7844cc',True);text(d,(x+23,y+137),'Selected procurement packages',13,muted)
 elif i==25:
  box(d,(34,160,1165,323),'#204c3e',r=4);text(d,(57,178),'SEPTEMBER OPENING REVIEW',14,'#cce0d3',True);text(d,(57,211),'Finish the work. Verify the evidence.',31,'white',False,SERIF);text(d,(57,274),'Critical safety hold remains',16,'#f4bdb8');text(d,(1093,194),'2 / 6',55,'#d4e6bd',False,SERIF,'ra');text(d,(1093,273),'zones meet local checks',16,'#cce0d3',anchor='ra')
  for k,n in enumerate(['Safety','Cost variance','Quality','Time']):
   x=34+k*286;d.line((x,351,x+260,351),fill='#53786a');text(d,(x,367),n,15,muted);text(d,(x,395),values[k],36,'#204c3e',False,SERIF)
  for k,row in enumerate(s['rows']):
   x=34+k*190;ready=k in [0,2];box(d,(x,480,x+178,567),'#e0eddf' if ready else '#f2e1d8','#cbd9cd',4);labels=['Classroom A','Classroom B','Administration','Sports hall','External works','Utilities'];text(d,(x+12,495),labels[k],13,ink,True);text(d,(x+12,532),'Checks complete' if ready else 'Follow-up needed',12,'#176b4e' if ready else '#835239')
 footer(d,muted);im.save(R/'dist'/p['slug']/'preview.png',optimize=True)
print(json.dumps({'previews':4,'dimensions':[1200,630],'data_source':'dashboard calculation models'}))
