from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, math

R=Path(__file__).resolve().parent
data=json.loads((R/'default-results.json').read_text())
S=2
im=Image.new('RGB',(1200*S,630*S),'#f5f6f4')
d=ImageDraw.Draw(im)
fonts=Path('/usr/share/fonts/truetype/dejavu')
def font(size,bold=False,mono=False):
    name=('DejaVuSansMono' if mono else 'DejaVuSans')+('-Bold' if bold else '')+'.ttf'
    return ImageFont.truetype(str(fonts/name),int(size*S))
def rect(box,fill,radius=0,outline=None):
    d.rounded_rectangle(tuple(int(x*S) for x in box),int(radius*S),fill=fill,outline=outline,width=S)
def text(x,y,t,size=16,fill='#20252c',bold=False,mono=False):
    d.text((x*S,y*S),str(t),font=font(size,bold,mono),fill=fill)
def money(v):return f'SAR {v:.2f}M'

text(42,27,'CONSTRUCTION OPTIONS / PROJECT 26',15,bold=True)
text(42,58,'Riyadh Logistics Park',38,bold=True)
text(42,109,'Pavement Value Engineering Studio',23,fill='#657077')
rect((42,158,1158,265),'#d7fa52',17)
text(64,174,'CONDITIONAL SHORTLIST',13,bold=True)
text(64,199,'Rigid concrete',29,bold=True)
text(655,174,'20-YEAR PRESENT COST',12,bold=True)
text(655,199,money(data['winner']['lifeCycle']),29,bold=True,mono=True)
text(965,174,'COST ADVANTAGE*',12,bold=True)
text(965,199,f"{data['savingPct']:.1f}%",29,bold=True,mono=True)

for i,o in enumerate(data['options']):
    x=42+i*378
    rect((x,285,x+360,417),'white',13,'#d9ded9')
    rect((x+2,285,x+358,290),o['color'],2)
    text(x+17,303,o['short'],21,bold=True,fill=o['color'])
    text(x+17,338,money(o['initial']),25,bold=True,mono=True)
    text(x+17,378,f"{o['weeks']} weeks  /  {o['evidencePct']}% evidence",14,fill='#657077')

rect((42,435,758,578),'white',13,'#d9ded9')
text(60,448,'Construction + future upkeep / present value',15,bold=True)
mx=max(o['lifeCycle'] for o in data['options'])
for i,o in enumerate(data['options']):
    y=481+i*26
    text(61,y-1,o['short'],13)
    start=174
    for value,color in [(o['initial'],'#bdc5bd'),(o['pvMaintenance'],'#b3d13f'),(o['pvRenewals'],'#343c48')]:
        width=value/mx*440
        rect((start,y+2,start+width,y+15),color,0)
        start+=width
    text(633,y-3,f"{o['lifeCycle']:.2f}M",14,bold=True,mono=True)

rect((778,435,1158,578),'#20252c',13)
text(798,449,'Concrete cost composition',15,fill='white',bold=True)
cx,cy=837,529
o=data['winner'];values=[o['initial'],o['pvMaintenance'],o['pvRenewals']];colors=['#bdc5bd','#d7fa52','#7d8897']
angle=-90
for value,color in zip(values,colors):
    end=angle+value/o['lifeCycle']*360
    d.arc(((cx-33)*S,(cy-33)*S,(cx+33)*S,(cy+33)*S),angle,end,fill=color,width=12*S)
    angle=end
for i,(label,value,color) in enumerate(zip(['Initial','Annual upkeep','Renewals'],values,colors)):
    rect((891,489+i*24,898,496+i*24),color,1)
    text(908,483+i*24,label,12,fill='white')
    text(1084,483+i*24,f"{value/o['lifeCycle']*100:.1f}%",12,fill='white',mono=True)
text(42,597,'*Whole-study saving vs lowest initial-cost option. All project data is fictional.',12,fill='#657077')
text(935,597,'Sultan Mohsen Alwajeeh',12,fill='#657077')
im=im.resize((1200,630),Image.Resampling.LANCZOS)
im.quantize(colors=128,method=Image.Quantize.MEDIANCUT).save(R/'dist/preview.png',optimize=True)
print(json.dumps({'preview':'dist/preview.png','width':1200,'height':630,'bytes':(R/'dist/preview.png').stat().st_size}))
