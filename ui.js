"use strict";

document.querySelectorAll('.release').forEach(el=>el.textContent='v'+RELEASE);
let selected=-1,undo=null,hintTimer=0,toastTime=0;
const ms=n=>Math.max(0,Math.ceil(n/1000));
const recipeNames=()=>needs().map(getName).join(' + ');
function toast(t){clearTimeout(toastTime);$('toast').textContent=t;$('toast').classList.add('on');toastTime=setTimeout(()=>$('toast').classList.remove('on'),2250)}
function chime(kind){
 if(s.muted)return;
 try{
 if(!ambience.audio())return;
 const tones=({pop:[475],merge:[553,831],win:[523,659,784,1047],claim:[739,988],tap:[370]})[kind]||[440];
 tones.forEach((f,i)=>{
 let osc=audioCtx.createOscillator(),vol=audioCtx.createGain(),t=audioCtx.currentTime+i*.075;osc.frequency.value=f;
 if(kind==='pop')osc.frequency.exponentialRampToValueAtTime(f*1.5,t+.075);
 vol.gain.setValueAtTime(.001,t);vol.gain.exponentialRampToValueAtTime(.048,t+.009);vol.gain.exponentialRampToValueAtTime(.0001,t+.21);
 osc.connect(vol);vol.connect(audioCtx.destination);osc.start(t);osc.stop(t+.23)
 })
 }catch{}
}
function burst(el,n=10){
 if(!el||!s.motion)return;const r=el.getBoundingClientRect();if(!r.width)return;
 for(let i=0;i<n;i++){
 const a=Math.PI*2*i/n,d=(.45+Math.random())*Math.min(r.width*.9,75),e=document.createElement('i');
 e.className='spark';e.style.cssText='left:'+(r.left+r.width/2-7)+'px;top:'+(r.top+r.height/2-7)+'px';$('fx').append(e);
 const fx=e.animate([{transform:'scale(.6)'},{transform:'translate('+Math.cos(a)*d*.6+'px,'+Math.sin(a)*d*.6+'px) rotate(80deg)',opacity:1,offset:.55},{transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d+15)+'px) scale(.2) rotate(155deg)',opacity:0}],{duration:420+Math.random()*230,easing:'ease-out'});fx.onfinish=()=>e.remove()
 }
}
function setPage(p){
 game.classList.toggle('map',p==='map');game.classList.toggle('board',p==='board');game.classList.toggle('view',look);
 positionScene();weather()
}
function closeDialog(){if(dialog.open)dialog.close()}
function popup(title,html){
 inner.innerHTML='<div class="dialoghead"><h2 id="modalTitle">'+title+'</h2>'+btn('close',svg('close'),'round close','Close')+'</div><div class="dialogbody">'+html+'</div>';
 if(!dialog.open)dialog.showModal();
 inner.querySelector('.dialogbody').scrollTop=0
}
const line=(act,image,name,desc,right='',cls='')=>btn(act,image+'<span><b>'+name+'</b><small>'+desc+'</small></span><em>'+right+'</em>','line '+cls);
const actions=(...buttons)=>'<div class="actions">'+buttons.join('')+'</div>';
const talk=(i,text)=>'<div class="talk">'+face(i)+'<div><b>'+cast[i]+'</b><p>'+text+'</p></div></div>';
const stats=()=>btn('energy',bolt()+'<strong>'+s.energy+'</strong>'+svg('plus')+'<small class="refill"></small>','pill energy','Refill Energy')+btn('shop',coin()+'<strong>'+s.coins+'</strong>'+svg('plus'),'pill','Coins & Decor');
const puzzleNames=['현관 열쇠 맞추기','레코드판 복원','브런치 차리기','침구 패턴 맞추기','톱니바퀴 연결','온실 관수 배관','분수 물길 맞추기','수영장 모자이크','피아노 멜로디','대저택 야간 점등','배표 정리'];
const puzzleTotal=()=>puzzleNames.filter((_,k)=>clearedPuzzle(k)).length;
function puzzleHub(){
 popup('Mini Games','<p>10장마다 한 곳씩 열려요. 세 라운드를 마치면 첫 성공에 한해 에너지 '+PUZZLE_BONUS.energy+'개와 코인 '+PUZZLE_BONUS.coins+'개를 받아요. 다시 시작하거나 나와도 비용이 없어요.</p>'+
  puzzleNames.map((name,k)=>line('mini:'+k,unlockedPuzzle(k)?jobIcon(k*10+9):svg('help'),'Ch. '+(k+1)*10+' · '+name,areas[k][0],clearedPuzzle(k)?'Replay':unlockedPuzzle(k)?'Play':'Locked',unlockedPuzzle(k)?'':'off')).join('')+
  actions(btn('album','Journal','soft'),btn('close','Close','mainBtn')))
}
let miniLoad=null;
function playPuzzle(k,fromJournal){
 if(!unlockedPuzzle(k)){toast((k+1)*10+'장을 완료하면 열려요.');return}
 if(typeof miniGames!=='undefined'){miniGames.start(k,fromJournal);return}
 // On the web, fetch the puzzle board only once the player asks to play.
 if(!miniLoad)miniLoad=new Promise((resolve,reject)=>{
  const js=document.createElement('script'),css=document.createElement('link');
  css.rel='stylesheet';css.href='puzzles.css?v='+RELEASE;
  js.src='puzzles.js?v='+RELEASE;
  css.onload=()=>document.head.append(js);
  js.onload=resolve;
  js.onerror=css.onerror=()=>{js.remove();css.remove();reject()};
  document.head.append(css)
 });
 const owner=s,origin=inner.firstElementChild;
 miniLoad.then(()=>{
  if(s===owner&&dialog.open&&inner.firstElementChild===origin)miniGames.start(k,fromJournal)
 }).catch(()=>{miniLoad=null;toast('미니게임을 열지 못했어요. 연결을 확인하고 다시 눌러 주세요.')})
}
function puzzleOffer(i){
 const k=roomOf(i);
 return '<section class="miniInvite"><small>MINI GAME &nbsp; · &nbsp; CH. '+(i+1)+'</small><h3>'+puzzleNames[k]+'</h3>'+
 '<p>첫 성공 보상 &nbsp; '+bolt()+' +'+PUZZLE_BONUS.energy+' &nbsp; '+coin()+' +'+PUZZLE_BONUS.coins+'</p>'+
 actions(btn('chapterTalk:'+(i+1),'Skip','soft'),btn('miniOffer:'+k,'Play','mainBtn'))+
 '<small>지금 건너뛰어도 Journal에서 할 수 있어요.</small></section>'
}

function showCompletion(i){
 const j=jobs[i];popup(i===9?'Foyer & Hall Complete':i%10===9?areas[roomOf(i)][0]+' Complete':'Chapter '+(i+1)+' Complete',
 '<div class="center">'+assemblyScene(i)+'<h3>'+j[1]+'</h3></div>'+talk(j[4],j[6])+
 (projectAt(i)?'<p class="storyStamp">'+projects[i].story+'.</p>':'')+
 '<div class="loot">'+coin()+' +'+FINISH_BONUS.coins+' &nbsp; '+bolt()+' +'+FINISH_BONUS.energy+'</div>'+
 ([1,3,5,7].includes(i)?'<p class="center">다음 구역의 이삿짐이 도착했어요. 빈칸에 놓인 상자 옆에서 합쳐 보세요.</p>':'')+
 (i===9?'<h3 class="center">Staff Quarters · 10 / 100</h3><p class="center">왼쪽 서재와 응접실이 열렸어요. 새 생산기로 책과 가죽을 만들어 보세요.</p>':'')+
 (i===19?'<p class="center">20 / 100 · 레코드 파티가 열렸습니다.</p>':'')+
 (i===99?'<p>정원 계단 아래에 나루가 열렸어요. 강 건너 본관으로 가는 첫 배를 준비하세요.</p>'+actions(btn('revisit:99','열 구역 점등식 보기','gold')):'')+
 (i%10===9?puzzleOffer(i):i===104?actions(btn('firstFerry','본관으로 출발','mainBtn')):actions(btn('admire','View '+areas[roomOf(i)][1],'soft'),btn('chapterTalk:'+(i+1),'Start Ch. '+(i+2),'mainBtn'))))
}
function mapState(){return [s.step,s.pending,editing,overview,look,s.motion,desktop(),ready(),s.decor.join(),s.loc.join(),s.turns?.join(),s.reno.looks.join(),s.reno.orders.join(),s.reno.night,s.reno.joined,s.reno.choice].join('|')}
function renderMap(){
 renderMap.last=mapState();
 const c=chapter(),j=job(),done=complete();
 $('mapStats').innerHTML=(desktop()?'':stats())+btn('settings',svg('gear'),'round','Settings');
 $('manorNav').innerHTML=editing<0?btn('estate',sprite('tools',11)+(overview?(activeName()):'Estate'))+btn('shop',sprite('furniture',10)+'Decor')+btn('album',journalIcon()+'Journal'):'';
 $('lens').innerHTML=btn('look',svg(look?'back':'hide'),'round',look?'Back':'Hide Controls')+btn('plus',svg('plus'),'round','Zoom In')+btn('minus',svg('minus'),'round','Zoom Out');
 let card='';
 if(editing>=0){
 const help=editing===14?'난로 앞에서 위치와 방향을 맞추세요.':editing>=18&&editing<20?'Rotate로 벽을 바꾸고 끌어서 옮기세요.':editing===7?'Rotate를 누르면 창문과 문이 자리를 바꿔요.':isWall(editing)?'Rotate로 벽을 바꾸고 끌어서 조절하세요.':'끌어서 옮기고 Rotate로 방향을 맞추세요.';
 card='<div class="placehelp"><span>'+help+'</span>'+btn('finish:'+editing,'Style','styleEdit')+'<span id="turnCount" aria-live="polite">'+turnLabel()+'</span></div><div class="editbar">'+
 btn('cancel','Cancel','soft')+btn('rotate',svg('turn')+'Rotate','turnBtn','Rotate')+btn('resetPos','Reset','soft')+btn('place',s.loc[editing]?'Save':'Place','mainBtn')+'</div>'
 }else{
 const say=done?latestEvent()[7]:s.pending?'조립이 끝났어요. 이제 자리를 잡아 볼까요?':s.step%2?'소품이 완성됐어요. 이제 가구를 만들 부품을 모아 주세요.':j[5];
 card=talk(done?0:j[4],say)+'<div class="buildrow">'+(done?sprite('tools',11):jobIcon(c,!bundle()&&s.step%2===0))+'<div><small>'+(done?jobs.length+' of '+jobs.length+' Installed':'Ch. '+(c+1)+' · '+(s.pending?'Placement':bundle()?'Set':s.step%2?'Furniture':'Accessory'))+'</small><b>'+(done?areas[workArea()][0]:j[bundle()?1:s.step%2])+'</b></div>'+
 btn(done?'event:'+(workArea()-2):'task',done?'Finale':s.pending?'Place':ready()?(s.step%2?'Build':'Craft'):desktop()?'Recipe':'Merge','mainBtn')+'</div>'
 }
 $('mapTask').innerHTML='<div class="location">'+(editing>=0?jobs[editing][1]:(workArea()===10?'Main House':'Staff Quarters')+' &nbsp; · &nbsp; '+(roomProgress())+'/10')+'</div><div class="mapcard wood">'+card+'</div>';
 renderObjects();positionScene();weather()
}
function renderTop(){
 $('head').innerHTML=btn('album',face(job()?.[4]??0)+'<span><b>'+(complete()?'Done':'Ch. '+(chapter()+1))+'</b><span class="caption">'+(roomProgress())+'/10</span></span>','profile')+stats()+btn('settings',svg('gear'),'round','Settings');
 const j=job();
 let left=complete()?sprite('tools',11)+'<div><b>'+activeName()+' Complete</b><small>Free Play</small></div>':jobIcon(chapter(),!bundle()&&s.step%2===0)+'<div><small>'+(s.pending?'Ready to Place':!project()?'기존 제작식':bundle()?'한 번에 완성':project().type==='P'?'공법 선택 ›':s.step%2?(s.reno.joined?'조립 완료':joinName()+' ›'):'1/2 · '+processNames[project().type])+'</small><b>'+j[bundle()?1:s.step%2]+'</b><span class="reward">'+coin()+'+'+(bundle()?16:s.step%2?FINISH_BONUS.coins:PROP_BONUS.coins)+' '+bolt()+'+'+(bundle()?6:s.step%2?FINISH_BONUS.energy:PROP_BONUS.energy)+'</span></div>';
 const order=complete()?btn('home','Estate','mainBtn'):s.pending?btn('task','Place','mainBtn'):ready()?btn('task',svg('check')+(s.step%2?'Build':'Craft'),'mainBtn'):needs().map(t=>btn('chain:'+t,piece(t)+level(t)+(count(t)?svg('check').replace('<svg','<svg class="tick"'):''),'demand '+(count(t)?'got':''),getName(t)+' · Merge Chain')).join('');
 $('orders').innerHTML=btn('recipe',left,'craft')+'<div class="recipe'+(needs().length>3&&!ready()?' multi':'')+'">'+order+'</div>'; $('orders').className='wood'
}
const web='<svg class="webbing" viewBox="0 0 50 50" stroke="currentColor" stroke-width="1.1" fill="none"><path d="M1 1l9 48M1 1l32 47M1 1l48 31M1 1l48 9M2 15Q8 12 9 11Q11 9 14 8L15 2M5 26Q13 21 15 21Q18 15 23 15Q24 8 28 6M7 39Q16 31 23 33Q25 25 34 23Q32 14 41 9M46 35L49 49 35 46"/></svg>';
// The four tools above the grid don't occupy or replace a saved board cell.
const stations=$('stations');
let stationPage=1,stationStep=-1;
const kitFor=k=>1+Math.floor((k-5)/4);
function renderStations(){
 const available=hasLibrary();
 stations.hidden=!available;
 $('work').classList.toggle('equipped',available);
 if(!available){stations.innerHTML='';return}
 const area=workArea();
 stations.classList.toggle('many',area>1);
 if(stationStep!==s.step||stationPage>area){
  stationStep=s.step;
  const required=needs().map(group).find(k=>k>=5);
  stationPage=required===undefined?area:kitFor(required)
 }
 const start=5+4*(stationPage-1);
 const elsewhere=needs().some(t=>!s.pending&&!count(t)&&group(t)>=5&&kitFor(group(t))!==stationPage);
 const out=sourceChapters.slice(start,start+4).map((ch,j)=>{
  const k=j+start,locked=chapter()+1<ch,t=s.cool[k],want=!s.pending&&needs().some(n=>group(n)===k&&!count(n));
  const content=piece(100+k)+'<b>'+(k<9?['Books','Leather','Lights','Hi-Fi'][j]:k>=41?['철물','밧줄','목공','등롱'][k-41]:family[k])+'</b>'+
    (locked?'<small>Ch. '+ch+'</small>':t?'<span data-cool="'+k+'">'+ms(t-Date.now())+'s</span>':bolt());
  return btn('supply:'+k,content,'source'+(locked?' locked':want?' needed':''),makers[k]+(locked?' · Ch. '+ch:''))
 }).join('')+(area>1?btn('kits',svg('turn')+'Kits','switchKit'+(elsewhere?' needed':''),'Tool Kits'):'');
 if(renderStations.last!==out||!stations.childElementCount)stations.innerHTML=out;
 renderStations.last=out
}
function sourceElement(k){return k>=5?stations.querySelector('[data-action="supply:'+k+'"]'):grid.children[s.board.indexOf(100+k)]}
function useStation(k){
 if(!hasLibrary()||k<5||k>=makers.length||!Number.isInteger(k))return;
 if(chapter()+1<sourceChapters[k]){toast('Ch. '+sourceChapters[k]+'에서 열립니다.');return}
 const before=snapshot(),result=spawn(3,k);
 if(result.wait!==undefined)return finishStation(k);
 if(result.fail)return toast(result.fail);
 if(result.energy)return energy();
 undo=before;selected=-1;changed([result.to]);launch(sourceElement(k)||stations,result.to,result.t);chime('pop')
}
function renderGrid(pops=[]){
 renderStations();
 const cells=s.board.map((t,i)=>{
 let cl='tile',content='',nm=getName(t);
 if(t){
 if(maker(t)){
 const rest=s.cool[t-100];cl+=' gen'+(rest?' sleep':'');
 content=piece(t)+(rest?'<span class="timer" data-cool="'+(t-100)+'">'+ms(rest-Date.now())+'s</span>':bolt());
 }else if(t===200){cl+=' box';content=piece(t)}
 else if(t<0){cl+=' web';content=piece(t)+web+level(t);nm+=' · Cobweb'}
 else {if(needs().includes(t)&&!s.pending)cl+=' needed';if(s.reno.keep.includes(t))cl+=' held';content=piece(t)+(part(t)?level(t)+(needs().includes(t)&&!s.pending?svg('check').replace('<svg','<svg class="match"'):''):'')}
 }
 if(pops.includes(i))cl+=' pop';
 return '<button class="'+cl+'" data-idx="'+i+'" aria-label="'+nm+'" title="'+nm+'">'+content+'</button>'
 });
 if(!grid.childElementCount){grid.innerHTML=cells.join('')}
 else{
 for(let i=0;i<SIZE;i++){
 const prev=grid.children[i];if(renderGrid.cache?.[i]!==cells[i]||pops.includes(i))prev.outerHTML=cells[i]
 }
 }
 renderGrid.cache=cells;
 updateSelection()
}
function updateSelection(){
 const t=s.board[selected];clearTimeout(hintTimer);
 for(let i=0;i<SIZE;i++){
 const e=grid.children[i];e.classList.remove('hint');e.classList.toggle('selected',selected===i);e.classList.toggle('partner',i!==selected&&part(t)&&Math.abs(s.board[i])===t&&part(t+1))
 }
 let art,head,tip,menu='';
 if(!t){
 const first=s.step===0&&!s.merges&&s.board.filter(v=>v===1).length>=2;
 art=sprite('nails',5);head=first?'Merge Two Logs':ready()?'Materials Ready!':s.pending?'Ready to Place':'Merge Matching Items';
 tip=first?'같은 그림을 차례로 누르거나 끌어 겹쳐요.':ready()?'위쪽의 초록 버튼을 누르세요.':s.pending?'배치할 곳을 고르면 다음 장이 열려요.':'번개가 붙은 공구함에서 재료가 나와요.';
 menu=btn('help','Help','soft')
 }else{
 art=piece(t);head=getName(t);
 if(part(t)){
 head+=' · Lv. '+t%10;tip=part(t+1)?'Next · '+getName(t+1):'Max Level';
 menu=btn('chain:'+t,svg('help')+'Chain','tiny')+btn('store',svg('move')+'Store','tiny')+btn('sell',svg('sell')+'Sell','tiny')
 }else if(t<0){tip='같은 물건을 여기로 가져오면 거미줄이 풀려요.';menu=btn('chain:'+(-t),'Chain','soft')}
 else if(maker(t)){const k=t-100;tip=getName(baseFor(k)+1)+ ' · '+(BURST-s.used[k])+' left';menu=btn('chain:'+(baseFor(k)+1),'Chain','soft')}
 else if(t===200){tip='바로 옆이나 대각선 칸에서 합치면 상자가 열려요.'}
 }
 $('inspector').innerHTML=art+'<div class="iteminfo"><b>'+head+'</b><p>'+tip+'</p></div>'+menu;
 benchTip(t);
 $('belt').innerHTML=btn('home',sprite('tools',11)+(activeName()),'onlyMobile')+btn('bag',sprite('tools',10)+'Bag<sup>'+s.bag.length+'</sup>')+btn('album',journalIcon()+'Journal')+btn('undo',svg('undo')+'Undo',undo?'':'inactive')+btn('shop',shopIcon()+'Shop')+(desktop()?btn('help',svg('help')+'Help'):'');
 if(!selectedItem()&&!ready()&&!s.pending&&s.motion)hintTimer=setTimeout(hint, s.merges?5500:850)
}
function selectedItem(){return s.board[selected]}
function hint(){
 if(selectedItem()||ready()||s.pending)return;
 const rows=s.board.map((t,i)=>[t,i]).filter(([t])=>part(t)&&part(t+1));
 const score=t=>needs().some(n=>!count(n)&&group(n)===group(t)&&t<n)?0:1;
 rows.sort((a,b)=>score(a[0])-score(b[0]));
 for(const [n,i] of rows){
 if(needs().includes(n)&&count(n)===1)continue;
 const j=s.board.findIndex((v,k)=>k!==i&&v===n);
 if(j!==-1&&!score(n)){grid.children[i].classList.add('hint');grid.children[j].classList.add('hint');return}
 }
 const need=needs().find(n=>!count(n));if(need)(sourceElement(group(need))||stations.querySelector(".switchKit"))?.classList.add('hint')
}
function stampUI(){
 $('saveWarning').hidden=!saveError;$('saveWarning').textContent=saveError;
 document.body.classList.toggle('noMotion',!s.motion);
 document.querySelectorAll('.refill').forEach(e=>e.textContent=s.energy>=CAP?'':ms(s.tick+REFILL-Date.now())+'s');
}
function renderAll(pops=[]){
 if(mapState()!==renderMap.last){renderMap()}
 else{
 const hud=$('mapStats').querySelectorAll('strong');
 if(hud.length===2){hud[0].textContent=s.energy;hud[1].textContent=s.coins}
 }
 renderTop();renderGrid(pops);stampUI()
}
function changed(pops=[]){save();renderAll(pops)}
function goWork(){closeDialog();if(editing>=0)editing=-1;look=false;setPage('board');renderAll()}
function goHome(view=false){closeDialog();editing=-1;overview=false;look=view;setPage('map');resetScene();renderMap()}
function doTask(confirm=false){
 closeDialog();
 if(editing>=0){toast('가구 설치를 마치거나 취소해 주세요.');return}
 if(complete()){goWork();return}
 if(s.pending){beginPlace(chapter());return}
 if(!ready()){
 if(desktop())showRecipe();else goWork();return
 }
 if(!confirm&&(canJoin()||s.step%2&&project()?.links.length&&!s.reno.traced))return bench();
 selected=-1;undo=null;const c=chapter();if(!submit())return;changed();chime('win');ambience.buzz('craft');
 if(s.pending)beginPlace(c);
 else{
 const j=jobs[c];
 popup('Accessory Complete', '<div class="center"><div class="bigItem">'+jobIcon(c,true)+'</div><h3>'+j[0]+'</h3><div class="loot">'+coin()+' +'+PROP_BONUS.coins+' &nbsp; '+bolt()+' +'+PROP_BONUS.energy+'</div></div>'+line('recipe',jobIcon(c),j[1],recipeNames(),svg('right'))+actions(btn('work','Build Furniture','mainBtn')))
 }
}

function showRecipe(){
 if(complete())return album();if(bench())return;
 const j=job(),c=chapter();
 popup('Ch. '+(c+1)+' · '+j[s.step%2],talk(j[4],s.pending?'가구를 놓을 자리를 고르세요.':j[5])+
 '<div class="bigItem">'+jobIcon(c,s.step%2===0)+'</div>'+
 (s.pending?'':needs().map(n=>line('chain:'+n,piece(n),getName(n),makers[group(n)]+' · Lv. '+n%10,count(n)?'Ready':svg('right'))).join(''))+
 actions(btn(ready()||s.pending?'task':'work',s.pending?'Place':ready()?(s.step%2?'Build':'Craft'):'Board','mainBtn')))
}
function chain(t){
 let k=group(t),base=baseFor(k);
 popup(family[k]+' Merge Chain','<p>같은 단계 두 개를 합치면 한 단계 올라가요. 가방 속 부품도 제작할 때 함께 쓰입니다.</p>'+
 line('protect:'+t,piece(t),getName(t),'합치거나 판매하기 전 확인',s.reno.keep.includes(t)?'해제':'예약')+
 line('find:'+k,piece(100+k),makers[k],"번개 한 개로 "+names[k][0]+" 생산",'Find')+
 names[k].map((name,i)=>{const n=base+i+1;return line('find:'+k,piece(n),'Lv. '+(i+1)+' · '+name,i?names[k][i-1]+' × 2':makers[k],count(n)?'×'+count(n):(needs().includes(n)?'Needed':s.seen.includes(n)?'Found':''),n===t?'sel':'')}).join('')+actions(btn('work','Board','soft'),btn('find:'+k,'Find Source','mainBtn')))
}
function album(){
 popup('Estate Journal','<h3>27 Hudson Row · '+chapter()+'/'+jobs.length+'</h3><p>Merges '+s.merges+' &nbsp; | &nbsp; Items '+s.seen.length+'/'+names.flat().length+'</p><div class="progress" style="margin:8px 0 12px"><i style="width:'+chapter()*100/jobs.length+'%"></i></div>'+
 (chapter()>=100?line('firstTicket',riverSprite('kit',28),'첫 배표','테오가 발견한 다섯 번째 표','Ch. 101'):'')+
 (complete()?line('wholeEstate',riverSprite('cargo',15),'나루의 첫 승객','두 집의 열쇠와 첫 체크인','Replay'):'')+
 line('bookParts:'+workArea(),journalIcon(),'Projects','맞춤 부품과 완성품 연계','View')+
 line('studio:'+workArea(),shopIcon(),'Design Studio','가구 마감 · 조명 · 배치','Open')+
 line('miniHub',journalIcon(),'Mini Games · '+puzzleTotal()+' / '+puzzleNames.length,'구역별 퍼즐과 첫 성공 보상',svg('right'))+
 (hasLibrary()?line('chapterTalk:10',jobIcon(10),'Library & Salon','서재 입주 이야기','Ch. 11'):'')+
 (chapter()>=20?line('party',jobIcon(16),'Record Party','서재의 숨은 통로 열기','Replay'):'')+
 events.map(([name,title],r)=>chapter()>=(r+3)*10?line('replay:'+(r+3)*10,jobIcon((r+3)*10-1),name,title,'Replay'):'').join('')+
 line('stories',journalIcon(),'Conversations','지금까지 만난 사람들의 대화','Replay')+
 jobs.map((j,i)=>i>chapter()+10?'':line(i<chapter()?'edit:'+i:i===chapter()?'recipe':'peek:'+i,jobIcon(i),'Ch. '+(i+1)+' · '+j[1],j[0],i<chapter()?'Move':i===chapter()?'Active':'Locked',i===chapter()?'sel':i>chapter()?'off':'')).join('')+
 actions(btn('book','Item Guide','soft'),btn('home',activeName(),'mainBtn')))
}
function showBag(){
 const can=part(selectedItem());
 popup('Bag · '+s.bag.length+'/'+s.capacity,'<p>물건을 누르면 빈칸에 꺼내요. 보관한 재료는 작업에 바로 사용할 수 있어요.</p><div class="bagGrid">'+Array.from({length:s.capacity},(_,i)=>s.bag[i]?btn('take:'+i,piece(s.bag[i])+level(s.bag[i]),'',getName(s.bag[i])+' · Take'):'<button disabled aria-label="Empty slot"></button>').join('')+'</div>'+
 (can?line('store',piece(selectedItem()),getName(selectedItem()),'Selected','Store'):'')+
 actions(btn('close','Close','soft'),s.capacity<12?btn('expand',coin()+' 20 · Add Slot','gold'):''))
}
function shop(){
 popup('Estate Shop','<p>Coins &nbsp; '+coin()+' '+s.coins+'</p><p>다섯 번 합칠 때마다 동전 두 개를 받아요. 구입한 장식은 현관에 바로 놓입니다.</p>'+
 line('studio:'+(overview?workArea():game.classList.contains('board')?workArea():region),shopIcon(),'Design Studio','가구 3종 · 저녁 조명 · 배치 · 전시',svg('right'))+
 decorNames.map((n,i)=>line('decor:'+i,sprite('furniture',visual[10+i]),n,s.decor[i]?'In the foyer':'Foyer decor',s.decor[i]?'Remove':coin()+' '+(s.extra&(1<<i)?'Place':25+i*10))).join('')+
 line('energy',piece(202),'Refill Energy','매 20초마다 한 개씩 자연 회복','Open')+
 line('bag',sprite('tools',10),'Bag',s.capacity+' slots','Open')+
 actions(btn('visit:0','View Foyer','soft'),btn('work','Board','mainBtn')))
}
function energy(){
 popup('Energy · '+s.energy,'<p>생산기를 한 번 누르면 번개 1개를 사용해요. 20초마다 하나씩 '+CAP+'까지 차오르고, 보상으로 받은 에너지는 초과해서 보관됩니다.</p>'+
 line('boost',piece(202),'+25 Energy','보유 동전 '+s.coins+'개',coin()+' 10')+
 line('tea',sprite('props',4),'Tea Break','에너지가 5 이하일 때 무료 충전','+15')+
 actions(btn('close','Close','soft')))
}
function settings(){
 popup('Settings','<p>27 Hudson Row · v'+RELEASE+' · River Landing</p>'+
 accounts.settingsRow()+
 ambience.rows()+
 line('sound',sprite('tools',9),'Sound FX','합성 및 설치 소리',s.muted?'Off':'On')+
 line('motion',sprite('furniture',10),'Animation','오프닝, 저택과 머지 애니메이션',s.motion?'On':'Off')+
 line('help',journalIcon(),'How to Play','합성, 물건 보관, 배치','View')+
 line('backupRiver',journalIcon(),'Before 2.1','이 기기의 본관 업데이트 전 기록','View')+
 line('backupV1',journalIcon(),'Before 2.0','이 기기의 업데이트 전 기록','View')+
 '<h3>Game Saves</h3><p>'+(saveError||'Google 로그인 시 계정에 자동 저장합니다. 파일 백업은 따로 보관할 수 있어요.')+'</p>'+
 actions(btn('export','Export','soft'),btn('import','Import','soft'))+
 '<input type="file" hidden id="file" accept=".json,application/json">'+actions(btn('close','Continue','mainBtn')));
 inner.querySelector('[data-action=vibration]').disabled=!ambience.supported;
 $('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
 if(f.size>30000)throw Error();
 const state=JSON.parse(await f.text());if(!valid(state))throw Error();
 loadCandidate=state;
 popup('Import Save','<p>현재 '+chapter()+'장 완료 기록을 선택한 파일의 '+Math.floor(state.step/2)+'장 완료 기록으로 바꿉니다. '+(accounts.active()?'현재 로그인한 계정의 다른 기기에도 반영됩니다. ':'')+'먼저 현재 기록을 파일로 저장해 둘 수 있어요.</p>'+actions(btn('settings','Cancel','soft'),btn('export','Save','soft'),btn('restore','Replace','red')))
 }catch{popup('Import Failed','<p>27 Hudson Row의 정상적인 저장 파일을 선택해 주세요. 기존 기록은 그대로입니다.</p>'+actions(btn('settings','Back','soft')))}
 }
}
function help(){
 popup('How to Play',[
 [piece(1),'Merge Items','하나를 다른 하나로 끌거나 같은 두 칸을 차례로 누르세요. 빈칸으로 옮길 수도 있어요.'],
 [piece(104),'Generators','한 번 누르면 재료가 하나 나와요. 빨간 공구함은 쇠못을 줍니다. 생산기마다 '+BURST+'회 사용하면 '+(REST/1000)+'초 동안 쉬어요.'],
 [piece(200),'Crates & Cobwebs','바로 옆이나 대각선 칸에서 합치세요. 숨은 물건이 나타나요. 거미줄에는 같은 물건을 직접 합쳐 보세요.'],
 [piece(202),'Board Space','에너지 병과 보물은 눌러서 받으세요. 남는 재료는 선택해 보관하거나 팔 수 있어요.'],
 [sprite('props',0),'Craft & Build','위쪽 작업에 필요한 것만 모아요. 부품 그림을 누르면 합성 순서가 보여요. 초록 버튼을 누르면 재료를 사용해요.'],
 [sprite('tools',11),'Explore the Estate','현관에서 옆으로 밀어 다른 방을 보세요. 두 손가락으로 확대하거나 축소할 수 있어요. Estate에서 110장과 강 건너 본관을 둘러보세요.'],
 [piece(105),'Library Workshop','11장부터 생산기 줄에서 종이와 가죽을 꺼내세요. 14장에는 조명, 17장에는 음향 도구가 열립니다. 21장부터 Kits로 구역을 바꾸세요. 재료를 누른 뒤 Find Source로 필요한 생산기를 찾을 수 있어요.'],
 [sprite('tools',11),'Decorate the Estate','완성한 가구를 끌어 옮기고 Rotate로 방향을 바꾸세요. Journal에서 다시 옮길 수 있어요. 현관은 핀치나 휠로 확대합니다.']
 ].map((a,i)=>line(i===1?'chain:41':'work',...a,'')).join('')+actions(btn('work','Board','mainBtn')))
}
let loadCandidate=null;
function saveFile(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Hudson27-'+(chapter())+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function snapshot(){return JSON.stringify(s)}
function boardTap(i){
 if(editing>=0){toast('가구 배치를 먼저 마치거나 취소해 주세요.');return}
 const t=s.board[i],a=selected;
 if(maker(t)){
 const before=snapshot(),r=spawn(i),k=t-100;
 if(r.fail)return toast(r.fail);if(r.energy)return energy();
 if(r.wait!==undefined)return finishStation(k);
 undo=before;selected=i;changed([r.to]);launch(i,r.to,r.t);chime('pop');return
 }
 if(t>200&&t<=204){
 undo=snapshot();selected=-1;const [e,c]=collect(i);changed();burst(grid.children[i]);chime('claim');toast([e?'에너지 +'+e:'',c?'동전 +'+c:''].filter(Boolean).join(' · '));return
 }
 if(i===a){selected=-1;updateSelection();return}
 if(a>=0&&part(s.board[a])&&(!t||Math.abs(t)===s.board[a])){dropItem(a,i,false);return}
 if(a>=0&&s.board[a]<0&&t===-s.board[a]){dropItem(i,a,false);return}
 selected=t?i:-1;updateSelection();
}
function dropItem(a,b,swap=true,confirmed=false){
 if(!part(s.board[a])||a===b||b<0)return;
 if(!confirmed&&s.reno.keep.includes(s.board[a])&&Math.abs(s.board[b])===s.board[a]&&part(s.board[a]+1))
  return confirmBuy('mergeAnyway',a*SIZE+b,'예약한 '+getName(s.board[a])+' 재료를 합칠까요?');
 const before=snapshot(),target=s.board[b],r=merge(a,b);
 if(r){
 selected=-1;undo=before;changed([b,...r.opened]);burst(grid.children[b]);chime('merge');ambience.buzz('merge');if(s.motion)grid.children[b].classList.add('mergeRing');
 if(r.opened.length)toast('나무 상자 '+r.opened.length+'개 열림');
 else if(r.web)toast('거미줄을 걷었어요!');
 else if(s.merges%5===0)toast('합성 보너스 · 동전 +2');
 return
 }
 if(s.board[a]===Math.abs(target))return toast('이미 최고 단계예요.');
 if(target<0)return toast('거미줄에는 같은 물건을 합쳐 주세요.');
 if(target!==0&&(!part(target)||!swap))return;
 undo=before;[s.board[a],s.board[b]]=[target,s.board[a]];selected=-1;changed();chime('tap')
}
let drag=null;
grid.addEventListener('pointerdown',e=>{
 const item=e.target.closest('[data-idx]');if(!item||drag||e.button)return;
 const idx=+item.dataset.idx;
 drag={idx,id:e.pointerId,x:e.clientX,y:e.clientY,t:s.board[idx],ghost:null};
 grid.setPointerCapture(e.pointerId)
});
function targetAt(e){const item=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-idx]');return item?+item.dataset.idx:-1}
grid.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||!part(drag.t)||editing>=0)return;
 const cell=grid.children[drag.idx],d=drag;
 if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>6){
 const root=document.createElement('div');root.className='drag';root.innerHTML=piece(d.t);root.style.fontSize=cell.clientWidth*1.12+'px';
 $('fx').append(root);d.ghost=root;cell.classList.add('faded')
 }
 if(d.ghost){
 d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
 const b=targetAt(e);for(const el of grid.children)el.classList.toggle('drop',+el.dataset.idx===b&&b!==d.idx)
 }
});
function endDrag(e){
 if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;d.ghost?.remove();
 for(const el of grid.children)el.classList.remove('drop','faded');
 if(e.type!=='pointerup'||s.board[d.idx]!==d.t)return;
 const b=targetAt(e);if(d.ghost)dropItem(d.idx,b);else if(b===d.idx)boardTap(d.idx)
}
for(const evt of ['pointerup','pointercancel','lostpointercapture'])grid.addEventListener(evt,endDrag);
grid.addEventListener('click',e=>{if(e.detail===0&&e.target.closest('[data-idx]'))boardTap(+e.target.closest('[data-idx]').dataset.idx)});

function act(action){
 const [id,str]=action.split(':'),n=Number(str),t=selectedItem();
 if(workshopAction(id,n))return;
 switch(id){
 case 'close':closeDialog();break;
 case 'account':accounts.menu();break;
 case 'cloudNow':accounts.now();break;
 case 'cloudLogout':accounts.logout();break;
 case 'cloudArchive':accounts.archives();break;
 case 'cloudPick':accounts.pick(n);break;
 case 'settings':settings();break;
 case 'music':case 'vibration':{
  const top=inner.querySelector('.dialogbody')?.scrollTop||0;
  ambience.toggle(id);settings();inner.querySelector('.dialogbody').scrollTop=top;break
 }
 case 'miniHub':puzzleHub();break;
 case 'miniOffer':case 'mini':playPuzzle(n,id==='mini');break;
 case 'stories':sceneList();break;
 case 'replay':showScene(n,'archive');break;
 case 'firstFerry':crossRiver(true);break;
 case 'chapterTalk':showScene(n,n>=30&&n%10===0?'event':n===20?'party':n===10?'library':'board');break;
 case 'event':roomParty(n);break;
 case 'firstTicket':firstTicket();break;
 case 'wholeEstate':firstCrossing();break;
 case 'nextRoom':visitArea(n/10);break;
 case 'kits':kitMenu();break;
 case 'kit':stationPage=n;goWork();break;
 case 'supply':useStation(n);break;
 case 'passage':togglePassage();break;
 case 'party':recordParty();break;
 case 'shuffle':ambience.next();break;
 case 'sceneExit':case 'sceneNext':case 'reply':sceneAction(id,n);break;
 case 'help':help();break;
 case 'sound':s.muted=!s.muted;save();chime('tap');settings();break;
 case 'motion':s.motion=!s.motion;save();weather();stampUI();settings();break;
 case 'export':saveFile();break;
 case 'import':$('file').click();break;
 case 'restore':
 if(!valid(loadCandidate))return;
 s=upgradeGame(loadCandidate);loadCandidate=null;undo=null;selected=-1;refresh();save(true);goHome();renderAll();break;
 case 'home':goHome();break;
 case 'admire':goHome(true);playLinks(chapter()-1);break;
 case 'work':goWork();break;
 case 'estate':showEstate(!overview);break;
 case 'areaIndex':chapterIndex();break;
 case 'panorama':panorama();break;
 case 'zone':if(overview){region=n;positionScene()}else visitArea(n);break;
 case 'visit':visitArea(n);break;
 case 'look':stopMapMotion();look=!look;setPage('map');renderMap();break;
 case 'plus':magnify(zoom*1.34);break;
 case 'minus':magnify(zoom/1.34);break;
 case 'edit':beginPlace(n);break;
 case 'rotate':rotateDraft();break;
 case 'resetPos':restorePose();break;
 case 'cancel':cancelPlace();break;
 case 'place':applyPlace();break;
 case 'shop':shop();break;
 case 'energy':energy();break;
 case 'task':doTask();break;
 case 'recipe':showRecipe();break;
 case 'peek':guideAt(n);break;
 case 'album':album();break;
 case 'book':popup('Item Guide',makers.map((m,k)=>line('chain:'+(baseFor(k)+1),piece(100+k),m,names[k].join(' → '),s.seen.filter(t=>group(t)===k).length+'/'+names[k].length)).join('')+actions(btn('work','Board','mainBtn')));break;
 case 'chain':chain(n);break;
 case 'find':
 if(sourceChapters[n]>chapter()+1){toast('Ch. '+sourceChapters[n]+'에서 열립니다.');break}
 goWork();if(n>=5){stationPage=kitFor(n);renderStations()}selected=s.board.indexOf(100+n);updateSelection();sourceElement(n).classList.add('hint');burst(sourceElement(n));break;
 case 'speed':
 refresh();if(!s.cool[n]){closeDialog();renderAll();break}
 if(s.coins<3){closeDialog();toast('동전이 부족해요. 잠깐 기다려 주세요.');break}
 undo=null;s.coins-=3;s.cool[n]=s.used[n]=0;closeDialog();changed();chime('claim');break;
 case 'boost':case 'tea':{
 const free=id==='tea';
 if((free&&s.energy>5)||(!free&&s.coins<10)){closeDialog();toast(free?'에너지가 5 이하일 때만 쉴 수 있어요.':'동전 10개가 필요해요.');break}
 undo=null;if(!free)s.coins-=10;s.energy+=free?15:25;closeDialog();changed();chime('claim');break
 }
 case 'decor':{
 const price=25+10*n;
 if(!(s.extra&(1<<n))){
 if(s.coins<price){closeDialog();toast('동전이 부족해요.');break}
 s.coins-=price;s.extra|=1<<n
 }
 s.decor[n]=1-s.decor[n];undo=null;flash=n+plan.length;goHome();if(hasLibrary())visitArea(0);changed();chime('claim');break}
 case 'bag':showBag();break;
 case 'store':
 if(!part(t))return;
 if(s.bag.length>=s.capacity){showBag();return}
 undo=snapshot();s.bag.push(t);s.board[selected]=0;selected=-1;closeDialog();changed();toast('가방에 보관했어요.');break;
 case 'take':{
 const j=s.board.indexOf(0);if(j===-1){closeDialog();toast('빈칸이 있어야 꺼낼 수 있어요.');break}
 undo=snapshot();s.board[j]=s.bag.splice(n,1)[0];selected=-1;closeDialog();changed([j]);break}
 case 'expand':
 if(s.capacity>=12)return;
 if(s.coins<20){closeDialog();toast('동전 20개가 필요해요.');break}
 s.capacity++;s.coins-=20;undo=null;changed();showBag();break;
 case 'sell':if(part(t))popup('Sell Item',(s.reno.keep.includes(t)?'<p class="storyStamp">예약한 재료입니다. 판매할까요?</p>':'')+'<div class="bigItem">'+piece(t)+'</div><p class="center">'+getName(t)+' · '+price(t)+' coins</p>'+actions(btn('close','Cancel','soft'),btn('confirmSale','Sell','red')));break;
 case 'confirmSale':
 if(part(t)){undo=snapshot();s.coins+=price(t);s.board[selected]=0;selected=-1;closeDialog();changed();chime('claim')}break;
 case 'undo':
 if(!undo){toast('최근 합성, 생산, 이동, 판매를 한 번 되돌릴 수 있어요.');break}
 {const prior=JSON.parse(undo);prior.stamp=s.stamp;prior.motion=s.motion;prior.muted=s.muted;s=prior;undo=null;refresh();selected=-1;changed();chime('tap')}break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;act(b.dataset.action)});
function dismiss(){if(inner.querySelector('.mzGame'))miniGames.leave();else if(inner.querySelector('.story'))sceneAction('sceneExit');else closeDialog()}
dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
dialog.addEventListener('cancel',e=>{if(inner.querySelector('.story,.mzGame')){e.preventDefault();dismiss()}});
new MutationObserver(weather).observe(dialog,{attributes:true,attributeFilter:['open']});
document.addEventListener('keydown',e=>{
 if(dialog.open)return;
 if(e.key==='Escape'){if(editing>=0)cancelPlace();else goHome()}
 if(e.key.toLowerCase()==='z'&&(e.metaKey||e.ctrlKey)){e.preventDefault();act('undo')}
});
function clock(){
 if(document.hidden)return;
 const old=s.energy,was=s.cool.slice();refresh();
 if(old!==s.energy||was.some((v,k)=>v!==s.cool[k])){
  document.querySelectorAll('.energy strong').forEach(e=>e.textContent=s.energy);
  if(!drag&&was.some((v,k)=>v!==s.cool[k]))renderGrid()
 }
 document.querySelectorAll('[data-cool]').forEach(e=>e.textContent=ms(s.cool[+e.dataset.cool]-Date.now())+'s');
 stampUI()
}
setInterval(clock,750);
document.addEventListener('visibilitychange',clock);

refresh();renderAll();resetScene();

const compactMode=matchMedia("(min-width:900px) and (min-height:580px)");
compactMode.addEventListener("change",()=>{renderAll();resetScene()});

function launch(from,to,t){
 if(!s.motion)return;
 const src=(typeof from==="number"?grid.children[from]:from).getBoundingClientRect(),dest=grid.children[to].getBoundingClientRect();
 if(!dest.width)return;
 const el=document.createElement('span');el.className="travel";el.innerHTML=piece(t);$('fx').append(el);
 el.style.cssText='font-size:'+dest.width*.88+'px;left:'+(src.x+src.width*.06)+'px;top:'+(src.y+src.height*.06)+'px;';
 const dx=dest.x-src.x,dy=dest.y-src.y;
 const a=el.animate([{transform:'scale(.45)'},{transform:'translate('+dx*.48+'px,'+(dy*.48-30)+'px) rotate(-14deg) scale(1.12)',offset:.48},{transform:'translate('+dx+'px,'+dy+'px) scale(.97)'}],{duration:250,easing:'ease-in-out'});
 a.onfinish=()=>el.remove();
}
