// Clinical examples retain the acquisition's own side, depth, plane and markings.
const works={
 atlas:['The POCUS Atlas','by-nc/4.0'],
 arm:['Pablo Blanco · © The Author 2019','by/4.0','6797689'],
 wire:['© 2010 Gillman et al. · BioMed Central','by/2.0','2912234'],
 anatomy:['Bukhari, Kitaba & Koudera · © Anesthesia: Essays and Researches','by-nc-sa/3.0','4173356'],
 puncture:['De Potter et al. · © European Society of Cardiology 2025','by-nc-nd/4.0','12560965']
}
export const cases={}
function record(id,title,note,work,ref,artist,group){
 const [credit,license,pmc]=works[work]
 const image=ref.startsWith('Fig.')
 const source=pmc?'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+pmc+'/':'https://www.thepocusatlas.com/'+group
 cases[id]={id,title,note,image,source,ref,license,credit:artist?artist+' · '+credit:credit}
}
function atlas(id,title,note,artist,ref,group='trauma-atlas'){record(id,title,note,'atlas',ref,artist,group)}
const bowra='Justin Bowra'
atlas('ruq','RUQ · No free fluid','Follow the bright interface between the liver and right kidney through the sweep. Rib shadows briefly interrupt the view.',bowra,'Normal FAST – RUQ')
atlas('ruq-fluid','RUQ · Free fluid','Find the dark wedge between the liver and kidney. Trace the wedge toward the liver tip.',bowra,'Positive FAST – RUQ – Morison’s Pouch','trauma')
atlas('luq','LUQ · No free fluid','Find the curved diaphragm next to the spleen. The spleen comes into view partway through this sweep.',bowra,'Normal FAST – LUQ')
atlas('luq-fluid','LUQ · Free fluid','Follow the dark crescent between the spleen and diaphragm. Compare its shape with the simulated pocket.',bowra,'Positive FAST – LUQ','trauma')
atlas('pelvis','Sagittal · No free fluid','Trace the back wall of the bladder. Urine lies inside that bright boundary.',bowra,'Normal FAST – Pelvis – Sagittal')
atlas('pelvis-fluid','Sagittal · Free fluid','Follow the sweep above and behind the bladder. The dark fluid outside its wall changes shape as the probe moves.','Catharine Bon · Kings County','Positive FAST – Pelvis')
atlas('transverse','Transverse · No free fluid','Follow the rounded bladder wall across the image. Compare the tissue just behind it with the simulated section.',bowra,'Normal FAST – Pelvis – Transverse')
atlas('transverse-fluid','Transverse · Free fluid','This case includes a uterus surrounded by free fluid. Select the uterus model. Compare the fluid outside the bladder.',bowra,'Positive FAST Pelvis – Transverse')
atlas('heart','Subxiphoid · No effusion','Use the liver in the near field to locate the moving heart. Follow the bright pericardial border through several beats.','Hannah Kopinksi & Lindsay Davis · NYU','Subxiphoid')
atlas('hemopericardium','Subxiphoid · Hemopericardium','This traumatic effusion contains blood. Watch the space outside the beating heart. The static simulation simplifies its shape.','Robert Jones · MetroHealth','Hemopericardium From a Stab Wound')
atlas('curtain','Right base · Lung curtain','Aerated lung sweeps across the liver with breathing. The simulation shows a fixed section and omits this moving artifact.','Gordon Johnson','Lung Curtain','lung')
atlas('right-effusion','Right base · Pleural fluid','This case has fluid on both sides of the diaphragm. Identify the bright curve first, then compare the chest and liver sides.','Lauren Lowes, Krishna Patel & Julia Tu','Pleural and Peritoneal Fluid in EFAST Exam')
atlas('left-effusion','Left base · Pleural fluid','Find the spleen and curved diaphragm. Watch the lung move within a large dark collection on the chest side.',bowra+' et al.','Large Pleural Effusion','lung')
atlas('sliding','Lung · Sliding present','Play the clip and look for subtle shimmering along the pleural line between rib shadows. The source does not specify a side.','Matthew Riscinti · Kings County','Normal Lung Slide','pulmonary')
atlas('lung-point','Right apex · Lung point','Look for a transition between sliding and absent sliding with breathing. Try the Lung point simulation.','Breno Moura','Lung Point in Iatrogenic Pneumothorax','pulmonary')
atlas('reduced','Left lung · Reduced sliding','The source describes reduced sliding on the left. Compare residual motion with the fully stationary simulated line.','Stacey Frisch & John F. Kilpatrick','Decreased Lung Slide – Pneumothorax','lung')
atlas('axillary','Axillary vein · Compression','Watch the vein flatten under pressure. The source uses color Doppler. Color alone cannot establish vessel identity.','Gordon Johnson','Axillary Vein (Normal Compressible)','dvt')
atlas('plexus','Infraclavicular · Plexus','The stars mark the plexus near the artery. Look deeper for the moving pleura. This is a regional anatomy view.','Sam Paskin-Flerlage & Michael Heffler · Denver Health','Infraclavicular Brachial Plexus Anatomy','brachial-plexus')
atlas('subclavian','Right subclavian · PICC','A PICC is visible along the right subclavian vein. This is a neighboring long-axis view beyond the axillary segment.','Alex Steinberg','PICC Line in Subclavian Vein','vascular')
atlas('junction','Groin · Saphenofemoral junction','Follow the great saphenous vein as it joins the femoral vein in this color Doppler sweep. The source does not specify a side.','Gordon Johnson','Great Saphenous Vein','dvt')
record('arm','Arm · Superficial and deep veins','Find the superficial vein above the fascia, then the deeper artery, veins and nerve. The specific superficial vein is unnamed.','arm','Video S1')
record('compress','Peripheral vein · Compression','Watch the lumen collapse and reopen. Compare with the compression slider in short-axis Survey. The vessel is unnamed.','arm','Video S2')
record('out-of-plane','Short axis · Needle','Watch the bright needle echo cross the near wall of a peripheral vein. A single bright dot can also represent the shaft.','arm','Video S5')
record('in-plane','Long axis · Needle','Trace the needle toward the peripheral vein. The original teaching annotations highlight how the tip can move out of view.','arm','Video S6')
record('arm-anatomy','Arm · Labeled anatomy','The arrows mark fascia. Compare the superficial vein (Sv) with the deep veins (Dv), artery (A) and nerve (N).','arm','Fig. 2')
record('arm-line','Peripheral catheter · Two axes','Compare the bright catheter in cross section and lengthwise. The original arrows mark the catheter.','arm','Fig. 9')
record('right-ij','Right IJ · Labeled anatomy','Compare the internal jugular vein (IJV) with the common carotid artery (CCA) just deep to it in this neck.','anatomy','Fig. 5')
record('neck','Left IJ · Compression','The source shows a left IJ and the model shows a right IJ. Compare how the vein flattens while the carotid stays open.','wire','Additional file 3')
record('wire-short','Left IJ · Guidewire across','Left neck, opposite the model. Watch the bright wire echo inside the vein as the probe moves across its course.','wire','Additional file 1')
record('wire-long','Left IJ · Guidewire lengthwise','Left neck, opposite the model. Follow the bright line within the vein as it enters and leaves the imaging plane.','wire','Additional file 2')
record('ij-short','Left IJ · Annotated cross sections','Left neck, opposite the model. The arrows identify the wire in the vein (V). Compare with the artery (A).','wire','Fig. 1')
record('ij-long','Left IJ · Annotated long axis','Left neck, opposite the model. Identify the bright wire in the vein (V) above the artery (A).','wire','Fig. 2')
record('femoral','Femoral vessels · Short axis','The femoral vein (FV) is screen left of the artery (FA) here. Their screen order is reversed in the right-groin simulation.','anatomy','Fig. 9')
record('femoral-needle','Femoral vein · Needle sequence','Follow the labeled needle from wall contact into the vein. This transverse sequence is at the arterial bifurcation.','puncture','Fig. 3')

const heartGallery='normal-cardiac-anatomy'
atlas('plax','PLAX · Long axis','Trace the near RV, then follow the LV into the aortic root. Find the mitral leaflets opening between the LA and LV.','Nigist Taddese · Cook County','Normal Parasternal Long Axis (PLAX) View',heartGallery)
atlas('psax','PSAX · Papillary level','Follow the ring of LV myocardium around the papillary muscles. Find the thinner crescent of RV on the near side.','Felipe Urriola · Puerto Aysen Hospital','Normal Parasternal Short Axis View',heartGallery)
atlas('a4c','Apical · Four chamber','Follow the septum from the apex to the valves. Compare the tricuspid on screen left with the mitral on screen right.','Hannah Kopinski & Lindsay Davis · NYU/Bellevue','Apical Four Chamber - Normal',heartGallery)
atlas('ij-color','IJ and carotid · Color Doppler','The source identifies the carotid on screen left and IJ on screen right. The simulated right neck has a different orientation. Check the map before interpreting color.','Hannah Kopinski & Lindsay Davis · NYU','Carotid and IJ - Doppler','dvt')
export const groups={
 plax:['plax'],psax:['psax'],a4c:['a4c'],
 ruq:['ruq','ruq-fluid'],luq:['luq','luq-fluid'],cardiac:['heart','hemopericardium'],
 pelvis:['pelvis','pelvis-fluid'],transverse:['transverse','transverse-fluid'],
 rbase:['curtain','right-effusion'],lbase:['luq','left-effusion'],
 rlung:['sliding','lung-point'],llung:['sliding','reduced','lung-point'],
 piv:['arm','arm-anatomy','compress','out-of-plane','in-plane','arm-line'],
 ij:['ij-color','right-ij','neck','wire-short','wire-long','ij-short','ij-long'],
 ax:['axillary','plexus','subclavian'],fem:['femoral','junction','femoral-needle']
}
export function recommended(v,s){
 const i=s.finding||0
 if(v.study)return s.reference||groups[v.id][0]
 if(v.id==='cuff')return i===1?'cuff-tear':i===2?'partial-tear':s.long?'cuff-across':'cuff-long'
 if(v.id==='joint')return i===2?'gh-relocation':'gh-anatomy'
 if(v.msk||v.leg)return groups[v.id][i]
 if(v.normalOnly)return v.id
 if(s.lung==='point')return 'lung-point'
 if(v.id==='ij'&&s.color&&!s.stage&&!s.long)return 'ij-color'
 if(!v.access)return groups[v.id][Number(s.positive)]
 if(v.id==='piv')return s.stage||s.long?s.long?'in-plane':'out-of-plane':'arm'
 if(v.id==='ij')return s.long?'wire-long':s.stage>=2?'wire-short':'neck'
 if(v.id==='ax')return s.long?'subclavian':'axillary'
 return s.stage===1?'femoral-needle':'junction'
}
export function context(v,s,item){
 const id=item.id
 if(v.study)return 'Independent clip · Example values and graphics are not patient measurements.'
 if(v.id==='fv'&&id==='femoral')return 'Proximal femoral anatomy reference'
 if(v.id==='gsv'&&id==='junction')return 'Junction reference · Simulation is farther down the thigh'
 if(v.id==='cuff'&&s.finding===3)return 'Cuff reference · Bursal distension is simulated'
 if(v.id==='joint'&&s.finding===1)return 'Posterior anatomy · Joint effusion is simulated'
 if(v.id==='biceps'&&s.long)return 'Recorded planes may differ from long axis'
 if(v.msk||v.leg)return recommended(v,s)===id?'':'Additional reference selected'
 if(v.id==='ruq'&&s.tipOnly&&id==='ruq-fluid')return 'Patient clip shows fluid in Morison’s pouch. The simulation isolates a small tip pocket.'
 if(id==='lung-point'&&v.id==='llung')return 'Right-sided patient reference'
 if(s.lung==='b')return 'Sliding reference · B-line is simulated separately'
 if(v.id==='lbase'&&id==='luq')return 'Adjacent LUQ view · Spleen and diaphragm'
 if(!v.access)return id===recommended(v,s)?'':'Different finding selected'
 if(v.id==='ij'&&s.stage===1)return 'IJ anatomy comparison · No needle pass shown'
 if(v.id==='ij'&&s.stage===3)return 'IJ reference · No catheter shown'
 if(v.id==='piv'&&!s.stage&&id==='in-plane')return 'Long-axis example during cannulation'
 if(v.id==='ax'&&s.stage)return 'Regional comparison · Different procedure'
 if(v.id==='fem'&&s.long)return 'Transverse reference · Model in long axis'
 if(v.id==='fem'&&s.stage>=2)return 'Groin anatomy · No wire or catheter shown'
 return ''
}

works.shoulder=['Jatinder Pal Singh · © Indian Journal of Radiology and Imaging 2012','by-nc-sa/3.0','3698891']
const figure=(id,title,n,note)=>record(id,title,note,'shoulder','Fig. '+n)
figure('cuff-tear','Supraspinatus · Full-thickness tear',8,'Look between the arrows for loss of fibers from the bursal surface through to the articular side. Full thickness describes depth, not necessarily the entire width.')
figure('partial-tear','Supraspinatus · Partial tears',11,'Identify which side is disrupted and which fibers remain intact. Compare the different planes in this figure.')
figure('biceps-tear','Biceps · Torn long head',2,'Look for the empty bicipital groove in panel A. Confirm in the second plane and exclude a displaced tendon.')
figure('anisotropy','Cuff · Angle artifact',7,'The dark area at the footprint is an angle artifact. Rock the simulated probe and watch intact fibers brighten again.')
figure('gh-anatomy','Posterior shoulder · Anatomy',14,'Match the posterior probe position to the deep glenohumeral structures and overlying infraspinatus.')
const shoulder=(id,title,note,ref)=>atlas(id,title,note,'Shoulder Gallery',ref,'shoulder-gallery')
shoulder('cuff-long','Supraspinatus · Long axis','Follow the tendon toward its attachment. Match the bone contour before comparing orientation.','Supraspinatus (Long Axis)')
shoulder('cuff-across','Supraspinatus · Short axis','Sweep the tendon width. The tendon is seen in cross section above the humeral head.','Supraspinatus (Short Axis)')
shoulder('biceps-groove','Biceps · Short axis','Identify the tendon in the groove. Follow its oval profile as the transducer slides.','Biceps Tendon/Bicipital Groove (short axis)')
shoulder('posterior-cuff','Infraspinatus · Posterior approach','Use the posterior cuff as your near-field landmark. This clip focuses on the tendon rather than the whole joint.','Infraspinatus (Long Axis)')
atlas('biceps-fluid','Biceps · Sheath effusion','Trace the dark fluid around the bright long head of biceps. This can communicate with the glenohumeral joint.','Eben Alexander & Devesh Patel','Biceps Tendon Sheath Effusion','musculoskeletal')
atlas('gh-relocation','Shoulder · Relocation','Watch the humeral head move in relation to the glenoid. This pediatric example illustrates a change in alignment. The direction is not specified.','Julie Klensch & Paul Khalil','Shoulder Relocation','musculoskeletal')
const veinCase=(...args)=>atlas(...args,'dvt')
veinCase('clot-cfv','Common femoral DVT','Compare the vein with the adjacent artery. The source reports noncompressibility. Color alone is insufficient.','Mandy Peach','Common Femoral DVT')
veinCase('clot-fv','Femoral DVT','Look for the material within the vein and follow the relationship to the artery through the sweep.','Felipe Urriola','Right Femoral DVT')
veinCase('pop-clear','Popliteal · Compression','Track the vein as it flattens. Keep the deeper artery as your point of reference.','Hannah Kopinski & Lindsay Davis','Popliteal Compression Test')
veinCase('clot-pop','Popliteal DVT','The affected vein fails to coapt. Look for both vein walls through each compression.','Christopher Paulo','Popliteal DVT')
veinCase('clot-gsv','Great saphenous SVT','The clot has echoes similar to the surrounding tissues. Follow the superficial vessel and confirm with compression.','Robert Jones','Great Saphenous Thrombosis')
const lv=(...args)=>atlas(...args,'left-ventricular-dysfunction')
lv('septal-dysk','Septal dyskinesis · Subcostal','Watch the septum relative to both cavities during systole. The diagram uses a generic short-axis section.','Justin Bowra et al.','Septal Dyskinesis (Subcostal View)')
lv('rwma','Regional hypokinesis','The source reports reduced inferior and lateral motion. Compare thickening across the LV rather than following the whole heart as it moves.','Spencer Seballos','Regional Wall Motion Abnormality')
lv('low-apex','Reduced EF · Apical four chamber','Compare the change in LV area and longitudinal shortening with the normal apical example. No exact EF is inferred from this clip.','Greg Powell','Reduced EF (Apical 4 Chamber)')
lv('low-short','Reduced EF · Parasternal short axis','Follow the LV circumference from diastole through systole. Compare the amount of cavity narrowing with the normal example.','Greg Powell','Decreased EF (Parasternal Short)')
const valve=(...args)=>atlas(...args,'valvulopathy')
valve('stenosis-long','Aortic stenosis · Long axis','The source describes severe AS. Inspect leaflet brightness and reduced systolic excursion. This clip cannot supply the Doppler gradients.','Justin Bowra et al.','Severe Aortic Stenosis · PLAX')
valve('stenosis-short','Aortic stenosis · Short axis','At the valve level, inspect the opening in systole. Avoid estimating valve area from an oblique section.','Justin Bowra et al.','Severe Aortic Stenosis · PSAX')
valve('mitral-narrow','Mitral stenosis · Doming','Watch the anterior leaflet bow in diastole. This source case also has mitral regurgitation.','Gordon Johnson','Hockey Stick Sign')
valve('mitral-leak','Mitral regurgitation · PLAX','Identify systole by leaflet closure. Follow the jet from the LV across the mitral valve into the LA.','Rohan Rastogi','Mitral Regurgitation in Parasternal Long Axis')
valve('aortic-leak','Aortic regurgitation · PLAX','Look for flow from the aorta back into the LV outflow tract during diastole. Slow the clip and compare mitral opening.','Justin Bowra, Giles & Jacob','Moderate Aortic Regurgitation')
Object.assign(groups,{
 cuff:['cuff-long','cuff-across','cuff-tear','partial-tear','anisotropy'],
 biceps:['biceps-groove','biceps-tear','biceps-fluid'],joint:['gh-anatomy','posterior-cuff','gh-relocation'],
 cfv:['junction','clot-cfv'],fv:['femoral','clot-fv'],pop:['pop-clear','clot-pop'],gsv:['junction','clot-gsv'],
 ef:['a4c','a2c','low-apex','psax','low-short','hyper-lv'],motion:['psax','rwma','septal-dysk','low-short'],
 stenosis:['stenosis-long','stenosis-short','mitral-narrow','plax'],regurg:['mitral-leak','aortic-leak','plax']
})
atlas('a2c','Apical two chamber · Normal','Find LV and LA without the RV. This and the four-chamber example come from different exams. Never combine their measurements.','Justin Bowra et al.','Normal Apical 2 Chamber View',heartGallery)
lv('hyper-lv','Hyperdynamic LV · Short axis','Watch the marked cavity narrowing during systole. The recording has no numeric EF assigned here.','Justin Bowra et al. & Fares','Hyperdynamic Left Ventricle (Short)')
