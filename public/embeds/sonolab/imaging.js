// Centimetres in the teaching model. One field shared by the section, ruler and 3D beam.
export const probes={
 linear:{label:'Linear',radius:0,angle:0,face:2.95,hint:'Parallel beams · High frequency for superficial detail. Deep echoes fade.'},
 curved:{label:'Curvilinear',radius:4.8,angle:.56,hint:'Broad curved footprint · Low frequency for a wide abdominal field.'},
 phased:{label:'Phased array',radius:0,angle:.756,hint:'Small footprint · Low frequency sector for narrow acoustic windows.'}
}
export function preset(v){return v.linear?'linear':(v.cardiac||v.study)?'phased':'curved'}
export function defaultDepth(v,probe){return probe==='linear'?Math.min(v.depth,7):Math.max(v.depth,7)}
export function field(v,s){
 const probe=s.probe||preset(v),{angle:a,radius:r,face}=probes[probe],linear=!a
 const D=s.depth||defaultDepth(v,probe),span=linear?face:(r+D)*Math.sin(a)
 const arc=(t,d)=>[(r+d)*Math.sin(t),(r+d)*Math.cos(t)-r]
 const border=linear?[[-span,0],[span,0],[span,D],[-span,D]]:Array.from({length:65},(_,j)=>arc(a*(j/32-1),D))
 if(a)for(let j=r?32:0;j>=0;j--)border.push(arc(a*(j/16-1),0))
 const inside=linear?(x,y)=>Math.abs(x)<=span&&y>=0&&y<=D:(x,y)=>{
 const h=Math.hypot(x,y+r)
 return h>=r&&h<=r+D&&Math.abs(x)<=(y+r)*Math.tan(a)
 }
 const top=r*(1-Math.cos(a)),scale=Math.min(548/(D+top),387/span)
 return {probe,linear,span,D,border,inside,face:face||r*Math.sin(a)||.86,top,scale,oy:26+top*scale+(548-(D+top)*scale)/2}
}
export function orientation(v,s){
 const head=['Head','Feet'],rl=['Patient R','Patient L'],ap=['Anterior','Posterior']
 if(v.msk||v.leg)return [...(s.long?v.cross:v.axis),...(v.id==='joint'||v.id==='pop'?['Posterior','Anterior']:v.id==='cuff'||v.id==='gsv'?['Superficial','Deep']:ap)]
 let axis=head,beam=ap
 if(['luq','ruq','rbase','lbase'].includes(v.id))beam=[v.id[0]==='r'?'Right flank':'Left flank','Medial']
 if(v.id==='transverse')axis=rl
 if(v.id==='plax')return ['Left hip','Right shoulder','Anterior','Posterior']
 if(v.id==='psax')return ['Right hip','Left shoulder','Anterior','Posterior']
 if(v.id==='a4c')return [...rl,'Apex','Base']
 if(v.id==='cardiac'){axis=rl;beam=['Subxiphoid','Toward heart']}
 if(v.access){
 axis=v.id==='ax'?head:rl
 if(s.long)axis=v.id==='ij'?head:v.id==='ax'?['Lateral','Medial']:['Distal','Proximal']
 if(v.id==='piv')beam=['Superficial','Deep']
 }
 return [...axis,...beam]
}
export function ticks(D){
 const major=D<=7?1:D<=20?2:5
 const out=[]
 for(let n=0;n<=D;n+=D<=7?.5:1)out.push({n,label:n===D||n%major===0&&(D-n>=major*.6||!n)})
 return out
}
