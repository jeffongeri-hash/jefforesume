import {cases,groups,recommended,context} from './cases.js'

const el=id=>document.getElementById(id)
const paths=id=>'clinical/'+id
const licenseName=c=>'CC '+c.license.replace('/',' ').toUpperCase()
function credit(c){
 const mod=c.image?'Original published figure, unchanged.':'Clinical recording converted to silent MP4. The still is a selected frame. Some clips are excerpted, cropped to the ultrasound panel or have machine headers masked.'
 return `<h2>${c.title}</h2><p>${c.ref} · ${c.credit}</p><p>${mod}</p><p><a href="${c.source}">Original publication or gallery</a> · <a href="https://creativecommons.org/licenses/${c.license}/">${licenseName(c)}</a></p><p>Each image and recording retains its source license. Noncommercial material is provided for education. Source authors have not reviewed this simulation.</p>`
}
export function allCredits(){
 return '<h2>Clinical media</h2><p>Source credits apply to the recordings, selected frames and original figures. Click a title for its publication or collection. Video excerpts are silent MP4 conversions. Selected machine headers are masked and split-screen shoulder recordings are cropped to the ultrasound panel. Original figures are unchanged.</p><ul>'+Object.values(cases).map(c=>`<li><a href="${c.source}">${c.ref}</a> · ${c.credit} · <a href="https://creativecommons.org/licenses/${c.license}/">${licenseName(c)}</a></li>`).join('')+'</ul>'
}
export function comparison(dialog){
 const panel=el('clinical'),model=el('model'),video=el('cine'),poster=el('frame'),picker=el('case')
 let enabled=new URLSearchParams(location.search).get('compare')==='1'
 let view,state,signature='',item,still=false,slow=false
 function switchMode(value){
 enabled=value
 panel.hidden=!enabled;model.hidden=enabled
 el('compare').setAttribute('aria-pressed',enabled)
 el('anatomy').setAttribute('aria-pressed',!enabled)
 el('independent').hidden=!enabled
 if(!enabled)video.pause()
 else if(view)sync(view,state)
 if(parent!==window)parent.postMessage({type:'sonolab:compare',enabled},location.origin)
 }
 el('anatomy').onclick=()=>switchMode(false)
 el('compare').onclick=()=>switchMode(true)
 el('provenance').onclick=()=>dialog(credit(item))
 function format(){
 const showStill=still||item.image
 if(showStill)video.pause()
 poster.hidden=!showStill;video.hidden=showStill
 el('formats').hidden=item.image
 el('kind').textContent=item.image?'Published image':showStill?'Selected frame':'Clinical clip'
 el('still').setAttribute('aria-pressed',showStill)
 el('movie').setAttribute('aria-pressed',!showStill)
 el('slow').disabled=showStill
 el('failure').hidden=showStill||!video.error
 }
 function rate(){
 video.defaultPlaybackRate=video.playbackRate=slow?.5:1
 el('slow').setAttribute('aria-pressed',slow)
 }
 el('movie').onclick=()=>{still=false;format()}
 el('still').onclick=()=>{still=true;format()}
 el('slow').onclick=()=>{slow=!slow;rate()}
 video.addEventListener('loadedmetadata',rate)
 video.addEventListener('error',()=>{if(!video.hidden)el('failure').hidden=false})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()})
 function select(id){
 item=cases[id];picker.value=id
 const path=paths(id)
 video.pause()
 video.removeAttribute('src')
 poster.src=path+'.jpg'
 poster.alt=item.title+'. '+item.note
 video.poster=poster.src
 video.setAttribute('aria-label',item.title)
 if(!item.image)video.src=path+'.mp4'
 video.load()
 el('cue').textContent=item.note
 const difference=context(view,state,item)
 el('difference').textContent=difference;el('difference').hidden=!difference
 el('byline').textContent=item.credit
 el('provenance').textContent='Source · '+licenseName(item)
 format()
 }
 picker.onchange=()=>select(picker.value)
 function sync(v,s){
 view=v;state=s
 panel.hidden=!(enabled||v.study);model.hidden=enabled||v.study
 if(s.blind||!enabled&&!v.study){video.pause();return}
 const key=[v.id,s.long,s.positive,s.stage,s.color,s.lung,s.tipOnly,s.finding,s.reference].join('/')
 if(signature===key)return
 signature=key
 picker.replaceChildren(...groups[v.id].map(id=>new Option(cases[id].title,id)))
 select(recommended(v,s))
 }
 switchMode(enabled)
 return sync
}
