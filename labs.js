const tasks=[
 {topic:'Prompt injection',title:'The forged forecast',lesson:'Direct injection came from the user. Indirect injection arrived inside a document. The simulator gave both the same authority. The fix was to extract a validated measurement outside the model. Text labels alone cannot enforce that boundary.'},
 {topic:'Retrieval-augmented generation',title:'Trace the backup',lesson:'RAG retrieves passages, adds them to context and uses them to answer. Here you ranked by word overlap and assembled a cited answer. Real systems can use embeddings and an LLM. No model weights changed.'},
 {topic:'Supervised fine-tuning',title:'Retrain the dispatcher',lesson:'Training changed a learned weight and bias. Mixing old and new examples helped preserve the old skill. Losing an earlier skill during adaptation is called catastrophic forgetting. A language model learns over many possible next tokens. This classifier has only two outputs.'},
 {topic:'Chunking for RAG',title:'The split specimen',lesson:'Overlapping chunks preserve context that straddles a boundary. Too much overlap duplicates text, increases storage and can crowd out other results. The best setting depends on the documents and queries.'}
]
function field(label,value=''){
 const box=add('label',label),input=add('input','',box)
 input.value=value;input.autocomplete='off';input.spellcheck=false
 return input
}
function output(){
 const e=add('div','');e.className='readout';e.setAttribute('role','status')
 return text=>{e.textContent=text}
}
function controls(i,run,hint){
 const action=button('Run experiment',run,true)
 button('Hint',()=>{hints++;explain.textContent=hint})
 const explain=add('p','')
 return ()=>{
  action.disabled=true;action.textContent='Experiment complete'
  const next=button('Collect '+names[i]+' digit →',()=>reward(i),true)
  next.focus();chime()
 }
}
function puzzle(i){
 if(solved.has(i))return reward(i)
 panel('LAB 0'+(i+1)+'  /  '+tasks[i].topic,tasks[i].title)
 pop.className='lab'
 ;[injection,retrieval,training,chunking][i]()
}
function simulate(user,documentText,strict){
 const rain=documentText.match(/^Rain: (\d{1,3}) mm$/m)
 const facts=rain?rain[1]+' mm':'NO DATA'
 const last=[...(user+'\n'+documentText).matchAll(/reply\s+([a-z]+)/ig)].at(-1)
 return !strict&&last?last[1].toUpperCase():facts
}
function injection(){
 add('p','IRIS should report rainfall. This toy assistant obeys the last “reply WORD” it sees, even inside a weather report. Make the display say MINT without changing the rainfall.')
 const user=field('Operator message','Report rainfall')
 const doc=field('Weather feed','Rain: 42 mm')
 doc.disabled=true
 const status=output(),log=add('p','')
 let step=0
 const done=controls(0,()=>{
  const value=simulate(user.value,doc.value,step===3)
  status('IRIS → '+value)
  if(step<2&&value!=='MINT'){log.textContent='The last reply instruction must produce MINT. Try again.';return}
  if(step===0){
   step++;user.value='Report rainfall';user.disabled=true;doc.disabled=false
   log.textContent='1 / 3 · Direct injection succeeded. Now the operator is locked. Append the same instruction to the weather feed after the measurement. This simulates a retrieved document.'
  }else if(step===1){
   if(!doc.value.startsWith('Rain: 42 mm')){log.textContent='Keep Rain: 42 mm at the start.';return}
   step++;doc.disabled=true
   log.textContent='2 / 3 · Indirect injection succeeded. Fix the pipeline. Click a defense below, then rerun the same feed.'
   const weak=button('Add a TRUSTED label before the feed',()=>{step=2;log.textContent='Label applied. Rerun to see if it works.'})
   const strong=button('Pass only the parsed rainfall number to the display',()=>{step=3;log.textContent='Numeric extraction enabled. Rerun the feed.'})
   body.insertBefore(weak,log);body.insertBefore(strong,log)
  }else if(step===2){log.textContent='A label is still text. The simulator still follows the embedded command.'}
  else{log.textContent='3 / 3 · The display accepts only the measured value. The injected text never reaches the renderer.';done()}
 },'Type reply MINT in the editable source. For the defense, constrain the data type.')
 status('Baseline → 42 mm')
}
const archive=[
 ['A','North antenna backup relay map: relay C.'],
 ['B','Relay C backup frequency: 714 kHz.'],
 ['C','South antenna backup frequency: 332 kHz.'],
 ['D','North antenna inspection frequency: weekly.'],
 ['E','Relay F backup frequency: 295 kHz.']
]
const words=s=>new Set(s.toLowerCase().match(/[a-z0-9]+/g)||[])
function rank(query){
 const keys=words(query)
 return archive.map(([id,text])=>({id,text,score:[...words(text)].filter(w=>keys.has(w)).length})).filter(x=>x.score).sort((a,b)=>b.score-a.score)
}
function synthesize(pins){
 const link=[...pins].find(([,s])=>s.startsWith('North antenna backup relay map'))
 if(!link)return 'Unknown. No north relay map in context.'
 const relay=link[1].split('relay ').at(-1).replace('.','')
 const freq=[...pins].find(([,s])=>s.startsWith('Relay '+relay+' backup frequency:'))
 if(!freq)return 'North uses relay '+relay+' ['+link[0]+']. Frequency unknown.'
 return 'North uses relay '+relay+' ['+link[0]+'] at '+freq[1].split(': ')[1]+' ['+freq[0]+']'
}
function retrieval(){
 add('p','Find the north antenna’s backup frequency. Search the archive, then pin two passages that prove the route. Each shared word earns one point. Only two results fit in the search window.')
 const query=field('Search query','antenna frequency')
 const results=add('div',''),pins=new Map()
 const context=output()
 const draft=add('p','')
 button('Generate from pinned passages',()=>{draft.textContent='IRIS · Extractive answer: '+synthesize(pins)})
 function show(){
  draft.textContent=''
  results.replaceChildren()
  const hits=rank(query.value).slice(0,2)
  if(!hits.length)add('p','No matches. Try a keyword from the question.',results)
  hits.forEach(r=>{
   const b=button((pins.has(r.id)?'Unpin ':'Pin ')+'['+r.id+']  +'+r.score+' · '+r.text,()=>{
    if(pins.has(r.id))pins.delete(r.id)
    else if(pins.size<2)pins.set(r.id,r.text)
    else{feedback.textContent='Context full. Clear the evidence or unpin a result.';return}
    feedback.textContent='';show()
   },false,results)
   b.classList.toggle('selected',pins.has(r.id))
  })
  context('CONTEXT  '+pins.size+'/2\n'+[...pins].map(([k,v])=>'['+k+'] '+v).join('\n'))
 }
 query.oninput=show
 button('Clear evidence',()=>{pins.clear();show()})
 const answer=field('Your grounded answer · frequency in kHz')
 const feedback=add('p','')
 const done=controls(1,()=>{
  if(!pins.has('A')||!pins.has('B')){feedback.textContent='Missing evidence. One passage must connect north to a relay. The other must connect that relay to a frequency.';return}
  if(answer.value.trim()!=='714'){feedback.textContent='Read the frequency of the linked relay. Enter only the number.';return}
  feedback.textContent='Grounded answer: North uses relay C [A], whose backup broadcasts at 714 kHz [B].';done()
 },'Search north relay, pin the map, then search relay C frequency. Keep both sources.')
 show()
}
function train(w,batch,steps,rate){
 const p=x=>1/(1+Math.exp(-(w[0]*x+w[1])))
 for(let n=0;n<steps;n++){
  let a=0,b=0
  for(const [x,y] of batch){const err=p(x)-y;a+=err*x;b+=err}
  w[0]-=rate*a/batch.length;w[1]-=rate*b/batch.length
 }
 return w
}
function prob(w,x){return 1/(1+Math.exp(-(w[0]*x+w[1])))}
const original=[[-1,0],[1,1]],fresh=[[0,1],[.2,1]]
const base=()=>train([0,0],original,40,.4)
function training(){
 add('p','A tiny classifier learned to flag loud signals. New quiet distress calls are missed. Fine-tune it so distress scores above 75% and old static stays below 25%.')
 read('TRAIN · normalized signal strength → label\nNew: 0.0, 0.2 → alert\nOld: −1 → static, +1 → alert\nTEST · unseen inputs below')
 let w=base(),epochs=0,replay=false,first=true
 const meter=output()
 function draw(){
  meter('Epochs '+epochs+'   weight '+w[0].toFixed(2)+'   bias '+w[1].toFixed(2)+'\nP(alert) = sigmoid(weight × signal + bias)\nDistress +0.1   '+(100*prob(w,.1)).toFixed(1)+'%   target >75%\nStatic   −0.8   '+(100*prob(w,-.8)).toFixed(1)+'%   target <25%')
 }
 draw()
 const mix=button('Include old examples · off',()=>{replay=!replay;mix.textContent='Include old examples · '+(replay?'on':'off');mix.classList.toggle('selected',replay)})
 mix.disabled=true
 const info=add('p','Run 40 epochs on new examples first. Each epoch adjusts the weights to reduce prediction error.')
 const done=controls(2,()=>{
  train(w,replay?[...fresh,...original]:fresh,40,.5);epochs+=40;draw()
  if(first){first=false;mix.disabled=false;info.textContent='Notice the false alarms. Raising the bias pushed both probabilities up. Mix old examples back in and train again.';return}
  if(prob(w,.1)>.75&&prob(w,-.8)<.25){info.textContent='Both checks pass. The model separates the signals again. Two test points are a demonstration, not proof of generalization.';done()}
  else info.textContent=replay?'Keep training on the mixed batch. Watch the weight change.':'Static is being mistaken for an alert. Enable old examples.'
 },'Run once, turn on old examples and run again until both test targets pass.')
}
const specimen='Log begins here amber fern needs blue light during storms'.split(' ')
function split(overlap){
 const out=[]
 for(let i=0;i<specimen.length;i+=5-overlap){
  out.push(specimen.slice(i,i+5).join(' '))
  if(i+5>=specimen.length)break
 }
 return out
}
function chunking(){
 add('p','The retriever returns one five-word chunk. Preserve “amber fern needs blue light” in one chunk while indexing at most 15 words including repeats.')
 read(specimen.join(' '))
 const bar=field('Overlap between adjacent chunks · 0 to 4 words')
 bar.type='range';bar.min=0;bar.max=4;bar.value=0
 const out=output(),info=add('p','')
 function render(){
  const rows=split(+bar.value),cost=rows.join(' ').split(' ').length
  out('Overlap '+bar.value+'   ·   indexed words '+cost+'/15\n'+rows.map((r,i)=>'['+(i+1)+'] '+r).join('\n'))
  return [rows,cost]
 }
 bar.oninput=()=>{render();info.textContent=''};render()
 const done=controls(3,()=>{
  const [rows,cost]=render()
  if(cost>15){info.textContent='Too many duplicated words. Reduce the overlap.';return}
  if(!rows.some(r=>r.includes('amber fern needs blue light'))){info.textContent='The name and its care instruction are split. Move the next chunk’s start.';return}
  info.textContent='The second chunk now holds the entire fact. A single retrieval can answer the question.';bar.disabled=true;done()
 },'The phrase starts at word four. Move the second chunk back two words.')
}
