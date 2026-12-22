import * as T from './three.js'
import {models} from './model.js'
const V=T.Vector3
const routes={
 ij:[['Right IJ',[-4.4,152,1.6],'The right internal jugular descends inside the carotid sheath. Its relationship to the carotid can change.'],['Venous angle',[-3.93,141.4,2.6],'Behind the sternoclavicular region, the jugular meets the subclavian vein.']],
 ax:[['Axillary',[-15,137,2.4],'The axillary vein runs medial and anterior to the artery in this example.'],['Subclavian',[-9,140,2.2],'At the lateral edge of the first rib the axillary vein becomes the subclavian, passing behind the clavicle.'],['Venous angle',[-3.93,141.4,2.6],'The subclavian and internal jugular veins unite to form the right brachiocephalic vein.']],
 fem:[['Common femoral',[-7.7,82.8,5.7],'The vein lies below the inguinal ligament. Arterial overlap can increase farther down the thigh.'],['External iliac',[-6.7,90.4,3.6],'The femoral vein crosses under the inguinal ligament to become the external iliac vein.'],['Common iliac',[-4.8,98.2,-1.7],'The external iliac receives the internal iliac vein, forming the right common iliac vein.'],['IVC',[-1.48,103.4,.89],'The right and left common iliac veins converge into the inferior vena cava. This lower route does not enter the SVC.']]
}
const upper=[['Brachiocephalic',[-2.55,139.8,2.1],'The short right brachiocephalic vein meets its left counterpart to form the superior vena cava.'],['SVC',[-1.48,136.7,1.56],'The superior vena cava drains into the right atrium. This is a venous course diagram, not a final tip target.']]
export function course(){
 const host=document.querySelector('#course'),label=document.createElement('span'),box=document.querySelector('#waypoints')
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-25,25,18,-18,.01,500)
 const gl=new T.WebGLRenderer({alpha:true,antialias:true})
 gl.outputEncoding=T.sRGBEncoding;gl.setPixelRatio(Math.min(2,devicePixelRatio));gl.localClippingEnabled=true
 host.append(gl.domElement,label)
 const orbit=new T.OrbitControls(camera,gl.domElement);orbit.enablePan=false;orbit.minZoom=.75;orbit.maxZoom=2.4
 const anatomy=new T.Group();scene.add(anatomy)
 scene.add(new T.HemisphereLight(0xf4fcff,0x536479,1))
 const sun=new T.DirectionalLight(0xffedda,.86);sun.position.set(-18,35,30);scene.add(sun)
 const point=new T.Mesh(new T.SphereGeometry(.67,24,20),new T.MeshBasicMaterial({color:0xffb640,depthTest:false,transparent:true}))
 point.renderOrder=20;scene.add(point)
 let nodes=[],fem=false,index=0,timer
 function draw(){
 if(!nodes.length||!host.clientWidth)return
 gl.render(scene,camera)
 const p=point.position.clone().project(camera)
 label.style.left=Math.min(host.clientWidth-label.offsetWidth-7,Math.max(7,(.5+p.x*.5)*host.clientWidth+12))+'px'
 label.style.top=Math.min(host.clientHeight-34,Math.max(7,(.5-p.y*.5)*host.clientHeight-28))+'px'
 }
 function size(){if(!host.clientWidth)return
 const a=host.clientWidth/host.clientHeight,y=(fem?20:17)*Math.max(1,1.13/a)
 camera.top=y;camera.bottom=-y;camera.left=-y*a;camera.right=y*a;camera.updateProjectionMatrix()
 gl.setSize(host.clientWidth,host.clientHeight,false);draw()}
 function reset(){orbit.target.set(fem?0:-1.7,fem?94:138,0);camera.position.copy(orbit.target).add(new V(-8,4,82));camera.zoom=1;orbit.update();size()}
 new ResizeObserver(size).observe(host);orbit.addEventListener('change',draw)
 function select(i){
 index=i;const [name,pos,desc]=nodes[i]
 label.textContent=name;point.position.set(...pos)
 document.querySelector('#waypoint').textContent=desc
 Array.from(box.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));draw()
 }
 function cancel(){clearInterval(timer);document.querySelector('#startRoute').textContent='Replay pathway'}
 document.querySelector('#startRoute').onclick=()=>{
 if(document.querySelector('#startRoute').textContent==='Pause'){cancel();return}
 select(0);document.querySelector('#startRoute').textContent='Pause'
 timer=setInterval(()=>{select(index+1);if(index===nodes.length-1)cancel()},2600)}
 document.querySelector('#routeHome').onclick=reset
 return id=>{
 cancel()
 for(const m of anatomy.children){m.geometry.dispose();m.material.dispose()}anatomy.clear()
 if(!routes[id]){nodes=[];return}
 fem=id==='fem'
 nodes=fem?routes.fem:[...routes[id],...upper]
 const limits=[new T.Plane(new V(0,1,0),fem?-76:-122),new T.Plane(new V(0,-1,0),fem?112:154)]
 function mesh(g,c,a,order){
 const mat=new T.MeshPhongMaterial({color:c,transparent:true,opacity:a,side:T.DoubleSide,depthWrite:a>.8,clippingPlanes:limits,shininess:25})
 mat.color.convertSRGBToLinear();const m=new T.Mesh(g,mat);m.renderOrder=order;anatomy.add(m)}
 function organ(id,c,a){const data=models[id],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(data.points,3));g.setIndex(new T.BufferAttribute(data.faces,1));g.computeVertexNormals();mesh(g,c,a,2)}
 function line(coords,c='#548ed4',r=.62,a=.9){const curve=new T.CatmullRomCurve3(coords.map(x=>new V(...x)));mesh(new T.TubeGeometry(curve,65,r,18,false),c,a,4)}
 const bone='#e6dac7',red='#d8524b',blue='#558acc'
 if(fem){
 organ('pelvis',bone,.43);organ('spine_lumbar',bone,.45);organ('femur_r',bone,.36)
 line([[-7.6,77,5.8],...nodes.map(n=>n[1]),[-1.58,111.7,1.3]],blue,.75)
 line([[7.55,78,5.7],[6.6,90,3.5],[4.6,98,-1.65],[-1.48,103.4,.89]],blue,.66)
 line([[-3.8,92,-3],[-4.8,98.2,-1.7]],blue,.48)
 line([[-8.94,77,6.21],[-9.14,84,6.14],[-8,91,3.9],[-5.9,99,-1], [1,105,1.7],[1,112,1.7]],red,.58)
 line([[-13,91,5],[-7.3,87.4,6.8],[-1.3,84,4]],'#f5cc92',.29)
 line([[-10.6,77,5],[-10.5,85,5.6],[-9.9,90,3.7]],'#f6bc4e',.34)
 }else{
 for(const k of ['ribs_r','ribs_l','sternum','clavicle_l','clavicle_r','spine_thoracic','humerus_r'])organ(k,bone,k.includes('clavicle')?.7:.22)
 organ('lung_r','#dd9e9e',.135);organ('lung_l','#dd9e9e',.135)
 organ('heart','#bc544f',.76);organ('carotid_r',red,.97);organ('aorta',red,.81);organ('trachea','#e8dbbb',.48)
 line([[-4.5,154,1.53],...routes.ij.map(n=>n[1]),...upper.map(n=>n[1]),[-1.48,134.5,1.7]],blue,.69)
 line([[-17,133,1.3],...routes.ax.map(n=>n[1])],blue,.66)
 line([[4.5,152,1.4],[4.3,141,2.7],[1.5,139.8,2.8],[-1.5,138.7,1.7]],blue,.62)
 line([[14.2,137,2.1],[9,140,2.3],[4.3,141,2.7]],blue,.62)
 line([[-16,134,0],[-11,140.7,.6],[-6,142,0],[-2.5,141,.76],[.3,138,2.8]],red,.48)
 }
 line(nodes.map(n=>n[1]),'#64ebdf',.81,.6)
 document.querySelector('#courseTitle').textContent=fem?'Groin to inferior vena cava':id==='ij'?'Neck to superior vena cava':'Axilla to superior vena cava'
 document.querySelector('#desc').textContent='Rotate this regional model or select a vessel to follow venous return. The highlighted course is schematic and does not specify catheter length or final tip position.'
 box.replaceChildren(...nodes.map(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{cancel();select(i)};return b}))
 reset();select(0)
 }
}
