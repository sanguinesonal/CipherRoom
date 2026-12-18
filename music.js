let ctx,master,playing=false,beat=0,next=0
function note(midi,at,length,volume,type='sine'){
 if(!playing)return
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type
 o.frequency.value=440*2**((midi-69)/12)
 g.gain.setValueAtTime(.0001,at)
 g.gain.exponentialRampToValueAtTime(volume,at+Math.min(.16,length/5))
 g.gain.exponentialRampToValueAtTime(.0001,at+length)
 o.connect(g).connect(master);o.start(at);o.stop(at+length+.02)
}
function chime(win=true){
 if(playing)(win?[72,76,79,86]:[53,50]).forEach((n,i)=>note(n,ctx.currentTime+i*.14,1,.12))
}
function sound(on){
 try{
  if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)}
  playing=on
  if(on){ctx.resume();next=ctx.currentTime;beat=0}
  master.gain.setTargetAtTime(on?.46:0,ctx.currentTime,.05)
  document.querySelector('#music').textContent=on?'♫ Sound on':'♫ Sound off'
 }catch{playing=false}
}
const chords=[[45,52,60,64,71],[41,48,57,60,67],[48,55,59,64,67],[43,50,57,59,62]]
setInterval(()=>{
 if(!playing)return
 if(next<ctx.currentTime-.5)next=ctx.currentTime
 while(next<ctx.currentTime+.18){
  const c=chords[Math.floor(beat/8)%4],i=beat%8
  if(!i)c.forEach(n=>note(n,next,5,.045))
  if(i!==3&&i!==6){
   const n=c[[1,3,4,2,2,3,1,4][i]]+(beat%64>=32&&i===5?12:0)
   note(n,next,2.3,.066,'triangle');note(n,next+.58,1.7,.018)
  }
  next+=.39;beat++
 }
},85)
