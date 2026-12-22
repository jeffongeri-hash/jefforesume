import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {decode,frame,intersect,build} from '../public/embeds/sonolab/model.js'
import {views} from '../public/embeds/sonolab/views.js'
import maps from '../public/embeds/sonolab/maps.js'
decode(readFileSync(new URL('../public/embeds/sonolab/organs.bin',import.meta.url)).buffer)
let count=0
for(const v of Object.values(views)){
 if(v.study)continue
 assert(maps[v.id]||v.normalOnly||v.msk||v.leg)
 for(const long of (v.access?[true,false]:[false]))for(const stage of (v.access?(v.group===1?[0,1]:[0,1,2,3]):[0]))for(const positive of (v.access?[false]:[true,false])){
 const s={long,stage,positive,overlap:0,pressure:0,sweep:0,tilt:0,progress:68}
 const parts=build(v,s)
 for(const pos of [0,-50,75]){
 s.sweep=pos;s.tilt=v.access?0:pos/5
 const f=frame(v,s),slices=intersect(parts,f)
 assert(Math.abs(f.down.dot(f.w))<1e-6)
 for(const p of slices){assert(p.lines.every(Number.isFinite));assert(p.lines.length%4===0)}
 if(!pos){
 if(positive&&!v.linear&&!v.normalOnly)assert(slices.some(p=>p.name.includes('fluid')&&p.lines.length>16))
 if(stage)assert(slices.some(p=>p.instrument&&p.lines.length>0))
 if(v.access)assert(slices.some(p=>p.lumen&&p.name.includes('vein')&&p.lines.length>0))
 }
 count++
 }
 }
}
console.log(count,'plane configurations across',Object.values(views).filter(v=>!v.study).length,'views passed')

import {probes,orientation,preset,ticks} from '../public/embeds/sonolab/imaging.js'
const neutral={long:false,positive:true,sweep:0,tilt:0,pressure:0,overlap:0,stage:0}
const sections=(id,s=neutral)=>intersect(build(views[id],s),frame(views[id],s))
const byName=(parts,name)=>parts.find(p=>p.name===name).lines
// Range of a tissue contour along a ray in the section, in simulated cm.
function range(lines,x,horizontal=false){
 const hits=[]
 for(let n=0;n<lines.length;n+=4){
 let [a,b,c,d]=lines.slice(n,n+4)
 if(horizontal)[a,b,c,d]=[b,a,d,c]
 if((a<=x)!==(c<=x))hits.push(b+(d-b)*(x-a)/(c-a))
 }
 assert(hits.length>=2,'contour missing at '+x)
 return [Math.min(...hits),Math.max(...hits)]
}
let fields=0
for(const v of Object.values(views)){
 if(v.study)continue
 assert.equal(probes[preset(v)].label,v.probe)
 for(const probe of Object.keys(probes)){
 for(const depth of [2,5,probe==='linear'?10:26]){
 const s={...neutral,probe,depth}
 const f=frame(v,s)
 assert.equal(f.D,depth)
 assert(f.inside(0,depth-.001)&&!f.inside(0,depth+.001))
 assert(f.inside(0,0)&&!f.inside(f.span+.01,depth/2))
 assert(f.border.every(([x,y])=>Math.abs(x*f.scale)<420&&f.oy+y*f.scale>=0&&f.oy+y*f.scale<=600))
 assert.equal(ticks(depth).filter(t=>t.label).at(-1).n,depth)
 assert.deepEqual(f.at(0,2).toArray(),frame(v,neutral).at(0,2).toArray())
 fields++
 }
 }
}
assert.deepEqual(orientation(views.transverse,neutral),['Patient R','Patient L','Anterior','Posterior'])
assert.deepEqual(orientation(views.pelvis,neutral),['Head','Feet','Anterior','Posterior'])
assert.deepEqual(orientation(views.ij,neutral),orientation(views.transverse,neutral))
assert.deepEqual(orientation(views.ij,{long:true}),orientation(views.pelvis,neutral))
assert.equal(orientation(views.fem,{long:true})[0],'Distal')
assert.equal(orientation(views.ax,{long:true})[0],'Lateral')
assert.equal(orientation(views.cardiac,neutral)[0],'Patient R')
for(const id of ['transverse','pelvis']){
 const parts=sections(id)
 for(const x of [-1,.005,1]){
 const [near,far]=range(byName(parts,'Pelvic fluid'),x)
 assert(near>range(byName(parts,'Bladder wall'),x)[1])
 assert(far<range(byName(parts,'Rectum'),x)[0])
 }
}
for(const [id,fluid,target,side,positions] of [
 ['cardiac','Pericardial fluid','Heart',false,[-1,0,1,2,3,4]],
 ['luq','Perisplenic fluid','Spleen',true,[4.5,5,5.5,6]],
 ['rbase','Pleural fluid','Diaphragm',true,[5,6,7,8,9,10]],
 ['lbase','Pleural fluid','Diaphragm',true,[5,6,7,8,9,10]]
]){
 const parts=sections(id)
 for(const x of positions)assert(range(byName(parts,fluid),x,side)[1]<range(byName(parts,target),x,side)[0],id+' fluid on wrong side at '+x)
}
const ruq=sections('ruq')
for(const x of [-2.4,-1,-.5,.5,1]){
 const [a,b]=range(byName(ruq,'Hepatorenal fluid'),x)
 assert(a>range(byName(ruq,'Liver'),x)[1])
 if(x>0)assert(b<range(byName(ruq,'Right kidney'),x)[0])
}
for(const id of ['piv','ij','ax','fem']){
 const parts=sections(id),compressed=sections(id,{...neutral,pressure:100})
 const vein=parts.find(p=>p.lumen&&p.name.endsWith('vein'))
 const artery=parts.find(p=>p.lumen&&!p.name.endsWith('vein'))
 const width=(list,key)=>{const [a,b]=range(byName(list,key),0);return b-a}
 assert(width(compressed,vein.name)<width(parts,vein.name)*.1)
 const left=range(artery.lines,range(vein.lines,0)[1]+(id==='fem'?-.85:.3),true)
 assert(id==='ij'?left[0]>0:left[1]<0)
}
console.log(fields,'probe/depth combinations and anatomical landmark checks passed')

import {cases,groups,recommended,context} from '../public/embeds/sonolab/cases.js'
import {readdirSync} from 'node:fs'
const mediaDir=new URL('../public/embeds/sonolab/clinical/',import.meta.url)
const mediaFiles=new Set(readdirSync(mediaDir))
assert.deepEqual(new Set(Object.keys(groups)),new Set(Object.keys(views)))
assert.deepEqual(new Set(Object.values(groups).flat()),new Set(Object.keys(cases)))
for(const item of Object.values(cases)){
 assert(item.credit&&item.license&&item.source.startsWith('https://')&&item.note&&item.ref)
 const file=item.id+'.jpg'
 assert(mediaFiles.delete(file),file)
 assert.equal(readFileSync(new URL(file,mediaDir)).readUInt16BE(0),0xffd8)
 if(item.image)continue
 const movie=item.id+'.mp4'
 assert(mediaFiles.delete(movie),movie)
 const data=readFileSync(new URL(movie,mediaDir))
 assert.equal(data.toString('ascii',4,8),'ftyp')
 assert(data.indexOf('moov')>0&&data.indexOf('moov')<data.indexOf('mdat')&&data.includes('avc1'))
}
assert.equal(mediaFiles.size,0)
for(const v of Object.values(views)){
 assert(groups[v.id].some(key=>!cases[key].image))
 for(const stage of [0,1,2,3])for(const positive of [true,false])for(const long of [true,false]){
 const s={stage,positive,long},key=recommended(v,s)
 assert(groups[v.id].includes(key))
 assert.equal(typeof context(v,s,cases[key]),'string')
 }
}
assert.equal(recommended(views.ij,{stage:2,long:true}),'wire-long')
assert.equal(recommended(views.ij,{stage:2,long:false}),'wire-short')
assert.equal(recommended(views.ruq,{positive:true}),'ruq-fluid')
console.log('Clinical coverage and media checks passed for',Object.keys(cases).length,'examples')

import {target,flow,landmarks} from '../public/embeds/sonolab/landmarks.js'
import {diagram,directions,placement,practice} from '../public/embeds/sonolab/coach.js'
for(const v of Object.values(views)){
 if(v.study)continue
 for(const long of v.access?[false,true]:[false]){
 const s={...neutral,slide:38,sweep:22,rock:-17,tilt:21,long}
 const f=frame(v,s)
 for(const a of [f.u,f.down,f.w])assert(Math.abs(a.length()-1)<1e-6)
 for(const [a,b] of [[f.u,f.down],[f.u,f.w],[f.down,f.w]])assert(Math.abs(a.dot(b))<1e-6)
 const point=f.at(-.43,2.3)
 const [x,y,z]=target(f,point.x,-point.y,point.z)
 assert(Math.hypot(x+.43,y-2.3,z)<1e-6)
 assert(diagram(v,s).includes('Starting probe'))
 assert(![placement(v,s),practice(v,s),...directions(v,s).flat()].join(' ').includes('undefined'))
 }
 if(v.cardiac){
 const centered=frame(v,neutral)
 for(const [name,x,d] of landmarks[v.id]){
 assert(centered.inside(x,d),v.id+' '+name)
 assert(Math.abs(target(frame(v,{...neutral,sweep:34}),x,d)[2])>.55)
 }
 }
}
for(const id of ['pelvis','transverse']){
 const p=sections(id,{...neutral,uterus:true})
 for(const x of [-1,.01,1]){
 const end=name=>range(byName(p,name),x)[1]
 const start=name=>range(byName(p,name),x)[0]
 assert(end('Bladder wall')<start('Uterus'))
 assert(end('Uterus')<start('Pelvic fluid'))
 assert(end('Pelvic fluid')<start('Rectum'))
 }
}
const neck=frame(views.ij,neutral)
assert(flow(neck,{steer:20})>0&&flow(neck,{steer:-20})<0)
assert.equal(flow(neck,{steer:0}),0)
assert.equal(recommended(views.ij,{color:true,stage:0}),'ij-color')
assert.equal(recommended(views.rlung,{lung:'point'}),'lung-point')
console.log('Placement, compound beam geometry, cardiac anchors, pelvic recesses and Doppler checks passed')
const tip=sections('ruq',{...neutral,tipOnly:true})
assert(!tip.some(p=>p.name==='Hepatorenal fluid'))
for(const d of [4.1,4.4,4.7,5]){
 const [a,b]=range(byName(tip,'Tip fluid'),d,true)
 assert(a>range(byName(tip,'Liver'),d,true)[1]&&b>a)
}
console.log('Isolated liver tip collection passed')

import {ef,aortic,segmentRadius,studyLesson} from '../public/embeds/sonolab/echo-lab.js'
for(const v of Object.values(views)){
 if(v.study){assert(!studyLesson(v.id).includes('undefined'));continue}
 if(!v.msk&&!v.leg)continue
 for(let finding=0;finding<v.options.length;finding++)for(const long of v.msk&&v.id!=='joint'?[false,true]:[false]){
 const state={...neutral,positive:false,finding,long}
 const slices=sections(v.id,state)
 assert(groups[v.id].includes(recommended(v,state)))
 if(v.msk){
 const keys={cuff:['Supraspinatus','Tear gap','Tear gap','Bursal fluid'],biceps:['Biceps tendon','Empty groove','Sheath fluid'],joint:['Glenoid','Joint fluid','Humeral head']}
 assert(byName(slices,keys[v.id][finding]).length)
 if(v.id==='cuff'&&(finding===1||finding===2)){
 const gap=range(byName(slices,'Tear gap'),0)
 assert(gap[1]-gap[0]>(finding===1?.5:.19)&&gap[1]-gap[0]<(finding===1?.7:.4))
 }
 }else{
 const size=list=>{const l=list.find(p=>p.targetVein).lines;const xs=l.filter((_,i)=>!(i%2));const [a,b]=range(l,(Math.min(...xs)+Math.max(...xs))/2);return b-a}
 const compressed=sections(v.id,{...state,pressure:100})
 const fraction=size(compressed)/size(slices)
 assert(finding?fraction>.77:fraction<.05,v.id+' compression')
 const near=sections(v.id,{...state,sweep:90,pressure:100})
 assert(size(near)/size(slices)<.05,v.id+' patent adjacent level')
 }
 }
}
assert.deepEqual(ef(120,48),{sv:72,percent:60})
for(const args of [[0,0],[45,70],[150,-1],[NaN,15]])assert.equal(ef(...args),null)
const av=aortic(2,20,90,4.3,45)
assert(Math.abs(av.area-.69813)<.0001&&Math.abs(av.peak-73.96)<.001)
assert.equal(aortic(2,20,90,2,40),null)
assert.deepEqual([0,1,2,3].map(i=>segmentRadius(0,1,i)[0]),[46,63,74,89])
console.log('Tendon defects, joint landmarks, DVT/SVT compression, EF, wall motion and valve calculations passed')
import {randomCase,caseFinding} from '../public/embeds/sonolab/practice.js'
for(const value of [0,.21,.42,.65,.95]){
 const test=randomCase(views.cfv,()=>value)
 const casesFound=['cfv','fv','pop','gsv'].filter(id=>caseFinding(test,views[id]))
 assert.deepEqual(casesFound,test.answer==='none'?[]:[test.answer])
}
assert.equal(caseFinding(randomCase(views.cuff,()=>.33),views.cuff),1)
console.log('Blinded case coverage passed')
