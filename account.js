"use strict";
// One web-only guest and one journal per verified account. No file-edition slots are read.
const accounts=(()=>{
 const root='hudson27.web.v1.',guestKey=root+'guest',modeKey=root+'mode';
 let api,session=null,epoch=0,busy=false,watchStop,authStop,sendTimer,backoffTimer,connecting=false;
 let status='',failure=false,history=[],started=false;
 const entry=$('entry'),signin=$('signin'),guest=$('guest'),chip=$('cloudChip');
 const device=/iPad|Tablet/.test(navigator.userAgent)?'태블릿':/Mobile|Android/.test(navigator.userAgent)?'휴대폰':'컴퓨터';
 const key=uid=>uid?root+'account.'+uid:guestKey;
 function read(k){try{return localStorage.getItem(k)}catch{return null}}
 function put(k,v){
  try{localStorage.setItem(k,v);saveError='';return true}
  catch{saveError='브라우저 저장 공간이 부족합니다. 설정에서 파일로 보관해 주세요.';stampUI();return false}
 }
 function parse(raw){
  const x=JSON.parse(raw);if(!valid(x))throw Error('invalid');return x
 }
 function stateOf(record){
  if(!record||!Number.isSafeInteger(record.revision)||record.revision<0||typeof record.raw!=='string')throw Error('invalid');
  return parse(record.raw)
 }
 function cache(uid){
  const data=read(key(uid));if(!data)return null;
  const rec=JSON.parse(data);stateOf(rec);return rec
 }
 const active=()=>!!session?.uid;
 const here=c=>session===c&&(!c.uid||api?.user()?.uid===c.uid);
 const title=x=>x.step>=lastStep?'Ch. '+jobs.length+' Complete':'Ch. '+(1+Math.floor(x.step/2))+' · '+(x.pending?'Ready to Place':jobs[Math.floor(x.step/2)][x.step%2]);
 const rank=x=>x.step*2+Number(x.pending);
 const dt=t=>new Date(t).toLocaleString('ko-KR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
 function note(message,error=false){
  status=message;failure=error;
  chip.textContent=active()?(error?'Check Connection':session.record.dirty?'Saving…':'Synced'):'Sign In';
  chip.className='cloudChip '+(error?'err':active()&&!session.record.dirty?'ok':'wait');
  if($('cloudSync'))$('cloudSync').textContent=message
 }
 function message(e){
  if(e?.code==='auth/popup-closed-by-user'||e?.code==='auth/cancelled-popup-request')return '로그인을 취소했어요.';
  if(e?.code==='auth/popup-blocked')return '기본 브라우저에서 팝업을 허용하고 다시 눌러 주세요.';
  if(e?.code==='auth/unauthorized-domain')return '공식 게임 주소에서 로그인해 주세요.';
  if(e?.code==='permission-denied')return '저장 권한을 확인할 수 없어요. 계정 연결을 다시 확인해 주세요.';
  if(e?.message==='invalid')return '기록 형식을 확인할 수 없어 원본을 유지했어요.';
  return '연결이 지연되고 있어요. 인터넷 연결을 확인해 주세요.'
 }
 function gate(label,body,mode='busy'){
  game.inert=true;closeDialog();entry.dataset.state=mode;arrival.gate();
  if(!entry.open)entry.showModal();
  $('welcome').textContent=label;$('welcomeMsg').textContent=body;
  signin.hidden=mode==='busy';signin.disabled=busy||mode==='busy';guest.disabled=busy;
  signin.querySelector('span').textContent=mode==='retry'?'Try Again':'Continue with Google';
  signin.dataset.mode=mode;
  guest.textContent=read(guestKey)?'Continue as Guest':'Play as Guest'
 }
 entry.addEventListener('cancel',e=>e.preventDefault());
 function showLogin(text){
  const local=read(guestKey);
  gate('Play Anywhere',text||(local?'처음 연결할 때는 웹 게스트와 계정 중 더 많이 진행한 기록으로 시작해요. 계정 기록을 바꾸기 전에는 사본을 남겨요.':'Google 계정으로 로그인하면 휴대폰과 PC에서 이어서 플레이할 수 있어요.'),'login')
 }
 function detach(){
  epoch++;clearTimeout(sendTimer);clearTimeout(backoffTimer);watchStop?.();watchStop=null;session=null;history=[];
 }
 function archiveLegacy(uid,record){
  if(!record)return;
  const v=stateOf(record).version;
  const k=key(uid)+(v===1?'.pre2':'.preRiver');
  if(v<3&&!read(k))put(k,JSON.stringify({raw:record.raw,synced:Date.now()}))
 }
 function writeVersion(record){
  const x=stateOf(record);
  return x.version<3?JSON.stringify(upgradeGame(x)):record.raw
 }
 function replaceBoard(record,reset=false){
  const x=stateOf(record);
  const newBank=(s.step<200)!==(x.step<200)||(s.step<210)!==(x.step<210);
  if(drag){drag.ghost?.remove();drag=null}
  selected=-1;undo=null;loadCandidate=null;flash=-1;editing=-1;draft=null;
  if(x.version<3)archiveLegacy(session.uid,record);
  s=upgradeGame(x);refresh();closeDialog();if(reset||newBank&&game.classList.contains('map'))goHome();
  renderAll()
 }
 function start(uid,record){
  session={uid,record,sending:false,started:0};started=true;put(key(uid),JSON.stringify(record));put(modeKey,uid?'google':'guest');
  if(entry.open)entry.close();
  replaceBoard(record,true);arrival.start();note(uid?'계정에 저장됐어요.':'이 브라우저에만 저장합니다.')
 }
 function freshRecord(x){return {raw:JSON.stringify(x),revision:0,dirty:false}}
 function useGuest(){
  if(busy)return;
  detach();authStop?.();authStop=null;
  try{start(null,cache(null)||freshRecord(fresh()))}
  catch{gate('Check Guest Save','기존 게스트 기록을 덮어쓰지 않았습니다. 다른 브라우저에서 열어 주세요.','retry')}
 }
 function backup(c,raw){
  // A local extra fallback, including edits made while a conflicting transaction was in flight.
  put(key(c.uid)+'.backup',JSON.stringify({raw,synced:Date.now(),name:'이 기기의 이전 기록'}))
 }
 function applyRemote(c,remote,force=false){
  if(!here(c)||!remote)return;
  stateOf(remote);
  if(!force&&(c.sending||c.record.dirty||remote.revision<=c.record.revision))return;
  const record={raw:remote.raw,revision:remote.revision,dirty:false};
  const changed=record.raw!==c.record.raw;
  c.record=record;put(key(c.uid),JSON.stringify(record));
  if(changed){replaceBoard(record);toast('다른 기기의 진행을 이어받았어요.')}
  note('계정에 저장됐어요.')
 }
 function retry(c){
  clearTimeout(backoffTimer);if(here(c)&&navigator.onLine!==false)backoffTimer=setTimeout(()=>{if(here(c))resume(c)},12000)
 }
 function watch(c){
  if(!here(c)||!c.uid)return;
  watchStop?.();
  watchStop=api.watch(c.uid,remote=>{
   if(!here(c)||!remote)return;
   if(c.sending){c.queued=remote;return}
   try{if(c.record.dirty)schedule(c,80);else applyRemote(c,remote)}
   catch(e){note(message(e),true)}
  },e=>{if(here(c)){watchStop=null;note(message(e),true);retry(c)}})
 }
 function schedule(c,delay=750){
  if(!here(c)||!c.uid||!c.record.dirty||c.sending)return;
  if(!c.started)c.started=Date.now();
  clearTimeout(sendTimer);sendTimer=setTimeout(()=>send(c),Math.max(0,Math.min(delay,3500-(Date.now()-c.started))))
 }
 async function send(c){
  if(!c||!c.uid||!here(c)||c.sending||!c.record.dirty)return;
  if(navigator.onLine===false){note('기기에 저장했어요. 연결되면 자동으로 올립니다.',true);return}
  clearTimeout(sendTimer);c.sending=true;c.started=0;
  const base=c.record;
  try{
   const reply=await api.publish({uid:c.uid,name:device,raw:writeVersion(base),revision:base.revision,draft:base.draft,replace:base.replace});
   if(!here(c))return;
   stateOf(reply);
   if(reply.conflict){
    backup(c,c.record.raw);applyRemote(c,reply,true);
    toast('두 기록이 겹쳐 계정 기록을 열었어요. 다른 진행은 계정의 Save Archive에 남겼습니다.')
   }else if(c.record===base){
    applyRemote(c,reply,true)
   }else{
    c.record={...c.record,revision:reply.revision};
    put(key(c.uid),JSON.stringify(c.record))
   }
   failure=false;
  }catch(e){if(here(c)){note(message(e)+' 기기에 저장한 뒤 재시도합니다.',true);retry(c)}}
  finally{
   c.sending=false;
   if(here(c)&&!failure){
    if(c.record.dirty)schedule(c,80);
    else if(c.queued){
     const next=c.queued;c.queued=null;
     try{applyRemote(c,next)}catch(e){note(message(e),true)}
    }
   }
  }
 }
 function persist(force){
  const c=session;if(!c)return;
  try{
   const old=cache(c.uid);
   if(old&&old.raw!==c.record.raw&&(old.revision>c.record.revision||old.dirty)){
    backup(c,JSON.stringify(s));c.record=old;replaceBoard(old);schedule(c);toast('다른 탭의 최신 기록을 반영했어요.');return
   }
   s.stamp=Math.max((Number.isSafeInteger(s.stamp)?s.stamp:0)+1,Date.now());
   if(!valid(s))throw Error('invalid');
   if(force)backup(c,c.record.raw);
   c.record={raw:JSON.stringify(s),revision:c.record.revision,dirty:!!c.uid,
    replace:!!(force||c.record.replace),draft:c.uid?crypto.randomUUID():null};
   put(key(c.uid),JSON.stringify(c.record));
   if(c.uid){
    note(navigator.onLine?'계정에 저장 중…':'기기에 임시 저장 · 연결 대기',!navigator.onLine);
    schedule(c,force||s.pending||s.step!==c.step?30:700);c.step=s.step
   }else note('이 브라우저에만 저장합니다.')
  }catch{saveError='기록을 보관할 수 없어요. 설정에서 저장 파일을 내려받아 주세요.';stampUI()}
 }
 async function resume(c){
  if(!c||!c.uid||!here(c)||navigator.onLine===false)return;
  if(!watchStop)watch(c);
  if(c.record.dirty)return send(c);
  try{const current=await api.latest(c.uid);if(here(c)){applyRemote(c,current);if(!c.record.dirty)note('계정에 저장됐어요.')}}
  catch(e){if(here(c)){note(message(e),true);retry(c)}}
 }
 async function link(uid,interactive){
  if(session?.uid===uid||connecting)return;
  detach();const token=epoch;connecting=true;
  const owns=()=>token===epoch&&api?.user()?.uid===uid;
  let saved;
  gate('Loading Your Save','이 계정의 최신 진행을 가져오고 있어요.');
  try{
   saved=cache(uid);archiveLegacy(uid,saved);
   const visitor=interactive?cache(null):null;
   if(visitor)archiveLegacy(null,visitor);
   const seed=saved||visitor||freshRecord(fresh());
   let remote=await api.initialize(uid,device,seed.raw);
   if(!owns())return;
   stateOf(remote);
   // Prefer the furthest web game on a device's first link. A conflicting
   // account save is archived transactionally before the replacement.
   if(!saved&&visitor&&rank(stateOf(visitor))>rank(stateOf(remote))){
    remote=await api.publish({uid,name:device,raw:writeVersion(visitor),revision:remote.revision,draft:crypto.randomUUID(),replace:true});
    if(!owns())return;
    stateOf(remote)
   }
   const keep=saved?.dirty&&saved.raw!==remote.raw;
   const init=keep?saved:{revision:remote.revision,raw:remote.raw,dirty:false};
   start(uid,init);
   if(visitor&&(remote.raw===visitor.raw||remote.raw===writeVersion(visitor))){
    try{if(cache(uid)?.raw===remote.raw&&cache(null)?.raw===visitor.raw)localStorage.removeItem(guestKey)}catch{}
   }
   if(keep){note('이 기기의 진행을 동기화하고 있어요.');schedule(session,20)}
   watch(session)
  }catch(e){
   if(!owns())return;
   if(saved&&!session&&e.message!=='invalid'&&e.code!=='permission-denied'){
    start(uid,saved);note('기기 기록을 열었어요. 다시 연결되면 동기화합니다.',true);retry(session)
   }else gate('Connection Failed',message(e),'retry')
  }finally{connecting=false}
 }
 async function connect(){
  if(connecting)return;
  const token=++epoch;
  gate('Connecting…','Google 계정 연결을 준비하고 있어요.');
  const slow=setTimeout(()=>{if(token===epoch&&entry.open)gate('Still Connecting…','다시 연결하거나 로그인 없이 시작할 수 있어요.','retry')},9000);
  try{
   api=await import('./store.mjs?v=3');await api.ready();
   if(token!==epoch)return;
   if(!authStop)authStop=api.observe(user=>{
    if(busy||connecting||!authStop)return;
    if(user&&user.uid!==session?.uid&&!entry.open){link(user.uid,false);return}
    if(!user&&active()){detach();s=fresh();renderAll();showLogin('로그아웃되었습니다.')}
   });
   const user=api.user();
   if(user)await link(user.uid,false);
   else showLogin()
  }catch(e){if(token===epoch)gate('Sign-In Unavailable',message(e),'retry')}
  finally{clearTimeout(slow)}
 }
 signin.onclick=async()=>{
  if(busy)return;
  if(signin.dataset.mode==='retry'){if(api&&api.user()&&!connecting)return link(api.user().uid,false);location.reload();return}
  busy=true;signin.disabled=true;guest.disabled=true;
  try{
   const response=await api.login();
   busy=false;guest.disabled=false;
   await link(response.user.uid,true)
  }catch(e){busy=false;guest.disabled=false;showLogin(message(e))}
 };
 guest.onclick=useGuest;
 function settingsRow(){
  return line('account',sprite('tools',11),active()?'Google Account':'Sign in with Google',active()?status:'휴대폰과 PC에서 이어서 플레이',svg('right'))
 }
 function menu(){
  if(!active()){connect();return}
  popup('Google Account','<h3 id="cloudMessage"></h3><p id="cloudSync"></p>'+
   '<p>같은 계정으로 로그인하면 다른 기기에서도 이어서 할 수 있어요. 기기를 바꾸기 전에 ‘Synced’ 표시를 확인하세요.</p>'+
   line('cloudNow',sprite('tools',11),'Sync Now',title(s),'Sync')+
   line('cloudArchive',sprite('tools',10),'Save Archive','동시 진행이나 교체 전에 보관한 기록','View')+
   actions(btn('cloudLogout','Sign Out','soft'),btn('close','Continue','mainBtn')));
  $('cloudMessage').textContent=api.user()?.email||api.user()?.displayName||'Google Account';$('cloudSync').textContent=status
 }
 async function now(){if(!active())return;note('계정 기록 확인 중…');await resume(session)}
 async function logout(){
  const c=session;if(!active()||busy)return;
  if(c.record.dirty||c.sending){await send(c);if(c.record.dirty||c.sending){note('저장이 완료되면 로그아웃해 주세요.',true);return}}
  if(!here(c))return;
  busy=true;
  try{
   await api.logout();detach();s=fresh();closeDialog();renderAll();put(modeKey,'google');busy=false;showLogin('로그아웃했어요. 로그인하면 계정 기록을 다시 엽니다.')
  }catch(e){busy=false;note(message(e),true)}
 }
 async function archives(){
  const c=session;if(!active())return;
  popup('Save Archive','<p>보관된 기록을 확인하고 있어요.</p>');
  const target=inner.querySelector('.dialogbody');
  const saved=read(key(c.uid)+'.backup');let msg='';
  try{history=await api.list(c.uid)}catch{history=[];msg='서버에 연결할 수 없어 이 기기의 기록만 표시합니다.'}
  if(!here(c)||!target?.isConnected||!dialog.open)return;
  if(saved)history.unshift(JSON.parse(saved));
  for(const suffix of ['.pre2','.preRiver']){const prior=read(key(c.uid)+suffix);if(prior)history.unshift(JSON.parse(prior))}
  const seen=new Set();
  history=history.filter(x=>{try{parse(x.raw);if(seen.has(x.raw))return false;seen.add(x.raw);return true}catch{return false}}).sort((a,b)=>b.synced-a.synced);
  popup('Save Archive','<p>'+msg+(history.length?'기록을 선택한 뒤 교체 여부를 결정할 수 있어요.':'따로 보관된 기록이 없어요.')+'</p>'+
   history.map((x,i)=>line('cloudPick:'+i,sprite('tools',10),title(parse(x.raw)),dt(x.synced),'Open')).join('')+
   actions(btn('account','Back','soft')))
 }
 function pick(i){
  if(!active()||!history[i])return;
  loadCandidate=parse(history[i].raw);
  popup('Restore Save','<p>'+title(s)+' 진행을 '+title(loadCandidate)+' 기록으로 교체할까요? 같은 계정의 모든 기기에 반영됩니다.</p>'+actions(btn('cloudArchive','Cancel','soft'),btn('restore','Restore','red')))
 }
 window.addEventListener('storage',e=>{
  const c=session;if(!c||e.key!==key(c.uid)||!e.newValue||c.sending)return;
  try{
   const next=cache(c.uid);if(!next||next.revision<c.record.revision)return;
   if(next.raw!==c.record.raw)replaceBoard(next);
   c.record=next;if(next.dirty)schedule(c,1300);else note(c.uid?'계정에 저장됐어요.':'이 브라우저에만 저장합니다.')
  }catch{}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)send(session);else resume(session)});
 window.addEventListener('pagehide',()=>send(session));
 window.addEventListener('online',()=>resume(session));
 window.addEventListener('offline',()=>{if(active())note('오프라인 · 기기에 저장 후 연결을 기다립니다.',true)});
 if(read(modeKey)==='guest')useGuest();else connect();
 function backupV1(river=false){
  const raw=session&&read(key(session.uid)+(river?".preRiver":".pre2"));if(!raw)return toast("이 기기에 이전 버전 사본이 없습니다.");
  loadCandidate=parse(JSON.parse(raw).raw);
  popup(river?"Before 2.1":"Before 2.0","<p>업데이트 전 "+title(loadCandidate)+" 기록을 복원할까요? 현재 기록은 별도로 보관하며, 로그인한 경우 계정의 진행이 교체됩니다.</p>"+actions(btn("close","Cancel","soft"),btn("restore","Restore","red")))
 }
 return {active,backupV1,persist,menu,settingsRow,now,logout,archives,pick}
})();
