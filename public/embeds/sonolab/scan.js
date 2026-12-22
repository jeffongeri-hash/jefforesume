const W=840,H=600,ox=420,oy=32,depth=530
const gray=n=>'rgb('+n+','+n+','+n+')'
const random=new Float32Array(W*H)
let seed=2543
for(let i=0;i<random.length;i++){seed=seed*16807%2147483647;random[i]=seed/2147483647-.5}
export function renderScan(canvas,sections,f,v,s){
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),scale=depth/f.D,half=f.span*scale
 const layers=[],shadows=[],visible=new Set()
 ctx.fillStyle='#04080c';ctx.fillRect(0,0,W,H)
 ctx.save();ctx.beginPath()
 if(f.linear)ctx.rect(ox-half,oy,2*half,depth)
 else{ctx.arc(ox,oy-54,depth+54,.83,Math.PI-.83);ctx.arc(ox,oy-54,65,Math.PI-.83,.83,true);ctx.closePath()}
 ctx.clip()
 ctx.fillStyle=gray(42);ctx.fillRect(0,0,W,H)
 for(let j=0;j<30;j++){
 ctx.beginPath();ctx.lineWidth=1.2+(j%4)*.65;ctx.strokeStyle=gray(j<5?94:53)
 for(let x=0;x<W;x+=4)ctx.lineTo(x,oy+6+18*j+6*Math.sin(x/71+j*.4)+4*Math.cos(x/28+.4*j))
 ctx.stroke()
 }
 
 let pleuraY=0
 const inField=(x,y)=>f.linear?Math.abs(x-ox)<half&&y>oy&&y<oy+depth:y>oy+6&&Math.abs(x-ox)<.91*(y-oy+54)&&Math.hypot(x-ox,y-oy+54)<depth+54
 for(const part of sections){
 const {lines,name,color,echo}=part
 if(!lines.length||part.ghost&&!v.linear||name==='Lung'&&!v.id.endsWith('base'))continue
 let x0=W,x1=0,y0=H,y1=0
 const rows=Array.from({length:H},()=>[]),outline=new Path2D(),win=[]
 for(let j=0;j<lines.length;j+=4){
 let x=ox+lines[j]*scale,y=oy+lines[j+1]*scale,b=ox+lines[j+2]*scale,c=oy+lines[j+3]*scale
 if(Math.min(y,c)>H||Math.max(y,c)<0)continue
 outline.moveTo(x,y);outline.lineTo(b,c)
 if(inField(x,y)){win.push([x,y]);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
 if(c===y)continue
 for(let row=Math.max(0,Math.ceil(Math.min(y,c)-.5));row<Math.min(H,Math.max(y,c)-.5);row++)rows[row].push(x+(b-x)*(row+.5-y)/(c-y))
 }
 ctx.fillStyle=gray(echo)
 for(let y=0;y<H;y++){
 const xs=rows[y];if(xs.length<2)continue
 xs.sort((a,b)=>a-b)
 if(name==='Liver'||name==='Spleen'||name.includes('kidney'))ctx.fillRect(xs[0],y,xs.at(-1)-xs[0],1)
 else for(let j=1;j<xs.length;j+=2)ctx.fillRect(xs[j-1],y,xs[j]-xs[j-1],1)
 if(part.heart&&xs.length>=4){ctx.fillStyle='#0a0a0a';for(let i=2;i<xs.length;i+=2)ctx.fillRect(xs[i-1],y,xs[i]-xs[i-1],1);ctx.fillStyle=gray(echo)}
 }
 ctx.strokeStyle=gray(echo>200?249:part.lumen?125:echo<6?65:part.heart?134:161);ctx.lineWidth=part.instrument?2.5:part.lumen?3.4:1.9;ctx.stroke(outline)
 if(!win.length||win.length<4&&!part.instrument)continue
 if(!v.linear&&x1-x0<21&&y1-y0<21)continue
 if(part.shadow)shadows.push([x0,x1,y0])
 if(name==='Pleural line')pleuraY=y0
 visible.add(name)
 if(part.ghost||part.slide&&s.selected!==name||layers.some(l=>l.name===name))continue
 let mx=(x0+x1)/2,my=(y0+y1)/2
 const closest=win.reduce((a,b)=>Math.hypot(a[0]-mx,a[1]-my)<Math.hypot(b[0]-mx,b[1]-my)?a:b)
 if(name==='Diaphragm'){
 const q=win.filter(([x,y])=>y>oy+scale*4&&y<oy+scale*10)
 ;[mx,my]=q.length?q.reduce((a,b)=>a[0]<b[0]?a:b):closest
 }
 if(name.includes('fluid')||part.instrument)[mx,my]=closest
 if(name==='Pleural line'){mx=ox+31;my=pleuraY}
 if(name==='Bladder wall'){[mx,my]=win.reduce((a,b)=>a[1]<b[1]?a:b)}
 if(name.includes('kidney')){[mx,my]=win.reduce((a,b)=>a[1]>b[1]?a:b);my-=12}
 if(name==='Renal sinus'){mx=x0+12}
 if(name==='Lung'){[mx,my]=win.reduce((a,b)=>a[0]<b[0]?a:b)}
 if(v.access&&s.long&&part.lumen)mx=ox+137
 if(part.instrument&&s.long){mx=Math.min(x1,420);my=y1}
 if(part.instrument&&!s.long){mx=(x0+x1)/2;my=(y0+y1)/2}
 layers.push({instrument:part.instrument,name,x:mx,y:my,outline,color})
 }
 if(v.id.endsWith('lung')&&pleuraY){
 ctx.fillStyle=gray(39);ctx.fillRect(0,pleuraY+7,W,H)
 for(let a=1;a<=2;a++){
 ctx.strokeStyle=gray(95/a);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,pleuraY+a*(pleuraY-oy));ctx.lineTo(W,pleuraY+a*(pleuraY-oy));ctx.stroke()
 }}
 for(const [x0,x1,y] of shadows){
 const shade=ctx.createLinearGradient(x0,0,x1,0)
 for(const [a,b] of [[0,.2],[.16,.88],[.53,.97],[.87,.85],[1,.2]])shade.addColorStop(a,'rgba(0,0,0,'+b+')')
 ctx.fillStyle=shade;ctx.fillRect(x0,y+7,x1-x0,H)
 }
 const im=ctx.getImageData(0,0,W,H),pixels=im.data
 for(let k=0;k<random.length;k++){
 const x=k%W,y=k/W|0,i=k*4,a=pixels[i]
 if(a!==pixels[i+1])continue
 const j=(y>>1)*W+(x>>2),noise=random[k]*.63+random[j]*.91+random[((y>>2)*W+(x>>3)+350000)%random.length]*.68
 const val=Math.min(253,Math.max(0,a*(1+noise)*(1.09-.21*y/H)))
 pixels[i]=val*.988;pixels[i+1]=val;pixels[i+2]=val*1.04
 }
 ctx.putImageData(im,0,0)
 for(const item of layers)if(item.name===s.selected){
 ctx.lineWidth=4;ctx.strokeStyle='#ffd28b';ctx.stroke(item.outline)
 }
 ctx.restore()
 ctx.fillStyle='#66e8d0';ctx.beginPath();ctx.arc(f.linear?ox-half:ox-58,16,7,0,Math.PI*2);ctx.fill()
 ctx.font='18px Plex, sans-serif';ctx.textAlign='left';ctx.fillStyle='#a5bec6'
 for(let j=0;j<=f.D;j+=f.D>8?2:1){const y=oy+j*scale;ctx.fillRect(789,y,10,1.8);ctx.fillText(j,804,y+6)}
 ctx.fillText('cm*',790,592)
 const selected=layers.find(l=>l.name===s.selected)
 const labels=[...layers].sort((a,b)=>Number(b===selected)-Number(a===selected)||Number(!!b.instrument)-Number(!!a.instrument)||Number(b.name.includes('fluid'))-Number(a.name.includes('fluid')))
 const used=[[],[]]
 for(const l of labels){
 if(l!==selected&&!s.labels||l!==selected&&used.flat().length>5)continue
 const right=(l.x>ox+8||l.name==='Needle'||l.name==='Catheter'||l.name==='Guidewire'),bank=used[+right];let y=Math.max(47,Math.min(l.y,550))
 for(let n=0;n<30&&bank.some(k=>Math.abs(k-y)<42);n++)y=Math.min(552,Math.max(48,l.y+Math.ceil((n+1)/2)*44*(n%2?1:-1)))
 if(bank.some(k=>Math.abs(k-y)<40))continue
 bank.push(y)
 const x=right?775:16,c=l===selected?'#ffcc7b':'#c9e6eb'
 const label=l.name.replace('Common carotid','Carotid').replace('Superior vena cava','SVC').replace('Inferior vena cava','IVC').replace('Common femoral ','Femoral ').replace('Sternocleidomastoid','SCM').replace('Internal jugular vein','IJ vein')
 ctx.font=canvas.clientWidth<460?'500 26px Plex, sans-serif':'500 22px Plex, sans-serif';const width=ctx.measureText(label).width+18
 ctx.strokeStyle=c;ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(x+(right?-1:1)*width*.62,y);ctx.stroke()
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(l.x,l.y,4,0,Math.PI*2);ctx.fill()
 ctx.fillStyle='#07141dea';ctx.fillRect(right?x-width:x,y-17,width,34);ctx.textAlign=right?'right':'left';ctx.fillStyle=c;ctx.fillText(label,x+(right?-9:9),y+7)
 }
 const snapshot=pleuraY?ctx.getImageData(0,0,W,H):null
 return {visible,animate(t){
 if(!snapshot||s.positive||s.freeze)return
 ctx.putImageData(snapshot,0,0)
 const motion=13*Math.sin(t*.003)
 for(let i=0;i<26;i++){
 const x=ox-106+i*8.2+motion
 ctx.fillStyle='rgba(246,246,246,'+(.25+.65*Math.abs(random[50*i])*2)+')'
 ctx.fillRect(x,pleuraY+4+random[200*i]*6,3+5*random[i]+2,3)
 }
 }}
}
