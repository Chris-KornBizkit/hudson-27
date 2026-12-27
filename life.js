"use strict";
const game=$('game'),grid=$('grid'),dialog=$('dialog'),inner=$('inner');
let audioCtx=null;
// Device preferences stay independent of cloud game progress and of Undo.
const ambience=(()=>{
 const key='hudson27.device.';
 const supported=typeof navigator.vibrate==='function'&&(navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches);
 function read(name){try{return localStorage.getItem(key+name)}catch{return null}}
 function write(name,value){try{localStorage.setItem(key+name,value?'1':'0')}catch{}}
 let music=read('music'),haptics=read('vibration')!=='0',unlocked=false;
 let loading=false,failed=false,source=null,level=null;
 function enabled(){
  // Respect legacy silent saves on first play. BGM and FX are separate thereafter.
  if(music===null&&!game.inert)music=s.muted?'0':'1';
  return music===null?!s.muted:music==='1'
 }
 function audio(){
  try{
   if(!audioCtx||audioCtx.state==='closed')audioCtx=new (window.AudioContext||window.webkitAudioContext)();
   if(audioCtx.state!=='running'&&!document.hidden)audioCtx.resume().catch(()=>{});
   return audioCtx
  }catch{return null}
 }
 let quiet=false;
 function dim(on){quiet=on;volume()}
 function volume(){
  if(!level)return;
  const v=enabled()&&!document.hidden&&!game.inert?(quiet ? .035 : dialog.open ? .23 : .44):0;
  level.gain.setTargetAtTime(v,audioCtx.currentTime,.17)
 }
 const records=[
  ['hudson-morning','Hudson Morning'],['riverside-swing','Riverside Swing'],
  ['velvet-waltz','Velvet Waltz'],['library-after-hours','Library After Hours'],
  ['magnolia-terrace','Magnolia Terrace'],['sunday-post','The Sunday Post']
 ];
 let bag=[],current=-1,errors=0;
 try{const saved=JSON.parse(read('playlist'));if(saved&&Number.isInteger(saved.last)&&Array.isArray(saved.queue)&&saved.queue.every(n=>records[n]&&Number.isInteger(n))){current=saved.last;bag=saved.queue}}catch{}
 function draw(){
  if(!bag.length){
   bag=records.map((_,i)=>i);
   for(let j=bag.length-1;j>0;j--){
    const k=Math.floor(Math.random()*(j+1));[bag[j],bag[k]]=[bag[k],bag[j]]
   }
   if(bag.at(-1)===current)[bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]]
  }
  current=bag.pop();
  try{localStorage.setItem(key+'playlist',JSON.stringify({last:current,queue:bag}))}catch{}
 }
 function label(){
  return failed?'음악을 불러오지 못했어요.':!enabled()?'Music Off':records[current]?.[1]||'6 tracks · Shuffle'
 }
 function display(){
  document.querySelectorAll('.nowPlaying').forEach(el=>el.textContent=label());
  document.body.classList.toggle('playing',!!source&&enabled())
 }
 function next(){
  if(loading)return;
  if(!enabled()){music='1';write('music',true);const m=$('musicState');if(m)m.textContent='On'}
  failed=false;errors=0;
  if(source){
   source.onended=null;source.stop();source.disconnect();source=null
  }
  unlocked=true;play()
 }
 async function play(){
  if(!unlocked||document.hidden||game.inert||!enabled())return;
  const ctx=audio();if(!ctx||source||loading||failed){volume();return}
  loading=true;draw();display();
  try{
   const response=await fetch('assets/'+records[current][0]+'.mp3');
   if(!response.ok)throw Error('music');
   const track=await ctx.decodeAudioData(await response.arrayBuffer());
   if(!level){level=ctx.createGain();level.gain.value=0;level.connect(ctx.destination)}
   source=ctx.createBufferSource();source.buffer=track;
   source.onended=()=>{
    source.disconnect();source=null;display();play()
   };
   source.connect(level);source.start();errors=0;volume()
  }catch{
   source=null;failed=++errors>=records.length;
   if(!failed)setTimeout(play,180)
  }finally{loading=false;display()}
 }
 function gesture(e){
  if(game.inert&&e.target.id!=='guest'&&!e.target.closest?.('#cinema'))return;
  unlocked=true;
  if(game.inert){if(enabled())audio();return}
  if(enabled()&&(!source||audioCtx.state!=='running'))play()
 }
 for(const type of ['pointerdown','touchend','keydown','click'])document.addEventListener(type,gesture,{capture:true,passive:true});
 function pause(){if(audioCtx&&audioCtx.state!=='closed')audioCtx.suspend().catch(()=>{})}
 document.addEventListener('visibilitychange',()=>document.hidden?pause():play());
 window.addEventListener('pagehide',pause);
 window.addEventListener('pageshow',play);
 window.addEventListener('online',()=>{failed=false;play()});
 new MutationObserver(()=>{if(game.inert)pause();else play();volume()}).observe(game,{attributes:true,attributeFilter:['inert']});
 new MutationObserver(volume).observe(dialog,{attributes:true,attributeFilter:['open']});
 function buzz(kind){
  const pulse={merge:14,craft:25,install:[18,52,32],sample:20}[kind];
  if(!supported||!pulse||!haptics||document.hidden||game.inert)return;
  try{navigator.vibrate(pulse)}catch{}
 }
 function toggle(id){
  if(id==='music'){
   music=enabled()?'0':'1';write('music',enabled());failed=false;errors=0;display();
   if(enabled())play();else volume()
  }else if(supported){
   haptics=!haptics;write('vibration',haptics);buzz('sample')
  }
 }
 function rows(){
  const note='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M9 5v12a4 3.2 0 1 0 2 3V9l9-2v8a4 3.2 0 1 0 2 3V2Z"/></svg>';
  const phone='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4 8v8M1 10v4m19-6v8m3-6v4M11 18h2"/></svg>';
  return line('music','<span class="deviceIcon">'+note+'</span>','Music','6곡 무작위 재생','<span id="musicState">'+(enabled()?'On':'Off')+'</span>')+
   line('shuffle','<span class="deviceIcon">'+note+'</span>','Now Playing','<span class="nowPlaying">'+label()+'</span>','Next')+
   line('vibration','<span class="deviceIcon">'+phone+'</span>','Vibration',supported?'머지, 제작, 설치 시 짧게 진동':'이 브라우저는 진동을 지원하지 않아요.',supported?(haptics?'On':'Off'):'N/A')
 }
 return {dim,audio,buzz,toggle,rows,supported,next,label}
})();
function recordParty(){
 if(chapter()<20)return;
 popup('The Record Party','<div class="partyArt">'+sprite('bindery',34)+'<h3 class="nowPlaying">'+ambience.label()+'</h3><p>서재와 응접실 10/10 · 첫 감상회가 열렸어요. 다음 곡을 고르거나 저택을 자유롭게 둘러보세요.</p></div>'+
 actions(btn('passage',passageOpen?'Close Passage':'Open Passage','mainBtn'),btn('shuffle','Next Track','gold'))+
 actions(btn('nextRoom:20','Ch. 21 · Kitchen','mainBtn'),btn('visit:1','Library','soft')))
}
