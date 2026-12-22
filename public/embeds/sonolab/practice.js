const legNames={cfv:'Common femoral DVT',fv:'Femoral DVT',pop:'Popliteal DVT',gsv:'Great saphenous SVT',none:'No clot in the samples'}
const el=id=>document.getElementById(id)
const action=(title,fn)=>{
 const b=document.createElement('button')
 b.textContent=title
 b.onclick=fn
 return b
}
export function randomCase(v,random=Math.random){
 const ids=Object.keys(legNames)
 return {group:v.group,view:v.id,answer:v.leg?ids[Math.floor(random()*ids.length)]:Math.floor(random()*v.options.length),pressed:new Set()}
}
export function caseFinding(test,v){
 return v.leg?Number(test.answer===v.id):test.answer
}
export function exercises(open){
 let test=null,report=''
 function begin(v){
 report='';test=randomCase(v)
 open(v.id,false)
 }
 const finish=(v,key)=>{
 const correct=test.answer===key
 const answer=v.leg?legNames[test.answer]:v.options[test.answer]
 const dest=v.leg&&test.answer!=='none'?test.answer:v.id
 const finding=v.leg?Number(test.answer!=='none'):test.answer
 const count=test.pressed.size
 report=(correct?'Correct. ':'Review this case. ')+answer+'. '+(v.leg?'You compressed '+count+' of 4 stations. '+(finding?'Compression is now shown over the simulated clot.':'Only the modeled segments were assessed.'):'Labels are back on. Compare both planes where available.')
 test=null
 open(dest,true,{finding,pressure:v.leg?100:0})
 el('challenge').scrollIntoView({block:'start'})
 }
 return {
 enter(v,s,review){
 if(test&&(v.group!==test.group||!v.leg&&v.id!==test.view))test=null
 if(!review)report=''
 const panel=el('challenge'),answers=el('answers')
 panel.hidden=!(v.msk||v.leg);answers.hidden=!test
 document.body.classList.toggle('blind',!!test)
 panel.replaceChildren();answers.replaceChildren()
 if(panel.hidden)return
 if(test){
 s.finding=caseFinding(test,v);s.labels=false;s.blind=true
 const text=document.createElement('span')
 text.textContent=v.leg?'Hidden case · Check all four stations before answering.':'Hidden case · Examine the tendon or joint before answering.'
 panel.append(text,action('End practice',()=>{test=null;open(v.id,false)}))
 const prompt=document.createElement('b')
 prompt.textContent=v.leg?'Where is the clot?':'Which finding fits?'
 answers.append(prompt)
 const options=v.leg?Object.entries(legNames):v.options.map((name,i)=>[i,name])
 for(const [key,name] of options)answers.append(action(name,()=>finish(v,key)))
 }else{
 const t=document.createElement('span')
 t.textContent=report||'Try a case with the finding, labels and reference hidden.'
 panel.append(t,action('Blind practice',()=>begin(v)))
 }
 },
 hint(v,s){
 if(!test)return ''
 if(!v.leg)return 'Sweep the structure, vary your angle and check the margins. Choose an answer below the controls.'
 if(s.pressure>=95)test.pressed.add(v.id)
 return 'Compressed '+test.pressed.size+' / 4 stations. Compare wall contact during compression and release. Use the numbered station tabs to continue.'
 }
 }
}
