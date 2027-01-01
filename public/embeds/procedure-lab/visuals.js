const C={bone:'#f3dfb8',skin:'#c69479',muscle:'#a75358',artery:'#f16d69',vein:'#6da4d9',nerve:'#f1d471',fluid:'#65dccc',target:'#61f4dc'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function art(p,deep,step,layers,wrong=false){
 let parts=[],marks=[],uid=(deep?'d':'s')+p.id, U=x=>'url(#'+uid+x+')';
 const add=s=>parts.push(s);
 const path=(d,fill='none',stroke='#472f3c',w=2,opt='')=>add('<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+opt+'/>');
 const ellipse=(x,y,rx,ry,fill,stroke='#472f3c',w=2,opt='')=>add('<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+opt+'/>');
 const rect=(x,y,w,h,rx,fill,stroke='none',sw=1,opt='')=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+opt+'/>');
 const line=(x,y,a,b,color='#dce9e7',w=2,opt='')=>path('M'+x+' '+y+' L'+a+' '+b,'none',color,w,opt);
 const text=(x,y,t,color='#c5d5d9',size=12,anchor='start')=>add('<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="600" text-anchor="'+anchor+'" font-family="system-ui">'+esc(t)+'</text>');
 const skin=U('skin'),bone=U('bone'),muscle=U('muscle'),fat=U('fat'),cart=U('cart'),fluid=U('fluid');
 const mark=(x,y,label,type='landmark')=>{marks.push({label,type,x,y});};
 const vessel=(d,type,w=9,posterior=false)=>{if(!layers[type])return;const col=C[type];path(d,'none','#1b2535',w+3,posterior?'opacity=".7" stroke-dasharray="7 3"':'');path(d,'none',col,w,posterior?'stroke-dasharray="8 4" opacity=".85"':'');};
 const joint=(x,y,rx,ry)=>ellipse(x,y,rx,ry,fluid,'#77e8d6',1.5,'opacity=".72"');
 const target=(x,y)=>{if(!layers.target)return;ellipse(x,y,17,17,'none',C.target,1.4,'stroke-dasharray="3 4" class="pulse"');ellipse(x,y,6,6,C.target,'#123a39',1.5);};
 const tool=(x,y,x2,y2,kind='needle')=>{
 if(!layers.target||step<2||step>3)return;
 const dx=x2-x,dy=y2-y,L=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI,progress=step===2?.82:1;
 add('<g transform="translate('+ (x+dx*progress) +' '+(y+dy*progress)+') rotate('+ang+')" class="tool">');
 add('<g><animateTransform attributeName="transform" type="translate" from="-36 0" to="0 0" dur=".75s" fill="freeze"/>');
 if(kind==='scalpel'){path('M-94 -7 L-33 -7 L-12 -2 L0 0 L-11 6 L-32 7 L-94 7 Z','#dbe9ec','#425a65',1);rect(-94,-8,49,16,5,'#658e95','#aac3c6');}
 else {line(-68,0,0,0,'#e4f8ff',2.7);rect(-104,-9,36,18,4,'#87a8af','#e5eeed');rect(-100,-5,25*progress,10,2,kind==='blood'?'#a64e58':'#78d8cc');line(-112,0,-103,0,'#e1e8ef',3);rect(-116,-10,5,20,2,'#c1d5d6');}
 add('</g></g>');
 };
 const arrow=(x,y,a,b,col='#61f4dc')=>{if(!layers.target)return;line(x,y,a,b,col,3,'stroke-dasharray="7 5" class="march" marker-end="url(#'+uid+'arrow)"');};
 const contour=(d)=>path(d,skin,'#744d56',2.5);
 const bones=(d)=>path(d,bone,'#b59a7c',2.2);
 const tissue=(d)=>path(d,muscle,'#7c4349',1.4);
 const muscleLines=(arr)=>arr.forEach(d=>path(d,'none','#e59688',1.4,'opacity=".25"'));
 const surfaceLine=(d)=>path(d,'none','#754e55',2,'opacity=".65"');
 const isRed=p.reduce, shift=isRed&&step<3?1:0;
 const relocate=(x,y)=>{if(isRed&&step===3)add('<animateTransform attributeName="transform" type="translate" from="'+x+' '+y+'" to="0 0" dur="1.1s" fill="freeze"/>')};
 switch(p.scene){
 case 'knee':{
 if(p.id==='knee-red'){
 // sagittal side projection: posterior is left, anterior right
 contour('M158 12 Q138 70 151 150 Q137 182 133 216 Q143 266 158 298 L159 405 L330 405 Q325 317 330 273 Q357 233 344 190 Q322 155 324 12Z');
 if(deep){tissue('M165 18 Q147 101 176 156 L212 177 L213 19Z');tissue('M315 20 L322 152 Q324 177 302 192 L279 155 L279 20Z');
 vessel('M155 20 Q137 114 145 185 Q155 252 146 300 L149 395','artery',10);vessel('M139 24 Q121 114 132 193 Q145 250 132 298 L135 395','vein',9);vessel('M119 25 Q112 126 123 197 Q132 270 115 398','nerve',6);
 bones('M215 15 L270 15 Q265 120 279 155 Q302 173 301 199 Q301 224 277 228 Q235 240 209 218 Q187 207 192 185 Q193 163 207 150Z');path('M196 210 Q235 242 295 217','none','#9fc7bd',9);
 add('<g transform="translate('+(-57*shift)+' '+(15*shift)+')">');relocate(-57,15);bones('M195 244 Q240 233 290 240 Q302 259 276 278 L274 397 L221 397 L219 279 Q201 271 195 244Z');bones('M191 259 Q176 255 177 274 L183 391 L199 391 L200 276 Q203 263 191 259Z');add('</g>');
 path('M302 169 Q328 162 335 186 Q341 208 320 227 L303 217Z',bone,'#b79977',2);path('M315 225 Q303 274 273 290','none','#dfc2a5',8);
 }else {surfaceLine('M163 150 Q152 196 166 246');surfaceLine('M321 152 Q344 200 328 241');path('M197 245 Q229 '+(shift?269:257)+' 291 244','none','#986c64',3);}
 mark(246,198,'Femoral condyle','bone');mark(242-57*shift,258+15*shift,'Tibial plateau (posterior displacement illustrated)','target');mark(321,202,'Patella (anterior)','bone');if(deep){mark(145,175,'Popliteal artery','artery');mark(132,200,'Popliteal vein','vein');mark(119,259,'Tibial nerve','nerve');mark(183-57*shift,280,'Fibular head / common fibular nerve region','nerve');}
 if(step>=1&&step<3)arrow(190,271,244,244);else if(step>=3)target(245,237);text(63,403,'POSTERIOR', '#b6c9cd',10);text(437,403,'ANTERIOR','#b6c9cd',10,'end');break;
 }

 // right knee seen anteriorly: lateral left, medial right
 contour('M151 15 C135 70 143 120 131 155 Q115 200 130 237 C143 270 155 328 152 405 L337 405 C337 334 350 274 365 237 Q377 201 363 159 C350 122 350 68 332 15 Z');
 if(deep){
 tissue('M157 17 C150 79 154 126 181 158 L222 139 L222 17Z');tissue('M327 17 Q350 95 325 153 L274 157 L266 17Z'); muscleLines(['M171 32 Q167 103 195 152','M187 28 Q183 99 208 141','M314 30 Q332 101 301 146']);
 vessel('M241 22 C251 100 245 148 249 198 S245 288 254 397','artery',10,true);
 vessel('M259 22 C270 100 259 153 267 198 S263 302 269 397','vein',10,true);
 vessel('M280 25 Q294 128 278 198 Q273 250 283 398','nerve',6,true);
 vessel('M275 122 Q228 150 167 220 Q142 263 157 330','nerve',6,true);
 vessel('M329 45 Q351 135 353 232 L339 397','vein',5);
 vessel('M316 44 Q343 130 337 227 L326 392','nerve',4);
 bones('M210 20 L281 20 Q275 99 288 145 Q313 163 314 196 Q316 212 298 221 Q275 227 248 214 Q224 225 199 223 Q177 218 178 198 Q179 169 201 144 Q215 107 210 20Z');
 path('M182 205 Q210 225 248 211 Q285 229 311 206 L310 221 Q281 241 247 223 Q209 241 181 222Z',cart,'#8fb1b4',1.5);
 add('<g transform="translate('+ (p.id==='knee-red'?-35*shift:0) +' '+ (p.id==='knee-red'?21*shift:0) +')">');
 if(p.id==='knee-red')relocate(-35,21);
 bones('M182 242 Q211 231 247 237 Q287 230 311 243 Q306 265 280 279 L275 396 L218 396 L213 280 Q191 268 182 242Z');
 bones('M175 256 Q161 260 163 275 L174 391 L191 391 L187 278 Q192 264 175 256Z'); add('</g>');
 joint(197,157,24,35); path('M214 107 Q247 136 279 107 L274 167 Q270 191 246 201 Q219 191 216 169Z','#d8c6af','#9a856f',1.5,'opacity=".8"');
 // Explicit posterior projection, drawn over the bone to keep this risk anatomy visible.
 vessel('M241 22 C251 100 245 148 249 198 S245 288 254 397','artery',7,true);
 vessel('M259 22 C270 100 259 153 267 198 S263 302 269 397','vein',7,true);
 vessel('M280 25 Q294 128 278 198 Q273 250 283 398','nerve',5,true);
 vessel('M280 110 Q228 150 167 220 Q142 263 157 330','nerve',5,true);

 } else {surfaceLine('M185 36 Q172 124 191 155');surfaceLine('M312 36 Q327 124 306 155');surfaceLine('M149 232 Q190 252 211 243');surfaceLine('M284 242 Q327 253 351 232');}
 let px=246+(p.id==='patella-red'?-67*shift:0);
 if(p.id!=='knee-red'||!deep){path('M'+(px-34)+' 177 Q'+px+' 157 '+(px+34)+' 177 Q'+(px+40)+' 207 '+px+' 239 Q'+(px-40)+' 207 '+(px-34)+' 177Z',deep?bone:'#e1b495','#8f6f64',2.2);surfaceLine('M'+(px-14)+' 240 L'+(px-5)+' 286');}
 mark(246,179,'Patella','bone');mark(201,127,'Quadriceps tendon','landmark');mark(187,165,'Superolateral recess','target');
 if(deep){mark(250,72,'Popliteal artery (posterior)','artery');mark(267,325,'Popliteal vein (posterior)','vein');mark(165,283,'Common fibular nerve','nerve');mark(281,354,'Tibial nerve (posterior)','nerve');mark(325,355,'Saphenous nerve (medial)','nerve');mark(346,272,'Great saphenous vein (medial)','vein');}
 text(55,404,'LATERAL','#d3e0e1',10);text(447,404,'MEDIAL','#d3e0e1',10,'end');
 if(isRed){if(step>=1&&step<3)arrow(p.id==='patella-red'?px:210,p.id==='patella-red'?202:298,246,p.id==='patella-red'?202:340); if(step>=3)target(246,219);}
 else{target(187,165);tool(87,129,187,165);}
 break;}
 case 'elbow':{
 contour('M92 38 C134 27 160 55 174 102 Q193 143 219 176 Q238 190 274 180 L408 176 Q434 202 414 255 L272 292 Q216 313 178 288 Q149 259 123 190 L68 85 Q60 53 92 38Z');
 if(deep){tissue('M88 50 Q130 48 152 115 L204 184 L171 219 Q134 159 88 50Z');tissue('M259 198 Q339 188 405 191 L408 231 L263 244Z');tissue('M239 273 Q308 251 413 242 L401 270 L264 292Z');
 vessel('M116 75 Q164 130 197 198 Q227 225 275 223 L402 204','artery',9,true);vessel('M99 88 Q151 151 181 211 Q228 251 278 240 L398 221','vein',8,true);vessel('M134 63 Q184 128 203 167 Q236 193 282 193 L395 185','nerve',6);vessel('M88 105 Q121 191 156 245 Q178 279 218 278 L399 255','nerve',6,true);
 bones('M101 55 L135 45 L203 159 Q237 167 239 198 Q239 223 214 237 Q188 241 175 219 Q157 189 169 169Z');
 add('<g transform="translate('+(-14*shift)+' '+(30*shift)+')">');
 relocate(-14,30);
 bones('M188 236 Q185 210 202 208 Q214 216 225 241 Q249 244 271 235 L411 217 L417 246 L274 270 Q221 294 202 270 Q191 256 188 236Z');bones('M245 206 Q248 192 268 198 L412 183 L418 210 L273 226 Q251 234 245 216Z');
 add('</g>');joint(235,221,22,15);if(p.id==='nursemaid'){path('M240 197 Q260 '+(shift?181:198)+' 276 210','none','#c5aa97',9);mark(262,203,'Annular ligament','landmark');}}
 else {surfaceLine('M173 169 Q218 160 240 193');surfaceLine('M197 248 Q224 266 257 248');ellipse(239,203,16,12,'#d6a48b','#916c63',2);}
 mark(218,192,'Lateral epicondyle','bone');mark(259,210,'Radial head','bone');mark(202,247,'Olecranon','bone');mark(231,228,'Lateral soft spot','target');
 if(deep){mark(182,175,'Radial nerve (anterolateral)','nerve');mark(330,220,'Brachial / radial arterial course','artery');mark(340,240,'Deep vein (projected)','vein');mark(151,240,'Ulnar nerve (medial, projected)','nerve');}
 if(isRed){if(step>=1&&step<3)arrow(268,268,312,247);if(step>=3)target(235,221);}else{target(231,228);tool(310,142,231,228);}
 break;}
 case 'hip':{
 if(p.id==='hip-red'){
 contour('M104 16 Q91 95 117 148 Q139 192 166 226 Q183 269 173 405 L330 405 Q329 328 342 260 Q368 193 363 135 L344 16Z');
 if(deep){tissue('M113 18 Q90 115 147 178 L191 210 L202 50Z');bones('M141 25 Q207 5 269 50 Q302 77 304 115 Q298 142 276 155 Q255 166 262 196 Q236 220 202 196 Q178 176 166 143 Q139 108 141 25Z');ellipse(246,171,48,52,'#a48b75','#f1d7b7',7);ellipse(246,171,40,44,cart,'#8fafaa',2);
 vessel('M138 24 Q128 112 151 168 Q166 219 153 281 L153 398','nerve',9);vessel('M320 32 Q331 115 310 194 L309 395','artery',9);vessel('M338 35 Q349 114 325 198 L326 395','vein',10);vessel('M300 40 Q311 118 293 199 L290 395','nerve',5);
 add('<g transform="translate('+(-77*shift)+' '+(14*shift)+')">');relocate(-77,14);bones('M242 134 Q273 129 285 159 Q295 185 267 204 L293 231 Q321 227 324 255 L306 280 L307 398 L251 398 L250 273 Q228 252 232 214 Q211 200 209 178 Q207 148 242 134Z');add('</g>');}
 else {surfaceLine('M119 115 Q135 167 183 211');surfaceLine('M321 151 Q341 219 309 253');ellipse(246-77*shift,171+14*shift,30,25,'#ba8c7a','#9b6a64',2,'opacity=".75"');}
 mark(246,171,'Acetabulum','bone');mark(243-77*shift,172+14*shift,'Femoral head (posterior displacement)','target');if(deep){mark(151,168,'Sciatic nerve (posterior)','nerve');mark(310,194,'Femoral arterial course (anterior)','artery');mark(326,235,'Femoral venous course','vein');mark(290,278,'Femoral nerve','nerve');}
 if(step>=1&&step<3)arrow(170,185,246,171);else if(step>=3)target(246,171);text(63,403,'POSTERIOR','#b6c9cd',10);text(437,403,'ANTERIOR','#b6c9cd',10,'end');break;
 }

 contour('M109 16 Q88 65 105 128 Q106 167 140 192 L161 221 Q177 243 178 294 L181 405 L352 405 Q343 342 350 283 Q366 240 383 196 Q397 135 376 92 L355 16Z');
 if(deep){bones('M102 25 Q156 10 223 31 Q254 50 263 86 L260 120 Q243 151 215 163 Q199 178 211 200 Q186 224 147 211 Q112 183 120 149 Q100 116 102 25Z');bones('M265 39 Q307 16 366 32 L373 107 Q356 137 332 158 Q311 174 323 200 L283 216 Q250 195 255 169 Q271 141 265 39Z');ellipse(258,177,51,54,'#a88e79','#e3c59e',8);ellipse(258,177,42,46,cart,'#8bc4be',3);
 add('<g transform="translate('+(-42*shift)+' '+(39*shift)+')">');relocate(-42,39);bones('M257 143 Q286 141 298 166 Q305 182 289 200 L316 223 Q350 207 354 233 L335 273 L339 398 L280 398 L280 276 Q255 249 254 218 L244 205 Q221 194 225 171 Q230 145 257 143Z');add('</g>');joint(288,197,22,31);tissue('M325 25 Q350 85 364 133 L340 205 Q315 168 302 85Z');muscleLines(['M338 48 Q349 106 343 165','M348 63 Q357 121 350 154']);
 vessel('M180 89 Q182 156 175 224 L182 397','vein',12);vessel('M195 88 Q195 151 193 220 L204 397','artery',10);vessel('M211 86 Q211 146 215 221 L225 389','nerve',7);
 vessel('M195 205 Q250 226 309 245 L338 246','artery',5);vessel('M316 97 Q332 215 325 398','nerve',7,true);
 } else {surfaceLine('M124 111 Q197 151 246 163 L366 111');surfaceLine('M243 164 Q240 209 239 232');ellipse(348,125,17,12,'#dca78b','#936c64',1.8);}
 mark(350,124,'ASIS (lateral)','bone');mark(260,177,'Femoral head','bone');mark(289,205,'Anterior capsular recess','target');
 if(deep){mark(193,257,'Femoral artery','artery');mark(178,300,'Femoral vein (medial)','vein');mark(215,270,'Femoral nerve (lateral)','nerve');mark(286,232,'Circumflex vessel branch','artery');mark(324,350,'Sciatic nerve (posterior projection)','nerve');}
 if(isRed){if(step>=1&&step<3)arrow(219,220,257,177);if(step>=3)target(258,177);}else {if(!deep)rect(260,155,85,26,8,'#b0c5c6','#eef2f1',2,'transform="rotate(34 260 155)"');target(289,205);tool(369,283,289,205);}
 break;}
 case 'shoulder':{
 contour('M94 65 Q141 33 209 37 Q263 40 307 68 Q349 99 356 144 L349 207 Q337 245 342 399 L240 400 Q226 308 208 253 Q185 205 167 202 L93 224 Q70 153 94 65Z');
 if(deep){tissue('M92 80 Q174 51 208 80 L194 202 L90 218Z');tissue('M275 64 Q353 95 350 153 Q329 197 292 202 L260 116Z');bones('M97 61 Q155 38 203 48 L269 75 L263 95 Q202 77 164 76 L100 86Z');bones('M161 90 Q211 61 244 95 L259 129 Q245 141 246 169 Q230 186 209 173 L159 140Z');ellipse(249,148,16,31,cart,'#8fa8a5',2);bones('M224 111 Q224 91 250 97 L271 114 L260 124Z');
 add('<g transform="translate('+(-20*shift)+' '+(39*shift)+')">');relocate(-20,39);bones('M284 115 Q317 106 334 137 Q340 156 318 183 L313 395 L269 395 L273 195 Q255 173 259 148 Q264 126 284 115Z');add('</g>');joint(260,161,14,31);
 vessel('M215 158 Q209 204 240 251 L254 392','artery',10);vessel('M197 166 Q192 213 227 257 L235 392','vein',10);vessel('M218 126 Q203 175 231 217 Q277 222 323 202','nerve',6);vessel('M237 209 Q276 194 327 205','artery',5);
 }else {surfaceLine('M102 80 Q169 55 237 70');surfaceLine('M212 202 Q251 198 273 220');ellipse(238,121,16,10,'#dfad92','#9e7463',2);}
 mark(238,116,'Coracoid process','bone');mark(297,146,'Humeral head','bone');mark(262,155,'Glenohumeral joint','target');if(deep){mark(257,215,'Axillary nerve','nerve');mark(237,252,'Axillary artery','artery');mark(222,244,'Axillary vein','vein');}
 if(isRed){if(step>=1&&step<3)arrow(274,185,290,143);if(step>=3)target(260,155);}else{target(262,155);tool(178,117,262,155);}
 break;}
 case 'ankle':{
 contour('M149 18 L291 18 Q278 103 295 181 Q314 210 315 240 Q323 261 402 284 Q444 299 433 342 Q417 367 346 363 L230 363 Q168 345 153 298 Q140 257 147 193Z');
 if(deep){bones('M173 18 L233 18 L237 191 Q260 217 252 241 Q230 258 191 240 Q177 224 180 195Z');bones('M247 18 L270 18 L276 202 Q292 217 280 246 L266 250 L257 232 Q254 217 252 194Z');add('<g transform="translate('+(-29*shift)+' '+(22*shift)+')">');relocate(-29,22);bones('M188 250 Q232 235 265 257 L275 281 Q250 301 201 284Z');bones('M171 285 Q201 276 239 294 L260 332 L206 340 Q175 327 171 285Z');bones('M269 289 Q307 281 349 309 L403 322 L396 340 L272 338Z');add('</g>');joint(230,245,41,11);vessel('M285 30 Q300 134 285 225 Q294 279 357 304','artery',8);vessel('M302 40 Q315 138 299 234 Q317 286 377 307','vein',6);vessel('M162 28 Q149 154 167 238 Q173 280 215 319','nerve',6,true);vessel('M173 65 Q159 179 180 247 L195 296','artery',7,true);}
 else {surfaceLine('M168 208 Q182 215 195 245');ellipse(271,233,18,18,'#dbab92','#956c61',2);surfaceLine('M217 287 Q270 284 300 294');}
 mark(272,230,'Lateral malleolus','bone');mark(193,227,'Tibial plafond / medial malleolus','bone');mark(229,248,'Mortise / talar dome','target');if(deep){mark(285,184,'Anterior tibial / DP artery','artery');mark(302,169,'Deep venous course','vein');mark(171,255,'Tibial nerve (medial projection)','nerve');}
 if(step>=1&&step<3)arrow(205,284,231,245);else if(step>=3)target(229,248);
 break;}
 case 'finger':{
 contour('M194 36 Q211 10 239 26 Q269 48 261 91 L257 145 Q267 180 260 202 L276 252 Q294 277 272 318 L268 395 L178 395 L177 306 Q163 270 174 234 L187 198 Q176 170 190 135Z');
 if(deep){bones('M194 394 L253 394 L252 283 Q269 261 251 238 Q225 220 194 239 Q176 255 191 283Z');add('<g transform="translate('+(-37*shift)+' '+(6*shift)+')">');relocate(-37,6);bones('M200 227 Q216 211 248 225 L255 175 Q259 154 246 141 Q220 127 202 144 Q192 166 199 183Z');bones('M201 132 L246 132 L252 66 Q253 45 232 38 Q208 33 200 56Z');add('</g>');path('M190 232 Q221 243 254 232','none','#89b9ab',8);vessel('M178 392 L178 265 Q190 222 187 177 L189 46','artery',5);vessel('M265 394 L270 258 Q263 218 265 174 L263 48','vein',5);vessel('M170 388 L170 275 Q180 221 177 162 L181 50','nerve',4);path('M220 394 L224 289 Q211 260 222 237 L218 57','none','#d9b2a0',9,'opacity=".7"');}
 else{surfaceLine('M183 249 Q223 228 268 251');surfaceLine('M190 159 Q224 143 259 156');rect(202,36,44,60,18,'#d6b4a4','#976d65',2);}
 mark(229,238,'PIP joint','target');mark(232,281,'Proximal phalanx','bone');mark(222,184,'Middle phalanx','bone');if(deep){mark(178,310,'Digital artery','artery');mark(266,310,'Digital vein','vein');mark(170,170,'Digital nerve','nerve');}
 if(step>=1&&step<3)arrow(195,205,228,225);else if(step>=3)target(229,238);
 break;}
 case 'wrist':{
 contour('M143 17 L337 17 L325 169 Q323 206 351 235 L371 290 L352 399 L123 399 L110 292 Q126 231 142 198Z');
 if(deep){bones('M168 20 L233 20 L235 164 Q249 183 237 204 L170 204 Q155 189 166 164Z');bones('M252 20 L279 20 L283 175 Q294 194 276 205 L246 205 Q248 184 251 171Z');ellipse(195,222,25,17,bone,'#b59a7c');ellipse(241,222,24,18,bone,'#b59a7c');ellipse(282,220,21,16,bone,'#b59a7c');add('<g transform="translate('+(-35*shift)+' '+(13*shift)+')">');relocate(-35,13);ellipse(221,257,27,26,bone,'#b59a7c');ellipse(271,257,22,23,bone,'#b59a7c');ellipse(178,257,18,20,bone,'#b59a7c');bones('M164 283 L192 280 L183 395 L153 395Z');bones('M207 285 L239 283 L247 395 L215 395Z');bones('M259 281 L289 279 L323 395 L290 395Z');add('</g>');vessel('M150 23 L150 170 Q143 223 132 373','artery',8);vessel('M315 24 L310 173 Q324 245 337 370','artery',8);vessel('M325 24 Q335 180 345 370','vein',7);vessel('M236 25 Q238 173 243 247 L249 390','nerve',7);path('M168 235 Q238 276 309 233','none','#d9b197',8,'opacity=".7"');}else{surfaceLine('M148 193 Q233 207 323 194');surfaceLine('M148 213 Q232 224 326 210');surfaceLine('M175 298 L158 390');surfaceLine('M239 296 L245 395');surfaceLine('M295 298 L318 390');}
 mark(194,188,'Distal radius','bone');mark(241,222,'Lunate','bone');mark(221,257,'Capitate','target');if(deep){mark(150,142,'Radial artery','artery');mark(325,320,'Ulnar-side vein','vein');mark(243,247,'Median nerve (volar projection)','nerve');}
 if(step>=1&&step<3)arrow(188,275,221,257);else if(step>=3)target(221,257);
 break;}
 case 'abscess':{
 if(!deep){contour('M65 90 Q131 52 235 64 Q353 55 427 101 L425 333 Q288 386 65 331Z');ellipse(244,203,100,92,'#9d4b57','none',0,'opacity=".22"');ellipse(244,203,75,64,'#b85e69','#ad5156',2,'opacity=".8"');ellipse(242,192,49,38,skin,'#c57b72',2);ellipse(243,194,20,12,'#e9bf9a','#d99a86',2);mark(243,194,'Fluctuant center','target');mark(168,148,'Surrounding erythema','landmark');mark(300,242,'Field-block perimeter','landmark');target(243,194);tool(335,115,243,194,'scalpel');if(step>=3){path('M221 195 Q243 209 271 194','none','#6b3642',5);ellipse(243,222,15,7,'#d5cb83','none');}}
 else {path('M48 130 Q132 126 177 93 Q242 48 309 92 Q353 131 452 130 L452 168 L48 168Z',skin,'#946a67',2);rect(48,168,404,170,0,fat,'#a28368');for(let i=0;i<20;i++)ellipse(65+(i%10)*40,190+Math.floor(i/10)*90,16,21,'#d2a96e','#bf895d',1.2,'opacity=".75"');rect(48,338,404,35,0,muscle,'#7a4851');path('M48 337 L452 337','none','#e4c6a2',8);ellipse(244,208,79,60,step>=3?'#d5bd83':'#d8d179','#815a52',4);path('M230 153 Q210 206 270 260 M280 162 Q260 203 298 227','none','#9c975c',3,'opacity=".85"');vessel('M82 287 C180 302 315 289 418 309','artery',10);vessel('M78 310 Q270 329 422 295','vein',9);vessel('M65 270 Q155 286 184 292','nerve',5);mark(97,147,'Skin / dermis','landmark');mark(244,205,'Purulent cavity','target');mark(302,270,'Subcutaneous fat','landmark');mark(329,303,'Adjacent artery','artery');mark(388,302,'Adjacent vein','vein');mark(128,281,'Cutaneous nerve','nerve');mark(110,340,'Fascia','landmark');target(244,135);tool(243,38,243,130,'scalpel');if(step>=3)arrow(245,190,242,110,'#e4d68c');}
 break;}
 case 'dental':{
 contour('M91 64 Q111 21 250 24 Q389 21 410 64 L395 339 Q349 389 250 390 Q151 389 105 339Z');
 ellipse(250,213,153,143,'#5c2634','#9e535a',7);path('M132 171 Q130 112 180 95 Q250 76 320 95 Q370 112 369 171 L348 195 Q250 166 151 195Z','#ac6269','#e6a498',2);
 for(let i=0;i<10;i++){let x=145+i*23;rect(x,151-((i>2&&i<7)?12:0),20,29,7,bone,'#a99088',1.5);rect(x,266+((i>2&&i<7)?12:0),20,29,7,bone,'#a99088',1.5);}
 path('M153 261 Q160 217 250 220 Q340 217 347 261 Q306 304 250 306 Q194 304 153 261Z','#ab616b','#e69a99',2);
 path('M337 153 Q348 184 341 236','none','#e6afb0',7);path('M365 148 Q382 200 355 255','none','#d5a18a',5);
 if(deep){path('M346 116 Q391 176 379 262 Q370 331 322 355 L180 355 Q142 333 126 262 Q110 179 150 116','none',bone,21,'opacity=".68"');vessel('M385 123 Q367 178 358 222 Q333 270 303 314 L188 314','nerve',7);vessel('M394 126 Q376 185 366 227 Q345 274 309 324 L188 324','artery',5);vessel('M401 134 Q384 187 372 236 Q349 285 313 333','vein',5);vessel('M369 157 Q330 202 314 245','nerve',4);}
 mark(358,178,'Coronoid notch','bone');mark(338,203,'Pterygomandibular raphe','landmark');mark(354,209,'Pterygomandibular triangle','target');mark(184,282,'Contralateral premolars','bone');if(deep){mark(362,222,'Inferior alveolar nerve','nerve');mark(379,190,'Inferior alveolar vessels','artery');mark(321,229,'Lingual nerve','nerve');}target(354,209);tool(148,277,354,209);break;}
 case 'face':{
 contour('M142 50 Q174 16 250 17 Q326 16 358 50 Q397 96 384 194 L369 293 Q345 376 250 397 Q155 376 131 293 L116 194 Q103 96 142 50Z');ellipse(107,197,14,33,skin,'#926b61');ellipse(393,197,14,33,skin,'#926b61');
 path('M137 155 Q175 130 210 157 Q175 180 139 160Z','#f0d8c3','#7a4b50',2);path('M289 157 Q325 130 363 155 L361 160 Q326 180 289 157Z','#f0d8c3','#7a4b50',2);ellipse(175,157,9,9,'#354d50','none');ellipse(325,157,9,9,'#354d50','none');path('M244 137 Q223 203 231 218 Q250 231 269 218 Q274 211 263 185','none','#935f5f',2.5);path('M205 267 Q229 246 250 258 Q272 246 295 267 Q250 292 205 267Z','#a75c63','#845058',2);
 if(deep){path('M146 185 Q186 208 215 181 M285 181 Q314 208 354 185','none',bone,11);path('M140 282 Q158 349 250 359 Q342 349 360 282','none',bone,19);vessel('M177 193 Q178 221 158 236 M177 193 Q199 228 231 248 M177 193 L180 164','nerve',5);vessel('M187 196 Q194 223 205 230','artery',4);vessel('M193 198 Q201 220 213 230','vein',4);vessel('M191 323 Q202 300 223 288 M191 323 Q198 343 235 355','nerve',6);vessel('M183 326 Q193 308 211 302','artery',4);vessel('M175 328 Q185 309 201 305','vein',4);}
 let x=p.id==='mental'?191:177,y=p.id==='mental'?323:193;mark(x,y,p.id==='mental'?'Mental foramen':'Infraorbital foramen','target');mark(174,p.id==='mental'?279:180,p.id==='mental'?'Mandibular premolar region':'Inferior orbital rim','bone');if(deep){mark(x+15,y+13,'Sensory nerve branches','nerve');mark(x-9,y+5,'Accompanying vessels','artery');}target(x,y);tool(105,y+80,x,y);break;}
 case 'spine':{
 contour('M125 20 Q175 16 250 35 Q325 16 375 20 L366 178 Q404 254 414 330 Q365 382 250 395 Q135 382 86 330 Q96 254 134 178Z');
 if(!deep){surfaceLine('M250 42 Q235 124 250 223 L250 361');surfaceLine('M112 259 Q163 225 224 250');surfaceLine('M276 250 Q337 225 388 259');for(let i=0;i<5;i++)ellipse(250,103+i*44,11,8,'#dbab90','#906960',1.5);line(105,235,395,235,'#61f4dc',2,'stroke-dasharray="6 5"');mark(112,235,'Iliac crest','bone');mark(250,235,'Approximate L4 level','bone');mark(250,257,'Lower lumbar interspace','target');target(250,257);tool(250,330,250,257);}
 else {bones('M87 271 Q106 220 165 212 L218 260 Q161 321 100 345Z');bones('M413 271 Q394 220 335 212 L282 260 Q339 321 400 345Z');rect(222,32,56,337,24,'#455968','#9cafbe',2);rect(237,36,26,326,13,'#3d8e9b','#b6eeed',1);path('M250 42 L250 117 Q239 134 250 141 Q260 135 250 117','none','#ead779',9);for(let i=0;i<6;i++){path('M'+(242+i*3)+' 128 Q'+(230+i*7)+' 239 '+(233+i*6)+' 356','none','#e7d276',2.5);}
 for(let i=0;i<5;i++){let y=82+i*49;path('M187 '+y+' Q212 '+(y-14)+' 226 '+y+' L250 '+(y+17)+' L274 '+y+' Q288 '+(y-14)+' 313 '+y+' L307 '+(y+23)+' Q280 '+(y+27)+' 269 '+(y+27)+' L250 '+(y+35)+' L231 '+(y+27)+' Q218 '+(y+27)+' 193 '+(y+23)+'Z',bone,'#b59a7c',2,'opacity=".88"');text(322,y+18,'L'+(i+1),'#efe3d2',13);}
 vessel('M222 130 Q217 216 222 356','vein',5);mark(250,128,'Conus region (variable)','nerve');mark(262,305,'Cauda equina / CSF','nerve');mark(217,326,'Epidural venous plexus','vein');mark(250,250,'L3–4 interspace','target');target(250,250);tool(105,250,250,250);}
 break;}
 case 'airway': case 'ng':{
 const ng=p.scene==='ng';
 if(!deep&&!ng){ellipse(250,207,168,168,'#7d454c','#c08b85',3);ellipse(250,212,133,149,'#492b37','#aa6267',3);path('M132 133 Q176 53 250 78 Q324 53 368 133 Q331 164 250 144 Q169 164 132 133Z','#b66e74','#db9190',2);path('M175 168 Q250 142 325 168 Q313 205 250 215 Q187 205 175 168Z','#dba299','#eeccc0',3);path('M213 220 Q250 207 287 220 L307 273 Q290 302 250 300 Q210 302 193 273Z','#b77475','#dda4a1',2);path('M216 220 Q229 238 248 277 L216 275 Q204 250 216 220Z','#ecdbce','#f5eae0',2);path('M284 220 Q271 238 252 277 L284 275 Q296 250 284 220Z','#ecdbce','#f5eae0',2);path('M250 227 L264 274 L236 274Z','#152a36','#73969b',1.5);ellipse(218,282,15,12,'#cf9691','#e5b7ac');ellipse(282,282,15,12,'#cf9691','#e5b7ac');ellipse(250,332,36,15,'#371f2c','#ad646b',3);mark(250,170,'Epiglottis','landmark');mark(220,247,'Vocal fold','landmark');mark(250,253,'Glottic opening','target');mark(282,283,'Arytenoid','landmark');mark(250,332,'Posterior esophageal region (schematic)','landmark');target(250,wrong?332:253);if(step>=2){path('M371 65 Q343 127 296 202 L250 '+(wrong?332:264),'none','#9dd6df',15,'opacity=".85"');path('M371 65 Q343 127 296 202 L250 '+(wrong?332:264),'none','#e3f8ff',3);}}
 else {contour('M139 33 Q233 5 303 62 Q333 95 344 118 L379 142 L354 156 L360 179 L340 195 L347 224 Q364 245 321 265 L334 397 L162 397 Q174 330 169 266 Q114 228 109 151 Q101 79 139 33Z');path('M323 125 Q272 96 238 122 L224 148 Q275 162 348 150','none','#ba696e',21);path('M329 181 L245 181 Q221 185 216 213 L233 250','none','#813e52',28);path('M329 181 L245 181 Q221 185 216 213 L233 250','none','#df9c9a',8);path('M215 145 Q200 196 216 230 L225 290 L225 391','none','#874c58',27);path('M215 145 Q200 196 216 230 L225 290 L225 391','none','#472c41',15);path('M256 236 Q266 251 270 275 L270 392','none','#b8d5ca',39);for(let y=270;y<390;y+=17)path('M251 '+y+' Q270 '+(y+6)+' 289 '+y,'none','#789c99',5);path('M239 220 Q260 214 267 239','none','#e7b49e',12);path('M255 248 L280 248','none','#eee0d6',6);if(ng){path('M225 387 Q222 394 198 397 Q171 398 164 376 Q160 357 177 347 Q201 348 222 366','none','#bc7178',26);ellipse(174,375,16,22,'#713c51','#e1a1a1',2);}
 mark(309,135,'Nasal floor','landmark');mark(242,183,'Oropharynx','landmark');mark(249,224,'Epiglottis','landmark');mark(270,251,'Glottis','target');mark(270,331,'Trachea (anterior)','landmark');mark(224,314,'Esophagus (posterior)','landmark');if(ng)mark(174,375,'Stomach (schematic continuation)','target');
 if(step>=2){let route=ng?(wrong?'M350 144 Q246 123 219 169 Q211 207 235 225 Q270 249 270 381':'M350 144 Q246 123 219 169 Q206 209 224 252 L225 349 Q218 373 174 375'):(wrong?'M348 180 Q245 177 219 210 L224 370':'M348 180 Q266 183 249 224 Q269 248 270 370');path(route,'none',wrong?'#f16d69':'#85e8d6',ng?5:12,'class="route-draw"');if(!ng&&!wrong)ellipse(270,313,18,13,'#9ad7d9','#ecfaff',2,'opacity=".8"');}
 target(ng?(wrong?270:174):(wrong?224:270),ng?375:251);
 }
 break;}
 case 'arm':{
 contour('M153 17 Q132 81 145 151 L155 219 Q145 249 148 286 L166 399 L330 399 L350 284 Q354 250 340 219 L353 150 Q366 80 344 17Z');
 if(!deep){surfaceLine('M153 213 Q250 239 342 213');surfaceLine('M154 230 Q250 252 343 229');}
 else {tissue('M165 21 Q213 10 236 58 L243 188 Q209 219 165 194Z');tissue('M334 21 Q285 10 264 58 L258 188 Q292 219 346 194Z');tissue('M169 244 Q203 235 239 266 L227 396 L175 396Z');tissue('M331 244 Q298 235 261 266 L272 396 L324 396Z');bones('M235 19 L265 19 L270 184 Q281 209 250 219 Q219 216 230 184Z');bones('M205 248 Q227 231 240 252 L225 398 L201 398Z');bones('M258 248 Q282 231 295 254 L303 398 L280 398Z');vessel('M268 27 Q270 137 264 201 Q258 234 275 269 L297 392','artery',10);vessel('M269 208 Q247 241 219 270 L207 390','artery',8);vessel('M283 25 Q285 142 280 198 L288 255 L308 390','nerve',6);}
 vessel('M173 20 Q157 99 177 185 Q181 219 194 251 Q189 316 188 397','vein',deep?8:5);vessel('M328 22 Q343 91 320 182 Q308 218 302 263 L301 398','vein',deep?8:5);vessel('M177 203 Q236 212 320 176','vein',deep?9:5);
 let x=p.id==='iv'?190:235,y=p.id==='iv'?310:209;mark(173,138,'Cephalic vein (radial)','vein');mark(326,135,'Basilic vein (ulnar)','vein');mark(236,208,'Median cubital vein','vein');mark(x,y,p.id==='iv'?'Straight forearm vein':'Superficial collection site','target');if(deep){mark(266,127,'Brachial artery (deep)','artery');mark(285,147,'Median nerve (deep)','nerve');}
 target(x,y);tool(x-40,y+91,x,y,p.id==='blood'?'blood':'needle');if(step>=3&&p.id==='iv'){rect(x-11,y-14,22,51,7,'#90c8bd','#d0f2e9',1.4,'opacity=".78"');path('M'+x+' '+(y+34)+' Q'+(x-29)+' '+(y+60)+' '+(x-45)+' '+(y+42),'none','#d8cdda',4);}
 break;}
 case 'rabies':{
 contour('M79 73 Q144 35 223 47 Q269 54 294 104 Q333 138 335 219 L332 394 L193 394 L178 222 Q160 197 116 189 L77 183Z');
 if(deep){bones('M123 70 Q189 57 244 80 L250 100 L124 91Z');bones('M251 98 Q292 97 308 129 Q320 153 289 190 L294 395 L244 395 L239 190 Q219 171 229 139 Q234 114 251 98Z');tissue('M182 74 Q246 73 297 103 Q334 132 331 182 Q310 218 264 253 Q224 217 204 172Z');muscleLines(['M208 91 Q230 156 264 234','M234 90 Q255 154 264 234','M280 108 Q294 155 270 230']);vessel('M228 184 Q265 169 313 188','nerve',6);vessel('M235 192 Q267 183 315 201','artery',6);vessel('M235 202 Q280 195 319 211','vein',5);}
 else {surfaceLine('M188 76 Q255 64 304 104');surfaceLine('M197 128 Q217 210 264 248 Q309 209 331 153');}
 mark(244,94,'Acromion','bone');mark(270,155,'Mid-deltoid IM region','target');if(deep){mark(264,240,'Deltoid insertion','landmark');mark(293,187,'Axillary nerve deep','nerve');mark(311,204,'Circumflex vessels','artery');}
 target(270,155);tool(389,155,270,155);rect(33,278,127,105,13,'#253542','#64808e',1);ellipse(96,323,45,35,skin,'#b28071',1.5);path('M76 313 L87 330 L99 316 L111 333 L124 316','none','#9a4655',5);if(step>=1&&step<3){[[-23,0],[16,-10],[11,13]].forEach(([a,b])=>ellipse(96+a,324+b,5,5,'#77e6d5','none'));}mark(96,324,'Separate wound: HRIG infiltration','target');break;}
 }
 marks=marks.filter(m=>m.type==='artery'?layers.artery:m.type==='vein'?layers.vein:m.type==='nerve'?layers.nerve:true);
 let markerSvg=layers.labels?marks.map((m,i)=>'<g class="hotspot" data-key="'+(i+1)+'"><circle cx="'+m.x+'" cy="'+m.y+'" r="10" fill="#102a36" stroke="'+(C[m.type]||'#95aeb8')+'" stroke-width="1.8"/><text x="'+m.x+'" y="'+(m.y+4)+'" fill="#fff" text-anchor="middle" font-family="system-ui" font-size="11" font-weight="700">'+(i+1)+'</text></g>').join(''):'';
 const defs='<defs><linearGradient id="'+uid+'skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e0b49d"/><stop offset=".45" stop-color="#bf876f"/><stop offset="1" stop-color="#97616d"/></linearGradient><linearGradient id="'+uid+'bone"><stop stop-color="#b79b81"/><stop offset=".47" stop-color="#f6e2bc"/><stop offset="1" stop-color="#d3b597"/></linearGradient><linearGradient id="'+uid+'muscle"><stop stop-color="#6d354c"/><stop offset=".55" stop-color="#ad575c"/><stop offset="1" stop-color="#cf7f71"/></linearGradient><linearGradient id="'+uid+'fat"><stop stop-color="#bf895e"/><stop offset="1" stop-color="#efd59a"/></linearGradient><linearGradient id="'+uid+'cart"><stop stop-color="#7da0a4"/><stop offset="1" stop-color="#b6d1c7"/></linearGradient><radialGradient id="'+uid+'fluid"><stop stop-color="#92eee0"/><stop offset="1" stop-color="#367c8e"/></radialGradient><pattern id="'+uid+'grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#86a4b5" stroke-opacity=".085" stroke-width="1"/></pattern><marker id="'+uid+'arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L7 3L0 6Z" fill="#61f4dc"/></marker></defs>';
 return {svg:'<svg role="img" aria-label="'+esc(p.title+(deep?' anatomical cutaway':' bedside view'))+'" viewBox="0 0 500 420" xmlns="http://www.w3.org/2000/svg">'+defs+'<rect width="500" height="420" fill="url(#'+uid+'grid)"/>'+parts.join('')+markerSvg+'</svg>',marks:marks};
}
