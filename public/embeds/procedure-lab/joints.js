/* Original anatomic teaching plates. Geometry is schematic and not a procedural depth guide. */
const JOINT_INFO={
 knee:{name:'Knee',caption:'Tibiofemoral + patellofemoral compartments',planes:['Sagittal section · anterior left','Coronal section · patella removed'],needle:'5.1 cm (51 mm / 2 in), 18–20 G',syringe:'20–60 mL',length:5.1,entry:'Superolateral surface landmark example: 1 cm proximal and 1 cm lateral to the superolateral patellar corner (AAFP/StatPearls). Alternative anteromedial entry region: 1–2 cm medial to the upper half/third of the patella (MSD). These are offsets on skin, not insertion depths.',depth:1.8,depthTissue:'Quadriceps tendon / fat pads; sonographically localize an accessible parapatellar or suprapatellar fluid pocket without traversing tendon when possible.',fluidNote:'Fluid in the suprapatellar recess is intra-articular and communicates with the rest of the joint. Prepatellar bursitis lies superficial to the patella and is not the same target.',refs:[['MSD · Knee arthrocentesis','https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/how-to-do-arthrocentesis/how-to-do-knee-arthrocentesis'],['AAFP · Superolateral knee surface landmark','https://www.aafp.org/afp/2002/1015/p1497'],['ASRA · Knee ultrasound anatomy','https://asra.com/news-publications/asra-newsletter/newsletter-item/asra-news/2025/11/09/diagnostic-ultrasound--the-basics-of-knee-ultrasound'],['MSD · Knee ligament and meniscal injuries','https://www.msdmanuals.com/professional/injuries-poisoning/sprains-and-other-soft-tissue-injuries/knee-sprains-and-meniscal-injuries']]},
 elbow:{name:'Elbow',caption:'Ulnohumeral, radiocapitellar and proximal radioulnar joints',planes:['Lateral oblique section · flexed elbow','Lateral and medial ligament views'],needle:'2.5–3.8 cm (25–38 mm / 1–1.5 in), 20–22 G',syringe:'10–20 mL',length:3.8,entry:'Lateral soft spot: radial head, lateral epicondyle and olecranon form the triangle. The surface landmark is not a depth measurement.',depth:1.2,depthTissue:'Joint capsule in the lateral soft spot; distinguish the fat pad/recess from superficial olecranon bursa.',fluidNote:'Effusion can elevate the anterior and posterior fat pads. Olecranon bursitis is superficial to the olecranon, outside the joint.',refs:[['MSD · Elbow arthrocentesis','https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/how-to-do-arthrocentesis/how-to-do-elbow-arthrocentesis'],['TeachMeAnatomy · Elbow capsule, ligaments and bursae','https://teachmeanatomy.info/upper-limb/joints/elbow-joint/']]},
 hip:{name:'Hip',caption:'Acetabulofemoral joint and capsular recess',planes:['Anterior longitudinal oblique section · cephalad left','Anterior capsule + posterior ligament inset'],needle:'8.9 cm (3.5 in) spinal needle — example from image-guided adult literature',syringe:'Select for the anticipated sample and local protocol',length:8.9,entry:'Real-time ultrasound guidance, Doppler and trained assistance are essential. No fixed blind entry distance or depth is provided.',depth:4,depthTissue:'Anterior soft tissues, iliopsoas region, capsular recess at femoral head–neck junction. Map the femoral bundle and circumflex vessels in real time.',fluidNote:'Effusion distends the anterior synovial recess. Iliopsoas bursa is extra-articular (it can communicate in some patients); do not assume any adjacent fluid is intra-articular.',refs:[['Musculoskeletal Aspiration Procedures · image-guided hip needle length','https://pmc.ncbi.nlm.nih.gov/articles/PMC3577627/'],['ACEP · Ultrasound core content (hip aspiration)','https://www.acep.org/siteassets/uploads/uploaded-files/acep/clinical-and-practice-management/resources/ultrasound/core_content_clin_us_fellow_trng_030514.pdf#page=111'],['TeachMeAnatomy · Hip joint and capsular ligaments','https://teachmeanatomy.info/lower-limb/joints/hip-joint/']]},
 shoulder:{name:'Shoulder',caption:'Glenohumeral articulation, labrum and rotator cuff',planes:['Coronal oblique section · axillary recess','Anterior capsular stabilizers + rotator cuff'],needle:'5.1 cm (51 mm / 2 in), 20 G',syringe:'20 mL',length:5.1,entry:'Anterior approach landmark: just inferior/lateral to the coracoid, medial to the humeral head. This identifies the surface region, not how far to advance.',depth:2.8,depthTissue:'Deltoid or adjacent soft tissues, rotator cuff and joint capsule; distinguish glenohumeral fluid from the subacromial-subdeltoid bursa.',fluidNote:'The glenohumeral synovial cavity can distend the axillary recess. Subacromial-subdeltoid bursa lies outside the joint and usually does not communicate with it unless there is a full-thickness cuff tear.',refs:[['MSD · Shoulder arthrocentesis','https://www.msdmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/how-to-do-arthrocentesis/how-to-do-shoulder-arthrocentesis'],['TeachMeAnatomy · Shoulder capsule, ligaments and labrum','https://teachmeanatomy.info/upper-limb/joints/shoulder/']]},
 ankle:{name:'Ankle',caption:'Talocrural joint, mortise and collateral ligaments',planes:['Coronal mortise section','Lateral and medial ligament views'],fluidNote:'The talocrural joint capsule surrounds the talar dome; fluid distends capsular recesses. Tendon sheath fluid is a separate finding.',refs:[['TeachMeAnatomy · Ankle ligaments and mortise','https://teachmeanatomy.info/lower-limb/joints/ankle%20joint/']]},
 wrist:{name:'Wrist',caption:'Radiocarpal and midcarpal articulations',planes:['Dorsal carpal map · right hand','Intrinsic ligaments and TFCC'],fluidNote:'The radiocarpal and midcarpal spaces are distinct. Fluid may track into recesses; the carpal tunnel lies volar to the bones.',refs:[['MSD · Perilunate and lunate dislocations','https://www.msdmanuals.com/professional/injuries-poisoning/dislocations/perilunate-and-lunate-dislocations']]},
 finger:{name:'Finger',caption:'Proximal interphalangeal joint',planes:['Sagittal section · volar left','Collateral ligament and extensor mechanism'],fluidNote:'The capsule surrounds the PIP joint. Volar plate and collateral ligaments resist hyperextension and lateral stress.',refs:[['MSD · Finger dislocations','https://www.msdmanuals.com/professional/injuries-poisoning/dislocations/finger-dislocations']]}
};
const JC={bone:'#efe0bf',cartilage:'#9cddd1',fluid:'#55cce3',synovium:'#e18f9d',capsule:'#d7b0bd',ligament:'#ead6a5',tendon:'#d5b6a1',muscle:'#b76b72',fat:'#e4b975',bursa:'#efb3ef',artery:'#ee7569',vein:'#76ace4',nerve:'#efdb83',labrum:'#8bb4dd'};
function jointPlate(kind,mode,fluidState){
 let parts=[],marks=[];let id='jp-'+kind+'-'+mode, eff=fluidState==='effusion', bur=fluidState==='bursa';let fluidColor=eff?'#1e9eb7':'#296d83';const q=s=>'url(#'+id+'-'+s+')';
 const add=s=>parts.push(s), path=(d,f='none',st='#513c47',w=2,opt='')=>add('<path d="'+d+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+opt+'/>');
 const ell=(x,y,rx,ry,f,st='#513c47',w=2,opt='')=>add('<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+w+'" '+opt+'/>');
 const line=(x,y,a,b,col,w=2,opt='')=>path('M'+x+' '+y+' L'+a+' '+b,'none',col,w,opt);
 const txt=(x,y,s,a='start',sz=13,col='#b7cbd1')=>add('<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-family="system-ui" font-size="'+sz+'" fill="'+col+'" font-weight="650">'+esc(s)+'</text>');
 const mark=(x,y,label,type,desc)=>marks.push({x,y,label,type,desc});
 const bone=d=>{path(d,q('bone'),'#ad927a',2.6);path(d,q('trab'),'none',0,'opacity=".38"')};
 const muscle=d=>{path(d,q('muscle'),'#73434e',2);path(d,q('fibres'),'none',0,'opacity=".35"')};
 const fat=d=>{path(d,q('fat'),'#ac8259',2);path(d,q('fatdots'),'none',0,'opacity=".5"')};
 const cart=(d,w=10)=>{path(d,'none','#3a7f84',w+3);path(d,'none',q('cart'),w);};
 const capsule=(d)=>path(d,'none',JC.capsule,5,'opacity=".9"');
 const synov=(d)=>path(d,'none',JC.synovium,2.2);
 const tendon=(d,w=16)=>{path(d,'none','#725b5b',w+3);path(d,'none',q('tendon'),w);path(d,'none','#ead0b6',1.2,'opacity=".7" stroke-dasharray="4 3"')};
 const lig=(d,w=15,dash=false)=>{path(d,'none','#78694f',w+3,dash?'stroke-dasharray="7 4"':'');path(d,'none',q('lig'),w,dash?'stroke-dasharray="7 4"':'');path(d,'none','#fdf0d0',1.2,'opacity=".8"')};
 const fluid=d=>path(d,q('fluid'),'#85e3ed',1.9,'opacity="'+(eff?.9:.64)+'"');
 const bursa=(d)=>path(d,bur?q('bursa'):'#8c628b',JC.bursa,1.7,'opacity="'+(bur?.95:.65)+'"');
 const v=(d,type,w=8,dash=false)=>{path(d,'none','#142631',w+3);path(d,'none',JC[type],w,dash?'stroke-dasharray="7 4"':'')};
 const lab=d=>path(d,q('lab'),'#496986',2);
 const cutaway=mode==='capsule';
 switch(kind){
 case 'knee':{
 if(cutaway){
 // Sagittal central section, anterior left and posterior right.
 path('M111 18 Q83 89 91 165 Q66 205 79 257 Q72 291 93 345 L103 469 L347 469 Q348 400 366 340 Q391 274 367 211 Q362 113 365 18Z',q('skin'),'#996d65',2,'opacity=".48"');
 muscle('M114 22 Q102 99 112 147 L147 192 Q155 170 161 132 L166 18Z');
 muscle('M316 18 L354 20 Q371 127 350 188 Q327 220 312 166Z');
 fat('M97 157 Q116 135 148 153 L160 196 L128 207 Q110 180 97 157Z');
 fat('M156 107 Q191 100 218 117 L220 185 Q196 207 175 205 Q165 151 156 107Z');
 bone('M223 20 L284 20 L279 127 Q288 156 312 183 Q332 205 330 240 Q326 278 285 294 Q249 306 218 285 Q186 263 190 226 Q193 193 208 165 Q224 111 223 20Z');
 cart('M194 225 Q187 267 226 286 Q270 316 313 275 Q330 260 329 238',10);
 bone('M178 334 Q200 307 241 308 L303 311 Q324 318 319 341 L295 364 L295 467 L221 467 L219 374 Q193 360 178 334Z');
 cart('M183 331 Q234 304 307 319',10);
 bone('M121 201 Q148 190 169 215 Q172 240 155 263 Q139 282 122 268 Q101 251 104 230 Q106 211 121 201Z');
 cart('M159 216 Q176 240 150 267',8);
 tendon('M131 25 Q126 91 137 146 L140 202',21);tendon('M136 269 Q141 298 178 349',17);
 fat('M154 275 Q174 262 189 286 L217 318 L184 330 Q167 302 154 275Z');
 // Connected intra-articular fluid follows the suprapatellar recess and articular space, not an arbitrary solid ellipse.
 const recess=eff?'M150 83 Q188 72 215 96 Q231 115 223 168 Q198 195 197 224 Q195 262 226 285 Q250 298 303 280 L316 292 Q277 318 234 300 Q204 289 181 270 Q166 238 171 210 Q176 168 167 137 Q159 112 150 83Z':'M170 105 Q190 94 209 109 Q211 131 208 165 Q186 197 192 226 Q190 269 227 289 Q257 306 305 284 L310 293 Q266 315 232 300 Q202 282 181 266 Q176 231 181 204 Q187 173 193 155 Q192 128 170 105Z';
 fluid(recess);capsule('M150 83 Q188 72 215 96 Q229 115 223 168 Q197 196 197 224 Q194 265 226 285 Q250 297 303 280 Q328 273 339 300 Q351 329 309 353');synov('M154 91 Q186 81 210 102 Q221 121 217 163 Q194 198 191 224 Q189 269 226 291 Q261 306 302 287');
 lab('M187 323 Q208 308 224 310 L207 329 Z');lab('M280 313 L311 318 L292 331 Z');
 bursa(bur?'M95 203 Q82 221 87 249 Q105 265 113 246 Q103 228 111 207Z':'M99 211 Q92 229 100 245 L104 249 Q94 232 105 211Z');
 v('M358 39 Q345 143 352 207 Q369 291 350 345 L349 465','artery',10,true);v('M376 43 Q367 140 369 211 Q390 295 372 349 L370 465','vein',10,true);v('M391 39 Q382 135 385 219 Q408 298 389 351 L389 463','nerve',6,true);
 mark(135,129,'Quadriceps tendon','tendon','Extensor mechanism attaches to the superior patellar pole. The accessible aspiration route should avoid unnecessary tendon penetration.');
 mark(171,112,'Suprapatellar recess','fluid','Synovial extension of the knee joint, situated below the quadriceps tendon and between fat pads. Distends with effusion.');
 mark(185,173,'Prefemoral fat pad','fat','Sits superficial to the anterior femur and deep to the suprapatellar recess. The smaller suprapatellar fat pad lies superficial to that recess.');
 mark(128,173,'Suprapatellar fat pad','fat','Separates the distal quadriceps tendon from the recess.');
 mark(139,235,'Patella','bone','Sesamoid bone with articular cartilage on its posterior surface; do not mistake its anterior bursa for the joint.');
 mark(248,105,'Distal femur','bone','Femoral condyles and trochlea articulate with tibia and patella.');
 mark(256,281,'Articular cartilage','cartilage','Hyaline cartilage covers joint surfaces. Aspiration targets fluid, not cartilage.');
 mark(273,343,'Tibial plateau','bone','Proximal tibia beneath the femoral condyles.');
 mark(208,321,'Meniscus (section)','labrum','Fibrocartilage wedge between tibiofemoral surfaces; not an aspiration target.');
 mark(175,301,'Hoffa fat pad','fat','Infrapatellar fat pad deep to the patellar tendon.');
 mark(148,293,'Patellar tendon','tendon','Runs from inferior patella to tibial tuberosity.');
 mark(94,231,'Prepatellar bursa','bursa','Extra-articular bursa superficial to patella. Its inflammation is anatomically distinct from a joint effusion.');
 mark(217,151,'Fibrous capsule / synovium','capsule','Fibrous envelope and synovial lining form the enclosed joint cavity.');
 mark(352,220,'Popliteal artery (posterior)','artery','Posterior to joint capsule; at risk with posterior injury or unsafe needle advancement.');
 mark(374,282,'Popliteal vein (posterior)','vein','Posterior vascular bundle; projection illustrates separation from anterior target.');
 mark(390,354,'Tibial nerve (posterior)','nerve','Traverses popliteal fossa; common fibular nerve takes lateral course around fibular neck.');
 txt(22,26,'ANTERIOR');txt(425,26,'POSTERIOR','end');txt(228,486,'SAGITTAL · RECESS AND EXTENSOR MECHANISM','middle',11);
 }else{
 // Coronal dissection with patella removed, anterior projection.
 bone('M130 20 L320 20 Q306 100 325 148 Q356 175 353 229 Q351 263 316 273 Q276 277 252 255 Q236 239 223 245 Q211 258 187 270 Q144 283 115 251 Q99 226 111 189 Q120 157 139 144 Q151 104 130 20Z');
 cart('M111 232 Q137 277 184 269 Q209 260 222 243',11);cart('M250 244 Q266 274 316 271 Q345 263 353 234',11);
 bone('M120 313 Q176 293 223 300 Q244 305 266 298 Q311 291 348 308 Q362 332 329 352 L304 374 L304 469 L157 469 L157 375 Q130 354 120 313Z');
 cart('M123 311 Q178 296 223 301 Q244 307 267 300 Q310 294 347 309',10);
 bone('M101 339 Q120 322 136 341 L125 370 L113 465 L89 465 L96 376 Q83 354 101 339Z');
 lab('M126 300 Q155 274 196 276 Q214 288 216 300 Q172 291 126 311Z');lab('M265 300 Q283 275 322 276 Q340 284 347 309 Q313 293 265 300Z');
 capsule('M122 144 Q91 179 100 253 Q103 296 121 324 M329 144 Q365 177 367 249 Q372 288 347 321');
 lig('M135 207 Q127 261 109 350',14);lig('M330 209 Q350 255 327 361',25);lig('M263 238 Q250 270 214 306',23,true);lig('M203 234 Q225 262 255 307',21);
 v('M97 273 Q83 324 107 344 Q130 381 112 461','nerve',7);
 mark(162,100,'Femur','bone','Medial and lateral femoral condyles form the superior articular surfaces.');
 mark(244,413,'Tibia','bone','Tibial plateau receives condyles and provides cruciate insertion sites.');
 mark(109,367,'Fibular head / neck','bone','LCL inserts at fibular head; common fibular nerve wraps the fibular neck.');
 mark(130,268,'LCL (fibular collateral)','ligament','Extracapsular; resists varus stress.');
 mark(344,282,'MCL (tibial collateral)','ligament','Medial stabilizer resisting valgus stress; deep fibers blend with capsule and medial meniscus.');
 mark(223,268,'ACL','ligament','Anterior cruciate ligament limits anterior tibial translation and contributes to rotational stability.');
 mark(251,258,'PCL (deeper / dashed)','ligament','Posterior cruciate ligament limits posterior tibial translation.');
 mark(166,290,'Lateral meniscus','labrum','Fibrocartilaginous load distribution and stability on lateral plateau.');
 mark(309,293,'Medial meniscus','labrum','Attached to capsule; deeper MCL association.');
 mark(285,272,'Articular cartilage','cartilage','Hyaline cartilage coats femoral and tibial contact surfaces; distinct from meniscus.');
 mark(105,389,'Common fibular nerve','nerve','At risk near fibular neck and with tibiofemoral dislocation.');
 txt(23,26,'LATERAL');txt(432,26,'MEDIAL','end');txt(228,486,'CORONAL · CRUCIATES PROJECTED FOR TEACHING','middle',11);
 }
 break;}
 case 'elbow':{
 if(cutaway){
 path('M49 35 Q103 10 148 47 L209 130 Q237 176 284 182 L423 171 Q453 202 441 271 L291 327 Q223 373 141 329 Q91 299 79 227 L29 108 Q20 64 49 35Z',q('skin'),'#996d65',2,'opacity=".48"');
 muscle('M47 45 Q90 24 127 61 L174 143 L150 175 L106 146 L55 76Z');muscle('M278 197 Q351 185 432 188 L431 216 L283 245Z');
 bone('M67 36 Q101 28 122 47 L177 112 Q191 134 213 147 Q236 161 237 188 Q235 217 204 229 Q175 231 155 209 Q141 189 146 162Z');cart('M154 200 Q175 234 209 226 Q233 216 237 195',9);
 bone('M172 236 Q159 222 157 208 Q150 190 142 211 Q131 233 144 264 Q157 291 195 304 Q229 318 270 300 L431 260 L438 289 L273 334 Q214 363 162 322 Q126 295 125 263Z');cart('M157 216 Q170 240 197 255 Q221 268 247 247',8);
 bone('M254 196 Q274 185 291 200 L438 182 L442 214 L283 240 Q265 243 254 231 Q242 216 254 196Z');cart('M249 205 Q245 221 258 234',7);
 // capsular fluid communicates between the named articulations
 fluid(eff?'M118 157 Q134 143 151 177 Q155 208 180 227 Q217 250 239 222 Q249 200 272 184 Q298 171 304 184 Q297 205 280 221 Q263 251 231 272 Q194 286 168 264 Q127 234 118 194Z':'M143 174 Q158 205 178 224 Q218 248 238 220 Q248 205 270 187 L279 194 Q262 211 258 231 Q233 266 199 265 Q166 252 149 224Z');
 capsule('M118 157 Q134 143 151 177 Q155 208 180 227 Q217 250 239 222 Q248 197 272 184 Q298 171 304 184 Q297 205 280 221 Q263 251 231 272 Q194 286 168 264 Q127 234 118 194Z');synov('M125 162 Q141 158 151 184 Q168 225 197 239 Q233 249 247 214 Q265 185 295 184');
 fat('M120 179 Q127 166 145 179 L148 207 L135 216 Q124 203 120 179Z');fat('M235 151 Q251 145 274 158 L274 181 L248 198 Q246 171 235 151Z');
 tendon('M89 92 Q111 141 142 216',17);tendon('M192 126 Q221 146 269 196',12);
 bursa(bur?'M111 223 Q89 224 97 259 Q102 281 124 287 L134 270 Q111 254 124 232Z':'M118 236 Q108 253 121 269 L126 267 Q115 252 124 238Z');
 v('M206 114 Q238 143 265 169 Q310 167 428 151','artery',8,true);v('M222 103 Q254 133 279 158 L427 140','vein',8,true);v('M237 92 Q268 128 290 148 L431 127','nerve',5,true);
 mark(117,102,'Distal humerus','bone','Trochlea and capitellum articulate with ulna and radius.');
 mark(161,239,'Olecranon','bone','Posterior ulna; superficial bursa lies over it.');
 mark(277,215,'Radial head','bone','Palpable while pronating and supinating; forms radiocapitellar and proximal radioulnar articulations.');
 mark(203,240,'Ulnohumeral joint','fluid','Capsular joint fluid lies between cartilage-covered humeral and ulnar surfaces.');
 mark(270,189,'Radiocapitellar recess','fluid','Lateral fluid-containing recess; the palpated soft spot is mapped with ultrasound if needed.');
 mark(132,193,'Posterior fat pad','fat','Intracapsular, extrasynovial fat at olecranon fossa; displaced by effusion.');
 mark(249,165,'Anterior fat pad','fat','Located in anterior fossae; can be lifted by intra-articular fluid.');
 mark(220,268,'Fibrous capsule','capsule','Common articular capsule of elbow articulations.');
 mark(110,255,'Olecranon bursa','bursa','Extra-articular and superficial; bursal aspiration is a different procedure.');
 mark(96,112,'Triceps tendon','tendon','Inserts on olecranon posteriorly.');
 mark(334,165,'Arterial course (anterior projected)','artery','Brachial artery divides into radial and ulnar arteries distally; avoid blind anterior direction.');
 mark(372,145,'Venous course (projected)','vein','Deep venous structures accompany arteries.');
 mark(336,141,'Median nerve (anterior projected)','nerve','Median nerve courses near the brachial artery; radial and ulnar nerves occupy separate lateral/medial corridors.');
 txt(22,26,'LATERAL OBLIQUE');txt(435,26,'FOREARM','end');txt(229,486,'FLEXED JOINT · RECESSES PROJECTED','middle',11);
 }else{
 // Separate lateral and medial views; do not superimpose opposite ligaments.
 const elbowMini=(x,flip)=>{add('<g transform="translate('+x+' 0)">');bone('M61 40 L112 40 L115 145 Q141 160 136 190 Q130 213 102 217 Q69 214 61 186 Q57 163 69 144Z');cart('M65 198 Q103 228 132 198',7);bone('M76 220 Q99 205 129 225 L128 431 L82 431 L83 265 Q66 246 76 220Z');bone('M137 219 Q158 205 173 226 L177 420 L146 420 L143 251 Q135 234 137 219Z');cart('M141 219 Q155 210 173 221',6);
 if(!flip){lig('M123 180 Q130 204 153 231',13);lig('M138 222 Q159 240 176 224',10);lig('M122 187 Q110 228 92 254',9);v('M187 107 Q175 156 177 194 Q184 226 192 268','nerve',5);}else{lig('M71 184 Q81 211 98 248',20);lig('M71 184 Q59 225 72 251',12);v('M48 111 Q37 166 48 200 Q52 238 64 266','nerve',6);}
 add('</g>');};
 elbowMini(4,false);elbowMini(230,true);line(225,20,225,455,'#57717e',1,'stroke-dasharray="5 5"');
 mark(131,208,'Radial collateral ligament','ligament','From lateral epicondyle to annular ligament, supporting lateral stability.');
 mark(161,230,'Annular ligament','ligament','Encircles the radial head and permits rotation; involved in nursemaid elbow.');
 mark(104,235,'Lateral ulnar collateral ligament','ligament','Part of lateral complex resisting posterolateral rotatory instability.');
 mark(190,206,'Radial nerve region','nerve','Radial nerve courses anterolaterally; posterior interosseous branch enters supinator.');
 mark(315,222,'Ulnar collateral ligament (anterior bundle)','ligament','Medial epicondyle to sublime tubercle/coronoid region; valgus stabilizer.');
 mark(294,235,'UCL posterior bundle','ligament','Medial support toward olecranon.');
 mark(278,195,'Ulnar nerve (cubital tunnel)','nerve','Behind medial epicondyle; avoid medial blind access.');
 txt(116,26,'LATERAL','middle');txt(342,26,'MEDIAL','middle');txt(229,486,'COLLATERAL AND ANNULAR STABILIZERS','middle',11);
 }
 break;}
 case 'hip':{
 if(cutaway){
 // Longitudinal anterior scan-plane section with skin at top.
 path('M24 72 Q62 44 110 44 H427 L433 198 Q380 239 417 412 L412 462 L26 462Z',q('skin'),'#996d65',2,'opacity=".42"');
 fat('M24 74 Q190 55 427 62 L427 115 Q184 98 24 121Z');
 muscle('M24 115 Q181 93 330 122 L429 158 L421 198 Q287 159 165 160 L24 190Z');
 tendon('M52 155 Q176 124 272 145 L385 175',15);
 bone('M26 206 Q46 159 101 147 Q147 129 188 159 L216 200 Q195 220 180 242 Q168 270 183 302 L124 350 L26 338Z');
 bone('M180 317 Q158 291 170 249 Q182 216 215 208 Q246 198 269 217 Q286 237 294 260 L350 292 Q379 277 404 299 Q420 324 402 350 L407 466 L335 466 L337 368 Q311 339 283 326 Q248 350 217 346 Q194 339 180 317Z');
 cart('M178 306 Q159 277 179 233 Q201 198 243 207 Q275 210 290 248',11);cart('M134 329 Q96 280 115 226 Q139 171 189 174 L211 192',10);
 lab('M194 171 L225 202 L207 213 L184 187Z');lab('M133 327 L174 310 L168 336 L142 344Z');
 // capsule attaches near intertrochanteric line; anterior synovial recess lies over neck.
 fluid(eff?'M218 198 Q260 163 307 177 Q355 198 384 275 L363 303 Q328 278 294 264 Q284 235 262 217 Q243 205 218 211Z':'M218 200 Q253 186 283 196 Q329 220 365 287 L358 297 Q324 272 295 264 Q281 236 262 217 Q243 205 218 211Z');
 capsule('M195 172 Q250 150 302 173 Q354 191 387 275 L368 315 Q344 345 330 364');synov('M203 180 Q251 159 297 180 Q347 198 379 276 L362 310');
 bursa(bur?'M202 153 Q252 125 310 143 Q335 157 324 174 Q277 165 232 173Z':'M214 154 Q274 140 321 160 L319 166 Q268 150 214 160Z');
 v('M409 82 Q392 121 402 159 L420 243','artery',10,true);v('M425 87 Q410 127 419 164 L437 237','vein',11,true);v('M388 83 Q374 124 383 163 L401 234','nerve',6,true);v('M387 304 Q357 285 332 274','artery',5,true);
 mark(91,89,'Skin / subcutaneous fat','fat','Patient-dependent thickness; affects skin-to-target measurement.');
 mark(174,134,'Iliopsoas muscle and tendon','tendon','Anterior soft tissue layer; bursa lies between iliopsoas and capsule.');
 mark(219,159,'Iliopsoas bursa','bursa','Extra-articular bursa anterior to hip capsule; can communicate with hip in some patients.');
 mark(133,212,'Acetabulum','bone','Pelvic socket covered in articular cartilage.');
 mark(203,192,'Acetabular labrum','labrum','Fibrocartilage rim deepens socket and seals joint.');
 mark(230,259,'Femoral head','bone','Articular surface of proximal femur.');
 mark(313,298,'Femoral neck','bone','Exposed head–neck junction is a useful ultrasound landmark.');
 mark(296,194,'Anterior synovial recess / fluid','fluid','Fluid can collect beneath capsule at femoral head–neck junction; the capsule expands with effusion.');
 mark(350,225,'Capsule / synovium','capsule','Fibrous capsule encloses the joint, with synovial lining on the inner surface.');
 mark(173,272,'Articular cartilage','cartilage','Hyaline cartilage covers acetabulum and femoral head.');
 mark(402,153,'Femoral arterial region (projected)','artery','Femoral and circumflex vessels can intersect proposed access. Map with Doppler, not this projection.');
 mark(427,185,'Femoral venous region (projected)','vein','Femoral vein lies medial to artery in the femoral triangle; structures are projected from outside the scan plane.');
 mark(383,139,'Femoral nerve region (projected)','nerve','Lateral to femoral artery in triangle; identify on live scan.');
 txt(22,27,'CEPHALAD');txt(434,27,'CAUDAL','end');txt(228,486,'ANTERIOR LONGITUDINAL · NOT A NEEDLE GUIDE','middle',11);
 }else{
 bone('M25 32 Q115 14 173 53 Q209 78 219 126 Q208 156 187 175 L160 210 Q160 245 187 274 Q145 305 106 283 Q74 253 77 211 Q41 169 25 32Z');
 bone('M200 170 Q234 137 267 164 Q296 190 279 225 L311 255 Q345 248 366 276 L350 315 L350 464 L275 464 L273 323 Q246 292 238 257 Q206 259 188 235 Q168 211 180 191Z');
 cart('M178 193 Q168 221 194 243 Q229 268 257 248',8);lab('M173 162 L198 166 L189 186 L170 181Z');
 capsule('M179 125 Q233 108 267 143 Q297 181 318 236 L357 286 Q346 315 294 339 Q262 305 234 265 Q192 254 166 217 Q144 169 179 125Z');
 // Y-shaped iliofemoral ligament.
 lig('M179 136 Q205 161 245 207 L315 291',21);lig('M245 207 Q272 224 343 279',19);
 lig('M151 225 Q198 254 242 264 L293 318',17);
 lig('M191 200 Q221 180 262 206',10,true);
 // posterior inset with ischiofemoral ligament
 add('<g transform="translate(310 28) scale(.37)">');bone('M12 8 Q105 1 146 57 L159 117 Q112 151 110 193 L58 243 Q23 202 12 8Z');bone('M126 100 Q164 66 200 104 L223 155 L271 201 L262 391 L210 391 L205 230 Q156 201 126 100Z');lig('M75 203 Q132 171 210 151',25);add('</g>');
 mark(164,123,'AIIS region / acetabular rim','bone','Proximal attachment region for iliofemoral ligament.');
 mark(240,206,'Iliofemoral ligament (Y-shaped)','ligament','Strong anterior capsular reinforcement; limits hyperextension.');
 mark(213,259,'Pubofemoral ligament','ligament','Inferomedial capsular reinforcement; helps limit excessive abduction/extension.');
 mark(366,95,'Ischiofemoral ligament (posterior inset)','ligament','Posterior capsular ligament wraps toward femoral neck; distinct from anterior Y ligament.');
 mark(227,207,'Ligament of femoral head (deep projection)','ligament','Connects acetabular region to fovea of head; minor vascular contribution in adults.');
 mark(294,312,'Intertrochanteric line','bone','Anterior capsular/ligament attachment on proximal femur.');
 mark(186,170,'Labrum','labrum','Fibrocartilage around acetabular rim.');
 mark(315,240,'Fibrous capsule','capsule','Surrounds joint; tightly reinforced by capsular ligaments.');
 txt(22,27,'ANTERIOR CAPSULE');txt(432,27,'POSTERIOR INSET','end',11);txt(228,486,'CAPSULAR LIGAMENTS · SEPARATE POSTERIOR VIEW','middle',11);
 }
 break;}
 case 'shoulder':{
 if(cutaway){
 path('M29 82 Q68 22 179 37 Q260 32 329 60 Q393 95 396 167 L374 468 L178 468 Q173 353 116 286 L37 272Z',q('skin'),'#996d65',2,'opacity=".42"');
 muscle('M36 97 Q71 61 132 79 L202 161 L183 222 L44 218Z');
 muscle('M287 73 Q374 94 390 155 Q402 219 371 279 L332 302 Q347 235 322 190 L278 131Z');
 bone('M27 55 Q93 29 168 53 L221 77 Q260 57 304 80 L306 103 L246 112 L176 80 L34 81Z');
 bone('M37 123 Q103 87 146 111 L188 153 Q203 169 197 214 Q190 248 166 272 L83 253 L33 226Z');
 // glenoid rim and articular cartilage
 cart('M187 158 Q209 200 187 254',10);lab('M183 148 L202 157 L195 177 L180 166Z');lab('M189 244 L201 257 L181 273 L175 256Z');
 bone('M248 135 Q282 112 316 143 Q346 172 335 210 Q325 237 300 249 L303 464 L239 464 L238 278 Q211 242 207 209 Q201 166 248 135Z');
 cart('M241 142 Q201 168 207 212 Q211 239 238 263',10);
 fluid(eff?'M198 155 Q212 126 244 118 Q274 110 306 133 Q351 158 351 213 Q349 252 309 277 Q318 309 303 338 Q279 367 243 342 Q209 320 186 269 Q171 246 180 211 Q188 178 198 155Z':'M198 157 Q211 132 244 123 Q272 115 303 138 Q340 163 342 211 Q338 248 305 265 Q299 287 283 300 Q258 315 239 288 Q215 270 187 259 Q177 245 184 215Z');
 // redraw internal bone so fluid remains in enveloping recess not over solid head.
 bone('M248 135 Q282 112 316 143 Q346 172 335 210 Q325 237 300 249 L303 464 L239 464 L238 278 Q211 242 207 209 Q201 166 248 135Z');cart('M241 142 Q201 168 207 212 Q211 239 238 263',10);
 capsule('M198 155 Q212 126 244 118 Q274 110 306 133 Q351 158 351 213 Q349 252 309 277 Q318 309 303 338 Q279 367 243 342 Q209 320 186 269 Q171 246 180 211 Q188 178 198 155Z');synov('M203 158 Q218 133 247 125 Q275 118 301 141 Q342 166 343 212 Q341 249 303 275 Q308 307 296 330 Q271 354 246 334');
 tendon('M137 102 Q194 96 226 115 Q255 122 291 117 L320 145',17);bursa(bur?'M157 81 Q219 62 287 87 Q322 98 337 123 L319 134 Q284 107 239 107 L166 99Z':'M180 89 Q251 72 312 104 L320 112 Q252 84 183 96Z');
 v('M170 298 Q214 283 252 300 L329 302','nerve',7,true);v('M162 310 Q215 301 251 314 L337 316','artery',8,true);v('M151 297 Q167 339 196 414','vein',9,true);
 mark(218,80,'Acromion','bone','Bony roof above glenohumeral joint.');
 mark(250,115,'Supraspinatus tendon','tendon','Superior cuff tendon inserts on greater tuberosity; superficial bursa lies above it.');
 mark(261,87,'Subacromial-subdeltoid bursa','bursa','Extra-articular space between cuff and acromion/deltoid.');
 mark(172,202,'Glenoid','bone','Shallow socket of scapula.');
 mark(191,158,'Glenoid labrum','labrum','Fibrocartilage rim around glenoid; supports socket depth and stability.');
 mark(277,191,'Humeral head','bone','Large articular surface of proximal humerus.');
 mark(212,218,'Articular cartilage','cartilage','Joint-facing hyaline cartilage.');
 mark(267,327,'Axillary recess / effusion','fluid','Inferior lax portion of capsule can distend with fluid; not the default anterior aspiration path.');
 mark(310,275,'Capsule / synovium','capsule','Fibrous attachment around glenoid rim and humeral neck.');
 mark(371,197,'Deltoid muscle','muscle','Superficial shoulder muscular envelope.');
 mark(257,299,'Axillary nerve (projected)','nerve','Wraps surgical neck with posterior circumflex humeral artery.');
 mark(323,317,'Circumflex artery (projected)','artery','Vascular structures surround surgical neck; verify actual trajectory.');
 mark(183,385,'Axillary venous region','vein','Medial relationship varies with position.');
 txt(22,26,'MEDIAL');txt(434,26,'LATERAL','end');txt(228,486,'CORONAL OBLIQUE · GLENOHUMERAL CAVITY','middle',11);
 }else{
 bone('M26 61 Q90 33 169 48 L251 68 L246 87 Q175 71 130 78 L28 85Z');bone('M37 118 Q111 81 164 109 L202 156 Q215 187 200 239 L162 274 L40 240Z');bone('M208 106 Q233 91 260 111 L278 137 L255 153 L226 129Z');
 bone('M246 148 Q289 111 326 145 Q364 184 340 217 L304 246 L307 464 L240 464 L238 274 Q208 239 209 208 Q209 168 246 148Z');cart('M243 150 Q200 183 211 221 Q216 248 238 265',8);
 lab('M193 149 L212 158 L205 181 L190 167Z');
 capsule('M199 151 Q236 111 283 125 Q344 137 354 192 Q363 250 322 278 Q326 337 282 351 Q232 346 209 284 Q180 243 183 202Z');
 lig('M245 131 Q268 139 311 163',14);lig('M197 169 Q228 152 262 162',13);lig('M199 204 Q247 190 285 219',17);lig('M201 245 Q225 280 268 310 L317 267',19);
 tendon('M100 126 Q161 106 223 117 Q264 106 310 135',18);tendon('M96 188 Q145 163 194 189 L263 205',15);
 // Posterior cuff inset for distinct surfaces.
 add('<g transform="translate(324 27) scale(.34)">');bone('M11 45L161 20L207 85L188 193L40 251Z');bone('M211 91Q270 67 299 123L284 375L230 375L229 195Q192 158 211 91Z');muscle('M19 65L162 41L223 107L208 140Z');muscle('M39 149L160 105L217 151L209 181L42 224Z');tendon('M104 221Q164 206 218 178',15);add('</g>');
 mark(252,127,'Coracoid','bone','Anteromedial bony landmark; coracohumeral ligament begins near base.');
 mark(298,153,'Coracohumeral ligament','ligament','Supports superior capsule and rotator interval.');
 mark(220,163,'Superior glenohumeral ligament','ligament','Anterior capsular reinforcement.');
 mark(240,199,'Middle glenohumeral ligament','ligament','Contributes to anterior stability.');
 mark(272,311,'Inferior glenohumeral ligament complex','ligament','Capsular hammock important during abduction; vulnerable in anterior instability.');
 mark(178,116,'Supraspinatus','tendon','Superior rotator cuff tendon.');
 mark(156,182,'Subscapularis','tendon','Anterior rotator cuff tendon inserts on lesser tubercle.');
 mark(380,74,'Infraspinatus (posterior inset)','muscle','Posterior cuff external rotator.');
 mark(383,108,'Teres minor (posterior inset)','tendon','Posteroinferior cuff; external rotation.');
 mark(199,157,'Labrum','labrum','Glenoid rim fibrocartilage; anterior-inferior injury possible in dislocation.');
 txt(22,26,'ANTERIOR');txt(434,26,'POSTERIOR INSET','end',11);txt(228,486,'GLENOHUMERAL LIGAMENTS AND ROTATOR CUFF','middle',11);
 }
 break;}
 case 'ankle':{
 if(cutaway){
 path('M106 18 L355 18 L345 164 Q364 211 377 270 L385 405 L349 468 L121 468 Q88 408 96 294 Q107 238 111 164Z',q('skin'),'#996d65',2,'opacity=".45"');
 bone('M139 22 L278 22 L283 162 Q299 184 285 214 L265 247 L245 245 L245 219 L150 219 Q132 257 119 239 L115 213 Q124 174 135 165Z');
 bone('M311 22 L339 22 L339 181 Q354 206 341 262 L323 270 L310 247 L303 218 L309 182Z');
 cart('M127 229 Q132 214 149 216 L260 216 L271 235',9);cart('M322 234 L323 260',8);
 fluid(eff?'M123 211 Q147 193 165 207 L264 204 Q288 192 308 209 L329 259 Q344 298 310 325 Q231 348 143 324 Q110 296 123 211Z':'M141 220 Q221 212 278 221 L314 266 Q328 290 310 302 Q235 318 149 304 L137 272Z');
 bone('M152 246 Q205 219 266 239 L313 268 Q329 284 306 312 Q245 335 183 311 L148 291Q133 268 152 246Z');cart('M148 255 Q200 224 266 243 L304 267',10);
 bone('M143 323 Q212 301 272 322 Q323 341 342 370 L329 449 L169 454 Q137 400 143 323Z');
 capsule('M123 211 Q147 193 165 207 L264 204 Q288 192 308 209 L329 259 Q344 298 310 325 Q231 348 143 324 Q110 296 123 211Z');
 lig('M130 239 Q136 287 175 323',20);lig('M324 258 Q324 304 290 334',16);
 v('M101 27 Q90 133 92 216 L101 407','artery',8,true);v('M84 31 Q75 138 79 216 L89 407','vein',9,true);v('M70 39 Q64 130 65 214 L74 405','nerve',6,true);
 mark(202,119,'Distal tibia','bone','Forms roof and medial side of mortise.');
 mark(328,188,'Distal fibula','bone','Lateral malleolus supports ankle mortise.');
 mark(125,232,'Medial malleolus','bone','Origin of deltoid ligament.');
 mark(243,223,'Tibiotalar cartilage','cartilage','Articular surface lines tibial plafond and talar dome.');
 mark(218,277,'Talus','bone','Talar dome fits the tibiofibular mortise.');
 mark(235,330,'Capsular recess / fluid','fluid','Synovial fluid occupies talocrural joint and its recesses.');
 mark(284,389,'Calcaneus','bone','Inferior to talus; subtalar joint is separate.');
 mark(145,278,'Deltoid ligament region','ligament','Medial stabilizer; see ligament view.');
 mark(323,294,'Lateral collateral complex','ligament','Connects fibula to talus and calcaneus.');
 mark(101,218,'Posterior tibial artery (medial projection)','artery','Assess posterior tibial AND dorsalis pedis pulses with dislocation.');
 mark(70,262,'Tibial nerve (medial projection)','nerve','Deep behind medial malleolus.');
 txt(22,26,'MEDIAL');txt(434,26,'LATERAL','end');
 }else{
 const mini=(x,medial)=>{add('<g transform="translate('+x+' 0)">');bone('M60 49 L122 49 L123 215 Q136 235 114 254 L77 251 Q58 240 62 211Z');bone('M133 48 L153 48 L160 223 Q171 247 152 272 L137 265 L132 235Z');bone('M67 271 Q102 242 155 265 L187 294 L178 324 L80 325 Q57 310 67 271Z');bone('M79 328 Q121 305 166 337 L180 403 L76 427Z');
 if(medial){lig('M82 247 L71 314',13);lig('M82 247 L120 328',17);lig('M82 247 L151 297',13);lig('M82 247 L169 338',12);}else{lig('M148 261 L90 281',14);lig('M148 261 L167 287',12);lig('M148 261 L133 358',14);lig('M126 173 Q144 189 153 201',10);}
 add('</g>')};
 mini(0,false);mini(230,true);line(225,20,225,455,'#57717e',1,'stroke-dasharray="5 5"');mark(109,276,'ATFL','ligament','Anterior talofibular ligament limits excessive inversion in plantarflexion.');mark(166,284,'PTFL','ligament','Posterior talofibular ligament is a posterior lateral stabilizer.');mark(138,325,'CFL','ligament','Calcaneofibular ligament spans fibula to calcaneus.');mark(141,191,'Distal tibiofibular syndesmosis','ligament','Maintains tibia-fibula mortise integrity.');mark(323,288,'Deltoid ligament fan','ligament','Medial stabilizer resisting eversion; fibers span talus, calcaneus and navicular.');txt(115,26,'LATERAL','middle');txt(343,26,'MEDIAL','middle');
 }txt(228,486,'ANKLE · TALUS AND MORTISE','middle',11);break;}
 case 'wrist':{
 // Dorsal carpal map with individual bones and separable joint lines.
 path('M100 20L340 20L333 164Q344 222 371 264L365 468L87 468L85 265Q112 218 107 162Z',q('skin'),'#996d65',2,'opacity=".35"');
 bone('M121 24 L240 24 L243 157 Q259 179 238 204 L126 205 Q112 189 124 157Z');bone('M274 24 L313 24 L310 176 Q333 192 309 210 L268 205 Q263 185 274 171Z');
 const carp=(d)=>bone(d);
 carp('M126 233 Q146 204 180 216 L199 248 L177 270 L135 267Z'); // scaphoid
 carp('M203 217 Q235 205 256 226 L258 268 L215 270 L198 244Z'); // lunate
 carp('M269 218 Q294 209 319 231 L330 263 L287 275 L268 254Z');
 ell(317,252,12,17,q('bone'),'#ad927a',2);
 carp('M103 299 Q121 270 149 281 L168 313 L146 346 L112 339Z');carp('M174 282 L210 281 L223 316 L213 349 L172 347 L160 314Z');carp('M227 282 Q251 272 270 291 L267 351 L227 351 L216 316Z');carp('M283 285 Q324 271 343 298 L337 351 L282 351 L272 316Z');
 bone('M108 359 L149 354 L145 464 L94 464Z');bone('M169 358 L205 358 L201 464 L166 464Z');bone('M228 360 L268 359 L270 464 L228 464Z');bone('M288 360 L337 357 L359 464 L306 464Z');
 if(cutaway){fluid(eff?'M121 203 Q227 182 310 211 L318 220 Q229 205 121 225Z':'M126 205 Q227 196 310 212 L308 219 Q224 204 126 214Z');fluid(eff?'M132 268 Q232 254 330 271 L341 283 Q229 279 127 286Z':'M133 270 Q230 262 330 274 L327 279 Q225 271 129 279Z');capsule('M115 187 Q236 173 325 193 Q349 234 349 290 L342 352 M115 187 Q95 239 100 301 L112 352');cart('M130 208 Q228 200 267 219',5);v('M108 32 Q98 130 105 210 L96 417','artery',7,true);v('M337 36 Q349 132 347 219 L358 417','artery',7,true);v('M231 54 Q237 185 245 265 L244 420','nerve',6,true);}
 else{lig('M185 233 L215 237',13);lig('M254 239 L280 238',13);lig('M157 277 L207 289',12);lig('M235 269 L249 301',13);lig('M275 199 Q299 203 320 215',17);lig('M124 197 Q124 263 150 290',11);lig('M312 209 Q337 256 328 293',11);v('M245 58 Q240 188 245 265 L245 420','nerve',6,true);}
 mark(185,140,'Distal radius','bone','Main articular surface of radiocarpal joint.');mark(295,142,'Distal ulna','bone','Separated from proximal carpal row by TFCC.');mark(158,243,'Scaphoid','bone','Radial proximal row.');mark(232,238,'Lunate','bone','Central proximal row; assess alignment with capitate.');mark(292,243,'Triquetrum','bone','Ulnar proximal row.');mark(315,251,'Pisiform (volar projection)','bone','Sesamoid within flexor carpi ulnaris tendon.');mark(126,318,'Trapezium','bone','Distal radial row.');mark(191,316,'Trapezoid','bone','Distal row.');mark(248,317,'Capitate','bone','Central distal row; key alignment with lunate on lateral radiograph.');mark(308,318,'Hamate','bone','Distal ulnar row.');
 if(cutaway){mark(212,207,'Radiocarpal joint','fluid','Joint fluid in space between radius/TFCC and proximal carpal row.');mark(210,276,'Midcarpal joint','fluid','Separate articulation between proximal and distal rows.');mark(243,395,'Median nerve (volar projected)','nerve','Carpal tunnel compression is a concern with lunate/perilunate dislocations.');}
 else{mark(200,235,'Scapholunate ligament','ligament','Intrinsic stabilizer between scaphoid and lunate.');mark(268,239,'Lunotriquetral ligament','ligament','Intrinsic stabilizer between lunate and triquetrum.');mark(299,204,'TFCC region','ligament','Triangular fibrocartilage complex supports ulnar wrist and distal radioulnar joint.');mark(239,291,'Midcarpal stabilizers (simplified)','ligament','Intercarpal capsular/ligamentous connections.');mark(245,395,'Median nerve (volar projected)','nerve','At risk with carpal malalignment.');}
 txt(22,26,'RADIAL');txt(434,26,'ULNAR','end');txt(228,486,'DORSAL CARPAL MAP · PISIFORM PROJECTED','middle',11);break;}
 case 'finger':{
 path('M153 20 Q226 0 287 22 L293 173 Q311 231 290 273 L298 468 L142 468 L144 283 Q119 238 143 185Z',q('skin'),'#996d65',2,'opacity=".42"');
 bone('M180 22 L264 22 L262 177 Q284 204 270 224 Q247 238 220 232 Q188 231 175 209 Q163 188 180 173Z');
 bone('M180 264 Q221 240 264 262 Q280 280 262 301 L267 464 L177 464 L180 301 Q166 286 180 264Z');
 cart('M176 206 Q221 242 270 212',9);cart('M178 269 Q224 245 264 267',9);
 if(cutaway){fluid(eff?'M161 203 Q171 229 221 237 Q271 236 284 212 L295 254 Q285 282 265 271 Q223 248 179 270 Q157 279 151 249Z':'M178 223 Q223 240 270 223 L277 248 Q222 248 175 259Z');capsule('M160 202 Q147 235 155 260 L177 289 M284 206 Q297 238 287 264 L265 292');lig('M172 233 L170 282',20);tendon('M141 27 Q136 155 142 231 Q136 328 145 464',12);tendon('M287 24 Q293 160 288 225 Q299 333 291 464',12);v('M122 24 L122 464','artery',6,true);v('M109 24 L109 464','nerve',5,true);}
 else{lig('M180 208 Q167 239 184 280',22);lig('M263 208 Q279 240 263 280',22);lig('M167 241 Q224 256 279 241',14,true);tendon('M219 24 L221 203 Q219 237 220 267 L221 464',14);tendon('M288 24 Q291 185 278 244 L288 464',10);}
 mark(222,119,'Middle phalanx','bone','Distal articulation in PIP joint.');mark(228,365,'Proximal phalanx','bone','Proximal articulation in PIP joint.');mark(246,222,'Hyaline cartilage','cartilage','Articular surface of phalangeal joint.');
 if(cutaway){mark(220,246,'PIP joint cavity','fluid','Synovial fluid is located between the articular surfaces inside the capsule.');mark(170,264,'Volar plate','ligament','Resists hyperextension; can avulse with dorsal dislocation.');mark(142,331,'Flexor tendon','tendon','Volar tendon path.');mark(287,335,'Extensor mechanism','tendon','Dorsal tendon path.');mark(122,208,'Digital artery (volar-lateral projected)','artery','Digital neurovascular bundles run volar-laterally.');mark(109,300,'Digital nerve (projected)','nerve','Examine sensation and perfusion before and after reduction.');}
 else{mark(179,244,'Collateral ligament','ligament','Medial/lateral restraint to lateral deviation.');mark(268,245,'Opposite collateral ligament','ligament','Same function on opposite side.');mark(212,249,'Volar plate (deep projection)','ligament','Reinforces volar capsule.');mark(221,182,'Central slip / extensor mechanism','tendon','Central slip attaches to dorsal base of middle phalanx; injury can cause boutonnière deformity.');}
 txt(22,26,cutaway?'VOLAR':'COLLATERAL VIEW');txt(434,26,cutaway?'DORSAL':'DORSAL MECHANISM','end');txt(228,486,'PIP JOINT · SIMPLIFIED SECTION','middle',11);break;}
 }
 let defs='<defs><linearGradient id="'+id+'-bone"><stop stop-color="#aa8f79"/><stop offset=".16" stop-color="#dfc4a1"/><stop offset=".55" stop-color="#f5e6c8"/><stop offset="1" stop-color="#b59b81"/></linearGradient><pattern id="'+id+'-trab" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M2 4L7 1L11 7L6 12L1 8Z" fill="none" stroke="#aa8f79" stroke-width=".7"/><circle cx="6" cy="5" r=".85" fill="#9b7768"/></pattern><linearGradient id="'+id+'-skin"><stop stop-color="#dfaa92"/><stop offset="1" stop-color="#a76f76"/></linearGradient><linearGradient id="'+id+'-muscle"><stop stop-color="#6d354a"/><stop offset=".4" stop-color="#b76069"/><stop offset="1" stop-color="#d18c83"/></linearGradient><pattern id="'+id+'-fibres" width="7" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><path d="M1 0V13M5 0V13" stroke="#f2b0a0" stroke-width="1" opacity=".7"/></pattern><linearGradient id="'+id+'-fat"><stop stop-color="#a97448"/><stop offset=".5" stop-color="#edc886"/><stop offset="1" stop-color="#ba915c"/></linearGradient><pattern id="'+id+'-fatdots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="4" stroke="#986948" fill="none" stroke-width=".75"/></pattern><linearGradient id="'+id+'-cart"><stop stop-color="#57a8ac"/><stop offset=".6" stop-color="#b3e5d4"/><stop offset="1" stop-color="#79b7b9"/></linearGradient><linearGradient id="'+id+'-tendon"><stop stop-color="#ad8b7b"/><stop offset=".5" stop-color="#f1d8bd"/><stop offset="1" stop-color="#bca594"/></linearGradient><linearGradient id="'+id+'-lig"><stop stop-color="#bda778"/><stop offset=".5" stop-color="#f4e3b8"/><stop offset="1" stop-color="#b69d77"/></linearGradient><linearGradient id="'+id+'-lab"><stop stop-color="#476781"/><stop offset=".6" stop-color="#9ab8d2"/><stop offset="1" stop-color="#5d7e9c"/></linearGradient><radialGradient id="'+id+'-fluid"><stop stop-color="'+(eff?'#63e0ec':'#357d94')+'"/><stop offset="1" stop-color="'+fluidColor+'"/></radialGradient><radialGradient id="'+id+'-bursa"><stop stop-color="#dfb2f0"/><stop offset="1" stop-color="#9166b3"/></radialGradient><pattern id="'+id+'-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#7b9da9" stroke-opacity=".08"/></pattern></defs>';
 const markers=marks.map((m,i)=>'<g class="jp-marker" data-jmark="'+i+'" role="button" aria-label="'+esc(m.label)+'" tabindex="0"><circle cx="'+m.x+'" cy="'+m.y+'" r="12" fill="#112b39" stroke="'+JC[m.type]+'" stroke-width="2"/><text x="'+m.x+'" y="'+(m.y+4.3)+'" text-anchor="middle" font-family="system-ui" font-size="12" font-weight="750" fill="#f3ffff">'+(i+1)+'</text></g>').join('');
 return {svg:'<svg viewBox="0 0 456 500" role="img" aria-label="'+esc(JOINT_INFO[kind].name+' '+(cutaway?'joint cavity and surrounding tissue':'ligament and stabilizer anatomy'))+'" xmlns="http://www.w3.org/2000/svg">'+defs+'<rect width="456" height="500" fill="url(#'+id+'-grid)"/>'+parts.join('')+markers+'</svg>',marks};
}
// An independent interactive measurement example. Distances are fictional, not anatomical norms.
let JE={mode:'capsule',fluid:'effusion',selected:0,depth:null,kind:null};
function depthPlate(info,d,angle){
 // Scale labels along y, 0–10 cm; d is the fictional perpendicular skin-to-near-wall distance.
 const S=33,top=62,fluidTop=top+d*S,fluidBottom=fluidTop+0.85*S,center=(fluidTop+fluidBottom)/2;
 const minor=Array.from({length:21},(_,i)=>'<path d="M40 '+(top+i*S/2)+'h'+(i%2===0?13:7)+'" stroke="#acc3cb" stroke-width="'+(i%2===0?1.5:.8)+'"/>'+(i%2===0?'<text x="33" y="'+(top+i*S/2+4)+'" text-anchor="end" font-family="system-ui" font-size="12" fill="#d3e3e7">'+i/2+'</text>':'')).join('');
 let dx=Math.tan(angle*Math.PI/180)*(fluidTop-top);
 let pathLen=Math.sqrt(d*d+(dx/S)**2);
 let title='Synthetic depth demonstration — '+info.name;
 return {svg:'<svg viewBox="0 0 580 430" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="jd-bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#758086"/><stop offset="1" stop-color="#202a31"/></linearGradient><pattern id="jd-noise" width="13" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="3" r=".9" fill="#c0c8c8" opacity=".55"/><path d="M4 6L9 7M9 1L12 2M2 10L8 11" stroke="#b6bfbf" stroke-opacity=".3"/></pattern><pattern id="jd-fibres" width="7" height="8" patternUnits="userSpaceOnUse"><path d="M0 1L7 4M0 4L7 7" stroke="#c9cdcd" stroke-width=".6" opacity=".45"/></pattern></defs><rect width="580" height="430" fill="#122630"/><text x="23" y="24" fill="#c0d2d7" font-size="13" font-weight="650">cm</text><text x="80" y="24" fill="#d4e7e9" font-size="14" font-weight="750">SIMULATED ULTRASOUND-STYLE SECTION</text><rect x="63" y="'+top+'" width="474" height="330" rx="6" fill="url(#jd-bg)"/><rect x="63" y="'+top+'" width="474" height="330" rx="6" fill="url(#jd-noise)"/><path d="M64 '+top+'H537" stroke="#e4ddd1" stroke-width="4"/><path d="M64 '+(top+8)+' Q220 '+(top+15)+' 537 '+(top+9)+'" stroke="#b4bdc1" stroke-width="3" fill="none"/><path d="M64 '+(top+16)+' Q240 '+(fluidTop-10)+' 537 '+(fluidTop-4)+' L537 '+(fluidTop+4)+' Q280 '+(fluidTop-13)+' 64 '+(top+23)+'Z" fill="url(#jd-fibres)" stroke="#bac0c0" stroke-width="1.2" opacity=".75"/><path d="M128 '+(fluidTop+11)+' Q240 '+(fluidTop-11)+' 329 '+fluidTop+' Q422 '+(fluidTop+2)+' 494 '+(fluidTop+16)+' L481 '+fluidBottom+' Q310 '+(fluidBottom+9)+' 146 '+fluidBottom+'Z" fill="#112c39" stroke="#79e2dc" stroke-width="2"/><path d="M92 '+(fluidBottom+17)+' Q284 '+(fluidBottom+9)+' 520 '+(fluidBottom+20)+'" fill="none" stroke="#e5e1d9" stroke-width="6"/><path d="M94 '+(fluidBottom+23)+' Q280 '+(fluidBottom+15)+' 518 '+(fluidBottom+26)+'V392H94Z" fill="#0f141a" opacity=".82"/><text x="485" y="'+(fluidTop+15)+'" text-anchor="end" fill="#b3fff0" font-size="12" font-weight="700">Fluid pocket</text><text x="488" y="'+(fluidBottom+35)+'" text-anchor="end" fill="#bfcad0" font-size="12">Bone cortex / shadow</text><path d="M'+(329-dx)+' '+top+' L329 '+fluidTop+'" fill="none" stroke="#f6d98f" stroke-width="2" stroke-dasharray="8 5"/><circle cx="329" cy="'+fluidTop+'" r="5" fill="#f6d98f"/><text x="'+(329-dx-5)+'" y="'+(top-8)+'" fill="#f6d98f" font-size="12">Oblique path (geometry only)</text><path d="M329 '+top+'V'+fluidTop+'" stroke="#70ecda" stroke-width="2.5"/><path d="M320 '+top+'H339M320 '+fluidTop+'H339" stroke="#70ecda" stroke-width="2.5"/><rect x="334" y="'+(top+(fluidTop-top)/2-13)+'" width="88" height="24" rx="5" fill="#153e43" stroke="#6bdaca"/><text x="378" y="'+(top+(fluidTop-top)/2+4)+'" text-anchor="middle" fill="#d5fff5" font-family="system-ui" font-size="13" font-weight="750">'+d.toFixed(1)+' cm</text><path d="M495 '+fluidTop+'V'+fluidBottom+'" stroke="#9fcfdb" stroke-width="1.8"/><path d="M489 '+fluidTop+'H501M489 '+fluidBottom+'H501" stroke="#9fcfdb" stroke-width="1.8"/>'+minor+'<text x="65" y="414" fill="#afc6cb" font-size="12">Fictional model; not an ultrasound image or a safe insertion-depth calculator.</text></svg>',pathLen};
}
let JEangle=20;
const jLayers={knee:['Skin','Subcutaneous fat','Lateral retinacular / capsular tissue','Synovial lining','Intra-articular fluid'],elbow:['Skin','Subcutaneous tissue','Lateral soft-spot tissues','Capsule / synovial lining','Intra-articular fluid'],hip:['Skin','Subcutaneous fat','Anterior muscle / soft tissues (route-dependent)','Anterior capsule / synovium','Capsular recess fluid'],shoulder:['Skin','Subcutaneous tissue','Anterior soft tissues (route-dependent)','Joint capsule / synovium','Glenohumeral cavity']};
function layerStrip(scene){return '<div class="jp-note small"><strong>Skin-to-target structures (conceptual)</strong><div class="jp-layerstrip">'+jLayers[scene].map((t,i)=>'<span style="--lc:'+['#bd8d7d','#d3ab72','#b8a18c','#d69aa8','#64d8e1'][i]+'">'+esc(t)+'</span>').join('')+'</div><span>Actual layers depend on selected approach, anatomy and position. Avoid tendon, cartilage and neurovascular structures where possible; not a procedural route template.</span></div>'}
function landmarkMap(p){
 if(['ankle','wrist','finger'].includes(p.scene))return '<div class="jp-note small"><strong>Portal relationship</strong><span>Use the interactive approach selector at the top of this module to compare the selected joint windows; the measurement model below is conceptual.</span></div>';
 let body='',caption='';
 if(p.scene==='knee'){body='<path d="M131 47 Q174 23 211 49 L223 82 Q206 120 174 143 Q140 121 124 88Z" fill="#e8d3ac" stroke="#b49c81" stroke-width="2"/><path d="M164 8L164 40M180 8L180 40" stroke="#c8aa94" stroke-width="10" stroke-linecap="round"/><path d="M174 143L187 192" stroke="#c8aa94" stroke-width="13" stroke-linecap="round"/><circle cx="131" cy="47" r="4" fill="#d6dfde"/><path d="M96 47H131M96 12V47" stroke="#8df2d8" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M96 52V43M131 52V43M91 12H101M91 47H101" stroke="#8df2d8" stroke-width="2"/><circle cx="96" cy="12" r="5.5" fill="#8df2d8"/><text x="110" y="62" fill="#b1ffea" font-size="12" text-anchor="middle">1 cm</text><text x="88" y="34" fill="#b1ffea" font-size="12" text-anchor="end">1 cm</text><text x="174" y="85" fill="#493b41" text-anchor="middle" font-size="14" font-weight="700">Patella</text><text x="19" y="184" fill="#c1d0d6" font-size="11">LATERAL</text><text x="313" y="184" fill="#c1d0d6" text-anchor="end" font-size="11">MEDIAL</text>';caption='Superolateral surface offset example; not insertion depth. Right knee, anterior view.'}
 else if(p.scene==='elbow'){body='<path d="M55 22L126 22 155 68Q169 87 149 111Q130 125 115 109L90 78Z" fill="#e8d3ac" stroke="#b49c81" stroke-width="2"/><path d="M106 112Q94 136 120 146L283 146 283 177 125 177Q83 167 80 138Z" fill="#e8d3ac" stroke="#b49c81" stroke-width="2"/><path d="M173 108Q193 90 206 111L282 106 282 133 202 141Q180 140 173 125Z" fill="#e8d3ac" stroke="#b49c81" stroke-width="2"/><path d="M143 87L111 133L189 117Z" fill="#69dcc42a" stroke="#85e5d0" stroke-width="2" stroke-dasharray="5 3"/><circle cx="148" cy="113" r="5.5" fill="#80ebd3"/><text x="143" y="78" font-size="11" fill="#eef1e6" text-anchor="middle">Epicondyle</text><text x="93" y="150" font-size="11" fill="#eef1e6" text-anchor="end">Olecranon</text><text x="208" y="91" font-size="11" fill="#eef1e6">Radial head</text><text x="159" y="100" fill="#b1ffea" font-size="11">Soft spot</text>';caption='Lateral triangle: three palpable bones identify the soft spot; no fixed depth.'}
 else if(p.scene==='hip'){body='<path d="M46 21Q115 5 153 42L166 74Q136 99 114 112L73 101Z" fill="#ead6b5" stroke="#ad9478" stroke-width="2"/><circle cx="155" cy="96" r="36" fill="#dfc4a1" stroke="#f4e1c1" stroke-width="2"/><path d="M177 109L229 144 242 194H190L190 151 167 129Z" fill="#e8d3ac" stroke="#b49c81" stroke-width="2"/><path d="M147 24Q219 27 273 65" stroke="#e1bca3" stroke-width="6" fill="none"/><path d="M184 74Q218 91 227 130" stroke="#65d6d7" stroke-width="10" fill="none"/><rect x="192" y="59" width="83" height="24" rx="5" fill="#b4c6c9" stroke="#edf2f2" transform="rotate(25 192 59)"/><circle cx="74" cy="151" r="11" fill="#7aace4"/><circle cx="98" cy="151" r="10" fill="#ee7569"/><circle cx="123" cy="151" r="7" fill="#efdb83"/><text x="73" y="155" fill="#122731" font-size="10" text-anchor="middle">V</text><text x="98" y="155" fill="#122731" font-size="10" text-anchor="middle">A</text><text x="123" y="155" fill="#122731" font-size="10" text-anchor="middle">N</text><text x="147" y="35" fill="#c4e8e1" font-size="12">US probe / joint</text><text x="43" y="179" fill="#c8d9de" font-size="11">MEDIAL</text><text x="293" y="179" text-anchor="end" fill="#c8d9de" font-size="11">LATERAL</text>';caption='Conceptual anterior hip orientation. Femoral bundle, medial to lateral: V–A–N; Doppler and real-time guidance required.'}
 else{body='<path d="M37 36Q97 11 163 34L196 50 189 67L118 52 38 58Z" fill="#e8d3ac" stroke="#b49c81" stroke-width="2"/><path d="M120 64Q158 39 178 70L198 97 177 111 147 87Z" fill="#e8d3ac" stroke="#b49c81" stroke-width="2"/><path d="M228 66Q263 56 281 89Q295 116 270 140L274 195 218 195 217 143Q197 115 210 93Z" fill="#e8d3ac" stroke="#b49c81" stroke-width="2"/><path d="M197 98L209 118" stroke="#66dfd0" stroke-width="9" stroke-linecap="round"/><circle cx="197" cy="109" r="6" fill="#80ebd3"/><text x="115" y="77" font-size="11" fill="#f1eee4">Coracoid</text><text x="256" y="89" text-anchor="middle" font-size="11" fill="#493b41" font-weight="700">Humeral head</text><text x="142" y="129" font-size="11" fill="#b1ffea">Joint region</text>';caption='Anterior surface relation: inferior/lateral to coracoid and medial to humeral head; no fixed insertion depth.'}
 return '<div class="jp-visual jp-landmark-map"><div class="jp-plane">Surface relationship</div><svg viewBox="0 0 330 200" role="img" aria-label="'+esc(caption)+'" xmlns="http://www.w3.org/2000/svg"><rect width="330" height="200" fill="#25424e"/>'+body+'</svg><div class="jp-caption">'+esc(caption)+'</div></div>';
}
function drawJointExplorer(p,reset=false){
 const el=document.getElementById('joint-explorer'); if(!el)return;
 const info=JOINT_INFO[p.scene];if(!info){el.innerHTML='';el.hidden=true;return;}
 if(reset||JE.kind!==p.scene){JE={mode:'capsule',fluid:'effusion',selected:0,depth:info.depth||2,kind:p.scene};JEangle=20;}
 el.hidden=false;let aspiration=p.group==='Joint aspiration';const modes=[['capsule','Capsule & fluid'],['ligaments','Ligaments & stabilizers'],...(aspiration?[['depth','Depth & equipment']]:[])];
 let mode=JE.mode, isDepth=mode==='depth';
 let html='<section class="joint-lab"><div class="joint-lab-header"><div><div class="eyebrow">Detailed joint anatomy</div><h2>'+esc(info.name)+' · '+esc(info.caption)+'</h2><p>'+(aspiration?'Study the intra-articular target, nearby tissue, and patient-specific measurement.':'Normal anatomy reference for the injured joint; not a reduction technique.')+'</p></div><span class="jp-modebadge">Layered sectional plates</span></div><div class="jp-toolbar"><div class="seg">'+modes.map(([m,t])=>'<button class="btn '+(mode===m?'active':'')+'" aria-pressed="'+(mode===m)+'" data-jmode="'+m+'">'+t+'</button>').join('')+'</div>'+(mode==='capsule'?'<label class="jp-fluid">Fluid state <select id="jp-fluid"><option value="normal" '+(JE.fluid==='normal'?'selected':'')+'>Minimal physiologic fluid</option><option value="effusion" '+(JE.fluid==='effusion'?'selected':'')+'>Joint effusion</option>'+(['knee','elbow','hip','shoulder'].includes(p.scene)?'<option value="bursa" '+(JE.fluid==='bursa'?'selected':'')+'>Bursal fluid / bursitis</option>':'')+'</select></label>':'')+'</div>';
 if(!isDepth){
  const plate=jointPlate(p.scene,mode,JE.fluid);if(JE.selected>=plate.marks.length)JE.selected=0;const selected=plate.marks[JE.selected]||plate.marks[0];
  html+='<div class="jp-layout"><div class="jp-visual"><div class="jp-plane">'+esc(info.planes[mode==='capsule'?0:1])+'</div><div id="jp-svg" class="jp-svg">'+plate.svg+'</div><div class="jp-caption">Original sectional schematic · projected anatomy is marked · not to scale</div></div><div class="jp-aside"><div class="jp-selected"><div class="jp-structure-label"><i style="background:'+JC[selected.type]+'"></i>'+esc(selected.type==='labrum'?'Fibrocartilage':selected.type)+'</div><h3 id="jp-selected-title">'+(JE.selected+1)+'. '+esc(selected.label)+'</h3><p id="jp-selected-desc">'+esc(selected.desc)+'</p></div><div class="jp-structure-list" role="list" aria-label="Anatomic structures">'+plate.marks.map((m,i)=>'<button class="jp-structure '+(i===JE.selected?'selected':'')+'" data-jselect="'+i+'" aria-pressed="'+(i===JE.selected)+'"><span class="jp-number" style="--structure:'+JC[m.type]+'">'+(i+1)+'</span><span>'+esc(m.label)+'</span></button>').join('')+'</div></div></div><div class="jp-note"><strong>'+(mode==='capsule'?(JE.fluid==='effusion'?'Joint effusion':JE.fluid==='normal'?'Normal fluid':'Extra-articular bursal fluid'):'Key relationship')+'</strong><span>'+esc(mode==='capsule'?info.fluidNote:'Ligaments stabilize articulating bones; tendons connect muscle to bone. Capsule, menisci or labrum, and cartilage have distinct functions. View the capsule tab to see where fluid collects.')+'</span></div>';
 }else{
  const d=depthPlate(info,JE.depth,JEangle);
  const usLegend=info.depthTissue;
  html+='<div class="jp-depthgrid"><div class="jp-visual"><div class="jp-plane">Measurement model · perpendicular distance and oblique path</div><div class="jp-svg" id="jp-depth-svg">'+d.svg+'</div><div class="jp-depth-controls"><label for="jp-depth-slider">Simulated skin-to-fluid depth <output id="jp-depth-out">'+JE.depth.toFixed(1)+' cm</output></label><input type="range" id="jp-depth-slider" min="0.5" max="7.5" step="0.1" value="'+JE.depth+'"><label for="jp-angle-slider">Illustrative path angle from perpendicular <output id="jp-angle-out">'+JEangle+'°</output></label><input type="range" id="jp-angle-slider" min="0" max="35" step="5" value="'+JEangle+'"><p class="jp-model">Fictional model only. The colored bracket is perpendicular skin-to-near-fluid measurement, not a prescribed travel distance. The yellow line illustrates why angle changes length; it is not a recommended trajectory.</p></div></div><div class="jp-aside jp-measure"><div class="jp-selected"><div class="jp-structure-label">Equipment reference · not a depth limit</div><h3>'+esc(info.needle)+'</h3><p>Syringe: '+esc(info.syringe)+'. Choose the needle for patient anatomy and technique; do not advance the full shaft merely because it is available.</p></div><div class="jp-metric"><span>Simulated perpendicular depth</span><strong id="jp-metric-depth">'+JE.depth.toFixed(1)+' cm</strong><small>Near edge of fictional fluid pocket</small></div><div class="jp-metric"><span>Illustrated oblique segment length</span><strong id="jp-metric-path">'+d.pathLen.toFixed(1)+' cm</strong><small>Geometry demonstration, not a patient instruction</small></div><div class="jp-note small"><strong>Surface landmark versus depth</strong><span>'+esc(info.entry)+'</span></div>'+landmarkMap(p)+layerStrip(p.scene)+'<div class="jp-note small"><strong>Actual depth varies</strong><span>'+esc(usLegend)+' Measure the actual fluid pocket, identify a vessel-free route, and visualize the tip in real time when using ultrasound. Do not use an illustration to determine insertion depth.</span></div></div></div><div class="jp-note warn"><strong>'+ (p.scene==='knee'?'5 cm is not a universal safe maximum':'Equipment length is not insertion depth')+'</strong><span>Stop advancing when appropriate free fluid return or direct visualization confirms access. If resistance, bone contact, no return, unexpected pain, or uncertain tip position occurs, stop, reassess and use imaging or experienced help rather than advancing to a predetermined depth. No fixed depth guarantees safety.</span></div>';
 }
 html+='<div class="jp-legend">'+[['bone','Bone'],['cartilage','Hyaline cartilage'],['fluid','Synovial fluid'],['capsule','Capsule'],['synovium','Synovium'],['ligament','Ligament'],['tendon','Tendon'],['labrum','Fibrocartilage'],['fat','Fat pad'],['bursa','Bursa'],['artery','Artery'],['vein','Vein'],['nerve','Nerve']].map(([k,t])=>'<span><i style="background:'+JC[k]+'"></i>'+t+'</span>').join('')+'</div><details class="jp-sources"><summary>Anatomy and equipment references</summary>'+info.refs.map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+'</a>').join('')+'</details></section>';
 el.innerHTML=html;
 el.querySelectorAll('[data-jmode]').forEach(b=>b.onclick=()=>{JE.mode=b.dataset.jmode;JE.selected=0;drawJointExplorer(p)});
 let sel=el.querySelector('#jp-fluid');if(sel)sel.onchange=e=>{JE.fluid=e.target.value;drawJointExplorer(p)};
 if(!isDepth){
  function selectStructure(i){JE.selected=i;const a=jointPlate(p.scene,JE.mode,JE.fluid),m=a.marks[i];if(!m)return;el.querySelector('.jp-structure-label').innerHTML='<i style="background:'+JC[m.type]+'"></i>'+esc(m.type==='labrum'?'Fibrocartilage':m.type);el.querySelector('#jp-selected-title').textContent=(i+1)+'. '+m.label;el.querySelector('#jp-selected-desc').textContent=m.desc;el.querySelectorAll('[data-jselect]').forEach(b=>{b.classList.toggle('selected',+b.dataset.jselect===i);b.setAttribute('aria-pressed',+b.dataset.jselect===i)});el.querySelectorAll('[data-jmark]').forEach(g=>g.classList.toggle('jp-highlight',+g.dataset.jmark===i));}
  el.querySelectorAll('[data-jselect]').forEach(b=>b.onclick=()=>selectStructure(+b.dataset.jselect));
  el.querySelectorAll('[data-jmark]').forEach(g=>{g.onclick=()=>selectStructure(+g.dataset.jmark);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectStructure(+g.dataset.jmark)}};});
  selectStructure(JE.selected);
 }else{
  const refresh=()=>{let a=depthPlate(info,JE.depth,JEangle);el.querySelector('#jp-depth-svg').innerHTML=a.svg;el.querySelector('#jp-depth-out').textContent=JE.depth.toFixed(1)+' cm';el.querySelector('#jp-angle-out').textContent=JEangle+'°';el.querySelector('#jp-metric-depth').textContent=JE.depth.toFixed(1)+' cm';el.querySelector('#jp-metric-path').textContent=a.pathLen.toFixed(1)+' cm'};
  el.querySelector('#jp-depth-slider').oninput=e=>{JE.depth=+e.target.value;refresh()};
  el.querySelector('#jp-angle-slider').oninput=e=>{JEangle=+e.target.value;refresh()};
 }
}
