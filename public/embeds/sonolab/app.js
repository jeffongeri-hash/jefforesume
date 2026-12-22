import {course} from "./course.js"
let routeView
import {decode,build,frame,intersect} from './model.js'
import {setup} from './scene.js'
import {renderScan} from './scan.js'
import {views,modules,safety} from './views.js'
import maps from './maps.js'
const $=id=>document.getElementById(id)
let v,s,parts,f,sections,scene,scan,anim,loaded=false
function button(name,on,fn){
 const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',on);b.onclick=fn;return b
}
function choose(name){
 s.selected=s.selected===name?'':name
 show();legend()
}
function legend(){
 const keys=new Map()
 for(const p of parts)if(!p.ghost)keys.set(p.name,p.color)
 $('key').replaceChildren(...Array.from(keys,([name,color])=>{
 const b=button(name,s.selected===name,()=>choose(name)),i=document.createElement('i');i.style.background=color;b.setAttribute('aria-label','Highlight '+name);b.prepend(i);return b
 }))
}
function announce(){
 let note=''
 if(s.selected&&!scan.visible.has(s.selected))note=s.selected+' is outside the current slice. Sweep to find it.'
 else if(s.positive&&!v.id.endsWith('lung')&&![...scan.visible].some(k=>k.includes('fluid')))note='Fluid is outside this slice. Sweep back through the window.'
 const a=parts.instrument
 if(a){
 if(a.needle){
 const delta=s.long?Math.abs(f.center.x):Math.abs(a.tip[2]-f.center.z)
 const art=Math.hypot(a.artery,a.ad-a.tip[1])<a.rad
 const status=art?'Arterial contact risk':a.tip[1]>a.d+a.R?'Beyond the posterior wall':a.tip[1]>=a.d-a.R?'Tip at venous lumen':'Superficial to vein'
 const seen=delta<.05&&scan.visible.has('Needle')
 note+=(note?' · ':'')+(seen?'Tip intersects beam':scan.visible.has('Needle')?'Shaft only. Stop and reacquire the tip.':'Tip outside beam. Stop and realign.')+' · '+status+' in the 3D model.'
 }else note+=(note?' · ':'')+(s.stage===2?'Guidewire check · Confirm intravascular position in both axes before dilation.':'Catheter · Local segment only. Verify final tip location separately.')
 }
 $('notice').textContent=note
}
function show(rebuild=false,home=false){
 if(rebuild){
 if(!scene&&parts)parts.forEach(p=>p.g.dispose())
 parts=build(v,s);if(!scene)parts.forEach(p=>p.g.computeBoundingSphere());scene?.anatomy(parts,v,s)
 legend()
 }
 f=frame(v,s);sections=intersect(parts,f)
 scene?.plane(f,s,sections)
 if(home)scene?.home()
 scan=renderScan($('scan'),sections,f,v,s)
 announce()
 $('labels').setAttribute('aria-pressed',s.labels);$('clip').setAttribute('aria-pressed',s.cut)
}
function slider(name,key,lo,hi,format,geo=false){
 const l=document.createElement('label'),o=document.createElement('output'),input=document.createElement('input')
 input.type='range';input.min=lo;input.max=hi;input.value=s[key];input.setAttribute('aria-label',name)
 l.append(name,o,input)
 function update(){o.value=format(s[key]);input.setAttribute('aria-valuetext',o.value)}
 input.oninput=()=>{s[key]=+input.value;update();show(geo)}
 update();$('controls').append(l)
}
function controls(){
 const c=$('controls');c.replaceChildren();$('mode').replaceChildren()
 function mode(label,on,fn){$('mode').append(button(label,on,()=>{fn();s.selected='';controls();show(true,true)}))}
 if(v.access){
 mode('Short axis',!s.long,()=>{s.long=false;s.sweep=0})
 mode('Long axis',s.long,()=>{s.long=true;s.sweep=0})
 const group=document.createElement('div');group.className='row'
 const steps=['Survey','Needle','Guidewire','Catheter']
 steps.slice(0,v.group===1?2:4).forEach((t,i)=>group.append(button(t,s.stage===i,()=>{s.stage=i;s.pressure=0;s.sweep=0;s.progress=68;s.overlap=0;s.selected='';controls();show(true)})))
 c.append(group)
 }else{
 mode(v.id.endsWith('lung')?'Sliding':'Normal',!s.positive,()=>s.positive=false)
 mode(v.positive,s.positive,()=>s.positive=true)
 }
 const marker=s.long?(v.id==='ij'?'Cephalad':v.id==='ax'?'Lateral':'Distal'):v.marker
 $('orientation').textContent='Marker left · '+marker+' · '+v.depth+' cm*'
 $('sub').textContent=v.probe+' probe  ·  '+(v.access?(s.long?'Long axis / in-plane':'Short axis / out-of-plane'):'Marker toward '+v.marker.toLowerCase())
 slider(v.access?'Slide probe':'Sweep', 'sweep',-100,100,x=>!x?'Centered':(x>0?'+':'')+x+'%')
 if(!v.access)slider('Fan angle','tilt',-22,22,x=>x+'°')
 if(v.access&&!s.stage)slider('Compression','pressure',0,100,x=>x+'%',true)
 if(v.group===2&&['ij','fem'].includes(v.id)&&!s.stage)slider('Vessel overlap','overlap',0,100,x=>x===0?'Typical':x>60?'High':'Partial',true)
 if(v.access&&s.stage===1){
 slider('Needle position','progress',0,100,x=>x+'%',true)
 c.append(button('Find tip',false,()=>{s.sweep=s.long?0:Math.max(-100,Math.min(100,Math.round(parts.instrument.tip[2]*100/(v.depth*.74))));controls();show()}))
 }
 if(v.id.endsWith('lung')&&!s.positive)c.append(button(s.freeze?'Play sliding':'Freeze',s.freeze,()=>{s.freeze=!s.freeze;controls();show()}))
}
function openView(id,write=true){
 v=Object.hasOwn(views,id)?views[id]:views.ruq
 s={sweep:0,tilt:0,pressure:0,overlap:0,long:false,positive:false,stage:0,progress:68,labels:true,cut:false,selected:'',freeze:matchMedia('(prefers-reduced-motion: reduce)').matches}
 if(write&&location.hash!=='#'+v.id)history.pushState(null,'','#'+v.id)
 $('modules').replaceChildren(...modules.map((m,i)=>button(m,v.group===i,()=>openView(['ruq','piv','ij'][i]))))
 $('windows').replaceChildren(...Object.values(views).filter(w=>v.group===w.group&&w.group!==1).map(w=>button(w.tab,v.id===w.id,()=>openView(w.id))))
 $('windows').querySelector('[aria-pressed=true]')?.scrollIntoView({inline:'nearest',block:'nearest'})
 $('title').textContent=v.title
 if(!scene)$('stage').innerHTML='<div style="text-align:center">'+maps[v.id]+'<br>WebGL unavailable. Scan controls remain active.</div>'
 $('locator').innerHTML=maps[v.id]+'Anterior view · Patient R / L'
 for(const [k,val] of Object.entries({place:v.site,acquire:v.acquire,read:v.read,pitfall:v.pitfall,safety:safety[v.group]}))$(k).textContent=val
 if(window.parent!==window)window.parent.postMessage({type:'sonolab:view',view:v.id},location.origin)
 document.title=v.title+' · SonoLab'
 document.getElementById('route').hidden=v.group!==2||!scene; if(v.group===2&&scene&&!routeView)routeView=course(); routeView?.(v.id)
 controls();show(true,true);cancelAnimationFrame(anim)
 if(v.id.endsWith('lung')){
 const tick=t=>{scan.animate(t);anim=requestAnimationFrame(tick)}
 anim=requestAnimationFrame(tick)
 }
}
$('home').onclick=()=>scene?.home()
$('clip').onclick=()=>{s.cut=!s.cut;show()}
$('labels').onclick=()=>{s.labels=!s.labels;show()}
$('reset').onclick=()=>openView(v.id,false)
window.addEventListener('message',event=>{
 if(!loaded||event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='sonolab:select')return
 const id=event.data.view
 if(typeof id!=='string'||!Object.hasOwn(views,id)||id===v.id)return
 history.replaceState(null,'','#'+id)
 openView(id,false)
})
onpopstate=()=>{if(loaded)openView(location.hash.slice(1),false)}
document.querySelectorAll('.expand').forEach(b=>{
 b.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/></svg>'
 b.onclick=()=>{const panel=b.closest('section');panel.classList.toggle('full');b.setAttribute('aria-pressed',panel.classList.contains('full'))}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.full .expand')?.click()})
function dialog(html){$('info').querySelector('article').innerHTML=html;document.querySelectorAll('article a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});$('info').showModal()}
$('help').onclick=()=>dialog(`<h2>Explore a scan</h2><p>Choose a window, then drag the 3D anatomy. The camera moves independently of the beam. Pinch or scroll to zoom. Recenter restores the camera.</p><p>The turquoise plane shows the imaging field. Its dot corresponds to the left of the scan. Use Sweep to translate the probe and Fan angle to pivot the beam. Cutaway removes the near half of the 3D model.</p><p>Select a structure to highlight its contour. Toggle the finding, then sweep until it disappears. A single slice can miss a fluid pocket.</p><p>In the access modules, compare survey, compression and needle views. Use Find tip to center the slice on the needle tip. The slider demonstrates errors as well as intended positions. The wire and catheter are independent examples, not confirmation that a prior step succeeded.</p><p>* Depth and movement are illustrative. The grayscale texture is synthesized from anatomical sections. The lab omits many acoustic artifacts, soft tissues and anatomical variants. Never use its measurements to plan a procedure.</p>`)
$('sources').onclick=()=>dialog(`<h2>References & credits</h2><ul>
<li><a href="https://www.acep.org/sonoguide/basic/fast">ACEP Sonoguide · eFAST</a></li>
<li><a href="https://www.acep.org/sonoguide/procedures/vascular-access">ACEP Sonoguide · vascular access</a></li>
<li><a href="https://www.asecho.org/wp-content/uploads/2025/04/PIIS0894731724006321_VascCann_Feb25.pdf">ASE · Ultrasound-guided vascular cannulation, 2025</a></li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5572160/">Ultrasound-guided central venous catheter placement</a></li></ul>
<p>Interaction concept inspired by <a href="https://axialsprint.com/teaching/heart-3d">AxialSprint’s heart viewer</a>. Independently implemented for SonoLab.</p>
<p>Selected thoracic and abdominal models adapted from BodyParts3D © The Database Center for Life Science, via <a href="https://github.com/MervinR07/open-anatomy-3d">open-anatomy-3d</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Cropped, reoriented, smoothed and recolored. <a href="model-credits.txt">Full attribution</a>.</p>
<p>Access, lung surface and pelvic anatomy, renal sinus and fluid overlays are procedural schematics. The cardiac view is static. Depth marks are illustrative. Independent clinical validation is pending.</p><a href="three-license.txt">Three.js</a> · <a href="font-license.txt">IBM Plex Sans</a>`)
async function init(){
 const res=await fetch('organs.bin');if(!res.ok)throw Error('Model download failed')
 decode(await res.arrayBuffer())
 try{scene=setup($('stage'),choose)}catch(e){$('stage').innerHTML='<div style="text-align:center">'+maps.ruq+'<br>WebGL unavailable. Scan controls remain active.</div>';$('clip').disabled=$('home').disabled=true}
 loaded=true;openView(location.hash.slice(1),false)
}
init().catch(e=>{$('notice').textContent='Unable to render this view. Reload to retry. '+e.message;console.error(e)})
