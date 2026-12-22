import {startMap,extraPractice,extraFeedback} from './coaching-plus.js'
import {orientation,preset} from './imaging.js'
import {flow} from './landmarks.js'
const starts={
 ruq:['Right midaxillary line','Start near the xiphoid level around the 8th–11th spaces. Set the probe between ribs, then fan posteriorly until the kidney appears.','Follow the bright diaphragm down to the liver–kidney interface and past the lower liver tip.'],
 luq:['Left posterior axillary line','Move higher and farther back than on the right. Use a rib space beside the spleen and aim across the body.','Find the diaphragm first. Sweep the entire splenic surface, including the lower tip.'],
 cardiac:['Just below the xiphoid','Keep the probe almost flat to the abdomen. Use liver as a window, then direct the beam up toward the left shoulder.','Look for liver, near RV, ventricular septum and LV. Trace the pericardium around the heart.'],
 plax:['Left sternal edge · 3rd–4th space','Try one rib space at a time. Align the beam with the long axis running from the left hip toward the right shoulder.','Look for near RV, septum and LV. Follow the outflow to the aortic root and find the deeper LA.'],
 psax:['Same spot as PLAX','Keep contact and rotate 90° clockwise from PLAX. Fan from the base toward the apex.','At the papillary level, look for a complete LV ring with a thinner RV crescent near the probe.'],
 a4c:['Left apical impulse','Start near the fifth interspace at the midclavicular line. Aim toward the right shoulder. Try a more lateral space if the apex looks rounded.','Center the apex and upright septum. Find both ventricles above the atria, then compare the valve planes.'],
 pelvis:['Midline above the pubic bone','Stay just above the symphysis. Aim behind it toward the sacrum. Fan from patient right to left through the bladder.','Find the bright back wall. Inspect the recess behind the uterus or between bladder and rectum.'],
 transverse:['Midline above the pubic bone','Turn the footprint across the abdomen. Angle behind the symphysis, then sweep from the bladder dome to the base.','Keep the bladder centered. Inspect both lateral margins and the tissues beyond its far wall.'],
 piv:['Right medial upper arm','Support the arm palm up. Begin in short axis with light contact over the medial arm, then trace the vein proximally.','Locate the basilic vein, deeper brachial artery and nearby median nerve.'],
 ij:['Right neck · Between the SCM heads','Start just above the clavicle with minimal pressure and little head rotation. Sweep along the neck before choosing a window.','Identify the carotid and IJ together. Look for overlap as the level changes. SCM means sternocleidomastoid.'],
 ax:['Below the right clavicle','Start lateral to the first rib. Sweep medially from the axilla toward the clavicle. Keep the pleural boundary in view.','Trace the vein, then locate the artery, first rib and deeper pleura before assessing any path.'],
 fem:['Right groin · Below the ligament','Locate the line from the anterior superior iliac spine to the pubic tubercle. Start just below that line in short axis.','Trace the common femoral artery and vein. Check for branches and overlap. The skin fold can mislead.']
}
for(const side of ['r','l']){
 const name=side==='r'?'Right':'Left'
 starts[side+'base']=[name+' lateral chest','Slide upward from the '+(side==='r'?'liver':'spleen')+' window until the diaphragm crosses the field. Fan posteriorly.','Follow the diaphragm to separate the thoracic space on screen left from the abdomen.']
 starts[side+'lung']=[name+' anterior chest · Supine','Start high near the midclavicular line, spanning two ribs. Sample lower spaces, then move laterally. Repeat on the opposite chest.','Find two dark rib shadows and the bright pleural line just deep to the ribs. Watch this line through several breaths.']
}
export function directions(v,s){
 if(v.leg||v.msk)return s.long?[v.axis,v.cross]:[v.cross,v.axis]
 const [a,b]=orientation(v,s)
 let across=['Back','Front']
 if(['luq','lbase'].includes(v.id))across.reverse()
 if(v.id==='pelvis')across=['Right','Left']
 if(v.id==='transverse')across=['Head','Feet']
 if(v.id.endsWith('lung'))across=['Medial','Lateral']
 if(v.cardiac)across=({psax:['Apex','Base'],plax:['R hip','L shoulder'],cardiac:['Inferior','Superior'],a4c:['Posterior','Anterior']})[v.id]
 if(v.access)across=s.long?orientation(v,{long:false}).slice(0,2):orientation(v,{long:true}).slice(0,2)
 return [across,[a,b]]
}
const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>'
const path=d=>'<path d="'+d+'"/>'
const guide=d=>'<path d="'+d+'" stroke="#95b6c8" stroke-width="1" stroke-dasharray="3 3"/>'
export function diagram(v,s){
 if(v.leg||v.msk)return startMap(v,s)
 const id=v.id,R=id[0]==='r',pel=id==='pelvis'||id==='transverse',flank=['ruq','luq','rbase','lbase'].includes(id)
 let art='',labels='',x=110,y=67,a=90
 if(flank){
 const mid=R?107:134
 art=path('M56 6 Q42 56 59 115 M164 6 Q177 56 165 115')
 for(let j=0;j<6;j++)art+=path('M52 '+(19+j*14)+' Q98 '+(42+j*14)+' 167 '+(9+j*14))
 art+=guide('M'+mid+' 14v97')
 x=mid;y=id.endsWith('base')?43:74
 labels=txt(24,60,'Front')+txt(192,60,'Back')+txt(mid,12,R?'Midaxillary':'Posterior axillary')+txt(110,125,'Feet')
 }else if(pel){
 art=path('M48 20 Q79 38 67 69 Q77 90 106 100 L114 100 Q145 90 153 69 Q141 38 172 20 M101 94h18v11h-18z M107 19q3 6 6 0')+guide('M110 24v68')
 x=110;y=76;a=id==='pelvis'?90:0
 labels=txt(110,12,'Umbilicus')+txt(110,121,'Pubic symphysis')+txt(40,64,'R')+txt(180,64,'L')
 }else if(id==='ij'){
 art=path('M78 6L62 83 L106 100 L157 83 L142 6 M79 7L80 87 M79 7L103 94 M141 7L140 87 M141 7L117 94 M39 78L105 100L115 100L181 78')
 for(let i=0;i<7;i++)art+=path('M105 '+(16+i*9)+'h10')
 x=87;y=71;a=s.long?90:0;labels=txt(38,44,'R · SCM')+txt(111,119,'Clavicles')+txt(165,44,'L')
 }else if(id==='piv'){
 art=path('M73 12Q59 15 65 60L74 110 M139 12Q152 21 134 71L127 111 M78 99Q98 89 126 99')+guide('M123 14Q124 57 113 101')
 x=120;y=54;a=s.long?-90:0;labels=txt(104,12,'Shoulder')+txt(104,122,'Elbow')+txt(174,54,'Medial')+txt(31,54,'Lateral')
 }else if(id==='fem'){
 art=path('M51 22 Q40 49 54 118 M137 118L142 82L163 72 M55 30L153 72 M50 30h9 M149 72h9')+guide('M89 30L82 114 M111 45L106 114')
 x=100;y=74;a=s.long?-90:0;labels=txt(53,19,'Iliac spine')+txt(181,90,'Pubis')+txt(142,42,'Ligament')+txt(90,124,'Thigh')
 }else{
 art=path('M105 21H115V83L110 91L105 83Z M106 20Q76 5 42 18 M114 20Q144 5 178 18')
 for(let j=0;j<6;j++)art+=path('M104 '+(29+j*10)+'Q53 '+(18+j*10)+' 42 '+(39+j*12)+' M116 '+(29+j*10)+'Q167 '+(18+j*10)+' 178 '+(39+j*12))
 art+=path('M110 87L61 116 M110 87L159 116')+guide('M74 20V100 M146 20V100')
 labels=txt(25,23,'R')+txt(194,23,'L')+txt(110,12,'Sternum')+txt(110,126,'Xiphoid')
 if(id==='cardiac'){x=110;y=99;a=0}
 else if(id==='plax'||id==='psax'){x=125;y=56;a=id==='plax'?-135:-45}
 else if(id==='a4c'){x=149;y=76;a=0}
 else if(id==='ax'){x=66;y=35;a=s.long?0:90}
 else{x=R?74:146;y=47;art+=guide('M'+x+' 48v39h'+(R?'-30':'30'))}
 }
 return '<svg viewBox="0 0 220 130" role="img" aria-label="'+starts[id][0]+' · Starting probe position, dot toward '+orientation(v,s)[0]+'"><g fill="none" stroke="#66899d" stroke-width="2.4" stroke-linejoin="round">'+art+'</g><g text-anchor="middle" font-size="12" fill="#d4e6ef">'+labels+'</g><g transform="translate('+x+' '+y+') rotate('+a+')"><circle r="19" fill="#56dfc52b"/><rect x="-16" y="-6" width="32" height="12" rx="5" fill="#0e3035" stroke="#62ead0" stroke-width="2"/><circle cx="-11" r="3.6" fill="#84ffe4"/></g></svg>'
}
export function placement(v,s){
 const [site,start,goal]=v.msk||v.leg?[v.site,v.acquire,v.read]:starts[v.id]
 return '<div class="map">'+diagram(v,s)+'</div><div><small>START HERE · DOT TO '+orientation(v,s)[0].toUpperCase()+'</small><h2>'+site+'</h2>'+start+'</div><div><small>FIND YOUR BEARINGS</small><br>'+goal+(v.cardiac?' <strong>Screen dot on left here. Check the preset on each machine.</strong>':'')+'</div>'
}
export function feedback(v,s,scan,f){
 const has=k=>scan.visible.has(k)
 if(f.probe!==preset(v)&&(!scan.visible.size||s.depth<v.depth*.7))return 'This probe may miss deep structures. Return to the '+v.probe.toLowerCase()+' probe and restore depth.'
 if(s.depth<v.depth*.64)return 'The far field is cropped. Increase depth until you can follow the far boundary.'
 if(v.leg||v.msk)return extraFeedback(v,s,scan)
 if(v.access){
 if(s.stage)return 'Check the plane in both axes. Rock changes the in-plane angle. Fanning can take the tip out of view.'
 if(s.color&&Math.abs(flow(f,s))<=.08)return 'The beam is nearly perpendicular to flow. Change steering or angulation. No color here does not establish occlusion.'
 if(s.pressure>65)return 'Release pressure and watch the lumen refill. A thrombosed vein may resist compression and an artery may compress in shock.'
 if(![...scan.visible].some(n=>n.includes('vein')))return 'Vein out of view. Reduce pressure, return to short axis and sweep back across the vessel.'
 if(s.long)return 'Trace both walls in long axis. Sweep across the vessel to see how an off-center slice changes its apparent diameter.'
 return 'Hide labels and compress gently. Release, then enable color and invert the map. Which lumen changed shape?'
 }
 if(v.id.endsWith('lung')){
 if(!has('Pleural line'))return 'Recenter between two ribs and make the beam more perpendicular to the chest.'
 if(s.freeze)return 'Motion is paused. Play before judging sliding.'
 if(s.lung==='point')return 'Watch the moving transition between still and sliding pleura through several breaths. Compare with the patient clip.'
 if(s.lung==='b')return 'Follow the vertical artifact from the pleural line to the bottom. It moves with sliding and interrupts the A-lines.'
 return s.positive?'Sliding is absent. Look for B-lines and lung pulse before searching laterally for a lung point.':'Watch the shimmering line between shadows. The repeated horizontal A-lines alone cannot distinguish air in the lung from pleural air.'
 }
 if(v.cardiac){
 if(!has('LV')||!has('RV'))return 'Outside the labeled reference slice. Reduce the fan angle and return the sweep toward center. '+starts[v.id][2]
 return starts[v.id][2]+' Tap a structure below to isolate it.'
 }
 if(v.id==='pelvis'||v.id==='transverse'){
 if(!has('Bladder lumen'))return 'Return toward the suprapubic midline, just above the symphysis. Angle behind the bone.'
 return s.uterus?'Trace bladder → uterus → posterior cul-de-sac → rectum. Sweep back through midline if the uterus disappears.':'Trace the far bladder wall toward the rectum. Look outside the bladder, including both lateral margins.'
 }
 if(v.id.endsWith('base'))return has('Diaphragm')?'Trace the bright curve. Thorax is toward the head. Compare both sides of the diaphragm.':'Recenter, then sweep slowly back toward the abdominal organ to recover the diaphragm.'
 const right=v.id==='ruq',organ=right?'Liver':'Spleen',kidney=right?'Right kidney':'Left kidney'
 if(!has(organ))return 'Recover the '+organ.toLowerCase()+' first. Reduce both angles and try an adjacent interspace.'
 if(!has(kidney))return right?'Liver only. Fan '+(s.sweep+3*s.tilt>0?'posteriorly':'anteriorly toward center')+' in small increments. Recenter if you overshoot.':'Follow the spleen posteriorly and caudally toward the left kidney. Check above the spleen too.'
 if(s.tipOnly&&has('Tip fluid'))return 'A small collection hugs the inferior liver tip. Morison’s pouch can look clear. Fan through the tip until the pocket disappears, then find it again.'
 if(right&&s.slide<-45)return 'Trace the diaphragm. Fluid on its liver side is abdominal. Compare with the Right base window.'
 if(right&&s.slide>30)return 'Follow the inferior liver edge into the paracolic gutter. Sweep through its full thickness.'
 return right?'Find the bright renal sinus. Trace the liver–kidney interface, then slide toward the feet until the liver tapers.':starts.luq[2]
}
export function practice(v,s){
 if(v.leg||v.msk)return extraPractice(v)
 let heading,steps
 if(v.access){
 heading='Artery or vein? Use several clues'
 steps=[
 ['1 · Compress and release','Start in short axis with light contact. Increase pressure gradually. A normal vein usually flattens and refills. An artery usually has thicker walls, pulsates and resists compression. In the neck use minimal pressure and avoid carotid compression.'],
 ['2 · Change the beam','Turn on color. Move steering through 0° with a centered beam, then invert the scale. Color encodes direction relative to the beam. Near 90° to flow, the signal may vanish. For slow flow, lower the velocity scale and wall filter, then adjust gain.'],
 ['3 · Resolve uncertainty','Trace the vessel in two planes. Sample pulsed-wave Doppler in the lumen. Arteries typically show sharp systolic peaks. Central veins often vary with breathing and can pulsate. Shock, thrombosis or transmitted pulsations can mislead. Stop if identity remains uncertain.']]
 }else if(v.id.endsWith('lung')){
 heading='Is there pneumothorax at this point?'
 steps=[
 ['1 · Find the sliding surface','Use B-mode first. Look between two rib shadows for the bright line just below the rib cortices. Hold still. True sliding, a true B-line or a lung pulse argues against pneumothorax only where that sign is seen.'],
 ['2 · Check for mimics','If sliding is absent, look for vertical B-lines and subtle cardiac-synchronous pleural motion. Consider apnea, mainstem intubation or adhesions. A-lines or a barcode pattern on M-mode alone cannot establish pneumothorax.'],
 ['3 · Look for a transition','If all three signs are absent, scan laterally for a respiratory transition between sliding and absent sliding. A true lung point strongly supports pneumothorax but can be absent with complete collapse. Never delay emergency treatment for suspected tension physiology.']]
 }else if(v.id==='ruq'||v.id==='luq'){
 const right=v.id==='ruq'
 heading=right?'Practice a complete RUQ sweep':'Where can fluid hide on the left?'
 steps=[
 ['1 · Recover the window',right?'Use liver as your window. If you see only liver, slide posteriorly. If ribs obscure the interface, shift one interspace or rotate slightly to fit between ribs.':'Start posterior and higher than the RUQ. Use the spleen to see the diaphragm and sweep the space between them.'],
 ['2 · Follow the edges',right?'Find the bright diaphragm. Fan through the upper and lower renal poles, inspecting Morison’s pouch. Then slide caudally beyond the liver tip into the right paracolic gutter. Small collections may be easiest to see here.':'Follow the splenic edge from the diaphragm to the inferior tip. Also check the splenorenal interface and left paracolic gutter.'],
 ['3 · Test a dark stripe','Toggle free fluid, sweep until the pocket disappears, then recover it. Fluid can form pointed wedges outside organs. Check an adjacent or orthogonal plane. Vessels have walls and a course. Fat can mimic fluid, and clot may be echogenic. FAST cannot determine fluid type.']]
 }else if(v.cardiac){
 heading='Build a mental map of the heart'
 steps=[
 ['1 · Orient the screen','This lab uses the emergency convention with the screen marker on the left. Many echo presets place it on the right and reverse the probe indicator. Match the recording by anatomy.'],
 ['2 · Trace one path',v.read],
 ['3 · Recover a lost window',({plax:'If the aortic root is missing, make small rotations or try the adjacent space. Aim to see a long LV and both mitral and aortic regions.',psax:'Sweep from base to apex. On real scans, look for aortic valve, then fish-mouth mitral leaflets, paired papillary muscles and finally the tapering apex.',a4c:v.pitfall,cardiac:'If you see only liver, lower the handle toward the abdomen and angle beneath the rib margin toward the left shoulder. Try PLAX if the subcostal window is poor.'})[v.id]]]
 }else if(v.id.endsWith('base')){
 heading='Above or below the diaphragm?'
 steps=[['1 · Anchor',starts[v.id][1]],['2 · Trace',v.read],['3 · Cross-check',v.pitfall+' Return to the abdominal view and sweep the other side of the diaphragm.']]
 }else{
 heading='Separate urine from free fluid'
 steps=[['1 · Find the bladder','A reasonably filled bladder provides an acoustic window. Trace its bright wall all the way around. If the bladder is empty or obscured, the exam may be limited.'],['2 · Identify the recess',s.uterus?'Find the endometrial stripe in the uterus posterior to the bladder. Inspect the rectouterine pouch behind the uterus. A small amount of pelvic fluid may be physiologic.':'Trace the bladder neck toward the prostate. Look for a separate pocket between bladder and rectum and around the lateral bladder margins.'],['3 · Confirm in both planes','Keep the same finding and switch between sagittal and transverse. Sweep entirely through the bladder. Recheck any dark pocket for continuity with the lumen or a vessel.']]
 }
 const waveform=(title,trace)=>'<div><b>'+title+'</b><svg viewBox="0 0 300 74" role="img" aria-label="'+title+'"><path d="M0 61H300" stroke="#486271"/><path d="'+trace+'" fill="none" stroke="#6cdac6" stroke-width="2"/></svg></div>'
 const waveforms=v.access?'<h2>Example pulsed-wave patterns</h2><div class="waveforms">'+waveform('Arterial · Sharp systolic upstrokes','M0 53 '+('l10 -46 q5 2 15 31 l4 -5 q10 11 31 20 ').repeat(5))+waveform('Venous · Respiratory variation','M0 40 '+('q37 -30 75 0 t75 0 ').repeat(2))+'<p>Illustrative envelopes over time. Shape varies with site and physiology. These are simplified examples without a velocity scale.</p></div>':''
 return '<h2>'+heading+'</h2><div>'+steps.map(([title,body])=>'<div><b>'+title+'</b><p>'+body+'</p></div>').join('')+'</div>'+waveforms
}
