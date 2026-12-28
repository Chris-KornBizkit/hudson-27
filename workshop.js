"use strict";
// R2. All transient previews are kept outside the game state.
const processNames={T:'단계 조립',P:'공법 선택',L:'완성품 연계',F:'구역 완성',Q:'한 번에 완성'};
const styleNames=['Original','French Ivory','Hudson Midnight'];
const areaNo=i=>Math.floor(i/10);
const joinName=(i=chapter())=>projects[i].parts[(i===chapter()?s.reno.choice:(s.reno.paths>>pathBit(i))&1)]||projects[i].parts[0];
const itemText=a=>a.map(getName).join(' + ');
function labelParts(p){return p.master?'Lv.6 '+getName(p.master)+' · ':''}
function commitBench(){
 undo=null;selected=-1;stationStep=-1;changed()
}
function previewLinks(p){
 return !p.links.length?'':'<div class="pattern">'+p.links.map(i=>btn('project:'+i,jobIcon(i,true)+'<b>'+(i+1)+'장 '+jobs[i][0]+' ›</b>','reference')).join('')+'</div><p class="micro">이전 소품의 도안을 사용해요. 눌러서 제작법을 볼 수 있어요.</p>'
}
function recipeRow(t){
 return line('chain:'+t,piece(t),getName(t),makers[group(t)]+' · Lv. '+t%10,count(t)?'✓ '+count(t):'Find',count(t)?'sel':'')
}
const partSlots=projects.flatMap(p=>p.type==='Q'?[]:p.parts);
function partBadge(i,branch=0){
 if(projects[i].type==='Q')return '';
 if(i>=100)return riverSprite('cargo',[5,0,6,7,0,9,10,11,13,14][i-100]+branch,'component');
 const slot=partSlots.indexOf(projects[i].parts[branch]||projects[i].parts[0]);
 if(slot<0)return '';
 return '<span class="component"><img loading="lazy" decoding="async" alt="" src="assets/parts-r2-'+Math.floor(slot/20)+'.webp" style="left:'+(-slot%5*100)+'%;top:'+(-Math.floor(slot%20/5)*100)+'%"></span>'
}
function bench(i=chapter()){
 if(complete()||!project())return false;
 const p=project(),j=job(),second=!!(s.step%2),mounted=s.reno.joined,both=bundle(),fit=canJoin();
 const name=both||second?j[1]:j[0];
 let html='<div class="workHeader">'+jobIcon(i,!both&&!second)+'<div><small>'+processNames[p.type]+' · '+(i+1)+' / '+jobs.length+'</small><h3>'+name+'</h3><p>'+(both?'소품과 가구를 한꺼번에 제작합니다.':second?'완성한 '+j[0]+' 사용':'소품 완성 후 '+j[1]+' 조립')+'</p></div></div>';
 if(s.pending){
  popup('Ready to place',html+actions(btn('task','Place','mainBtn')));return true
 }
 if(p.type==='P'&&!mounted){
  html+='<div class="buildChoices">'+[p.right,p.alt].map((g,n)=>btn('method:'+n,partBadge(i,n)+'<b>'+(s.reno.choice===n?'✓ ':'')+p.parts[n]+'</b><small>'+itemText(g)+'</small>','method'+(s.reno.choice===n?' chosen':''))).join('')+'</div><p class="micro">하나만 조립합니다. 마감 디자인은 나중에 따로 고릅니다.</p>'
 }
 if(second&&!both){
  html+='<div class="combine">'+(mounted?partBadge(i,s.reno.choice):j[3].slice(0,2).map(t=>btn('chain:'+t,piece(t)+'<small>'+getName(t)+'</small>',count(t)?'obtained':'missing')).join('<b>+</b>'))+
   '<div>'+(!mounted?partBadge(i,s.reno.choice):'')+'<small>'+(mounted?'조립 완료':p.master?'5단계 두 계열':'맞춤 부품')+'</small><b>'+joinName()+'</b>'+(p.master?'<small>Lv.6 '+getName(p.master)+'</small>':'')+'</div></div>';
  if(mounted)html+=actions(btn('detach','분리하기','soft'));
  else if(fit)html+='<p class="micro">두 그림을 끌어 겹치거나 아래 버튼으로 조립하세요.</p>'+actions(btn('join','두 재료 합치기','mainBtn'));
 }
 if(both)html+='<h3>'+j[0]+' + '+j[1]+'</h3>';
 if(p.links.length){
  html+=previewLinks(p);
  html+=s.reno.traced?'<p class="storyStamp">✓ 도안 한 벌을 본떴어요. 원래 소품은 그대로 남습니다.</p>':actions(btn('trace','한 벌 본뜨기','soft'))
 }
 html+=needs().map(recipeRow).join('');
 if(!second&&!both)html+='<div class="miniNext">'+partBadge(i,s.reno.choice)+'<b>다음 · '+joinName()+'</b><p>'+itemText(j[3])+'</p></div>';
 if(!ready()&&s.reno.pins.length)html+=pinnedButtons();
 html+=actions(btn('work','Board','soft'),ready()?btn('finishCraft',both?'Craft Set':second?(p.links.length&&!s.reno.traced?'본뜨고 완성':mounted?'Build':'Join & Build'):'Craft','mainBtn'):btn('planner','Plan','mainBtn'));
 popup('Workshop · '+(i+1),html);bindAssembly();return true
}
function remaining(t){
 const k=group(t);
 const mass=s.board.reduce((v,n)=>v+(n>0&&part(n)&&group(n)===k&&n<=t?price(n):0),0);
 return Math.max(0,price(t)-mass)
}
function switchTarget(){
 if(complete()||s.pending||s.board.filter(n=>!n).length<=5)return 0;
 const missing=needs().filter(t=>!count(t));
 if(!missing.some(t=>s.cool[group(t)]))return 0;
 return missing.find(t=>!s.cool[group(t)]&&remaining(t))||0
}
function pinnedButtons(){
 return '<div class="quickPins">'+s.reno.pins.map(k=>btn('find:'+k,piece(100+k)+'<b>'+makers[k]+'</b>','soft')).join('')+'</div>'
}
function benchTip(t){
 if(s.pending||complete()||editing>=0||part(t)||t<0||t>=200||maker(t)||ready())return false;
 const alt=switchTarget(),tight=s.board.filter(n=>!n).length<=5;
 const spare=tight?clearSpace():null;
 if(spare)for(const k of [spare.a,spare.b])grid.children[k].classList.add('hint');
 const join=canJoin(),hint=alt?'다음 · '+getName(alt):join?joinName():tight?(spare?getName(spare.t)+' 합치기':'빈칸 5개 이하'):project()?.type==='P'?'공법을 선택하세요':'Workshop';
 const sub=alt?makers[group(alt)]+' · 1단계 환산 '+remaining(alt)+'개 부족':join?'부품을 먼저 조립해 칸을 비울 수 있어요.':tight?(spare?'표시된 두 물건을 합쳐 빈칸을 만드세요.':'보상 상자를 열거나 가방을 사용하세요.'):project()?.type==='P'?'위 가구를 눌러 두 공법을 비교하세요.':'위 주문을 눌러 제작법을 확인하세요.';
 if(!alt&&!join&&!tight&&!s.reno.pins.length&&!s.merges&&s.step===0)return false;
 $('inspector').innerHTML=(alt?piece(100+group(alt)):join?partBadge(chapter(),s.reno.choice):spare?piece(spare.t):sprite('nails',5))+'<div class="iteminfo"><b>'+hint+'</b><p>'+sub+'</p></div>'+
 (alt?btn('find:'+group(alt),'Find','mainBtn'):join?btn('recipe','Join','mainBtn'):s.reno.pins.map(k=>btn('find:'+k,piece(100+k),'pinFast',makers[k])).join(''))+btn('planner','Plan','soft');
 return true
}
function planner(){
 const i=chapter(),future=i+1<jobs.length?jobAt(i+1):null;
 const goals=complete()||s.pending?[]:[...needs(),...(!(s.step%2)&&!bundle()?job()[3]:[])];
 const after=future?[...future[2],...future[3]]:[];
 const sources=[...new Set([...s.reno.pins,...goals.map(group),...after.map(group)])].filter(k=>sourceChapters[k]<=i+1);
 const lines=(a,prior=[])=>a.map((t,k)=>{
  const qty=prior.concat(a.slice(0,k+1)).filter(n=>n===t).length;
  const held=s.reno.keep.includes(t);
  return '<div class="planRow">'+line('chain:'+t,piece(t),getName(t),'Lv. '+t%10+' · '+count(t)+' / '+qty+(prior.includes(t)?' · 중복 필요':''),count(t)>=qty?'✓':'Find')+btn('protect:'+t,held?'해제':'예약',held?'marked':'soft')+'</div>'
 }).join('');
 popup('Plan · '+s.board.filter(n=>!n).length+' free','<p>보호할 재료를 예약하면 판매와 합성 전에 확인합니다. 제작할 때는 사용됩니다. 다음 장의 수량은 현재 재료와 합산합니다.</p>'+
 '<div class="quickPins">'+sources.map(k=>btn('pin:'+k,piece(100+k)+(s.reno.pins.includes(k)?'✓ ':'＋ ')+makers[k],s.reno.pins.includes(k)?'marked':'soft')).join('')+'</div><p class="micro">생산기를 두 개까지 고정합니다. 보드 아래에서 바로 찾을 수 있어요.</p>'+
 (goals.length?'<h3>지금 · '+jobs[i][1]+'</h3>'+lines(goals):'')+
 (future?'<h3>다음 · '+future[1]+'</h3>'+lines(after,goals):'')+
 (s.reno.keep.length?'<h3>예약 중</h3>'+lines(s.reno.keep):'')+actions(btn('recipe','Recipe','soft'),btn('work','Board','mainBtn')))
}
function switchList(key,n,max){
 const a=s.reno[key],idx=a.indexOf(n);
 if(idx>=0)a.splice(idx,1);else if(a.length>=max)return toast('최대 '+max+'개까지 선택할 수 있어요.');else a.push(n);
 commitBench();planner()
}
function finishStation(k){
 const alt=switchTarget();
 return popup(makers[k],'<div class="bigItem">'+piece(100+k)+'</div><p>최대 8초 후 다시 사용할 수 있습니다.</p>'+(alt?line('find:'+group(alt),piece(alt),getName(alt),'기다리는 동안 '+makers[group(alt)]+' 사용','Find'):'')+actions(btn('close','Wait','soft'),btn('speed:'+k,'3 coins · Skip','gold')))
}
function guideAt(i){
 const p=projects[i],j=jobs[i],unlocked=i<chapter(),past=i<s.reno.since;
 const alt=p.type==='P'&&(i===chapter()?!!s.reno.choice:!!(s.reno.paths&(1<<pathBit(i)))),right=alt?p.alt:p.right;
 popup('Ch. '+(i+1)+' · '+j[1],
  '<div class="workHeader">'+jobIcon(i)+'<div><small>'+processNames[p.type]+'</small><h3>'+j[1]+'</h3><p>'+p.story+'.</p></div></div>'+
  '<h3>'+j[0]+'</h3><p>'+itemText(j[2])+'</p>'+
  (p.type==='Q'?'<h3>한 번에 완성</h3>':'<h3>'+partBadge(i,Number(alt))+' '+labelParts(p)+p.parts[Number(alt)]+'</h3>')+
  '<p>'+itemText(right)+'</p>'+(p.alt.length?'<p>다른 공법 · '+itemText(alt?p.right:p.alt)+'</p>':'')+
  (past?'<p class="micro">기존 방식으로 완료했어요. 위 재료는 새 도안이며 다시 만들 필요가 없습니다.</p>':'')+
  previewLinks(p)+actions(btn('bookParts:'+areaNo(i),'Projects','soft'),unlocked?btn('revisit:'+i,'Replay','mainBtn'):btn('work','Board','mainBtn')))
}
function bookParts(a){
 popup('Projects · '+(a+1)+' / '+areaCount,roomStepper(a,'bookParts')+'<p>가구별 제작법과 이전 방에서 가져오는 도안입니다.</p>'+projects.slice(a*10,a*10+10).map((p,n)=>{
  const i=a*10+n;
  return line('project:'+i,jobIcon(i),(i+1)+' · '+jobs[i][1],p.type==='Q'?jobs[i][0]:p.parts.join(' / '),i<chapter()?'✓':processNames[p.type])
 }).join('')+actions(btn('album','Journal','soft'),btn('studio:'+a,'Decor','mainBtn')))
}
function roomStepper(a,act){
 return '<div class="roomStep">'+(a>0?btn(act+':'+(a-1),svg('left'),'soft','Previous'):'<span></span>')+'<b>'+areas[a][0]+'</b>'+(a<areaCount-1?btn(act+':'+(a+1),svg('right'),'soft','Next'):'<span></span>')+'</div>'
}

// Decoration is separate from the chosen crafting method.
function styleArt(i,n,back=false){
 if(i>=100)return riverSprite('style'+n,i-100);
 const [key,x,y,w,h,W,H]=finishFrames[i][(back?2:0)+n-1]||finishFrames[i][n-1];
 const k=Math.max(w,h);
 return '<span class="sprite customArt" aria-hidden="true"><i style="width:'+100*w/k+'%;height:'+100*h/k+'%"><img loading="lazy" decoding="async" alt="" src="assets/finish-'+key+'.webp" style="width:'+100*W/w+'%;height:'+100*H/h+'%;left:'+(-100*x/w)+'%;top:'+(-100*y/h)+'%"></i></span>'
}
function styled(i,back,original){
 const n=s.reno?.looks[i];return n?styleArt(i,n,back):original
}
function linkedAccent(i,back=false){
 if(back||i>=jobs.length)return '';
 if(i===108)return '<i class="doorSeal">27</i>';
 const p=projects[i];
 let out='';
 if(i===28)out='<i class="brunch">'+jobIcon(21,true)+jobIcon(21,true)+jobIcon(25,true)+'</i>';
 else if(p.type==='L'||p.type==='F'){
  const origin=p.links[0];
  out='<i class="heirloom from'+origin+'">'+jobIcon(origin,true)+'</i>'
 }
 const t=(i===22||i%10===9&&i!==29)&&s.reno.orders[areaNo(i)];
 return out+(t?'<i class="displayOrder">'+piece(t)+'</i>':'')
}
function playLinks(i){
 const p=projects[i];if(!p)return;
 if(!s.motion||dialog.open)return;
 const scale=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(scale)return;
 [...p.links,i].forEach((k,n)=>{
  const el=document.querySelector('[data-object="'+k+'"] .pose .sprite');
  if(el?.animate)el.animate([{filter:'brightness(1)'},{filter:'brightness(1.24) drop-shadow(0 0 4px #ffd262)',translate:'0 -5%'},{filter:'brightness(1)'}],{duration:700,delay:n*220})
 });
 if(i===99&&overview){
  [...pins.children].slice(0,10).forEach((pin,n)=>pin.querySelector('span')?.animate?.([
   {filter:'brightness(1)'},{filter:'brightness(1.7) drop-shadow(0 0 10px #ffd368)',scale:'1.15'},{filter:'brightness(1)'}
  ],{duration:1050,delay:360+n*185}))
 }
}
function studio(a){
 if(!areas[a])return;
 const r=s.reno,bit=1<<a,unlocked=chapter()>=a*10;
 const rows=projects.slice(a*10,a*10+10).map((p,n)=>{
  const i=a*10+n;
  return line(canStyle(i)?'finish:'+i:'project:'+i,jobIcon(i),(i+1)+' · '+jobs[i][1],canStyle(i)?styleNames[r.looks[i]]:jobs[i][0],canStyle(i)?'Style':'View')
 }).join('');
 popup('Design Studio',roomStepper(a,'studio')+'<p>'+coin()+' '+s.coins+' · 교환권 '+r.tickets+'장 · 보유한 디자인은 무료로 전환합니다.</p>'+
  (unlocked?line('light:'+a,sprite('tools',11),'Evening','이 방을 저녁 조명으로 보기',r.lights&bit?(r.night&bit?'Day':'Night'):'15 coins'):'')+
  (chapter()>a*10?line('layouts:'+a,journalIcon(),'Layout','지금 배치와 별도 배치 한 벌 교환',r.rooms[a]?'View':'10 coins'):'')+
  (chapter()>=(a+1)*10?line('request:'+a,piece(r.orders[a]||commissions[a][0]),'Commission','선택형 고급품 전시 · 한 번만 보상',r.orders[a]?'Done':'+15'):'')+
  '<h3>Furniture</h3>'+rows+actions(btn('shop','Shop','soft'),btn('bookParts:'+a,'Projects','mainBtn')))
}
function previewStyle(i,n=s.reno.looks[i]){
 if(!canStyle(i))return;
 const r=s.reno,p=projects[i],owned=ownStyle(i,n),cost=owned?0:finishPrices[n];
 const options=styleNames.map((name,k)=>btn('swatch:'+(i*3+k),(k?styleArt(i,k):originalIcon(i))+'<b>'+name+'</b><small>'+(r.looks[i]===k?'사용 중':ownStyle(i,k)?'보유':finishPrices[k]+'코인')+'</small>','swatch'+(n===k?' chosen':''))).join('');
 const art=n?styleArt(i,n):originalIcon(i);
 popup('Style · '+(i+1),'<div class="styleHero">'+art+'</div><h3 class="center">'+jobs[i][1]+'</h3><p class="center">'+(n?p.looks[n-1]:'기존 디자인')+'</p><div class="finishes">'+options+'</div>'+
  '<p class="center">'+(cost?'영구 소유 · '+s.coins+' → '+(s.coins>=cost?(s.coins-cost)+'코인':(cost-s.coins)+'코인 부족'):'무료로 변경할 수 있습니다.')+'</p>'+
  actions(btn(editing>=0?'close':'studio:'+areaNo(i),'Back','soft'),cost&&r.tickets?btn('voucher:'+(i*3+n),'교환권 '+r.tickets+'장 중 1장','soft'):'',btn('applyStyle:'+(i*3+n),cost?cost+'코인 구매':'Apply',cost?'gold':'mainBtn'))+
  (editing<0&&i<chapter()?actions(btn('revisit:'+i,'Replay','soft'),btn('edit:'+i,'Move & Rotate','soft')):''))
}
function layouts(a){
 const old=s.reno.rooms[a];
 popup('Room Layout',roomStepperTitle(a)+'<p>'+(old?'불러오면 현재 배치와 보관한 배치를 서로 바꿉니다. 이후에 설치한 가구는 그대로 남습니다.':'10코인으로 보관 칸을 열고 지금 보이는 가구의 위치, 방향, 디자인을 기억합니다. 이후 사용은 무료입니다.')+'</p>'+
 (old?'<div class="layoutGrid">'+old.map(([x,y,angle,style],n)=>{const i=10*a+n;return '<div>'+(style?styleArt(i,style):originalIcon(i))+'<small>'+jobs[i][1]+'<br>'+x+' · '+y+' / '+angle*90+'°</small></div>'}).join('')+'</div>':'')+
 actions(btn('studio:'+a,'Back','soft'),old?btn('swapLayout:'+a,'Swap','mainBtn'):'',btn('saveLayout:'+a,old?'Overwrite':'10 coins · Save','gold')))
}
function roomStepperTitle(a){return '<h3>'+areas[a][0]+'</h3>'}
function requests(a){
 const t=s.reno.orders[a];
 popup('Commission',roomStepperTitle(a)+'<p>'+(t?'전시 완료 · '+getName(t):'아래에서 한 품목만 납품하세요. 15코인을 받고 '+(a===2?'화구':'마지막 가구')+' 옆에 전시합니다. 보유 재료 1개가 소모됩니다.')+'</p>'+
 (t?[t]:commissions[a]).map(v=>line(!t&&count(v)?'deliverOrder:'+v:'chain:'+v,piece(v),getName(v),makers[group(v)]+' · Lv. '+v%10,t?'Done':count(v)?'제출':'Find')).join('')+
 actions(btn('studio:'+a,'Back','soft'),btn('work','Board','mainBtn')))
}
function confirmBuy(kind,n,text,price=0){
 popup('Confirm','<p>'+text+'</p>'+(price?'<p>보유 '+s.coins+'코인 · '+price+'코인 사용</p>':'')+
 actions(btn('close','Cancel','soft'),btn(kind+':'+n,'Confirm','mainBtn')))
}
function payable(){
 if(typeof accounts!=='undefined'&&accounts.active()&&navigator.onLine===false){
  toast('계정 구매는 연결 후 다시 시도해 주세요.');return false
 }
 return true
}
function workshopAction(id,n){
 const r=s.reno,i=Math.floor(n/3),style=n%3;
 switch(id){
 case 'trace':
  if(project()?.links.length&&!s.pending&&!r.traced){
   r.traced=true;commitBench();chime('claim');bench()
  }break;
 case 'planner':planner();break;
 case 'protect':if(part(n))switchList('keep',n,12);break;
 case 'pin':if(sourceChapters[n]<=chapter()+1)switchList('pins',n,2);break;
 case 'method':if(chooseBuild(n)){commitBench();bench()}break;
 case 'join':
  if(joinParts()){commitBench();chime('merge');bench();toast(joinName()+' 조립 완료')}break;
 case 'detach':
  if(detachParts()){commitBench();bench()}else toast('빈칸 두 개가 필요해요.');break;
 case 'finishCraft':doTask(true);break;
 case 'studio':studio(n);break;
 case 'bookParts':bookParts(n);break;
 case 'project':guideAt(n);break;
 case 'revisit':goHome(true);if(n===99)showEstate(true);else visitArea(areaNo(n));playLinks(n);toast(projects[n].story);break;
 case 'finish':previewStyle(n);break;
 case 'swatch':previewStyle(i,style);break;
 case 'voucher':case 'applyStyle':
  if(!ownStyle(i,style)&&!payable())break;
  if(!setStyle(i,style,id==='voucher')){toast('잔액과 교환권을 확인하세요.');break}
  closeDialog();commitBench();chime('claim');if(editing<0&&i<chapter()){goHome();visitArea(areaNo(i))}
  toast(styleNames[style]+' 적용 완료');break;
 case 'light':
  if(!(r.lights&(1<<n)))confirmBuy('buyLight',n,areas[n][0]+' 저녁 조명을 영구 소유할까요?',15);
  else workshopAction('buyLight',n);break;
 case 'buyLight':
  if(!(r.lights&(1<<n))&&!payable())break;
  if(!toggleEvening(n)){toast('코인이 부족해요.');break}
  commitBench();goHome();visitArea(n);break;
 case 'layouts':layouts(n);break;
 case 'saveLayout':
  if(r.rooms[n])confirmBuy('recordLayout',n,'저장해 둔 배치를 현재 배치로 덮어쓸까요?');
  else workshopAction('recordLayout',n);break;
 case 'recordLayout':
  if(!r.rooms[n]&&!payable())break;
  if(recordLayout(n)){commitBench();layouts(n);toast('배치를 보관했어요.')}else toast('코인이 부족해요.');break;
 case 'swapLayout':
  if(swapLayout(n)){commitBench();goHome();visitArea(n);toast('두 배치를 바꿨어요.')}break;
 case 'request':requests(n);break;
 case 'deliverOrder':confirmBuy('putOrder',n,getName(n)+' 1개를 납품하면 15코인을 받습니다. 이 구역에서는 한 번만 선택할 수 있어요.');break;
 case 'putOrder':{
  const a=commissions.findIndex(row=>row.includes(n));
  if(fillOrder(a,n)){commitBench();requests(a);chime('claim');toast('전시 완료 · +15코인')}
  else toast('예약하거나 제작에 필요한 마지막 재료는 납품할 수 없어요.');break
 }
 case 'mergeAnyway':{const a=Math.floor(n/SIZE),b=n%SIZE;closeDialog();dropItem(a,b,true,true);break}
 case 'backupRiver':accounts.backupV1(true);break;
 case 'backupV1':accounts.backupV1();break;
 default:return false
 }
 return true
}

// Each copy belongs to the current project, never to the board or its inventory.
function canTrace(i){
 return !s.pending&&!s.reno.traced&&project()?.links.includes(i)&&!!s.loc[i]
}
function openReference(i){
 popup(jobs[i][1],'<div class="bigItem">'+jobIcon(i)+'</div><p>'+jobs[chapter()][1]+'에 쓸 도안을 작업대에 옮길까요? 현재 가구와 소품은 그대로 둡니다.</p>'+
 actions(btn('edit:'+i,'Move','soft'),btn('trace','한 벌 본뜨기','mainBtn')))
}
function bindAssembly(){
 const row=inner.querySelector('.combine');
 if(!row||!canJoin())return;
 const pair=[...row.querySelectorAll('.obtained')];
 if(pair.length!==2)return;
 row.classList.add('canDrag');
 for(const source of pair){
  const other=pair.find(b=>b!==source);
  let pointer=null,active=false,x,y;
  const inside=e=>{
   const b=other.getBoundingClientRect();
   return e.clientX>=b.left-8&&e.clientX<=b.right+8&&e.clientY>=b.top-6&&e.clientY<=b.bottom+6
  };
  source.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   active=false;pointer=e.pointerId;x=e.clientX;y=e.clientY;source.setPointerCapture(pointer)
  };
  source.onpointermove=e=>{
   if(pointer!==e.pointerId||!active&&Math.hypot(e.clientX-x,e.clientY-y)<7)return;
   active=true;source.classList.add('lifted');other.classList.toggle('socket',inside(e));
   source.style.transform='translate('+(e.clientX-x)+'px,'+(e.clientY-y)+'px)'
  };
  source.onpointercancel=source.onlostpointercapture=source.onpointerup=e=>{
   if(e.pointerId!==pointer)return;
   pointer=null;source.style.transform='';source.classList.remove('lifted');other.classList.remove('socket');
   if(active&&inside(e)&&e.type==='pointerup'&&row.isConnected&&dialog.open)workshopAction('join',0)
  };
  source.onclick=e=>{if(active){active=false;e.preventDefault();e.stopPropagation()}}
 }
}
function clearSpace(){
 for(let a=0;a<SIZE;a++){
  const t=s.board[a];if(!part(t)||!part(t+1)||s.reno.keep.includes(t)||needs().includes(t))continue;
  const b=s.board.findIndex((v,k)=>k!==a&&Math.abs(v)===t);
  if(b>=0)return {t,a,b}
 }
 return null
}
function assemblyScene(i){
 if(!projectAt(i))return '<div class="bigItem">'+jobIcon(i)+'</div>';
 const p=projects[i],branch=p.type==='P'?Number(!!(s.reno.paths&(1<<pathBit(i)))):0;
 const bits=[jobIcon(i,true),partBadge(i,branch),...p.links.map(k=>jobIcon(k,true))].filter(Boolean);
 const items=bits.map((art,n)=>{
  const angle=n*Math.PI*2/bits.length+Math.PI;
  return '<i style="--x:'+Math.round(117*Math.cos(angle))+'px;--y:'+Math.round(46*Math.sin(angle))+'px;--at:'+(n*90)+'ms">'+art+'</i>'
 }).join('');
 return '<div class="assemblyScene" style="--pause:'+(bits.length*90+340)+'ms">'+items+jobIcon(i)+'</div>'
}
