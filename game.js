const $=s=>document.querySelector(s),pop=$('#popup'),body=$('#body')
const spots=[...document.querySelectorAll('.spot')]
const names=['Mail','CRT','Tape','Seed']
let digits,solved,start,elapsed,hints,finished
function add(tag,text,parent=body){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
}
function button(text,action,primary=false,parent=body){
 const b=add('button',text,parent);b.onclick=action;if(primary)b.className='primary';return b
}
function panel(tag,title,locked=false){
 pop.className=''
 $('#close').hidden=locked
 $('#tag').textContent=tag;$('#title').textContent=title;body.replaceChildren()
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
 pop.oncancel=e=>{if(locked)e.preventDefault()}
}
function read(text){add('div',text).className='readout'}
function exit(){pop.close()}
function intro(){
 panel('BLACKPINE STATION   /   00:17','The Midnight Protocol',true)
 pop.className='intro'
 add('p','A storm has cut the uplink. IRIS, the station AI, read a forged message and sealed the vault. You’re the last engineer inside.')
 add('p','Run four AI experiments to repair IRIS and unlock the vault. Start with something yellow on the desk.')
 button('Enter with music  →',()=>begin(true),true)
 button('Play quietly',()=>begin(false))
}
function begin(audio){
 if(audio||playing)sound(audio)
 digits=[]
 while(digits.length<4){const n=Math.floor(Math.random()*10);if(!digits.includes(n))digits.push(n)}
 solved=new Set();start=Date.now();finished=false;hints=0
 spots.forEach(s=>s.className='spot')
 $('main').scrollLeft=0
 update();tick();exit()
}
function tick(){
 if(!start||finished)return
 const t=Math.floor((Date.now()-start)/1000)
 elapsed=[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':')
 $('#time').textContent=elapsed
}
setInterval(tick,500)
function update(){
 $('#mission').textContent=solved.size===4?'Open the vault':solved.size+' / 4 recovered · Search the room'
 $('#log').replaceChildren()
 names.forEach((n,i)=>{
  const b=button(n+' '+(solved.has(i)?digits[i]:'—'),()=>reward(i),false,$('#log'))
  b.disabled=!solved.has(i)
 })
}
function reward(i){
 const first=!solved.has(i)
 if(first){solved.add(i);spots[i].classList.add('done');update();chime()}
 panel('IRIS   /   '+tasks[i].topic,names[i]+' digit recovered')
 read(names[i].toUpperCase()+'   ◈   '+digits[i])
 add('p',tasks[i].lesson)
 button(solved.size===4?'Go to vault →':'Back to the room →',solved.size===4?vault:exit,true)
}
function vault(){
 panel('BLACKPINE   /   EXIT','Vault interlock')
 if(solved.size<4){
  add('p','IRIS needs '+(4-solved.size)+' more repairs before the keypad will respond.')
  button('Keep searching',exit,true);return
 }
 read(names.map((n,i)=>n+' '+digits[i]).join('   '))
 add('p','Restore the station in this order. First the voice, then the seedling, then the letter, and finally the screen.')
 const f=add('form',''),pin=add('input','',f)
 pin.inputMode='numeric';pin.maxLength=4;pin.placeholder='0000';pin.setAttribute('aria-label','Vault code')
 const feedback=add('div','',f);feedback.id='feedback';feedback.setAttribute('role','status')
 add('button','Unlock vault',f).className='primary'
 f.onsubmit=e=>{
  e.preventDefault()
  if(pin.value!==[2,3,0,1].map(i=>digits[i]).join('')){feedback.textContent='Lock held. Start with the tape deck.';pin.select();chime(false);return}
  tick();finished=true;chime()
  panel('UPLINK RESTORED   /   '+elapsed,'You escaped.',true)
  add('p','The wheel turns. Cold air rushes in. IRIS sends one last message: “I checked the source this time.”')
  read('4 / 4 systems repaired\nHints requested: '+hints+'\nTime: '+elapsed)
  button('Replay with a new code',intro,true)
  button(playing?'Mute music':'Play music',e=>{sound(!playing);e.target.textContent=playing?'Mute music':'Play music'})
 }
 pin.focus()
}
spots.forEach((s,i)=>s.onclick=i===4?vault:()=>puzzle(i))
$('#music').onclick=()=>sound(!playing)
$('#help').onclick=()=>{
 hints++
 const s=spots.find((s,i)=>!solved.has(i))
 s.scrollIntoView({inline:'center',block:'nearest'})
 s.focus();s.classList.add('reveal');setTimeout(()=>s.classList.remove('reveal'),4000)
}
intro()
