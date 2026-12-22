import {landmarks,terms} from './landmarks.js'
import * as T from './three.js'
const V=T.Vector3
export function setup(host,onPick){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.outputEncoding=T.sRGBEncoding;renderer.localClippingEnabled=true
 host.append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,250)
 const orbit=new T.OrbitControls(camera,renderer.domElement);orbit.enablePan=false;orbit.minZoom=.6;orbit.maxZoom=3.8
 const light=new T.DirectionalLight(0xffedd7,.84);light.position.set(-10,24,22)
 const rim=new T.DirectionalLight(0x9fd5ff,.91);rim.position.set(10,-7,-14)
 scene.add(new T.HemisphereLight(0xf3faff,0x837489,.81),light,rim)
 let obj=new T.Group(),probe=new T.Group(),D=16,f,s,v,tag=host.querySelector('#tag')
 scene.add(obj,probe)
 function clear(group,geometry=true){for(const m of group.children){m.material.dispose();if(geometry)m.geometry.dispose()}group.clear()}
 function paint(){
 if(!s)return
 renderer.render(scene,camera)
 const point=landmarks[v.id]?.find(([key])=>key===s.selected)
 const item=obj.children.find(m=>m.userData.name===s.selected)
 tag.style.display='none'
 if(item||point){
 const pos=(point?new V(point[1],-point[2],0):item.geometry.boundingSphere.center.clone()).project(camera)
 tag.textContent=terms[s.selected]||s.selected;tag.style.display='block'
 tag.style.top=Math.max(4,Math.min(host.clientHeight-36,(.5-pos.y*.5)*host.clientHeight-18))+'px'
 tag.style.left=Math.max(5,Math.min(host.clientWidth-tag.offsetWidth-5,(.5+pos.x*.5)*host.clientWidth-tag.offsetWidth/2))+'px'
 }
 }
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 const a=w/h,b=Math.max(D,f?.D||0,(f?.span||0)*.91)*(v?.access?.93:.815)*Math.max(1,1.32/a)
 camera.top=b;camera.bottom=-b;camera.left=-b*a;camera.right=b*a;camera.updateProjectionMatrix()
 renderer.setSize(w,h,false);paint()}
 function home(){
 orbit.target.set(0,-D*.42,0)
 camera.position.copy(orbit.target).add((s.long||v.id==='pelvis'?new V(-.9,.43,.54):new V(.48,.36,1)).normalize().multiplyScalar(66))
 camera.up.set(0,1,0);camera.zoom=1;orbit.update();resize()
 }
 function anatomy(parts,view,state){
 clear(obj);v=view;s=state;D=v.depth
 const limits=[new T.Plane(new V(1,0,0),D*.93),new T.Plane(new V(-1,0,0),D*.93),new T.Plane(new V(0,-1,0),.24),new T.Plane(new V(0,1,0),D*1.04),new T.Plane(new V(0,0,1),D*.82),new T.Plane(new V(0,0,-1),D*.82)]
 for(const p of parts){
 const mat=new T.MeshPhongMaterial({color:p.color,shininess:p.ghost?8:29,specular:0x21212a,transparent:true,side:T.DoubleSide,opacity:p.opacity,depthWrite:p.opacity>.6,clippingPlanes:limits})
 const mesh=new T.Mesh(p.g,mat);mesh.userData=p;p.g.computeBoundingSphere();mesh.renderOrder=p.instrument?6:p.ghost?4:p.opacity<.6?3:1;obj.add(mesh)
 }
 }
 function plane(frame,state,sections){
 f=frame;s=state;clear(probe)
 const limits=obj.children[0].material.clippingPlanes.slice(0,6)
 const cut=new T.Plane().setFromNormalAndCoplanarPoint(f.w.clone().negate(),f.center)
 if(s.long||v.id==='pelvis')cut.negate()
 for(const m of obj.children){
 const p=m.userData,sel=s.selected===p.name
 m.material.clippingPlanes=s.cut?[...limits,cut]:limits
 m.material.opacity=sel?1:s.selected?p.opacity*.39:p.opacity
 m.material.depthWrite=m.material.opacity>.6
 m.material.color.set(sel?'#ffc259':p.color).convertSRGBToLinear()
 m.material.emissive.set(sel?0x4b2802:0);m.material.needsUpdate=true
 }
 const at=f.at
 function add(g,c,alpha=1,lit=false,top=false){
 const mat=lit?new T.MeshPhongMaterial({color:c,shininess:42}):new T.MeshBasicMaterial({color:c,transparent:true,opacity:alpha,depthWrite:false,side:T.DoubleSide,depthTest:!top})
 mat.color.convertSRGBToLinear()
 const m=new T.Mesh(g,mat);probe.add(m);m.renderOrder=top?9:5;return m
 }
 function line(pts,c,a=1,top=false){
 const g=new T.BufferGeometry().setFromPoints(pts),mat=new T.LineBasicMaterial({color:c,opacity:a,transparent:true,depthTest:!top,depthWrite:false})
 mat.color.convertSRGBToLinear();const m=new T.Line(g,mat);m.renderOrder=8;probe.add(m)}
 const shape=new T.Shape(),border=f.border
 border.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath()
 const mat=new T.Matrix4().makeBasis(f.u,f.down,f.w).setPosition(f.center)
 add(new T.ShapeGeometry(shape).applyMatrix4(mat),'#23dace',.145,false,true)
 line([...border,border[0]].map(([x,d])=>at(x,d)),'#58f6e2',.95,true)
 const anchor=landmarks[v.id]?.find(([key])=>key===s.selected)
 if(anchor){
 const dot=new T.SphereGeometry(.23,18,12)
 dot.translate(anchor[1],-anchor[2],0)
 add(dot,'#ffd28b',1,false,true)
 }
 const width=f.face/D
 const profile=[[-f.top/D,1],[.028,.98],[.055,1],[.10,.95],[.135,.73],[.165,.48],[.19,.38],[.255,.32],[.287,.25],[.295,.15],[.31,.14]]
 for(let i=1;i<profile.length;i++){
 const [d0,r0]=profile[i-1],[d1,r1]=profile[i]
 const g=new T.CylinderGeometry(r1,r0,(d1-d0)*D,40,1,false)
 g.scale(width*D,1,(f.linear?.091:.081)*D);g.translate(0,-(d0+d1)*D/2,0);g.applyMatrix4(mat)
 add(g,i<2?'#2c4250':i===3?'#52c5bc':i===7?'#9ab0bb':i>9?'#576978':'#eaf2f5',1,true)
 }
 if(f.top){
 const cap=new T.SphereGeometry(1,48,16,0,Math.PI*2,0,Math.PI/2)
 cap.scale(f.face,f.top,.081*D);cap.translate(0,-f.top,0);cap.applyMatrix4(mat)
 add(cap,'#2c4250',1,true)
 }
 const dot=new T.SphereGeometry(.024*D,18,12).translate(-width*D,-.093*D,.073*D).applyMatrix4(mat)
 add(dot,'#40ffe0',1,false,true)
 for(const p of sections){
 if(!(s.cut||s.selected===p.name||p.instrument)||p.ghost)continue
 const pts=[]
 for(let i=0;i<p.lines.length;i+=4){
 let [x,y,b,c]=p.lines.slice(i,i+4)
 if(!f.inside(x,y)||!f.inside(b,c))continue
 pts.push(at(x,y),at(b,c))
 }
 const m=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:s.selected===p.name?0xffba36:0xb6fdf1,transparent:true,opacity:.98,depthTest:false}));m.renderOrder=10;probe.add(m)
 }
 resize()
 }
 let down
 renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
 renderer.domElement.addEventListener('pointerup',e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 const ray=new T.Raycaster(),box=host.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-box.left)*2/box.width-1,1-(e.clientY-box.top)*2/box.height),camera)
 const hit=ray.intersectObjects(obj.children).find(h=>!h.object.userData.ghost&&h.object.material.clippingPlanes.every(p=>p.distanceToPoint(h.point)>=0))
 if(hit)onPick(hit.object.userData.name)
 })
 host.addEventListener('keydown',e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault();const a=camera.position.clone().sub(orbit.target),vert=['ArrowUp','ArrowDown'].includes(e.key)
 a.applyAxisAngle(vert?new V(1,0,0):new V(0,1,0),['ArrowUp','ArrowRight'].includes(e.key)?.15:-.15)
 camera.position.copy(orbit.target).add(a);orbit.update()
 })
 orbit.addEventListener('change',paint);new ResizeObserver(resize).observe(host)
 return {home,plane,anatomy}
}
