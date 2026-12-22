export function startMap(v,s){
 const id=v.id
 let x,y,a=0,art,labels
 if(v.msk){
 const post=id==='joint'
 x=post?85:id==='cuff'?62:67;y=post?59:id==='cuff'?44:64
 a=id==='cuff'?(s.long?0:61):s.long?90:0
 art='<path d="M164 4L152 25Q121 34 89 26Q42 26 37 65L36 119 M95 119L97 91Q118 90 122 53L177 67"/><path d="M51 117L51 73Q39 40 66 41Q96 40 82 73L82 117M86 49Q109 41 155 55L119 98L95 74Z M53 39Q55 25 91 33L134 38"/>'
 if(!post)art+='<path d="M66 49Q59 85 67 115" stroke="#e8b65d"/>'
 else art+='<path d="M84 47L157 58" stroke="#e8b65d"/>'
 labels=[[95,14,post?'Posterior':'Anterior'],[159,90,post?'Scapula':'Clavicle'],[68,128,'Arm']]
 }else{
 const post=id==='pop',med=id==='gsv'
 x=med?125:post?105:id==='cfv'?110:98;y=post?84:med?46:id==='cfv'?23:51
 art='<path d="M67 5Q57 23 78 79L77 92Q69 101 84 126 M154 5Q137 49 128 79L129 92Q135 107 120 126"/><path d="M81 81Q102 86 125 81M84 90Q103 95 122 90"/>'
 if(!post)art+='<path d="M69 7L145 26" stroke="#ceb583"/>'
 art+='<path d="M109 13Q96 51 105 82L111 122 M108 24Q135 34 125 78L121 122" stroke="#569feb"/>'
 labels=[[32,20,'Groin'],[166,85,'Knee'],[176,47,post?'Back':med?'Medial':'Front'],[34,115,'Calf']]
 }
 return '<svg role="img" aria-label="'+v.site+' · Starting probe position" viewBox="0 0 220 134"><g fill="none" stroke="#7596aa" stroke-width="2.4">'+art+'</g><g font-size="12" fill="#d5e5ec" text-anchor="middle">'+labels.map(([x,y,t])=>'<text x="'+x+'" y="'+y+'">'+t+'</text>').join('')+'</g><g transform="translate('+x+' '+y+') rotate('+a+')"><circle r="20" fill="#51e6d533"/><rect x="-15" y="-6" width="30" height="12" rx="4" fill="#163946" stroke="#65f1d0" stroke-width="2"/><circle cx="-10" r="3" fill="#70ffe2"/></g></svg>'
}
const drills={
 cuff:[['Find the footprint','Start in long axis and trace the supraspinatus over the humeral head to the greater tuberosity. SASD is the subacromial–subdeltoid bursa.'],['Test anisotropy','Rock about 12° and return to center. Fibers can darken with a small angle change. A true defect persists after correction.'],['Check depth and width','Switch between partial and full tears. A full-thickness tear spans articular to bursal surfaces. Sweep across the tendon to check how much width is involved.']],
 biceps:[['Find the groove','In transverse view find the larger greater tuberosity laterally and smaller lesser tuberosity medially. Center the oval fibrillar tendon.'],['Follow both axes','Switch to rupture and slide distally. Find the stump and turn into long axis. An empty groove also warrants a search for medial displacement.'],['Look outside the fibers','Compare sheath fluid with an absent tendon. With sheath fluid the tendon remains visible. Fluid alone does not establish tenosynovitis.']],
 joint:[['Orient from behind','Find the scapular spine, drop just below it and sweep laterally. The glenoid is medial and the round humeral head lateral.'],['Compare alignment','From behind, anterior displacement takes the head deeper relative to the glenoid. Posterior displacement brings it toward the probe. Avoid forceful maneuvers.'],['Inspect the recess','Toggle effusion. Look for fluid lifting the capsule deep to infraspinatus. Compare the opposite side when helpful.']]
}
export function extraPractice(v){
 const steps=drills[v.id]||[['1 · Identify',v.read],['2 · Compress in sequence','Hold the beam perpendicular. Press until the normal venous walls meet, release and advance in short overlapping steps. The pressure slider is illustrative. Never force compression.'],['3 · Interpret the result',v.id==='gsv'?'Trace the great saphenous vein to the deep junction. Document clot length, distance from the junction and any deep involvement. A superficial clot does not clear the deep system.':'Noncompressibility is the key abnormality. Fresh clot may be almost invisible. Color flow can persist around a partial clot. Never rely on color or brightness alone.']]
 return '<h2>'+(v.msk?'Practice the shoulder exam':'Compression sequence · '+v.title)+'</h2><div>'+steps.map(([t,b])=>'<div><b>'+t+'</b><p>'+b+'</p></div>').join('')+'</div>'
}
export function extraFeedback(v,s,scan){
 const has=n=>scan.visible.has(n)
 if(v.leg){
 const target=({pop:'Popliteal',cfv:'Common femoral',gsv:'Great saphenous',fv:'Femoral'})[v.id]+' vein'
 if(!has(target)&&!has('Thrombus'))return 'Recenter and release pressure. Confirm that both vein walls stay in the plane during compression.'
 if(Math.abs(s.tilt)>12||Math.abs(s.rock)>12)return 'The beam is oblique. Return to a perpendicular short-axis view before judging compression.'
 if(s.pressure<65)return 'Press Compress, then Release. Keep both walls in view. Sweep toward the next segment and repeat.'
 if(has('Thrombus'))return 'The walls stay separated in this segment. '+(v.id==='gsv'?'This example is superficial. Check extension toward the deep junction.':'This is a deep vein. Compare adjacent levels and arrange definitive evaluation.')
 if(s.pressure<95)return 'Partway through compression. Follow the near and far wall through the entire maneuver.'
 return 'The vein flattens at this level. Release and sweep again. A single normal segment cannot clear the leg.'
 }
 if(v.id==='joint')return has('Glenoid')&&has('Humeral head')?v.read:'Slide between the medial glenoid and the curved humeral head until both appear.'
 if(Math.abs(s.rock)>7||Math.abs(s.tilt)>12)return 'Angle artifact can mimic a tear. Rock and fan back toward perpendicular before judging fiber continuity.'
 if(has('Tear gap'))return s.finding===2?'Articular-sided defect. Trace the intact bursal fibers across the gap.':'The gap reaches both tendon surfaces. Turn 90° and sweep across its width.'
 if(has('Empty groove'))return 'The tendon is absent here. Trace distally toward the stump and search medially for displacement.'
 if(has('Bursal fluid'))return 'A distended bursa sits above intact cuff fibers. Compare with the full-thickness defect.'
 if(has('Sheath fluid'))return 'The bright tendon remains present within a dark rim. Compare with the empty groove.'
 return v.id==='cuff'?'Sweep across the full tendon. Tilt back to recover the fibers and check in both axes.':v.read
}
