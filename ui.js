"use strict";
const game=$('game'),grid=$('grid'),dialog=$('dialog'),inner=$('inner');
let selected=-1,undo=null,audioCtx=null,hintTimer=0,toastTime=0;
const ms=n=>Math.max(0,Math.ceil(n/1000));
const recipeNames=()=>needs().map(getName).join(' + ');
function toast(t){clearTimeout(toastTime);$('toast').textContent=t;$('toast').classList.add('on');toastTime=setTimeout(()=>$('toast').classList.remove('on'),2250)}
function chime(kind){
 if(s.muted)return;
 try{
 audioCtx??=new AudioContext();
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
 inner.innerHTML='<div class="dialoghead"><h2 id="modalTitle">'+title+'</h2>'+btn('close',svg('close'),'round close','닫기')+'</div><div class="dialogbody">'+html+'</div>';
 if(!dialog.open)dialog.showModal();
 inner.querySelector('.dialogbody').scrollTop=0
}
const line=(act,image,name,desc,right='',cls='')=>btn(act,image+'<span><b>'+name+'</b><small>'+desc+'</small></span><em>'+right+'</em>','line '+cls);
const actions=(...buttons)=>'<div class="actions">'+buttons.join('')+'</div>';
const talk=(i,text)=>'<div class="talk">'+face(i)+'<div><b>'+cast[i]+'</b><p>'+text+'</p></div></div>';
const stats=()=>btn('energy',bolt()+'<strong>'+s.energy+'</strong>'+svg('plus')+'<small class="refill"></small>','pill energy','에너지 충전')+btn('shop',coin()+'<strong>'+s.coins+'</strong>'+svg('plus'),'pill','동전과 꾸미기');
function showCompletion(i){
 const j=jobs[i];popup(i===9?'현관과 중앙 홀 완공':(i+1)+'장 완료',
 '<div class="center"><div class="bigItem">'+sprite('furniture',i)+'</div><h3>'+j[1]+'</h3></div>'+talk(j[4],j[6])+
 '<div class="loot">'+coin()+' +'+FINISH_BONUS.coins+' &nbsp; '+bolt()+' +'+FINISH_BONUS.energy+'</div>'+
 ([1,3,5,7].includes(i)?'<p class="center">다음 구역의 이삿짐이 도착했어요. 빈칸에 놓인 상자 옆에서 합쳐 보세요.</p>':'')+
 (i===9?'<h3 class="center">생활관 10 / 100장</h3><p class="center">첫 구역을 완성했어요. 가구 배치와 자유 머지는 계속 즐길 수 있습니다.</p>':'')+
 actions(btn('admire','현관 보기','soft'),i===9?btn('album','완성 기록','mainBtn'):btn('work',(i+2)+'장 시작','mainBtn')))
}
function mapState(){return [s.step,s.pending,editing,overview,look,s.motion,desktop(),ready(),s.decor.join(),s.loc.join()].join('|')}
function renderMap(){
 renderMap.last=mapState();
 const c=chapter(),j=job(),done=complete();
 $('mapStats').innerHTML=(desktop()?'':stats())+btn('settings',svg('gear'),'round','설정');
 $('manorNav').innerHTML=editing<0?btn('estate',sprite('tools',11)+(overview?'현관':'전체 부지'))+btn('shop',sprite('furniture',10)+'꾸미기')+btn('album',sprite('props',10)+'기록'):'';
 $('lens').innerHTML=btn('look',svg(look?'back':'hide'),'round',look?'돌아가기':'화면만 보기')+btn('plus',svg('plus'),'round','확대')+btn('minus',svg('minus'),'round','축소');
 $('areaLabel').innerHTML=btn('home','생활관 · '+c+'/10','gold');
 let card='';
 if(editing>=0){
 card='<div class="placehelp">가구를 끌거나 놓을 곳을 누르세요. 벽과 바닥에 맞춰 움직여요.</div><div class="editbar">'+btn('cancel','취소','soft')+sprite('furniture',editing)+btn('resetPos','기본 위치','soft')+btn('place',s.loc[editing]?'저장':'설치하기','mainBtn')+'</div>'
 }else if(overview){
 card='<div class="buildrow" style="border:0;margin:0;padding:0">'+sprite('tools',11)+'<div><b>직원 생활관</b><small>현관과 중앙 홀 · '+c+'/10 완료</small></div>'+btn('home','현관으로','mainBtn')+'</div>'
 }else{
 const say=done?'현관에 필요한 열 가지 가구가 다 모였어요. 가구를 옮기거나 장식을 더해 보세요.':s.pending?'조립이 끝났어요. 이제 자리를 잡아 볼까요?':s.step%2?j[0]+' 준비 완료! '+j[1]+'에 쓸 부품을 모아 주세요.':j[5];
 card=talk(done?0:j[4],say)+'<div class="buildrow">'+(done?sprite('tools',11):sprite(s.step%2?'furniture':'props',c))+'<div><small>'+(done?'열 가지 가구 설치 완료':(c+1)+'장 · '+(s.pending?'설치':s.step%2?'가구 조립':'소품 제작'))+'</small><b>'+(done?'현관과 중앙 홀':j[s.step%2])+'</b></div>'+
 btn(done?'work':'task',done?'자유 머지':s.pending?'배치하기':ready()?(s.step%2?'조립하기':'제작하기'):desktop()?'재료 보기':'머지하기','mainBtn')+'</div>'
 }
 $('mapTask').innerHTML='<div class="location">'+(editing>=0?jobs[editing][1]:overview?'허드슨강변 · 뉴욕':'직원 생활관 &nbsp; · &nbsp; 현관 '+c+'/10')+'</div><div class="mapcard wood">'+card+'</div>';
 renderObjects();positionScene();weather()
}
function renderTop(){
 $('head').innerHTML=btn('album',face(job()?.[4]??0)+'<span><b>'+(complete()?'완공':chapter()+1+'장')+'</b><span class="caption">현관 '+chapter()+'/10</span></span>','profile')+stats()+btn('settings',svg('gear'),'round','설정');
 const j=job();
 let left=complete()?sprite('tools',11)+'<div><b>현관 완공</b><small>자유 머지</small></div>':sprite(s.step%2?'furniture':'props',chapter())+'<div><small>'+(s.pending?'조립 완료':s.step%2?'2/2 · 가구':'1/2 · 소품')+'</small><b>'+j[s.step%2]+'</b><span class="reward">'+coin()+'+'+(s.step%2?FINISH_BONUS.coins:PROP_BONUS.coins)+' '+bolt()+'+'+(s.step%2?FINISH_BONUS.energy:PROP_BONUS.energy)+'</span></div>';
 const order=complete()?btn('home','저택 보기','mainBtn'):s.pending?btn('task','현관에 배치','mainBtn'):ready()?btn('task',svg('check')+(s.step%2?'조립하기':'제작하기'),'mainBtn'):needs().map(t=>btn('chain:'+t,piece(t)+level(t)+(count(t)?svg('check').replace('<svg','<svg class="tick"'):''),'demand '+(count(t)?'got':''),getName(t)+' 합성 방법')).join('');
 $('orders').innerHTML=btn('recipe',left,'craft')+'<div class="recipe">'+order+'</div>'; $('orders').className='wood'
}
const web='<svg class="webbing" viewBox="0 0 50 50" stroke="currentColor" stroke-width="1.1" fill="none"><path d="M1 1l9 48M1 1l32 47M1 1l48 31M1 1l48 9M2 15Q8 12 9 11Q11 9 14 8L15 2M5 26Q13 21 15 21Q18 15 23 15Q24 8 28 6M7 39Q16 31 23 33Q25 25 34 23Q32 14 41 9M46 35L49 49 35 46"/></svg>';
function renderGrid(pops=[]){
 const cells=s.board.map((t,i)=>{
 let cl='tile',content='',nm=getName(t);
 if(t){
 if(maker(t)){
 const rest=s.cool[t-100];cl+=' gen'+(rest?' sleep':'');
 content=piece(t)+(rest?'<span class="timer" data-cool="'+(t-100)+'">'+ms(rest-Date.now())+'초</span>':bolt());
 }else if(t===200){cl+=' box';content=piece(t)}
 else if(t<0){cl+=' web';content=piece(t)+web+level(t);nm+=' 거미줄'}
 else {if(needs().includes(t)&&!s.pending)cl+=' needed';content=piece(t)+(part(t)?level(t)+(needs().includes(t)&&!s.pending?svg('check').replace('<svg','<svg class="match"'):''):'')}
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
 art=sprite('nails',5);head=first?'나무 두 개를 합쳐 보세요':ready()?'재료를 다 모았어요!':s.pending?'가구를 설치할 차례예요':'같은 물건 두 개를 합치세요';
 tip=first?'같은 그림을 차례로 누르거나 끌어 겹쳐요.':ready()?'위쪽의 초록 버튼을 누르세요.':s.pending?'배치할 곳을 고르면 다음 장이 열려요.':'번개가 붙은 공구함에서 재료가 나와요.';
 menu=btn('help','도움말','soft')
 }else{
 art=piece(t);head=getName(t);
 if(part(t)){
 head+=' · '+t%10+'단계';tip=part(t+1)?'두 개를 합치면 '+getName(t+1):'최고 단계예요.';
 menu=btn('chain:'+t,svg('help')+'계열','tiny')+btn('store',svg('move')+'보관','tiny')+btn('sell',svg('sell')+'판매','tiny')
 }else if(t<0){tip='같은 물건을 여기로 가져오면 거미줄이 풀려요.';menu=btn('chain:'+(-t),'계열','soft')}
 else if(maker(t)){const k=t-100;tip=getName(10*k+1)+ ' 생산 · '+(BURST-s.used[k])+'회 남음';menu=btn('chain:'+(10*k+1),'계열','soft')}
 else if(t===200){tip='바로 옆이나 대각선 칸에서 합치면 상자가 열려요.'}
 }
 $('inspector').innerHTML=art+'<div class="iteminfo"><b>'+head+'</b><p>'+tip+'</p></div>'+menu;
 $('belt').innerHTML=btn('home',sprite('tools',11)+'현관','onlyMobile')+btn('bag',sprite('tools',10)+'가방<sup>'+s.bag.length+'</sup>')+btn('album',sprite('props',10)+'작업 일지')+btn('undo',svg('undo')+'되돌리기',undo?'':'inactive')+btn('shop',sprite('props',11)+'상점')+(desktop()?btn('help',svg('help')+'도움말'):'');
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
 const need=needs().find(n=>!count(n));if(need)grid.children[s.board.indexOf(100+group(need))].classList.add('hint')
}
function stampUI(){
 $('saveWarning').hidden=!saveError;$('saveWarning').textContent=saveError;
 document.body.classList.toggle('noMotion',!s.motion);
 document.querySelectorAll('.refill').forEach(e=>e.textContent=s.energy>=CAP?'':ms(s.tick+REFILL-Date.now())+'초');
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
function doTask(){
 closeDialog();
 if(editing>=0){toast('현관에서 설치를 마치거나 취소해 주세요.');return}
 if(complete()){goWork();return}
 if(s.pending){beginPlace(chapter());return}
 if(!ready()){
 if(desktop())showRecipe();else goWork();return
 }
 selected=-1;undo=null;const c=chapter();submit();changed();chime('win');
 if(s.pending)beginPlace(c);
 else{
 const j=jobs[c];
 popup('소품 완성', '<div class="center"><div class="bigItem">'+sprite('props',c)+'</div><h3>'+j[0]+'</h3><div class="loot">'+coin()+' +'+PROP_BONUS.coins+' &nbsp; '+bolt()+' +'+PROP_BONUS.energy+'</div></div>'+line('recipe',sprite("furniture",c),j[1],recipeNames(),svg('right'))+actions(btn('work','가구 만들기','mainBtn')))
 }
}

function showRecipe(){
 if(complete())return album();
 const j=job(),c=chapter();
 popup((c+1)+'장 · '+j[s.step%2],talk(j[4],s.pending?'현관에서 자리를 고르세요.':j[5])+
 '<div class="bigItem">'+sprite(s.step%2?'furniture':'props',c)+'</div>'+
 (s.pending?'':needs().map(n=>line('chain:'+n,piece(n),getName(n),makers[group(n)]+' · '+n%10+'단계',count(n)?'확보':svg('right'))).join(''))+
 actions(btn(ready()||s.pending?'task':'work',s.pending?'설치하기':ready()?(s.step%2?'조립하기':'제작하기'):'작업대로','mainBtn')))
}
function chain(t){
 let k=group(t),base=k*10;
 popup(family[k]+' 합성 순서','<p>같은 단계 두 개를 합치면 한 단계 올라가요. 가방 속 부품도 제작할 때 함께 쓰입니다.</p>'+
 line('find:'+k,piece(100+k),makers[k],"번개 한 개로 "+names[k][0]+" 생산",'위치 찾기')+
 names[k].map((name,i)=>{const n=base+i+1;return line('find:'+k,piece(n),(i+1)+'단계 · '+name,i?names[k][i-1]+' × 2':makers[k],count(n)?count(n)+'개':(needs().includes(n)?'목표':s.seen.includes(n)?'발견':''),n===t?'sel':'')}).join('')+actions(btn('work','작업대로','soft'),btn('find:'+k,'생산기 찾기','mainBtn')))
}
function album(){
 popup('현관 작업 일지','<h3>직원 생활관 · '+chapter()+'/10장</h3><p>합성 '+s.merges+'회 &nbsp; | &nbsp; 재료 발견 '+s.seen.length+'/28</p><div class="progress" style="margin:8px 0 12px"><i style="width:'+chapter()*10+'%"></i></div>'+
 jobs.map((j,i)=>line(i<chapter()?'edit:'+i:i===chapter()?'recipe':'peek:'+i,sprite('furniture',i),(i+1)+'장 · '+j[1],j[0],i<chapter()?'재배치':i===chapter()?'진행 중':'예정',i===chapter()?'sel':i>chapter()?'off':'')).join('')+
 actions(btn('book','재료 도감','soft'),btn('home','현관으로','mainBtn')))
}
function showBag(){
 const can=part(selectedItem());
 popup('보관 가방 · '+s.bag.length+'/'+s.capacity,'<p>물건을 누르면 빈칸에 꺼내요. 보관한 재료는 작업에 바로 사용할 수 있어요.</p><div class="bagGrid">'+Array.from({length:s.capacity},(_,i)=>s.bag[i]?btn('take:'+i,piece(s.bag[i])+level(s.bag[i]),'',getName(s.bag[i])+' 꺼내기'):'<button disabled aria-label="빈칸"></button>').join('')+'</div>'+
 (can?line('store',piece(selectedItem()),getName(selectedItem()),'선택한 물건','보관'):'')+
 actions(btn('close','닫기','soft'),s.capacity<12?btn('expand',coin()+' 20 · 한 칸 추가','gold'):''))
}
function shop(){
 popup('정문 상점','<p>보유 동전 &nbsp; '+coin()+' '+s.coins+'개</p><p>다섯 번 합칠 때마다 동전 두 개를 받아요. 구입한 장식은 현관에 바로 놓입니다.</p>'+
 decorNames.map((n,i)=>line('decor:'+i,sprite('furniture',visual[10+i]),n,s.decor[i]?'현관에 배치됨':'현관 전용 장식',s.decor[i]?'치우기':coin()+' '+(s.extra&(1<<i)?'배치':25+i*10))).join('')+
 line('energy',piece(202),'에너지 보충','매 20초마다 한 개씩 자연 회복','열기')+
 line('bag',sprite('tools',10),'보관 가방',s.capacity+'칸 사용 가능','열기')+
 actions(btn('home','현관 보기','soft'),btn('work','작업대로','mainBtn')))
}
function energy(){
 popup('에너지 · '+s.energy,'<p>생산기를 한 번 누르면 번개 1개를 사용해요. 20초마다 하나씩 '+CAP+'까지 차오르고, 보상으로 받은 에너지는 초과해서 보관됩니다.</p>'+
 line('boost',piece(202),'에너지 +25','보유 동전 '+s.coins+'개',coin()+' 10')+
 line('tea',sprite('props',4),'휴식 시간','에너지가 5 이하일 때 무료 충전','+15')+
 actions(btn('close','닫기','soft')))
}
function settings(){
 popup('게임 설정','<p>허드슨 27번지 · 현관과 중앙 홀</p>'+
 accounts.settingsRow()+
 line('sound',sprite('tools',9),'효과음','합성 및 설치 소리',s.muted?'꺼짐':'켜짐')+
 line('motion',sprite('furniture',10),'화면 효과','나뭇잎과 합성 애니메이션',s.motion?'켜짐':'꺼짐')+
 line('help',sprite('props',10),'게임 방법','합성, 물건 보관, 배치','보기')+
 '<h3>진행 기록</h3><p>'+(saveError||'Google 로그인 시 계정에 자동 저장합니다. 파일 백업은 따로 보관할 수 있어요.')+'</p>'+
 actions(btn('export','파일로 저장','soft'),btn('import','불러오기','soft'))+
 '<input type="file" hidden id="file" accept=".json,application/json">'+actions(btn('close','계속하기','mainBtn')));
 $('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
 if(f.size>30000)throw Error();
 const state=JSON.parse(await f.text());if(!valid(state))throw Error();
 loadCandidate=state;
 popup('기록 불러오기','<p>현재 '+chapter()+'장 완료 기록을 선택한 파일의 '+Math.floor(state.step/2)+'장 완료 기록으로 바꿉니다. '+(accounts.active()?'현재 로그인한 계정의 다른 기기에도 반영됩니다. ':'')+'먼저 현재 기록을 파일로 저장해 둘 수 있어요.</p>'+actions(btn('settings','취소','soft'),btn('export','저장','soft'),btn('restore','교체','red')))
 }catch{popup('불러오기 실패','<p>허드슨 27번지의 정상적인 저장 파일을 선택해 주세요. 기존 기록은 그대로입니다.</p>'+actions(btn('settings','돌아가기','soft')))}
 }
}
function help(){
 popup('처음 하는 머지',[
 [piece(1),'같은 물건 두 개 합치기','하나를 다른 하나로 끌거나 같은 두 칸을 차례로 누르세요. 빈칸으로 옮길 수도 있어요.'],
 [piece(104),'번개가 있는 생산기','한 번 누르면 재료가 하나 나와요. 빨간 공구함은 쇠못을 줍니다. 8회 사용하면 14초 동안 쉬어요.'],
 [piece(200),'나무 상자 열기','바로 옆이나 대각선 칸에서 합치세요. 숨은 물건이 나타나요. 거미줄에는 같은 물건을 직접 합쳐 보세요.'],
 [piece(202),'공간 관리','에너지 병과 보물은 눌러서 받으세요. 남는 재료는 선택해 보관하거나 팔 수 있어요.'],
 [sprite('props',0),'소품부터 가구까지','위쪽 작업에 필요한 것만 모아요. 부품 그림을 누르면 합성 순서가 보여요. 초록 버튼을 누르면 재료를 사용해요.'],
 [sprite('tools',11),'현관 꾸미기','완성한 가구를 끌어 놓고 설치하세요. 작업 일지에서 다시 옮길 수 있어요. 현관은 핀치나 휠로 확대합니다.']
 ].map((a,i)=>line(i===1?'chain:41':'work',...a,'')).join('')+actions(btn('work','작업대로','mainBtn')))
}
let loadCandidate=null;
function saveFile(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Hudson27-'+(chapter())+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function snapshot(){return JSON.stringify(s)}
function boardTap(i){
 if(editing>=0){toast('현관에서 배치를 먼저 마치거나 취소해 주세요.');return}
 const t=s.board[i],a=selected;
 if(maker(t)){
 const before=snapshot(),r=spawn(i),k=t-100;
 if(r.fail)return toast(r.fail);if(r.energy)return energy();
 if(r.wait!==undefined)return popup(makers[k],'<div class="bigItem">'+piece(t)+'</div><p>잠시 쉬고 있어요. '+ms(s.cool[k]-Date.now())+'초 뒤에 다시 사용할 수 있습니다. 동전 3개로 바로 준비할 수도 있어요.</p>'+actions(btn('close','기다리기','soft'),btn('speed:'+k,coin()+' 3 · 바로 준비','gold')));
 undo=before;selected=i;changed([r.to]);launch(i,r.to,r.t);chime('pop');return
 }
 if(t>200){
 undo=snapshot();selected=-1;const [e,c]=collect(i);changed();burst(grid.children[i]);chime('claim');toast([e?'에너지 +'+e:'',c?'동전 +'+c:''].filter(Boolean).join(' · '));return
 }
 if(i===a){selected=-1;updateSelection();return}
 if(a>=0&&part(s.board[a])&&(!t||Math.abs(t)===s.board[a])){dropItem(a,i,false);return}
 if(a>=0&&s.board[a]<0&&t===-s.board[a]){dropItem(i,a,false);return}
 selected=t?i:-1;updateSelection();
}
function dropItem(a,b,swap=true){
 if(!part(s.board[a])||a===b||b<0)return;
 const before=snapshot(),target=s.board[b],r=merge(a,b);
 if(r){
 selected=-1;undo=before;changed([b,...r.opened]);burst(grid.children[b]);chime('merge');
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
 switch(id){
 case 'close':closeDialog();break;
 case 'account':accounts.menu();break;
 case 'cloudNow':accounts.now();break;
 case 'cloudLogout':accounts.logout();break;
 case 'cloudArchive':accounts.archives();break;
 case 'cloudPick':accounts.pick(n);break;
 case 'settings':settings();break;
 case 'help':help();break;
 case 'sound':s.muted=!s.muted;save();chime('tap');settings();break;
 case 'motion':s.motion=!s.motion;save();weather();stampUI();settings();break;
 case 'export':saveFile();break;
 case 'import':$('file').click();break;
 case 'restore':
 if(!valid(loadCandidate))return;
 s=loadCandidate;loadCandidate=null;undo=null;selected=-1;refresh();save(true);goHome();renderAll();break;
 case 'home':goHome();break;
 case 'admire':goHome(true);break;
 case 'work':goWork();break;
 case 'estate':showEstate(!overview);break;
 case 'look':look=!look;setPage('map');resetScene();renderMap();break;
 case 'plus':magnify(zoom*1.34);break;
 case 'minus':if(zoom===1&&!overview&&editing<0)showEstate(true);else magnify(zoom/1.34);break;
 case 'edit':beginPlace(n);break;
 case 'resetPos':draft=plan[editing].slice(0,2);renderObjects();break;
 case 'cancel':cancelPlace();break;
 case 'place':applyPlace();break;
 case 'shop':shop();break;
 case 'energy':energy();break;
 case 'task':doTask();break;
 case 'recipe':showRecipe();break;
 case 'peek':popup((n+1)+'장 · '+jobs[n][1],'<div class="bigItem">'+sprite('furniture',n)+'</div>'+talk(jobs[n][4],jobs[n][5])+'<h3>'+jobs[n][0]+'</h3><p>'+jobs[n][2].map(getName).join(' + ')+'</p><h3>'+jobs[n][1]+'</h3><p>'+jobs[n][3].map(getName).join(' + ')+'</p>'+actions(btn('album','목록으로','soft')));break;
 case 'album':album();break;
 case 'book':popup('재료 도감',makers.map((m,k)=>line('chain:'+(10*k+1),piece(100+k),m,names[k].join(' → '),s.seen.filter(t=>group(t)===k).length+'/'+names[k].length)).join('')+actions(btn('work','작업대로','mainBtn')));break;
 case 'chain':chain(n);break;
 case 'find':
 goWork();selected=s.board.indexOf(100+n);updateSelection();grid.children[selected].classList.add('hint');burst(grid.children[selected]);break;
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
 s.decor[n]=1-s.decor[n];undo=null;flash=n+10;goHome();changed();chime('claim');break}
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
 case 'sell':if(part(t))popup('재료 판매','<div class="bigItem">'+piece(t)+'</div><p class="center">'+getName(t)+' · '+price(t)+' 동전</p>'+actions(btn('close','취소','soft'),btn('confirmSale','판매하기','red')));break;
 case 'confirmSale':
 if(part(t)){undo=snapshot();s.coins+=price(t);s.board[selected]=0;selected=-1;closeDialog();changed();chime('claim')}break;
 case 'undo':
 if(!undo){toast('최근 합성, 생산, 이동, 판매를 한 번 되돌릴 수 있어요.');break}
 {const prior=JSON.parse(undo);prior.stamp=s.stamp;prior.motion=s.motion;prior.muted=s.muted;s=prior;undo=null;refresh();selected=-1;changed();chime('tap')}break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;act(b.dataset.action)});
dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog()});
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
 document.querySelectorAll('[data-cool]').forEach(e=>e.textContent=ms(s.cool[+e.dataset.cool]-Date.now())+'초');
 stampUI()
}
setInterval(clock,750);
document.addEventListener('visibilitychange',clock);

refresh();renderAll();positionScene();

const compactMode=matchMedia("(min-width:900px) and (min-height:580px)");
compactMode.addEventListener("change",()=>{renderAll();resetScene()});

function launch(from,to,t){
 if(!s.motion)return;
 const src=grid.children[from].getBoundingClientRect(),dest=grid.children[to].getBoundingClientRect();
 if(!dest.width)return;
 const el=document.createElement('span');el.className="travel";el.innerHTML=piece(t);$('fx').append(el);
 el.style.cssText='font-size:'+dest.width*.88+'px;left:'+(src.x+src.width*.06)+'px;top:'+(src.y+src.height*.06)+'px;';
 const dx=dest.x-src.x,dy=dest.y-src.y;
 const a=el.animate([{transform:'scale(.45)'},{transform:'translate('+dx*.48+'px,'+(dy*.48-30)+'px) rotate(-14deg) scale(1.12)',offset:.48},{transform:'translate('+dx+'px,'+dy+'px) scale(.97)'}],{duration:250,easing:'ease-in-out'});
 a.onfinish=()=>el.remove();
}

