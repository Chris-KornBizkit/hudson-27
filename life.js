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
 function volume(){
  if(!level)return;
  const v=enabled()&&!document.hidden&&!game.inert?(dialog.open ? .23 : .44):0;
  level.gain.setTargetAtTime(v,audioCtx.currentTime,.17)
 }
 async function play(){
  if(!unlocked||document.hidden||game.inert||!enabled())return;
  const ctx=audio();if(!ctx||source||loading||failed){volume();return}
  loading=true;
  try{
   const response=await fetch('assets/hudson-morning.mp3');
   if(!response.ok)throw Error('music');
   const track=await ctx.decodeAudioData(await response.arrayBuffer());
   level=ctx.createGain();level.gain.value=0;level.connect(ctx.destination);
   source=ctx.createBufferSource();source.buffer=track;source.loop=true;
   source.connect(level);source.start();volume()
  }catch{failed=true;source=null}
  finally{loading=false}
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
   music=enabled()?'0':'1';write('music',enabled());failed=false;
   if(enabled())play();else volume()
  }else if(supported){
   haptics=!haptics;write('vibration',haptics);buzz('sample')
  }
 }
 function rows(){
  const note='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M9 5v12a4 3.2 0 1 0 2 3V9l9-2v8a4 3.2 0 1 0 2 3V2Z"/></svg>';
  const phone='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4 8v8M1 10v4m19-6v8m3-6v4M11 18h2"/></svg>';
  return line('music','<span class="deviceIcon">'+note+'</span>','Music',failed?'음악을 불러오지 못했어요. 다시 켜 보세요.':'Hudson Morning · 피아노와 클라리넷',enabled()?'On':'Off')+
   line('vibration','<span class="deviceIcon">'+phone+'</span>','Vibration',supported?'머지, 제작, 설치 시 짧게 진동':'이 브라우저는 진동을 지원하지 않아요.',supported?(haptics?'On':'Off'):'N/A')
 }
 return {audio,buzz,toggle,rows,supported}
})();
