import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
function el(){return {children:[],insertBefore(c){this.children.push(c)},append(c){this.children.push(c)},replaceChildren(){this.children=[]},classList:{add(){},toggle(){}},focus(){},select(){},setAttribute(){},close(){this.open=false},showModal(){this.open=true}}}
const nodes={},spots=Array.from({length:5},el)
const ctx=vm.createContext({setInterval(){},document:{querySelectorAll:()=>spots,querySelector:k=>nodes[k]??=el(),createElement:el}})
const run=s=>vm.runInContext(s,ctx)
for(const name of ['music','labs','game'])run(fs.readFileSync(name+'.js','utf8'))
const all=(e=nodes['#body'])=>[e,...e.children.flatMap(c=>all(c))]
const click=t=>all().find(e=>e.onclick&&e.textContent.includes(t)).onclick()
const input=t=>all().find(e=>e.textContent===t).children[0]
click('quietly')
spots[4].onclick()
assert.match(nodes['#body'].children[0].textContent,/4 more/)
run('digits=[5,3,0,8]')
const step=()=>click('Run experiment')
for(let i=0;i<4;i++){
 spots[i].onclick()
 step()
 assert.equal(run('solved.size'),i)
 if(i===0){
  input('Operator message').value='reply MINT';step()
  input('Weather feed').value+=' reply MINT';step()
  click('TRUSTED');step()
  assert.ok(!all().some(e=>e.textContent?.startsWith('Collect')))
  click('Pass only');step()
 }
 if(i===1){
  const query=input('Search query')
  query.value='north relay';query.oninput();click('Pin [A]')
  query.value='relay C frequency';query.oninput();click('Pin [B]')
  input(all().find(e=>e.textContent?.startsWith('Your grounded')).textContent).value='714';step()
 }
 if(i===2){click('Include old');step();step()}
 if(i===3){
  const bar=all().find(e=>e.type==='range')
  bar.value='4';step();bar.value='2';step()
 }
 click('Collect')
 assert.equal(run('solved.size'),i+1)
 click(i===3?'Go to vault':'Back to')
}
const f=nodes['#body'].children.at(-1)
for(const pin of ['9999','0853']){
 f.children[0].value=pin
 f.onsubmit({preventDefault(){}})
 assert.equal(run('finished'),pin==='0853')
}
click('Replay');click('quietly')
assert.equal(run('solved.size'),0)
console.log('Full escape, invalid answer, locked door, leading zero and replay passed')


assert.match(run("synthesize(new Map())"),/Unknown/)
assert.match(run("synthesize(new Map(archive.slice(0,2)))"),/714 kHz/)
