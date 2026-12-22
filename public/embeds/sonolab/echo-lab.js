// Teaching inputs are independent of the published ultrasound clips.
export function ef(edv,esv){
 if(![edv,esv].every(Number.isFinite)||edv<=0||esv<0||esv>edv)return null
 return {sv:edv-esv,percent:100*(edv-esv)/edv}
}
export function aortic(d,lv,av,v,mean){
 if(![d,lv,av,v,mean].every(x=>Number.isFinite(x)&&x>0)||mean>4*v*v)return null
 const ratio=lv/av,area=Math.PI*d*d/4*ratio
 return {area,ratio,peak:4*v*v}
}
const mint='#68ead1',amber='#ffc57f',dim='#8faebb'
const label=(x,y,t,color='#d7e6ee',size=14)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" text-anchor="middle">'+t+'</text>'
const line=(x,y,a,b,color=dim)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+color+'"/>'
const svg=(title,inner)=>'<svg role="img" aria-label="'+title+'" viewBox="0 0 460 240">'+inner+'</svg>'
function disks(edv,esv){
 const result=ef(edv,esv)
 if(!result)return svg('Invalid volumes',label(230,120,'Check both volumes',amber,18))
 // Normalize the ellipsoidal stacks to the larger cavity. Each slice height
 // and both diameters scale with the cube root of the volume ratio.
 function stack(x,vol,color){
 const k=Math.cbrt(vol/edv)
 let out=label(x,24,vol+' mL',color,19)
 for(let n=0;n<20;n++){
 const t=(n+.5)/20,w=k*66*Math.sqrt(1-(1-t)**2)*(1-.22*t**4)
 out+='<ellipse cx="'+x+'" cy="'+(193-(19-n)*7.4*k)+'" rx="'+w+'" ry="'+(k*8)+'" stroke="'+color+'" fill="#12313f" stroke-width="1.2"/>'
 }
 return out
 }
 return svg('Twenty illustrative disks at end diastole and end systole',stack(115,edv,mint)+stack(345,esv,amber)+label(115,227,'End diastole')+label(345,227,'End systole'))
}
const degrees=['Normal','Hypokinesis','Akinesis','Dyskinesis']
const explanations=[
 'Normal segments move inward and thicken in systole.',
 'The highlighted segment still thickens, but less than its neighbors.',
 'The highlighted segment shows little or no systolic thickening.',
 'The highlighted segment stretches or thins and moves outward in systole. Check timing and confirm in another view.'
]
export function segmentRadius(theta,phase,level){
 const t=Math.max(0,Math.min(1,(Math.cos(theta)-.54)/.40))
 const blend=t*t*(3-2*t)
 const inward=28*(1-blend)+[28,11,0,-15][level]*blend
 return [74-inward*phase,92-(11*(1-blend)+[11,4,0,-6][level]*blend)*phase]
}
function motion(phase,level){
 function arc(which,min,max,reverse=false){
 const coords=[]
 for(let i=0;i<=122;i++){
 const a=min+(max-min)*i/122,r=segmentRadius(a,phase,level)[which]
 coords.push((205+Math.cos(a)*r).toFixed(1)+','+(119+Math.sin(a)*r).toFixed(1))
 }
 return (reverse?coords.reverse():coords).join(' ')
 }
 const band=(min,max,c)=>'<polygon points="'+arc(1,min,max)+' '+arc(0,min,max,true)+'" fill="'+c+'" />'
 return svg('Schematic LV short-axis motion, highlighted region on right',
 band(-Math.PI,Math.PI,'#32777e')+band(-.65,.65,'#b98350')+
 '<circle cx="205" cy="119" r="74" stroke="#d5e4ef" fill="none" stroke-dasharray="4 5" opacity=".74"/>'+
 '<polyline points="'+arc(0,-Math.PI,Math.PI)+'" fill="none" stroke="'+mint+'" stroke-width="2.8"/>'+
 label(205,124,'LV',mint,18)+label(47,92,'Diastolic')+label(47,109,'border')+line(86,101,132,107)+
 label(391,97,'Watch this',amber)+label(391,114,'segment',amber)+line(340,119,305,119,amber)+
 label(230,233,phase<.05?'End diastole':phase>.95?'End systole':'Compare wall thickness',dim))
}
function flowDiagram(index,phase){
 const mitral=!index,active=mitral?phase:1-phase,from=mitral?'LV':'Aorta',to=mitral?'LA':'LV outflow tract'
 const jet=active?'<path d="M230 122Q244 163 283 187Q240 205 206 190Z" fill="#e8ab68" opacity=".78"/><path d="M230 126L246 171l-6 -5m6 5l4 -9" stroke="white" fill="none" stroke-width="3"/>':''
 const leaflet=active?'M137 120Q179 105 226 122 M323 120Q277 105 234 122':'M137 120Q170 117 194 75 M323 120Q290 117 266 75'
 return svg('Flow diagram, independent of the ultrasound color scale',
 '<rect x="137" y="24" width="186" height="190" rx="56" stroke="#467081" stroke-width="8" fill="#142a38"/>'+
 '<path d="'+leaflet+'" stroke="#dbedef" stroke-width="6" stroke-linecap="round" fill="none"/>'+jet+
 label(230,56,from,mint,18)+label(230,233,to,mint,16)+label(68,117,mitral?'Mitral':'Aortic')+label(68,135,'valve')+line(95,122,130,122)+label(393,114,active?'Backflow':'Forward',active?amber:mint)+label(393,132,active?'phase':'phase',dim))
}
const fields=(data)=>'<div class="measure">'+data.map(([id,title,value,step])=>'<label>'+title+'<input id="'+id+'" type="number" min="0" step="'+step+'" inputmode="decimal" value="'+value+'"></label>').join('')+'</div>'
const messages={
 ef:['Estimate first','Compare global LV cavity reduction and myocardial thickening in PLAX, PSAX and apical views. Use broad categories when the borders are poor.','Trace in two planes','Use nonforeshortened A4C and A2C views from the same study. Trace the endocardium at the largest and smallest cavity frames, annulus to apex and back. Exclude papillary muscles from the cavity.','Calculate and check','The machine sums elliptical disks for the end-diastolic volume (EDV) and end-systolic volume (ESV). EF = (EDV − ESV) ÷ EDV × 100. Stroke volume by this method includes regurgitant volume. These clips are separate examples.'],
 motion:['Anchor the cycle','At midpapillary PSAX identify the round LV. Review several beats and use aortic opening and closure in long axis to check systolic timing.','Track thickening','Compare each segment with its neighbors. Watch both borders. Whole-heart translation can mimic abnormal inward motion. Sweep from base through apex.','Confirm the finding','Recheck in an apical or other orthogonal view. A regional abnormality can be chronic or related to conduction or loading. Interpret with ECG, symptoms, biomarkers and prior studies.'],
 stenosis:['Screen at bedside','In PLAX look for thickened or calcified aortic cusps with reduced systolic opening. Rotate to short axis at the valve. The mitral valve opens in diastole.','Acquire Doppler correctly','Measure left ventricular outflow tract (LVOT) diameter in systolic PLAX. Sample pulsed-wave Doppler before acceleration. Use continuous-wave (CW) Doppler through the valve in multiple aligned windows. Trace the highest valid envelope.','Integrate the findings','Severe high-gradient AS typically has Vmax ≥4 m/s, mean gradient ≥40 mmHg and valve area ≤1.0 cm². Low flow, measurement error and discordant values require formal assessment.'],
 regurg:['Localize the orifice','Set a small color region over the valve and receiving chamber. Check gain and scale. Confirm the jet starts at the valve. Color alone does not specify the lesion.','Check timing','Mitral regurgitation enters the LA during systole. Aortic regurgitation returns to the LV outflow tract in diastole. Compare valve opening and closing at half speed.','Look beyond jet area','Review leaflet anatomy, chamber response, vena contracta, spectral Doppler and flow reversal where appropriate. Acute severe leaks may have normal chamber size. Request comprehensive echo.']
}
export function studyLesson(id){
 const t=messages[id]
 return '<h2>Bedside approach</h2><div>'+[0,2,4].map(i=>'<div><b>'+(1+i/2)+' · '+t[i]+'</b><p>'+t[i+1]+'</p></div>').join('')+'</div>'
}
export function echoStudy(host,v,pick){
 const id=v.id
 let frame=0,disposed=false
 host.innerHTML='<div class="panelhead"><b>'+({ef:'Biplane Simpson method',motion:'Wall thickening',stenosis:'Valve assessment',regurg:'Flow and timing'})[id]+'</b><small>TEACHING MODEL</small></div><div class="studyInner"><div id="studyButtons" class="row"></div><div id="visual"></div><div id="inputs"></div><div id="outcome" aria-live="polite"></div><p id="explain"></p></div>'
 const el=key=>host.querySelector('#'+key),num=key=>el(key).valueAsNumber
 const visual=el('visual'),inputs=el('inputs'),out=el('outcome'),note=el('explain')
 function choices(parent,items,fn){
 const buttons=items.map((title,i)=>{
 const b=document.createElement('button')
 b.textContent=title;b.setAttribute('aria-pressed',i===0)
 b.onclick=()=>{buttons.forEach(a=>a.setAttribute('aria-pressed',a===b));fn(i)}
 parent.append(b)
 return b
 })
 return buttons
 }
 const menu=el('studyButtons')
 if(id==='ef'){
 inputs.innerHTML=fields([['edv','End diastole · mL',120,1],['esv','End systole · mL',48,1]])
 function update(){
 const d=num('edv'),e=num('esv'),r=ef(d,e)
 visual.innerHTML=disks(d,e)
 out.textContent=r?'EF '+r.percent.toFixed(1)+'%  ·  Stroke volume '+Number(r.sv.toFixed(2))+' mL':'Enter EDV above zero and ESV between zero and EDV.'
 note.textContent=r?'('+d+' − '+e+') ÷ '+d+' × 100. Edit the practice volumes. The stacks illustrate relative volume, independent of the clip.':''
 }
 const presets=[[120,48,'a4c'],[160,112,'low-apex'],[90,18,'hyper-lv']]
 const btn=choices(menu,['60% example','30% example','80% example'],i=>{
 const [d,e,c]=presets[i];el('edv').value=d;el('esv').value=e;pick(c);update()
 })
 inputs.oninput=()=>{btn.forEach(b=>b.setAttribute('aria-pressed',false));update()}
 update()
 }else if(id==='motion'){
 let level=0,phase=100
 inputs.innerHTML='<div class="row"><button id="playBeat">Play cycle</button><label>Diastole → Systole<input type="range" min="0" max="100" value="100" id="phase"></label></div>'
 function paint(){visual.innerHTML=motion(phase/100,level)}
 const stop=()=>{cancelAnimationFrame(frame);frame=0;el('playBeat').textContent='Play cycle'}
 function change(i){
 level=i;out.textContent=degrees[i];note.textContent=explanations[i]+' The diagram focuses on one segment. The clip may show a different pattern.';paint()
 }
 choices(menu,degrees,i=>{change(i);pick(['psax','rwma','low-short','septal-dysk'][i]);if(i===2)note.textContent+=' The comparison clip shows global dysfunction, not a confirmed akinetic segment.'})
 el('phase').oninput=()=>{stop();phase=num('phase');paint()}
 el('playBeat').onclick=()=>{
 if(frame){stop();return}
 el('playBeat').textContent='Pause'
 const t0=performance.now()
 function animate(t){
 if(disposed)return
 phase=Math.round(50-50*Math.cos((t-t0)*Math.PI/1050));el('phase').value=phase;paint();frame=requestAnimationFrame(animate)
 }
 frame=requestAnimationFrame(animate)
 }
 change(0)
 }else if(id==='stenosis'){
 function calculator(i){
 const mitral=i===2
 visual.innerHTML=''
 inputs.innerHTML=mitral?fields([['pht','Pressure half-time · ms',220,1]]):fields([['diam','LVOT diameter · cm',2,.1],['lvot','LVOT VTI · cm',20,1],['av','Aortic VTI · cm',90,1],['vmax','Peak velocity · m/s',4.3,.1],['mean','Mean gradient · mmHg',45,1]])
 if(i===1){el('vmax').value=3.2;el('mean').value=25;el('lvot').value=14;el('av').value=60}
 function update(){
 if(mitral){
 const p=num('pht')
 out.textContent=Number.isFinite(p)&&p>0?'Estimated mitral area '+(220/p).toFixed(2)+' cm²':'Enter a positive pressure half-time.'
 note.textContent='For rheumatic mitral stenosis, area ≈ 220 ÷ pressure half-time. Look for diastolic doming. Check planimetry, mean transmitral gradient and heart rate. Altered compliance, aortic regurgitation and recent valvotomy can invalidate this estimate.'
 return
 }
 const d=num('diam'),lv=num('lvot'),av=num('av'),v=num('vmax'),m=num('mean'),r=aortic(d,lv,av,v,m)
 out.textContent=r?'AVA '+r.area.toFixed(2)+' cm²  ·  DVI '+r.ratio.toFixed(2)+'  ·  Peak ΔP '+r.peak.toFixed(1)+' mmHg':'Check positive inputs. Mean gradient cannot exceed the calculated peak in this example.'
 note.textContent='AVA = π × (diameter ÷ 2)² × LVOT VTI ÷ aortic VTI. VTI means velocity–time integral. DVI is the ratio of these integrals. 4 × Vmax² estimates peak gradient when upstream velocity is negligible. Mean gradient comes from the CW trace.'
 const hits=r?[r.area<=1,v>=4,m>=40].filter(Boolean).length:0
 visual.textContent=!r?'':hits===3?'Concordant high-gradient example':hits?'Discordant criteria · Check flow and measurements':'Review morphology, flow and study quality'
 }
 inputs.oninput=update;update()
 }
 choices(menu,['Aortic','Discordant AS','Mitral'],i=>{calculator(i);pick(['stenosis-long','stenosis-short','mitral-narrow'][i])})
 calculator(0)
 }else{
 let lesion=0,phase=1
 const timing=document.createElement('div');timing.className='row';inputs.append(timing)
 function update(){
 visual.innerHTML=flowDiagram(lesion,phase)
 const leak=lesion?!phase:phase
 out.textContent=leak?(lesion?'Diastolic leak · Aorta → LV':'Systolic leak · LV → LA'):(lesion?'Systolic ejection · LV → Aorta':'Diastolic filling · LA → LV')
 note.textContent='Amber marks reverse flow in this diagram. On a scanner the color map shows motion relative to the beam. Pause the recording and identify valve timing independently.'
 }
 const buttons=choices(timing,['Systole','Diastole'],i=>{phase=1-i;update()})
 choices(menu,['Mitral leak','Aortic leak'],i=>{lesion=i;buttons[i].click();pick(i?'aortic-leak':'mitral-leak')})
 update()
 }
 return ()=>{disposed=true;cancelAnimationFrame(frame)}
}
