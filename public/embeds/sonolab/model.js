import {specialtyParts} from './sections.js'
import {field} from './imaging.js'
import * as T from './three.js'
const V=T.Vector3; export const models={}
export function decode(buf){
 let at=0
 while(at<buf.byteLength){
 const id=new TextDecoder().decode(new Uint8Array(buf,at,24)).replaceAll('\0','')
 const view=new DataView(buf,at),n=view.getUint32(24,true)*3,t=view.getUint32(28,true)*3;at+=32
 const points=Float32Array.from(new Int16Array(buf,at,n),v=>v/100);at+=n*2
 const faces=new Uint16Array(buf,at,t);at+=t*2
 models[id]={points,faces}
 }
}
const colors={vein:'#487ece',artery:'#d95150',nerve:'#e2b962',bone:'#e0d4b9',kidney:'#b35c4c',liver:'#a74b3f',spleen:'#985376',heart:'#bb4647',fluid:'#12bfe0',muscle:'#a65c56',lung:'#b98391',fat:'#e5b567'}
export function build(v,s){
 const parts=[],id=v.id,side=id[0],base=id.endsWith('base'),lung=id.endsWith('lung'),left=side==='l',D=v.depth
 const add=(g,name,color,echo,opacity=1,opts={})=>{
  g.computeVertexNormals()
  parts.push({g,name,color,echo,opacity,...opts})
 }
 const ell=(name,col,echo,x,d,z,a,b,c,r=0,alpha=1,opts={})=>{
 const g=new T.SphereGeometry(1,44,30)
 if(name.includes('fluid')){
  const a1=g.attributes.position
  for(let j=0;j<a1.count;j++){
   const u=a1.getX(j),q=a1.getY(j)
   if(name==='Pelvic fluid')a1.setY(j,q+1.76*(u*u+a1.getZ(j)**2))
  }
 }
 g.scale(a,b,c);g.rotateZ(-r);g.translate(x,-d,z);add(g,name,col,echo,alpha,opts)
 }
 const tube=(name,col,echo,points,radius,alpha=1,opts={},flatten=1)=>{
 const path=new T.CatmullRomCurve3(points.map(([x,d,z])=>new V(x,-d,z)))
 const g=new T.TubeGeometry(path,36,radius,24,false)
 const faces=Array.from(g.index.array)
 for(let j=1;j<23;j++)faces.push(0,j+1,j,900,900+j,901+j)
 g.setIndex(faces)
 if(flatten!==1){const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,-points[0][1]+(a.getY(i)+points[0][1])*flatten)}
 add(g,name,col,echo,alpha,opts)
 }
 const anatomical=(key,name,col,echo,opacity=1,opts={})=>{
 const {points,faces}=models[key],g=new T.BufferGeometry(),p=new Float32Array(points.length)
 for(let i=0;i<p.length;i+=3){
 const x=points[i],y=points[i+1],z=points[i+2]
 if(v.cardiac){
 p[i]=x-1;p[i+1]=-.64*(y-122)+.768375*(z-11);p[i+2]=.768375*(y-122)+.64*(z-11)
 if(id!=='cardiac'){
 const h=p[i],d=-p[i+1],q=p[i+2]
 const X=-.64*(h-3)+.768375*(d-11),Y=.768375*(h-3)+.64*(d-11)
 const a=id==='plax'?.24:.38,b=id==='plax'?-.6:.9
 const lateral=Math.cos(a)*Y+Math.sin(a)*q
 const deep=8+Math.sin(a)*Y-Math.cos(a)*q
 if(id==='a4c'){
 p[i]=.695*(h-1)+.719*(d-11.6)
 p[i+1]=-8+.719*(h-1)-.695*(d-11.6)
 }else{
 p[i]=id==='plax'?X:lateral
 p[i+1]=-deep
 p[i+2]=(id==='plax'?lateral:X)+b
 }
 }
 }else{
 p[i]=(base?(left?122.8:125):left?117.9:116.1)-y;p[i+1]=-14+(left?1:-1)*x;p[i+2]=(left?-1:1)*(z+(left?1.95:1.5))
 }
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(faces,1));add(g,name,col,echo,opacity,opts)
 }
 // Rasterize the relevant organ surface on a local grid. Fit both faces
 // of the teaching pocket outside it, respecting the opposing organ.
 function pocket(name,target,side,mid,half,width,thickness,limit){
 const nx=64,nz=32,N=(nx+1)*(nz+1)
 function surface(key,sign){
 const g=parts.find(p=>p.name===key).g,pos=g.attributes.position.array,idx=g.index.array
 const map=new Float32Array(N).fill(Infinity),p=new Float32Array(pos.length)
 for(let i=0;i<p.length;i+=3){
 p[i]=((side?-pos[i+1]:pos[i])-mid+half)*nx/(half*2)
 p[i+1]=(pos[i+2]+width)*nz/(width*2)
 p[i+2]=sign*(side?pos[i]:-pos[i+1])
 }
 for(let i=0;i<idx.length;i+=3){
 const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
 const x=p[a],y=p[a+1],u=p[b],v=p[b+1],q=p[c],r=p[c+1]
 const xmax=Math.min(nx,Math.max(x,u,q)),ymax=Math.min(nz,Math.max(y,v,r))
 const det=(u-x)*(r-y)-(q-x)*(v-y)
 if(!det)continue
 for(let j=Math.max(0,Math.ceil(Math.min(y,v,r)));j<=ymax;j++)
 for(let k=Math.max(0,Math.ceil(Math.min(x,u,q)));k<=xmax;k++){
 const m=((k-x)*(r-y)-(j-y)*(q-x))/det,n=((j-y)*(u-x)-(k-x)*(v-y))/det
 const at=j*(nx+1)+k
 if(m>=-1e-6&&n>=-1e-6&&m+n<=1.000001)map[at]=Math.min(map[at],p[a+2]*(1-m-n)+m*p[b+2]+n*p[c+2])
 }
 }
 return map
 }
 const sign=limit||name==='Tip fluid'?-1:1,surf=surface(target,sign),stop=limit?surface(limit,1):null
 const pts=[],faces=[]
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
 const a=2*i/nx-1,b=2*j/nz-1,k=j*(nx+1)+i,h=sign*surf[k]
 const t=thickness*Math.max(0,1-a*a-b*b)**.65
 const size=limit?Math.min(t,Math.max(0,stop[k]-h-.085)):t
 const coord=mid+a*half
 for(const delta of [0,size]){
 const val=Number.isFinite(h)?h-sign*(.042+delta):0
 pts.push(side?val:coord,side?-coord:-val,b*width)
 }
 if(!i||!j)continue
 const u=k*2,v=u-2,w=v-2*(nx+1),z=w+2
 if([u,v,w,z].some(idx=>!Number.isFinite(surf[idx/2])))continue
 if([u,v,w,z].every(idx=>pts[idx*3+Number(!side)]===pts[idx*3+3+Number(!side)]))continue
 faces.push(u,v,w,u,w,z,u+1,w+1,v+1,u+1,z+1,w+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces)
 add(g,name,colors.fluid,2,.95)
 }
 if(v.msk||v.leg){
 specialtyParts(v,s,{ell,tube,add,colors,parts})
 }else if(v.access){
 const iv=id==='piv',fem=id==='fem',ax=id==='ax',ij=id==='ij',d=iv?1.08:ax?2.55:fem?2.45:1.75,R=iv?.31:ax?.56:.62
 const span=D*.94,ad=d+(iv?.78:fem?-.32:.85),axial=(fem||iv||ax?-1:1)
 const lateral=(iv?1.23:1.55)-s.overlap*.0125,artery=axial*lateral
 const names=iv?['Basilic vein','Brachial artery','Median nerve']:ij?['Internal jugular vein','Common carotid','Vagus nerve']:ax?['Axillary vein','Axillary artery','Brachial plexus']:['Common femoral vein','Common femoral artery','Femoral nerve']
 const flatten=(iv?.88:.84)*(1-.94*s.pressure/100)
 const deep=iv?'Biceps':ij?'Sternocleidomastoid':ax?'Pectoralis major':'Fascia lata'
 for(let k=0;k<2;k++)ell(k?'Superficial fascia':'Skin',k?'#d69f65':'#e4ae91',k?118:155,0,k?.37:.115,0,D*.81,k?.16:.096,span,0,k?.12:.17,{ghost:true})
 ell(deep,colors.muscle,59,iv?-.72:0,iv?2.94:ax?1.1:fem?.82:.8,0,D*.68,iv?.6:fem?.12:.34,span,iv?-.06:.04,.33)
 const lift=fem?s.overlap*.0085:ij?-s.overlap*.0035:0
 const A=[[artery+.18,ad-lift,-span],[artery,ad-lift,0],[artery-.1,ad-lift,span]]
 tube(names[1],colors.artery,13,A,iv?.21:.44,.94,{lumen:true})
 tube(names[0],colors.vein,7,[[.045,d,-span],[0,d,-span*.4],[0,d,span*.45],[-.07,d,span]],R,.79,{lumen:true},flatten)
 if(iv||fem)tube(iv?'Venous tributary':'Great saphenous vein',colors.vein,10,[[1.35,d-.32,-span],[.91,d-.29,-span*.54],[0,d,-span*.24]],R*.52,.87,{lumen:true},flatten)
 const nx=fem?artery-1.22:iv?artery+.6:ij?artery*.58:artery-.96,nd=ij?ad+.45-lift:fem?ad+.26:ad+.25
 for(let i=-1;i<=1;i++)tube(names[2],colors.nerve,157,[[nx+.13*i,nd,-span],[nx+.13*i,nd+.08*Math.abs(i),0],[nx+.13*i-.2,nd-.04,span]],ij?.068:.09,1,{nerve:true})
 if(ij){
 tube('Trachea','#e0bd94',158,[[3.25,2.65,-span],[3.3,2.6,span]],.92,.72,{shadow:true})
 ell('Thyroid','#b87564',100,2.78,1.67,0,.59,.37,1.63,.16,.9)
 }
 if(ax){
 ell('Pleura','#eea593',194,0,4.55,0,5,.12,span,0,.58)
 tube('First rib',colors.bone,200,[[-4.2,4.17,2.8],[0,4.12,1.7],[4,4.09,1.3]],.26,.95,{shadow:true})
 tube('Clavicle',colors.bone,197,[[-3.8,.84,1.3],[0,.65,2.7],[4,.74,3.4]],.52,.96,{shadow:true})
 }
 if(fem)tube('Inguinal ligament',colors.bone,165,[[-4.7,1.3,4.8],[0,1.12,3.1],[4,1.05,2.25]],.24)
 if(s.stage){
 const needle=s.stage===1,t=needle?s.progress/68:1,z0=-Math.max(3.13,D*.698)
 const tip=[0,d*t,z0*(1-t)],start=[0,-.32,z0+.32*z0/d]
 const path=needle?[start,tip]:[start,[0,d*.7,z0*.3],[0,d*.96,0],[0,d,span*.44],[-.057,d,span*.88]]
 const key=needle?'Needle':s.stage===2?'Guidewire':'Catheter'
 tube(key,'#ffdc87',245,path,needle?.047:s.stage===2?.039:.08,1,{instrument:true})
 if(needle)ell('Needle','#ffe28f',250,...tip,.05,.05,.05,0,1,{instrument:true})
 parts.instrument={tip,start,d,R:R*flatten,artery,ad:ad-lift,rad:iv?.21:.44,needle}
 }
 }else if(lung){
 for(let i=0;i<4;i++)ell(i===0?'Skin':'Intercostal muscle',i===0?'#db9f80':'#945454',i===0?154:63,0,.14+i*.36,0,4,.16,2.6,0,.22,{ghost:true})
 for(const x of [-1.85,1.85])tube('Ribs',colors.bone,210,[[x+.36,1.18,-3],[x,1.16,0],[x-.33,1.29,3]],.49,1,{shadow:true})
 ell('Pleural line','#efc1a7',221,0,1.82,0,4,.074,3,0,.72)
 ell('Lung surface',colors.lung,42,0,2.51,0,4.2,.66,3.11,0,.88,{slide:true})
 }else if(id==='pelvis'||id==='transverse'){
 // x to patient left, z caudal. Narrow the bladder toward its outlet.
 const uterus=s.uterus,bd=uterus?5.42:6.6,br=uterus?2.39:3.48
 function pelvic(name,col,echo,d,z,rx,rd,rz,angle,taper,opacity=.88){
 const g=new T.SphereGeometry(1,56,40),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 const t=p.getZ(i),a=1-taper*t
 p.setXYZ(i,p.getX(i)*a,p.getY(i)*a,t)
 }
 g.scale(rx,rd,rz);g.rotateX(angle);g.translate(0,-d,z);add(g,name,col,echo,opacity)
 }
 pelvic('Bladder wall','#c38a74',166,bd,0,3.96,br,4.49,.15,.21,.62)
 pelvic('Bladder lumen','#507cac',6,bd,0,3.8,br-.16,4.32,.15,.21,.82)
 if(uterus){
 pelvic('Vagina','#a46078',74,10.48,5.24,1.35,.54,2.49,-.05,.03)
 pelvic('Cervix','#ca827e',98,10.44,2.73,1.25,1.0,1.16,.23,.04)
 pelvic('Uterus','#bd657d',88,9.5,-.68,2.5,1.4,3.17,.32,.28)
 pelvic('Endometrium','#f5cfad',157,9.49,-.61,1.36,.13,2.74,.32,.36)
 }else{
 pelvic('Prostate','#a16760',80,7.76,5.92,2.16,1.39,1.53,.06,.1)
 for(const x of [-1,1])ell('Seminal vesicles','#be937c',99,x,9.36,4.05,.76,.46,1.35,0,.88)
 }
 tube('Rectum','#a25d56',62,[[0,14.1,-7],[0,uterus?13.82:12.9,-2],[0,uterus?13.63:12.51,3],[0,13,7]],1.25,.86)
 tube('Pubic symphysis',colors.bone,196,[[-4.7,4.9,6.9],[0,3.72,5.48],[4.7,4.9,6.9]],.86,.86,{shadow:true})
 for(const x of [-1,1])ell('Pelvic sidewall',colors.muscle,69,5.46*x,8.45,1.46,1.15,4.02,5.37,-x*.17,.4)
 if(s.positive){
 if(uterus)pelvic('Pelvic fluid',colors.fluid,3,11.72,-.54,2.54,.45,2.58,.2,.05,.97)
 else ell('Pelvic fluid',colors.fluid,3,0,10.55,-.15,3.18,.36,2.6,0,.95)
 }
 }else if(v.cardiac){
 if(id==='cardiac')anatomical('liver','Liver',colors.liver,93,.65)
 anatomical('heart','Heart',colors.heart,93,.83,{heart:true})
 anatomical('aorta','Aorta',colors.artery,15,.95,{lumen:true})
 anatomical('vena_cava_inferior','Inferior vena cava',colors.vein,12,.85,{lumen:true})
 anatomical('vena_cava_superior','Superior vena cava',colors.vein,12,.85,{lumen:true})
 anatomical('sternum','Sternum',colors.bone,192,.32,{ghost:true})
 if(s.positive&&!v.normalOnly)pocket('Pericardial fluid','Heart',false,1.65,3.87,1.33,.68)
 }else{
 const k=left?'l':'r',off=base?(left?4.9:8.9):0
 anatomical('diaphragm','Diaphragm','#e2a27e',183,.32)
 anatomical(left?'spleen':'liver',left?'Spleen':'Liver',left?colors.spleen:colors.liver,90,.9)
 anatomical('kidney_'+k,left?'Left kidney':'Right kidney',colors.kidney,61,.97)
 ell('Renal sinus','#edc083',165,(left?6:5.9)+off,left?7.47:7.75,0,2.06,.79,.9,-.1,.98)
 anatomical('ribs_'+k,'Ribs',colors.bone,195,.22,{ghost:true})
 if(s.positive){
 if(base)pocket('Pleural fluid','Diaphragm',true,7.55,3.6,1.96,2.12)
 else if(left)pocket('Perisplenic fluid','Spleen',true,5.28,1.77,.93,.90)
 else if(s.tipOnly)pocket('Tip fluid','Liver',true,4.54,1.08,1.15,.48)
 else pocket('Hepatorenal fluid','Liver',false,1.09,2.87,1.14,.62,'Right kidney')
 }
 }
 return parts
}
export function travel(v,s){
 return [v.access?(s.long?v.depth*.59:v.depth*.80):v.linear?2.5:5.3,v.linear?2.6:6]
}
export function frame(v,s){
 const long=(v.access||v.msk)&&s.long,side=v.id==='pelvis',a=s.tilt*Math.PI/180
 const u=new V(...(long?[0,0,1]:side?[0,0,1]:[1,0,0]))
 const normal=new V(...(long||side?[1,0,0]:[0,0,1]))
 const [across,along]=travel(v,s)
 const center=normal.clone().multiplyScalar(s.sweep/100*across).addScaledVector(u,(s.slide||0)/100*along)
 if(v.id==='ruq'||v.id==='luq')center.x+=v.id==='ruq'?1.7:1.1
 const down=new V(0,-Math.cos(a),0).addScaledVector(normal,Math.sin(a))
 const w=normal.clone().multiplyScalar(Math.cos(a)).add(new V(0,Math.sin(a),0))
 const b=(s.rock||0)*Math.PI/180,axis=u.clone()
 u.multiplyScalar(Math.cos(b)).addScaledVector(down,-Math.sin(b))
 down.multiplyScalar(Math.cos(b)).addScaledVector(axis,Math.sin(b))
 return {u,down,w,center,...field(v,s),at:(x,d)=>center.clone().addScaledVector(u,x).addScaledVector(down,d)}
}
export function intersect(parts,f){
 return parts.map(part=>{
 const pos=part.g.attributes.position.array,idx=part.g.index.array
 const a=new Float32Array(pos.length),lines=[],{u,down,w,center}=f
 for(let i=0;i<pos.length;i+=3){
 const x=pos[i]-center.x,y=pos[i+1]-center.y,z=pos[i+2]-center.z
 a[i]=x*u.x+y*u.y+z*u.z;a[i+1]=x*down.x+y*down.y+z*down.z;a[i+2]=x*w.x+y*w.y+z*w.z-0.000025
 }
 function cross(i,j){
 const t=a[i+2]/(a[i+2]-a[j+2])
 lines.push(a[i]+t*(a[j]-a[i]),a[i+1]+t*(a[j+1]-a[i+1]))
 }
 for(let i=0;i<idx.length;i+=3){
 const p=idx[i]*3,q=idx[i+1]*3,r=idx[i+2]*3
 const A=a[p+2]>=0,B=a[q+2]>=0,C=a[r+2]>=0
 if(A!==B)cross(p,q)
 if(B!==C)cross(q,r)
 if(C!==A)cross(r,p)
 }
 return {...part,lines}
 })
}
