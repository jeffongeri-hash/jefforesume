import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {decode,frame,intersect,build} from '../public/embeds/sonolab/model.js'
import {views} from '../public/embeds/sonolab/views.js'
import maps from '../public/embeds/sonolab/maps.js'
decode(readFileSync(new URL('../public/embeds/sonolab/organs.bin',import.meta.url)).buffer)
let count=0
for(const v of Object.values(views)){
 assert(maps[v.id])
 for(const long of (v.access?[true,false]:[false]))for(const stage of (v.access?(v.group===1?[0,1]:[0,1,2,3]):[0]))for(const positive of (v.access?[false]:[true,false])){
 const s={long,stage,positive,overlap:0,pressure:0,sweep:0,tilt:0,progress:68}
 const parts=build(v,s)
 for(const pos of [0,-50,75]){
 s.sweep=pos;s.tilt=v.access?0:pos/5
 const f=frame(v,s),slices=intersect(parts,f)
 assert(Math.abs(f.down.dot(f.w))<1e-6)
 for(const p of slices){assert(p.lines.every(Number.isFinite));assert(p.lines.length%4===0)}
 if(!pos){
 if(positive&&!v.linear)assert(slices.some(p=>p.name.includes('fluid')&&p.lines.length>16))
 if(stage)assert(slices.some(p=>p.instrument&&p.lines.length>0))
 if(v.access)assert(slices.some(p=>p.lumen&&p.name.includes('vein')&&p.lines.length>0))
 }
 count++
 }
 }
}
console.log(count,'plane configurations across',Object.keys(views).length,'views passed')
