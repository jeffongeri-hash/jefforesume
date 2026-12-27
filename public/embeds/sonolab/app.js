import {exercises} from './practice.js'
import {echoStudy,studyLesson} from './echo-lab.js'
let stopStudy
import {placement,practice,directions,feedback,diagram} from './coach.js'
import {landmarks,terms,target,flow} from './landmarks.js'
import {travel} from './model.js'
import {comparison,allCredits} from './compare.js'
import {probes,preset,defaultDepth,orientation,ticks} from './imaging.js'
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
 for(const [label] of landmarks[v.id]||[])keys.set(label,'#70d7cc')
 $('key').replaceChildren(...Array.from(keys,([name,color])=>{
 const b=button(terms[name]||name,s.selected===name,()=>choose(name)),i=document.createElement('i');i.style.background=color;b.setAttribute('aria-label','Highlight '+(terms[name]||name));b.prepend(i);return b
 }))
}
function announce(){
 let note=''
 if(terms[s.selected]&&scan.visible.has(s.selected))note=terms[s.selected]+' · Reference location on the static heart model.'
 else if(s.selected==='Lung surface')note='Air reflects the beam at the pleural interface. The lung surface is shown in the 3D model.'
 else if(s.selected&&!scan.visible.has(s.selected))note=s.selected+' is not resolved in this image. Check the plane, depth and acoustic shadows.'
 else if(s.positive&&!v.id.endsWith('lung')&&![...scan.visible].some(k=>k.includes('fluid')))note='Fluid is not visible here. Check depth, probe and scan plane.'
 const a=parts.instrument
 if(a){
 if(a.needle){
 const [tipX,tipD,off]=target(f,...a.tip),delta=Math.abs(off)
 const art=Math.hypot(a.artery,Math.max(0,a.ad-a.tip[1]))<a.rad+.047
 const status=art?'Arterial contact risk. Stop':a.tip[1]>a.d+a.R?'Beyond the posterior wall':a.tip[1]>=a.d-a.R?'Tip at venous lumen':'Superficial to vein'
 const seen=delta<.05&&scan.visible.has('Needle')&&scan.tipSeen(tipX,tipD)
 note+=(note?' · ':'')+(seen?'Tip intersects the simulated plane':scan.visible.has('Needle')?'Shaft only. Stop and reacquire the tip.':'Tip outside beam. Stop and realign.')+' · '+status+' in the 3D model.'
 }else note+=(note?' · ':'')+(s.stage===2?'Guidewire check · Confirm intravascular position in both axes before dilation.':'Catheter · Local segment only. Verify final tip location separately.')
 }
 $('feedback').textContent=s.blind?quiz.hint(v,s):feedback(v,s,scan,f)
 $('flowMap').hidden=!s.color
 if(s.color)$('flowMap').innerHTML='<i style="background:'+(s.invert?'#258bff':'#f34f39')+'"></i>Toward <i style="background:'+(s.invert?'#f34f39':'#258bff')+'"></i>Away · '+(Math.abs(flow(f,s))<.081?'Near perpendicular':'Simulated flow')
 $('notice').textContent=note
}
const syncClinical=comparison(dialog)
const quiz=exercises(openView)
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
 display()
 syncClinical(v,s)
 announce()
 $('labels').setAttribute('aria-pressed',s.labels);$('clip').setAttribute('aria-pressed',s.cut)
}
function slider(name,key,lo,hi,format,geo=false,ends){
 const l=document.createElement('label'),o=document.createElement('output'),input=document.createElement('input')
 input.type='range';input.min=lo;input.max=hi;input.value=s[key];input.setAttribute('aria-label',name)
 l.append(name,o,input)
 if(ends){
 l.title=({sweep:'Move across the footprint',slide:'Move along the footprint',tilt:'Pivot across the footprint',rock:'Pivot toward either end of the footprint',steer:'Angle the Doppler beam relative to the central ray'})[key]
 const span=document.createElement('span')
 span.innerHTML='<i>'+ends[0]+'</i><i>'+ends[1]+'</i>'
 l.append(span)
 input.setAttribute('aria-label',name+' from '+ends.join(' to '))
 }
 function update(){o.value=format(s[key]);input.setAttribute('aria-valuetext',o.value)}
 input.oninput=()=>{s[key]=+input.value;update();show(geo)}
 update();$('controls').append(l)
}
function center(extra={}){Object.assign(s,{tilt:0,rock:0,sweep:0,slide:0},extra)}
function controls(){
 $('placement').innerHTML=placement(v,s)
 if(v.leg||v.msk)$('locator').innerHTML=diagram(v,s)+'Starting footprint'
 $('practice').innerHTML=practice(v,s)
 const cues=$('cueButtons')
 cues.replaceChildren()
 function jump(label,changes){cues.append(button(label,false,()=>{
 center({probe:preset(v),depth:v.depth,selected:'',...changes})
 controls();show(true)
 }))}
 jump('Recenter probe',{})
 if(v.id==='ruq'){
 jump('Diaphragm',{slide:-90})
 jump('Morison’s',{slide:-6})
 jump('Liver tip',{slide:53})
 }
 if(v.id==='psax'){jump('Toward base',{sweep:58});jump('Papillary level',{});jump('Toward apex',{sweep:-50})}
 if(v.id==='transverse'||v.id==='pelvis')cues.append(button(v.id==='pelvis'?'Turn to transverse':'Turn to sagittal',false,()=>openView(v.id==='pelvis'?'transverse':'pelvis')))

 const c=$('controls');c.replaceChildren();$('mode').replaceChildren()
 function mode(label,on,fn){$('mode').append(button(label,on,()=>{fn();s.selected='';controls();show(true,true)}))}
 if(v.msk||v.leg){
 v.options.forEach((label,i)=>mode(label,i===s.finding,()=>{s.finding=i;s.pressure=0}))
 if(v.leg){
 for(const [label,value] of [['Compress',100],['Release',0]])cues.append(button(label,false,()=>{s.pressure=value;controls();show(true)}))
 const group=document.createElement('div');group.className='row'
 group.append(button('Color Doppler',s.color,()=>{s.color=!s.color;controls();show()}))
 if(s.color)group.append(button('Invert map',s.invert,()=>{s.invert=!s.invert;controls();show()}))
 c.append(group)
 slider('Compression','pressure',0,100,x=>x+'%',true)
 }else if(v.id!=='joint'){
 const cuff=v.id==='cuff'
 cues.append(button('Long axis',cuff?!s.long:s.long,()=>{s.long=!cuff;center();controls();show(true,true)}),button('Short axis',cuff?s.long:!s.long,()=>{s.long=cuff;center();controls();show(true,true)}))
 jump('Angle artifact',{rock:14})
 }
 }else if(v.access){
 mode('Short axis',!s.long,()=>{s.long=false;center()})
 mode('Long axis',s.long,()=>{s.long=true;center()})
 const group=document.createElement('div');group.className='row'
 const steps=['Survey','Needle','Guidewire','Catheter']
 steps.slice(0,v.group===1?2:4).forEach((t,i)=>group.append(button(t,s.stage===i,()=>{s.stage=i;s.pressure=0;s.color=false;center();s.progress=68;if(i>=2)s.overlap=0;s.selected='';controls();show(true)})))
 if(!s.stage){
 group.append(button('Color Doppler',s.color,()=>{s.color=!s.color;controls();show()}))
 if(s.color)group.append(button('Invert map',s.invert,()=>{s.invert=!s.invert;controls();show()}))
 }
 c.append(group)
 }else if(v.id.endsWith('lung')){
 for(const [id,label] of [['slide','Sliding'],['absent','Absent sliding'],['b','B-line'],['point','Lung point']])
 mode(label,s.lung===id,()=>{s.lung=id;s.positive=id==='absent'})
 }else if(!v.normalOnly){
 if(v.id==='pelvis'||v.id==='transverse'){
 mode('Prostate',!s.uterus,()=>{s.uterus=false})
 mode('Uterus',s.uterus,()=>{s.uterus=true})
 $('read').textContent=s.uterus?'Look behind the uterus in the rectouterine pouch and along both sides of the bladder. This example shows an anteverted uterus.':'Inspect the rectovesical recess behind the bladder and follow both lateral margins. The prostate lies below the bladder neck.'
 }
 mode('Normal',!s.positive,()=>{s.positive=false;s.tipOnly=false})
 mode(v.positive,s.positive&&!s.tipOnly,()=>{s.positive=true;s.tipOnly=false})
 if(v.id==='ruq')mode('Tip fluid only',!!s.tipOnly,()=>{s.positive=true;s.tipOnly=true})
 }
 const [across,along]=directions(v,s),[width,length]=travel(v,s)
 const cm=n=>x=>(x*n/100).toFixed(1)+' cm',deg=x=>x+'°'
 slider('Sweep','sweep',-100,100,cm(width),false,across)
 slider('Slide','slide',-100,100,cm(length),false,along)
 slider('Fan','tilt',-32,32,deg,false,across)
 slider('Rock','rock',-30,30,deg,false,along)
 if(s.color)slider('Steer','steer',-35,35,deg,false,s.long?along:across)
 if(v.access&&!s.stage)slider('Compression','pressure',0,100,x=>x+'%',true)
 if(v.group===2&&['ij','fem'].includes(v.id)&&s.stage<2)slider('Vessel overlap','overlap',0,100,x=>x===0?'Typical':x>60?'High':'Partial',true)
 if(v.access&&s.stage===1){
 slider('Needle position','progress',0,100,x=>x+'%',true)
 c.append(button('Find tip',false,()=>{center();s.sweep=s.long?0:Math.max(-100,Math.min(100,Math.round(parts.instrument.tip[2]*100/(v.depth*.80))));controls();show()}))
 }
 if(v.id.endsWith('lung')&&!s.positive)c.append(button(s.freeze?'Play motion':'Freeze',s.freeze,()=>{s.freeze=!s.freeze;controls();show()}))
}
for(const [key,p] of Object.entries(probes))$('probe').add(new Option(p.label,key))
function display(){
 const {probe,D,scale,oy}=f
 const names=orientation(v,s)
 ;['left','right','near','far'].forEach((id,i)=>$(id).textContent=names[i])
 $('probe').value=probe
 $('depth').value=D+' cm'
 $('less').disabled=D<=2
 $('more').disabled=D>=(f.linear?10:26)
 $('ruler').style.top=oy/6+'%'
 $('ruler').style.height=D*scale/6+'%'
 $('ruler').replaceChildren(...ticks(D).map(({n,label})=>{
 const el=document.createElement('span')
 el.style.top=n/D*100+'%'
 if(label)el.textContent=n
 return el
 }))
 const first=preset(v)===probe
 $('orientation').textContent=first?'Depth in cm · Teaching model':'Comparison · Default '+v.probe.toLowerCase()
 $('sub').textContent=(v.access?(s.long?'Long axis / in-plane':'Short axis / out-of-plane'):'Marker toward '+names[0].replace('Patient R','patient right').toLowerCase())+' · '+probes[probe].hint
 $('scan').setAttribute('aria-label','Simulated '+v.title+', '+probes[probe].label+', '+D+' centimetres. Screen left to right, '+names[0]+' to '+names[1]+'. Near to far, '+names[2]+' to '+names[3]+'.')
}
$('probe').onchange=e=>{s.probe=e.target.value;s.depth=defaultDepth(v,s.probe);show()}
$('less').onclick=()=>{s.depth--;show()}
$('more').onclick=()=>{s.depth++;show()}
function openView(id,write=true,review=null){
 const prior=(v?.id==='pelvis'||v?.id==='transverse')&&(id==='pelvis'||id==='transverse')&&id!==v.id?s:null
 v=Object.hasOwn(views,id)?views[id]:views.ruq
 stopStudy?.();stopStudy=null;cancelAnimationFrame(anim)
 document.body.classList.toggle('studying',!!v.study)
 $('study').hidden=!v.study;$('echo').hidden=!!v.study
 s={finding:0,slide:0,rock:0,lung:'slide',color:false,steer:20,invert:false,uterus:prior?.uterus??false,probe:preset(v),depth:v.depth,sweep:0,tilt:0,pressure:0,overlap:0,long:false,positive:prior?.positive??false,stage:0,progress:68,labels:true,cut:false,selected:'',freeze:matchMedia('(prefers-reduced-motion: reduce)').matches}
 if(review)Object.assign(s,review)
 quiz.enter(v,s,review)
 if(write&&location.hash!=='#'+v.id)history.pushState(null,'','#'+v.id)
 $('modules').replaceChildren(...modules.map((m,i)=>button(m,v.group===i,()=>openView(['ruq','piv','ij','cuff','cfv','ef'][i]))))
 $('echoTabs').replaceChildren(...(v.cardiac?Object.values(views).filter(w=>w.cardiac).map(w=>button(w.id==='cardiac'?'Subcostal':w.tab,w.id===v.id,()=>openView(w.id))):[]))
 if(v.cardiac)$('echoTabs').append(button('Echo lab →',false,()=>openView('ef')))
 if(v.study)$('echoTabs').append(button('← Cardiac anatomy',false,()=>openView('cardiac')))
 $('windows').replaceChildren(...Object.values(views).filter(w=>v.group===w.group&&w.group!==1&&!w.normalOnly).map(w=>button(w.tab,v.id===w.id||!!v.cardiac&&w.id==='cardiac',()=>openView(w.id))))
 $('windows').querySelector('[aria-pressed=true]')?.scrollIntoView({inline:'nearest',block:'nearest'})
 $('title').textContent=v.title
 if(!v.study&&!scene)$('stage').innerHTML='<div style="text-align:center">'+(maps[v.id]||diagram(v,s))+'<br>WebGL unavailable. Scan controls remain active.</div>'
 if(!v.study)$('locator').innerHTML=maps[v.id]?maps[v.id]+'Anterior view · Patient R / L':diagram(v,s)+'Starting footprint'
 for(const [k,val] of Object.entries({place:v.site,acquire:v.acquire,read:v.read,pitfall:v.pitfall,safety:safety[v.group]}))$(k).textContent=val
 if(window.parent!==window)window.parent.postMessage({type:'sonolab:view',view:v.id},location.origin)
 document.title=v.title+' · SonoLab'
 const accessSite={piv:'arm',ij:'neck',ax:'infraclav',fem:'femoral'}[v.id]
 $('accessAtlas').hidden=!accessSite
 if(accessSite)$('accessAtlas').href='/vascular-access-atlas?view=ultrasound&site='+accessSite
 document.getElementById('route').hidden=v.group!==2||!scene; if(v.group===2&&scene&&!routeView)routeView=course(); routeView?.(v.id)
 if(v.study){
 $('mode').replaceChildren()
 $('sub').textContent=v.site+' · Independent practice data and published patient scans'
 $('practice').innerHTML=studyLesson(v.id)
 $('notice').textContent=''
 syncClinical(v,s)
 stopStudy=echoStudy($('study'),v,key=>{s.reference=key;syncClinical(v,s)})
 return
 }
 $('study').replaceChildren()
 controls();show(true,true)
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
$('help').onclick=()=>dialog(`<h2>Explore a scan</h2><p>Shoulder and Leg veins use the same 3D scan controls. Echo lab pairs a clinical recording with independent examples. Its graphics and editable values do not measure the recording. Choose Compare scans to pair a published recording or figure with your simulation. Changing the window, finding, axis or procedure stage selects a suggested example. Use the clinical menu to explore alternatives. Clip offers playback and half speed. Still shows a selected frame. Use the corners icon to expand either panel.</p><p>Clinical examples come from different exams. Their scale, side, orientation and patient anatomy may differ. Match landmarks using the original markings. Only the simulation responds to probe, depth and positioning changes.</p><p>Choose a window, then drag the 3D anatomy. The camera moves independently of the beam. Pinch or scroll to zoom. Recenter restores the camera.</p><p>The turquoise plane shows the imaging field. Its dot corresponds to the left of the scan. Sweep moves across the footprint. Slide moves along it. Fan angles the beam across the footprint without moving the contact point. Rock angles it along the footprint. Each slider runs from the first named direction to the second. The diagrams show the starting position. Recenter probe restores the reference plane. Cardiac chamber callouts are registered only near that plane. Color Doppler models straight opposing flows and a steered central ray. It does not measure flow or speed. Cutaway removes the near half of the 3D model.</p><p>Use the probe menu to compare fields. Each probe starts at a suggested display depth. Use − and + to change the depth in centimetres along the center beam. The side ticks show simulated distances. The teal dot is the marker side, always on screen left here, including the abdominal cardiac preset. R and L refer to the patient. Head and feet follow the long body axis. Near and far labels describe the central beam before angling. The peripheral example shows a right arm with the palm up.</p><p>Select a structure to highlight its contour. Toggle the finding, then sweep until it disappears. A single slice can miss a fluid pocket.</p><p>In the access modules, compare survey, compression and needle views. Use Find tip to center the slice on the needle tip. The slider demonstrates errors as well as intended positions. Wire and catheter examples reset vessel overlap and show independent stages. They cannot confirm a prior step succeeded.</p><p>Depth and movement are illustrative. The grayscale texture is synthesized from anatomical sections. This model approximates probe shape, depth and relative resolution. Rib shadows are illustrated in the anterior lung and access examples. The abdominal windows assume an intercostal view. Aerated lung is omitted at the pleural bases. The lab omits many acoustic artifacts, soft tissues and anatomical variants. Never use its measurements to plan a procedure.</p>`)
$('sources').onclick=()=>dialog(`<h2>References & credits</h2><ul>
<li><a href="https://www.acep.org/sonoguide/basic/ultrasound-physics-and-technical-facts-for-the-beginner/">ACEP Sonoguide · Ultrasound physics and probes</a></li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3698891/">Singh · Shoulder ultrasound anatomy, technique and tears</a></li>
<li><a href="https://www.acep.org/sonoguide/basic/dvt">ACEP · DVT ultrasound</a></li>
<li><a href="https://thrombosiscanada.ca/hcp/practice/clinical_guides?guideID=90&amp;language=en-ca">Thrombosis Canada · Superficial venous thrombosis</a></li>
<li><a href="https://www.asecho.org/wp-content/uploads/2016/02/2015_ChamberQuantificationREV.pdf">ASE / EACVI · LV quantification and wall motion</a></li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8115410/">BSE · Aortic stenosis</a></li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8495880/">BSE · Mitral valve disease</a></li>
<li><a href="https://www.asecho.org/wp-content/uploads/2025/04/2017VavularRegurgitationGuideline.pdf">ASE · Native valve regurgitation</a></li>
<li><a href="https://www.acep.org/sonoguide/basic/cardiac">ACEP · Emergency echocardiography and orientation</a></li>
<li><a href="https://www.acep.org/sonoguide/basic/early-pregnancy">ACEP · Pelvic anatomy</a></li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8411676/">CICM · Lung ultrasound signs</a></li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8607315/">Color Doppler technique and waveforms</a></li>
<li><a href="https://www.acep.org/sonoguide/basic/lung">ACEP Sonoguide · Lung</a></li>
<li><a href="https://www.acep.org/sonoguide/basic/fast">ACEP Sonoguide · eFAST</a></li>
<li><a href="https://www.acep.org/sonoguide/procedures/vascular-access">ACEP Sonoguide · vascular access</a></li>
<li><a href="https://www.asecho.org/wp-content/uploads/2025/04/PIIS0894731724006321_VascCann_Feb25.pdf">ASE · Ultrasound-guided vascular cannulation, 2025</a></li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5572160/">Ultrasound-guided central venous catheter placement</a></li></ul>
<p>Interaction concept inspired by <a href="https://axialsprint.com/teaching/heart-3d">AxialSprint’s heart viewer</a>. Independently implemented for SonoLab.</p>
<p>Selected thoracic and abdominal models adapted from BodyParts3D © The Database Center for Life Science, via <a href="https://github.com/MervinR07/open-anatomy-3d">open-anatomy-3d</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Cropped, reoriented, smoothed and recolored. <a href="model-credits.txt">Full attribution</a>.</p>
<p>Shoulder, leg veins, access, lung surface and pelvic anatomy, renal sinus and fluid overlays are procedural schematics. The cardiac view is static. Depth marks are illustrative. Independent clinical validation is pending.</p><a href="three-license.txt">Three.js</a> · <a href="font-license.txt">IBM Plex Sans</a>${allCredits()}`)
async function init(){
 const res=await fetch('organs.bin');if(!res.ok)throw Error('Model download failed')
 decode(await res.arrayBuffer())
 try{scene=setup($('stage'),choose)}catch(e){$('stage').innerHTML='<div style="text-align:center">'+maps.ruq+'<br>WebGL unavailable. Scan controls remain active.</div>';$('clip').disabled=$('home').disabled=true}
 loaded=true;openView(location.hash.slice(1),false)
}
init().catch(e=>{$('notice').textContent='Unable to render this view. Reload to retry. '+e.message;console.error(e)})
