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
