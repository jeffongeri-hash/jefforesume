import {landmarks,target,flow} from './landmarks.js'
const W=840,H=600,ox=420
const gray=n=>'rgb('+n+','+n+','+n+')'
const random=new Float32Array(W*H)
let seed=2543
for(let i=0;i<random.length;i++){seed=seed*16807%2147483647;random[i]=seed/2147483647-.5}
export function renderScan(canvas,sections,f,v,s){
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),{scale,oy}=f
 const boneTop=new Float32Array(W).fill(Infinity)
 const layers=[],shadows=[],visible=new Set(),owner=new Uint8Array(W*H),renal=[],regions=[]
 const project=([x,d])=>[ox+x*scale,oy+d*scale]
 const inField=(x,y)=>f.inside((x-ox)/scale,(y-oy)/scale)
 const border=f.border.map(project)
 ctx.fillStyle='#04080c';ctx.fillRect(0,0,W,H)
 ctx.save();ctx.beginPath()
 border.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()
 ctx.clip()
 ctx.fillStyle=gray(42);ctx.fillRect(0,0,W,H)
 for(let j=0;j<30;j++){
 ctx.beginPath();ctx.lineWidth=1.2+(j%4)*.65;ctx.strokeStyle=gray(j<5?94:53)
 for(let x=0;x<W;x+=4)ctx.lineTo(x,oy-f.top*scale+6+20*j+6*Math.sin(x/71+j*.4)+4*Math.cos(x/28+.4*j))
 ctx.stroke()
 }
 
 let pleuraY=0
 const pleura=new Float32Array(W).fill(Infinity)
 for(const part of sections){
 const {lines,name,color,echo}=part
 if(!lines.length||part.ghost&&!v.linear||part.slide)continue
 let x0=W,x1=0,y0=H,y1=0
 const solid=name==='Liver'||name==='Spleen'||name.includes('kidney')
 const rows=Array.from({length:H},()=>[]),outline=new Path2D(),win=[]
 for(let j=0;j<lines.length;j+=4){
 let x=ox+lines[j]*scale,y=oy+lines[j+1]*scale,b=ox+lines[j+2]*scale,c=oy+lines[j+3]*scale
 if(Math.min(y,c)>H||Math.max(y,c)<0)continue
 if(name==='Diaphragm'){
 const pos=f.at(((x+b)/2-ox)/scale,((y+c)/2-oy)/scale)
 if(-pos.y>11.95||pos.x>(v.id.endsWith('base')?2:v.id==='ruq'?-6.3:-3.3))continue
 }
 if(part.cortex){
 for(let i=Math.max(0,Math.ceil(Math.min(x,b)));i<Math.min(W,Math.max(x,b));i++)
 boneTop[i]=Math.min(boneTop[i],y+(c-y)*(i-x)/(b-x))
 }
 if(name==='Pleural line'){
 for(let i=Math.max(0,Math.ceil(Math.min(x,b)));i<Math.min(W,Math.max(x,b));i++)
 pleura[i]=Math.min(pleura[i],y+(c-y)*(i-x)/(b-x))
 }
 if(!solid){outline.moveTo(x,y);outline.lineTo(b,c)}
 if(inField(x,y)){win.push([x,y]);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
 if(c===y)continue
 for(let row=Math.max(0,Math.ceil(Math.min(y,c)-.5));row<Math.min(H,Math.max(y,c)-.5);row++)rows[row].push(x+(b-x)*(row+.5-y)/(c-y))
 }
 const index=regions.push({part,outline})
 function fill(l,r,y){
 if(!Number.isFinite(l+r)||r<=l)return
 if(name==='Renal sinus'){
 if(!renal[y])return
 l=Math.max(l,renal[y][0]+4);r=Math.min(r,renal[y][1]-4)
 if(r<=l)return
 }
 const a=Math.max(0,Math.ceil(l)),b=Math.min(W,Math.ceil(r))
 if(a>=b)return
 ctx.fillRect(l,y,r-l,1);owner.fill(index,y*W+a,y*W+b)
 if(solid){
 outline.moveTo(l,y);outline.lineTo(l,y+1);outline.moveTo(r,y);outline.lineTo(r,y+1)
 if(name.includes('kidney'))renal[y]=[l,r]
 }
 }
 ctx.fillStyle=gray(echo)
 for(let y=0;y<H;y++){
 const xs=rows[y];if(xs.length<2)continue
 xs.sort((a,b)=>a-b)
 if(solid)fill(xs[0],xs.at(-1),y)
 else if(name==='Diaphragm'){
 if(xs[1]-xs[0]<scale*1.2)fill(xs[0],xs[1],y)
 }else{
 if(part.heart){ctx.fillStyle=gray(11);fill(xs[0],xs.at(-1),y);ctx.fillStyle=gray(echo)}
 for(let j=1;j<xs.length;j+=2)fill(xs[j-1],xs[j],y)
 }
 }
 // At a venous opening a horizontal ray can miss the atrial wall.
 // A second pass along the beam keeps the blood pool continuous.
 if(part.heart){
 const columns=Array.from({length:W},()=>[])
 for(let j=0;j<lines.length;j+=4){
 const a=ox+lines[j]*scale,b=oy+lines[j+1]*scale,c=ox+lines[j+2]*scale,d=oy+lines[j+3]*scale
 for(let x=Math.max(0,Math.ceil(Math.min(a,c)-.5));x<Math.min(W,Math.max(a,c)-.5);x++)
 columns[x].push(b+(x+.5-a)*(d-b)/(c-a))
 }
 ctx.fillStyle=gray(11)
 for(let x=0;x<W;x++){
 const ys=columns[x]
 if(ys.length<4)continue
 ys.sort((a,b)=>a-b)
 for(let j=2;j<ys.length;j+=2){
 let start=-1
 const end=Math.min(H,Math.ceil(ys[j]-.5))
 for(let y=Math.max(0,Math.ceil(ys[j-1]-.5));y<=end;y++){
 if(y<end&&!owner[y*W+x]){if(start<0)start=y}
 else if(start>=0){
 if(y-start<scale&&owner[(start-1)*W+x]===index&&owner[y*W+x]===index)ctx.fillRect(x,start,1,y-start)
 start=-1
 }
 }
 }
 }
 }
 ctx.strokeStyle=gray(echo>200?249:part.lumen?125:echo<6?65:part.heart?134:solid?117:161)
 ctx.lineWidth=part.instrument?2.5:part.lumen?3.4:1.9
 if(name!=='Renal sinus')ctx.stroke(outline)
 if(part.shadow&&win.length)shadows.push([x0,x1,y0])
 if(name==='Pleural line'&&win.length)pleuraY=y0
 }
 if(v.id.endsWith('lung')&&pleuraY){
 for(let x=0;x<W;x++){
 const py=pleura[x]
 if(!Number.isFinite(py))continue
 ctx.fillStyle=gray(39);ctx.fillRect(x,py+9,1,H)
 for(let a=1;a<=2;a++){
 ctx.fillStyle=gray(114/a);ctx.fillRect(x,py+a*(py-oy),1,3)
 }
 }
 }
 for(const [x0,x1,y] of shadows){
 const shade=ctx.createLinearGradient(x0,0,x1,0)
 for(const [a,b] of [[0,.2],[.16,.88],[.53,.97],[.87,.85],[1,.2]])shade.addColorStop(a,'rgba(0,0,0,'+b+')')
 ctx.fillStyle=shade;ctx.fillRect(x0,y+7,x1-x0,H)
 for(let row=Math.ceil(y+7);row<H;row++)owner.fill(0,row*W+Math.floor(x0),row*W+Math.ceil(x1))
 }
 const im=ctx.getImageData(0,0,W,H),pixels=im.data
 const signal=flow(f,s)
 const fiberGain=Math.max(.15,1-Math.abs(s.rock||0)*.074-Math.abs(s.tilt)*.026)
 for(let k=0;k<random.length;k++){
 const x=k%W,y=k/W|0,i=k*4,a=pixels[i]
 if(a!==pixels[i+1])continue
 const j=(y>>(f.linear?1:2))*W+(x>>(f.probe==='phased'?3:2)),noise=random[k]*.63+random[j]*.91+random[((y>>2)*W+(x>>3)+350000)%random.length]*.68
 const fade=f.linear?Math.exp(-.32*Math.max(0,(y-oy)/scale-4)):1
 let val=Math.min(253,Math.max(0,a*(1+noise)*(1.09-.21*y/H)*fade))
 const region=regions[owner[k]-1]
 if(v.msk){
 if(y>boneTop[x]+5){pixels[i]=pixels[i+1]=pixels[i+2]=Math.max(1,10+noise*8);continue}
 if(region?.part.fiber){
 const axial=(v.id==='cuff')!==s.long
 const offset=Number.isFinite(boneTop[x])?y-boneTop[x]:y
 val*=fiberGain*(axial?.81+.31*Math.sin(offset*1.45):.96)
 }
 }
 if(region&&!region.part.ghost&&fade>.20&&inField(x,y)){
 if(!region.samples)region.samples=[]
 if(!(x%2)||region.part.instrument)region.samples.push(k)
 }
 pixels[i]=val*.988;pixels[i+1]=val;pixels[i+2]=val*1.04
 if((v.access||v.leg)&&s.color&&region?.part.lumen&&!(region.part.targetVein&&s.finding&&Math.abs(f.center.z+f.u.z*(x-ox)/scale+f.down.z*(y-oy)/scale)<1.46)&&a<35&&Math.abs(signal)>.08&&inField(x,y)){
 const toward=(signal>0)!==region.part.name.includes('vein')
 const red=toward!==!!s.invert
 const power=Math.min(250,82+230*Math.abs(signal)+noise*31)*fade
 pixels[i]=red?power:17;pixels[i+1]=power*(red?.22:.46);pixels[i+2]=red?20:power
 }
 }
 // Use a visible pixel of the actual tissue, even for crescents and cropped sections.
 for(const {part,outline,samples} of regions){
 if(!samples||samples.length<(part.instrument?2:25))continue
 const {name,color,instrument}=part
 visible.add(name)
 let mx=0,my=0
 for(const k of samples){mx+=k%W;my+=k/W|0}
 mx/=samples.length;my/=samples.length
 if(name==='Bladder wall'||part.shadow||part.cortex)my=oy
 if(part.lumen&&v.access&&!s.long&&s.stage)mx-=scale*.25
 if(name==='Pleural line')mx=ox+28
 if(s.long&&part.lumen)mx=ox+101
 if(v.id==='gsv'&&name==='Great saphenous vein')mx+=scale*.22
 if(s.long&&instrument)mx=ox
 if(name.includes('kidney'))my+=scale*1.3
 let best=Infinity,x,y
 for(const k of samples){
 const d=(k%W-mx)**2+((k/W|0)-my)**2
 if(d<best){best=d;x=k%W;y=k/W|0}
 }
 layers.push({instrument,name,color,outline,x,y})
 }
 if(v.cardiac){
 const points=[]
 for(const [name,x,d] of landmarks[v.id]){
 const [h,y,off]=target(f,x,d)
 if(Math.abs(off)>.55||!f.inside(h,y))continue
 const [px,py]=project([h,y]),tissue=regions[owner[Math.floor(py)*W+Math.floor(px)]-1]?.part
 if(!tissue?.heart&&tissue?.name!=='Aorta'&&name!=='Apex'&&!(name==='Desc. Ao'&&Math.abs(off)<.3))continue
 const outline=new Path2D()
 outline.arc(px,py,14,0,Math.PI*2)
 points.push({name,x:px,y:py,outline});visible.add(name)
 }
 layers.unshift(...points)
 }
 ctx.putImageData(im,0,0)
 ctx.save()
 for(const [l,r,y] of shadows){
 ctx.beginPath();ctx.rect(0,0,W,H);ctx.rect(l,y+7,r-l,H-y-7);ctx.clip('evenodd')
 }
 for(const item of layers)if(item.name===s.selected){
 ctx.lineWidth=4;ctx.strokeStyle='#ffd28b';ctx.stroke(item.outline)
 }
 ctx.restore();ctx.restore()
 const dot=f.linear?ox-f.span*scale:f.top?ox-f.face*scale:ox-20
 ctx.fillStyle='#66e8d0';ctx.beginPath();ctx.arc(dot,oy-f.top*scale-12,8,0,Math.PI*2);ctx.fill()
 const selected=layers.find(l=>l.name===s.selected)
 const priority=l=>v.leg&&l.name.includes('vein')?3:['Tear gap','Thrombus','Empty groove','Joint fluid','Sheath fluid','Bursal fluid'].includes(l.name)?2:l.name==='Skin'?0:1
 const labels=[...layers].sort((a,b)=>Number(b===selected)-Number(a===selected)||priority(b)-priority(a)||Number(!!b.instrument)-Number(!!a.instrument)||Number(b.name.includes('fluid'))-Number(a.name.includes('fluid')))
 const used=[[],[]],named=new Set()
 for(const l of labels){
 if(named.has(l.name))continue
 if(l!==selected&&!s.labels||l!==selected&&used.flat().length>(v.cardiac?8:v.id==='pelvis'?7:5))continue
 if(v.cardiac&&l!==selected&&['Heart','Aorta','Superior vena cava','Inferior vena cava'].includes(l.name))continue
 const right=(l.x>ox+8||!!l.instrument)&&!(v.id==='cardiac'&&l.name==='RV'),bank=used[+right];let y=Math.max(47,Math.min(l.y,550))
 for(let n=0;n<30&&bank.some(k=>Math.abs(k-y)<42);n++)y=Math.min(552,Math.max(48,l.y+Math.ceil((n+1)/2)*44*(n%2?1:-1)))
 if(bank.some(k=>Math.abs(k-y)<40))continue
 bank.push(y);named.add(l.name)
 const x=right?835:5,c=l===selected?'#ffcc7b':'#c9e6eb'
 const label=l.name.replace('Common femoral vein','CFV').replace('Common femoral artery','CFA').replace('Great saphenous vein','GSV').replace('Hepatorenal fluid','Free fluid').replace('Pericardial fluid','Effusion').replace('Perisplenic fluid','Free fluid').replace('Great saphenous vein','GSV').replace('Pectoralis major','Pec major').replace('Brachial plexus','Plexus').replace('Common carotid','Carotid').replace('Superior vena cava','SVC').replace('Inferior vena cava','IVC').replace('Common femoral ','Femoral ').replace('Sternocleidomastoid','SCM').replace('Internal jugular vein','IJ vein')
 ctx.font=canvas.clientWidth<460?'500 30px Plex, sans-serif':'500 22px Plex, sans-serif';const width=ctx.measureText(label).width+18
 ctx.strokeStyle=c;ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(x+(right?-1:1)*width*.62,y);ctx.stroke()
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(l.x,l.y,4,0,Math.PI*2);ctx.fill()
 ctx.fillStyle='#07141dea';ctx.fillRect(right?x-width:x,y-17,width,34);ctx.textAlign=right?'right':'left';ctx.fillStyle=c;ctx.fillText(label,x+(right?-9:9),y+7)
 }
 const snapshot=pleuraY?ctx.getImageData(0,0,W,H):null
 const open=(x,y)=>Number.isFinite(y)&&inField(x,y)&&!shadows.some(([l,r,d])=>x>=l&&x<=r&&y>d)
 function move(t){
 if(!snapshot||s.positive)return
 ctx.putImageData(snapshot,0,0)
 const breath=Math.sin(t*.003),motion=13*breath
 const edge=s.lung==='point'?ox+breath*scale*.67:-1
 for(let i=0;i<82;i++){
 const x=Math.round(ox+(i-41)*scale*.076+motion),y=pleura[x]
 if(x<edge||!open(x,y+6)||!open(x+8,y+6))continue
 ctx.fillStyle='rgba(246,246,246,'+(.25+.65*Math.abs(random[50*i])*2)+')'
 ctx.fillRect(x,y+4+random[200*i]*6,3+5*random[i]+2,3)
 }
 if(s.lung==='b'){
 const x=Math.round(ox+motion),py=pleura[x]
 if(!open(x,py+5))return
 for(let y=Math.ceil(py+5);y<H&&open(x,y);y++){
 const r=4+(y-py)*.054
 const g=ctx.createLinearGradient(x-r,y,x+r,y)
 g.addColorStop(0,'#ccc0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#ccc0')
 ctx.fillStyle=g;ctx.fillRect(x-r,y,r*2,1)
 }
 }
 }
 move(0)
 return {visible,tipSeen(x,d){
 if(!f.inside(x,d))return false
 const [px,py]=project([x,d])
 return !shadows.some(([l,r,y])=>px>=l&&px<=r&&py>y+7)
 },animate(t){
 if(!s.freeze)move(t)
 }}
}
