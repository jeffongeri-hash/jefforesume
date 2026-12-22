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
   if(name==='Pericardial fluid')a1.setY(j,q+1.28*(.65-u*u))
   if(name==='Pleural fluid'||name==='Perisplenic fluid')a1.setX(j,u+.64*q*q)
   if(name==='Pelvic fluid')a1.setY(j,q+.7*(u*u+a1.getZ(j)**2))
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
 if(id==='cardiac'){
 p[i]=x-1;p[i+1]=-.64*(y-122)+.768375*(z-11);p[i+2]=.768375*(y-122)+.64*(z-11)
 }else{
 p[i]=(base?(left?122.8:125):left?117.9:116.1)-y;p[i+1]=-14+(left?1:-1)*x;p[i+2]=(left?-1:1)*(z+(left?1.95:1.5))
 }
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(faces,1));add(g,name,col,echo,opacity,opts)
 }
 if(v.access){
 const iv=id==='piv',fem=id==='fem',ax=id==='ax',ij=id==='ij',d=iv?1.08:ax?2.55:fem?2.45:1.75,R=iv?.31:ax?.56:.62
 const span=D*.94,ad=d+(iv?.78:fem?-.32:.76),axial=(fem||iv||ax?-1:1)
 const lateral=(iv?1.23:1.55)-s.overlap*.0125,artery=axial*lateral
 const names=iv?['Basilic vein','Brachial artery','Median nerve']:ij?['Internal jugular vein','Common carotid','Vagus nerve']:ax?['Axillary vein','Axillary artery','Brachial plexus']:['Common femoral vein','Common femoral artery','Femoral nerve']
 const flatten=(iv?.88:.84)*(1-.94*s.pressure/100)
 const deep=iv?'Biceps':ij?'Sternocleidomastoid':ax?'Pectoralis major':'Fascia lata'
 for(let k=0;k<2;k++)ell(k?'Superficial fascia':'Skin',k?'#d69f65':'#e4ae91',k?118:155,0,k?.37:.115,0,D*.81,k?.16:.096,span,0,k?.12:.17,{ghost:true})
 ell(deep,colors.muscle,59,iv?-.72:0,iv?2.75:ax?1.1:fem?.82:.8,0,D*.68,iv?.6:fem?.12:.34,span,iv?-.12:.04,.33)
 const lift=fem?s.overlap*.0075:ij?-s.overlap*.003:0
 const A=[[artery+.18,ad-lift,-span],[artery,ad-lift,0],[artery-.1,ad-lift,span]]
 tube(names[1],colors.artery,13,A,iv?.21:.44,.94,{lumen:true})
 tube(names[0],colors.vein,7,[[.045,d,-span],[0,d,-span*.4],[0,d,span*.45],[-.07,d,span]],R,.79,{lumen:true},flatten)
 if(iv||fem)tube(iv?'Venous tributary':'Great saphenous vein',colors.vein,10,[[1.35,d-.32,-span],[.91,d-.29,-span*.54],[0,d,-span*.24]],R*.52,.87,{lumen:true},flatten)
 const nx=fem?artery-1.22:iv?artery+.5:ij?artery*.58:artery-.96,nd=ij?ad+.58:fem?ad+.26:ad+.25
 for(let i=-1;i<=1;i++)tube(names[2],colors.nerve,157,[[nx+.13*i,nd,-span],[nx+.13*i,nd+.08*Math.abs(i),0],[nx+.13*i-.2,nd-.04,span]],ij?.068:.09,1,{nerve:true})
 if(ij){
 tube('Trachea','#e0bd94',158,[[3.25,2.65,-span],[3.3,2.6,span]],.92,.72,{shadow:true})
 ell('Thyroid','#b87564',100,2.78,1.67,0,.59,.37,1.63,.16,.9)
 }
 if(ax){
 ell('Pleura','#eea593',194,0,4.55,0,5,.12,span,0,.58)
 tube('First rib',colors.bone,200,[[-4.2,3.6,2.8],[0,3.84,1.7],[4,3.98,1.3]],.5,.95,{shadow:true})
 tube('Clavicle',colors.bone,197,[[-3.8,.84,1.3],[0,.65,2.7],[4,.74,3.4]],.52,.96,{shadow:true})
 }
 if(fem)tube('Inguinal ligament',colors.bone,165,[[-4.7,1.3,4.8],[0,1.12,3.1],[4,1.05,2.25]],.24)
 if(s.stage){
 const needle=s.stage===1,t=needle?s.progress/68:1,z0=-D*.698
 const tip=[0,d*t,z0*(1-t)],start=[0,-.32,z0+.32*z0/d]
 const path=needle?[start,tip]:[start,[0,d*.7,z0*.3],[0,d*.96,0],[0,d,span*.44],[-.057,d,span*.88]]
 const key=needle?'Needle':s.stage===2?'Guidewire':'Catheter'
 tube(key,'#ffdc87',245,path,needle?.047:s.stage===2?.039:.08,1,{instrument:true})
 if(needle)ell('Needle','#ffe28f',250,...tip,.05,.05,.05,0,1,{instrument:true})
 parts.instrument={tip,start,d,R:R*flatten,artery,ad,rad:iv?.21:.44,needle}
 }
 }else if(lung){
 for(let i=0;i<4;i++)ell(i===0?'Skin':'Intercostal muscle',i===0?'#db9f80':'#945454',i===0?154:63,0,.14+i*.36,0,4,.16,2.6,0,.22,{ghost:true})
 for(const x of [-1.85,1.85])tube('Ribs',colors.bone,210,[[x+.36,1.18,-3],[x,1.16,0],[x-.33,1.29,3]],.49,1,{shadow:true})
 ell('Pleural line','#efc1a7',221,0,1.82,0,4,.074,3,0,.72)
 ell('Lung surface',colors.lung,42,0,2.51,0,4.2,.66,3.11,0,.88,{slide:true})
 }else if(id==='pelvis'||id==='transverse'){
 ell('Bladder wall','#c38a74',166,0,6.6,0,3.96,3.48,4.49,.08,.7)
 ell('Bladder lumen','#507cac',6,0,6.6,0,3.77,3.29,4.3,.08,.84)
 ell('Prostate','#a16760',80,0,8.63,4.35,2.46,1.65,1.72,0,.86)
 tube('Rectum','#a25d56',62,[[0,13.7,-7],[0,12.6,-2],[0,12.28,3],[0,12.9,6]],1.33,.86)
 tube('Pubic symphysis',colors.bone,196,[[-5,4.4,7],[0,4,5.56],[5,4.4,7]],1.07,.86,{shadow:true})
 if(s.positive)ell('Pelvic fluid',colors.fluid,3,0,10.43,-.48,3.3,.54,2.88,0,.95)
 }else if(id==='cardiac'){
 anatomical('liver','Liver',colors.liver,93,.65)
 anatomical('heart','Heart',colors.heart,93,.83,{heart:true})
 anatomical('aorta','Aorta',colors.artery,15,.95,{lumen:true})
 anatomical('vena_cava_inferior','Inferior vena cava',colors.vein,12,.85,{lumen:true})
 anatomical('vena_cava_superior','Superior vena cava',colors.vein,12,.85,{lumen:true})
 anatomical('sternum','Sternum',colors.bone,192,.32,{ghost:true})
 if(s.positive)ell('Pericardial fluid',colors.fluid,2,1.0,7.35,0,3.86,.38,1.1,-.42,.95)
 }else{
 const k=left?'l':'r',off=base?(left?4.9:8.9):0
 anatomical('lung_'+k,'Lung',colors.lung,40,.52)
 anatomical('diaphragm','Diaphragm','#e2a27e',183,.32)
 anatomical(left?'spleen':'liver',left?'Spleen':'Liver',left?colors.spleen:colors.liver,90,.9)
 anatomical('kidney_'+k,left?'Left kidney':'Right kidney',colors.kidney,61,.97)
 ell('Renal sinus','#edc083',165,(left?6:5.9)+off,left?7.47:7.75,0,2.62,1.02,1.2,-.1,.98)
 anatomical('ribs_'+k,'Ribs',colors.bone,195,.22,{ghost:true})
 if(s.positive){
 if(base)ell('Pleural fluid',colors.fluid,2,left?-2.18:-2.51,7.65,0,1.18,3.67,2.48,left?.24:-.12,.96)
 else if(left)ell('Perisplenic fluid',colors.fluid,2,-3.07,5.53,0,.51,2.65,1.79,.28,.97)
 else ell('Hepatorenal fluid',colors.fluid,2,1.51,7.13,0,3.07,.35,1.55,-.73,.98)
 }
 }
 return parts
}
export function frame(v,s){
 const long=v.access&&s.long,side=v.id==='pelvis',a=s.tilt*Math.PI/180
 const u=new V(...(long?[0,0,1]:side?[0,0,1]:[1,0,0]))
 const normal=new V(...(long||side?[1,0,0]:[0,0,1]))
 const center=normal.clone().multiplyScalar(s.sweep/100*(v.access?(long?v.depth*.59:v.depth*.74):v.linear?2.5:5.3))
 const down=new V(0,-Math.cos(a),0).addScaledVector(normal,Math.sin(a))
 const w=normal.clone().multiplyScalar(Math.cos(a)).add(new V(0,Math.sin(a),0))
 return {u,down,w,center,span:v.depth*.68,D:v.depth,linear:v.linear,at:(x,d)=>center.clone().addScaledVector(u,x).addScaledVector(down,d)}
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
