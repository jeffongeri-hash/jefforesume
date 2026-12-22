import * as T from './three.js'
export function specialtyParts(v,s,{ell,tube,add,colors,parts}){
 const id=v.id,caseNo=s.finding||0
 let base
 const bone='#e0d4b9',tendon='#dfbf86',muscle='#9b4f52',fluid='#4aafcf'
 const skin=()=>ell('Skin','#da996e',144,0,.1,0,4,.07,4,0,.15,{ghost:true})
 // Closed curved sheets. x runs across the footprint, z through the sweep.
 function sheet(name,color,echo,x0,x1,z0,z1,top,bottom,opacity,opts={}){
 const pts=[],faces=[],n=40,m=28
 const quad=(a,b,c,d)=>faces.push(a,b,c,c,d,a)
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*j/m,a=pts.length/3,b=a-2,c=b-2*(n+1),d=c+2
 for(const fn of [top,bottom]){
 const d=fn(x,z)
 if((name==='Supraspinatus'||name==='Tear gap')&&caseNo!==0&&!bursal){
 const weight=Math.max(0,Math.min(1,(base(x,z)-d)/.59))
 const edge=Math.exp(-1.5*x*x-1.7*z*z),factor=(.57-weight)*edge
 pts.push(x+(x-.12)*factor*.7+.057*edge*Math.cos(9*z+5*d),-d,z+z*factor*.85+.036*edge*Math.sin(11*x-3*d))
 }else pts.push(x,-d,z)
 }
 if(i&&j){quad(a,b,c,d);quad(d+1,c+1,b+1,a+1)}
 if(i&&(j===0||j===m))quad(a,a+1,b+1,b)
 if(j&&(i===0||i===n))quad(d,d+1,a+1,a)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces);add(g,name,color,echo,opacity,opts)
 }
 const cortex={cortex:true}
 skin()
 if(v.leg){
 const pop=id==='pop',groin=id==='cfv',superficial=id==='gsv'
 const a=pop?.32:groin?-1.19:superficial?-.95:-.48
 const depth=pop?2.95:groin?2.26:superficial?3.55:2.04
 const vx=pop?-.14:groin?.14:superficial?-.23:.18
 const vd=pop?1.83:groin?2.48:superficial?1.02:3.13
 const rad=pop?.48:groin?.59:superficial?.245:.48
 const name=pop?'Popliteal':groin?'Common femoral':superficial?'Great saphenous':'Femoral'
 const force=s.pressure/100
 const path=(x,d)=>[[x+.14,d,-4],[x,d,0],[x-.12,d,4]]
 ell(pop?'Gastrocnemius':'Adductors',muscle,66,1.35,4.64,0,2.45,1.02,4,0,.48)
 ell(pop?'Gastrocnemius':'Sartorius',muscle,60,-2.1,superficial?2.15:1.13,0,1.23,.52,4,.13,.58)
 if(superficial){
 for(const dir of [-1,1])sheet(dir===1?'Muscular fascia':'Saphenous fascia','#d7a581',161,-2,2,-3.9,3.9,x=>1.03+dir*.33*Math.exp(-x*x*.8),x=>1.066+dir*.33*Math.exp(-x*x*.8),.36)
 }
 tube((superficial?'Femoral':name)+' artery',colors.artery,10,path(a,depth),groin?.45:.36,.97,{lumen:true})
 if(superficial)tube('Femoral vein',colors.vein,8,path(.27,3.65),.45,.79,{lumen:true},.94-force*.91)
 if(groin){
 tube('Great saphenous vein',colors.vein,9,[[1.54,1.13,-4],[1.47,1.18,-.66],[1.12,1.74,.12],[vx,vd,.44]],.235,.81,{lumen:true})
 const entry=parts.at(-1).g.attributes.position
 for(let i=0;i<entry.count;i++){
 let t=Math.max(0,Math.min(1,(entry.getZ(i)+.5)/.94))
 const center=1.16+t*1.32
 entry.setY(i,-center+(entry.getY(i)+center)*(1-force*.95))
 }
 parts.at(-1).g.computeVertexNormals()
 }
 tube(name+' vein',colors.vein,7,path(vx,vd),rad,.75,{lumen:true,targetVein:true})
 // Only the affected segment resists compression. Smooth transition at its ends.
 const p=parts.at(-1).g.attributes.position
 for(let j=0;j<p.count;j++){
 const t=Math.abs(p.getZ(j)),resist=caseNo?Math.max(0,Math.min(1,(1.76-t)*1.65)):0
 const flat=.93-force*(.908-.81*resist)
 p.setY(j,-vd+(p.getY(j)+vd)*flat)
 }
 parts.at(-1).g.computeVertexNormals()
 if(caseNo)ell('Thrombus','#b97b57',superficial?62:43,vx,vd,0,rad*.9,rad*(.8-force*.07),1.47,0,.98)
 return
 }
 const bursal=caseNo===3
 if(id==='cuff'){
 const head=(x,z)=>2.12+.105*(x+.42)**2+.043*z*z-.27*Math.exp(-((x-1.47)**2)/.26)
 base=(x,z)=>head(x,z)-.09
 const thickness=x=>.59*Math.max(.04,Math.min(1,(1.68-x)/1.48))
 const surface=(x,z)=>base(x,z)-thickness(x)
 const gap=bursal?.27:.047
 sheet('Humeral head',bone,203,-3.45,3.2,-3,3,head,()=>5.2,.94,cortex)
 sheet('Cartilage','#6299aa',37,-3,.91,-2.6,2.6,base,head,.78)
 const roof=(x,z)=>surface(x,z)-gap
 sheet('Deltoid',muscle,71,-3,2.75,-2.6,2.6,()=>.44,(x,z)=>roof(x,z)-.06,.47)
 sheet(bursal?'Bursal fluid':'SASD bursa',bursal?fluid:'#d69885',bursal?5:147,-2.91,2.58,-2.5,2.5,roof,surface,.65)
 const cuff=(l,r,a,b,deep=base)=>sheet('Supraspinatus',tendon,162,l,r,a,b,surface,deep,.94,{fiber:true})
 if(caseNo===1||caseNo===2){
 const partial=caseNo===2
 const margin=(x,z)=>surface(x,z)+(partial?.54*thickness(x):0)
 cuff(-3,-.34,-1.63,1.63);cuff(.55,1.68,-1.63,1.63)
 cuff(-.34,.55,-1.63,-.59);cuff(-.34,.55,.59,1.63)
 if(partial)cuff(-.34,.55,-.59,.59,margin)
 sheet('Tear gap',fluid,5,-.34,.55,-.59,.59,margin,base,.9)
 }else cuff(-3,1.68,-1.63,1.63)
 }else if(id==='biceps'){
 const floor=x=>2.33-.54*Math.exp(-((x+.88)**2)/.25)-.38*Math.exp(-((x-.83)**2)/.19)
 sheet('Humerus',bone,206,-3.55,3.55,-3.6,3.6,floor,()=>4.12,.96,cortex)
 ell('Deltoid',muscle,66,0,.85,0,3.35,.52,3.6,0,.45)
 const path=[[-.08,1.92,-3.3],[0,1.92,0],[.06,1.92,3.3]]
 tube(caseNo===2?'Sheath fluid':'Tendon sheath',caseNo===2?fluid:'#ce9e79',caseNo===2?5:83,path,caseNo===2?.45:.36,.63,{},caseNo===2?.76:.71)
 if(caseNo===1){
 tube('Retracted stump',tendon,162,[[.04,1.92,1.79],[.06,1.92,3.25]],.30,.91,{fiber:true},.67)
 tube('Empty groove',fluid,12,[[0,1.92,-3.3],[.04,1.92,1.72]],.30,.68,{},.67)
 }else tube('Biceps tendon',tendon,162,path,.30,.95,{fiber:true},.67)
 }else{
 const shift=caseNo===2?1.39:0
 const head=(x,z)=>2.53+shift+.28*(x+1.28)**2+.13*z*z
 sheet('Humeral head',bone,204,-3.25,.52,-2.8,2.8,head,()=>7.1,.98,cortex)
 sheet('Glenoid',bone,202,.84,3.18,-2.42,2.42,x=>2.95+.19*(x-.91),()=>5.19,.92,cortex)
 ell('Deltoid',muscle,60,0,.58,0,3.58,.4,3.3,0,.43)
 ell('Infraspinatus','#bc7960',87,.63,1.53,0,3.65,.51,3.32,.03,.6)
 ell('Labrum','#e1b885',152,.85,2.79,0,.27,.16,1.46,-.29,.82)
 ell(caseNo===1?'Joint fluid':'Posterior recess',caseNo===1?fluid:'#cb9176',caseNo===1?5:121,.19,2.36,0,1.055,caseNo===1?.285:.054,1.43,.05,.9)
 }
}
