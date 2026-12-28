"use strict";
// Positions are in the master painting. The playable foyer retains its own
// 1024 × 1536 placement grid so every previous save has exactly the same anchors.
const house={size:1254,left:431.5,top:639,scale:.384,focus:[628,883]};
const areas=[
 ['Foyer & Hall','Foyer',628,893,'가구를 하나씩 만들고 원하는 자리에 놓아 보세요.'],
 ['Library & Salon','Library',248,910,'독서 소파와 사다리를 들이고 이웃들과 레코드 감상회를 여는 곳이에요.'],
  ['Kitchen & Dining','Kitchen',1000,910,'체크무늬 바닥을 따라 조리대에서 식탁까지 이어집니다.'],
  ['Private Rooms','Bedrooms',302,670,'푸른 벽 너머로 침실과 아침 햇살이 드는 복도가 이어집니다.'],
  ['Attic Workshop','Workshop',949,678,'목조 들보 아래에 재봉기와 목공 선반을 놓을 자리예요.'],
  ['Glasshouse','Glasshouse',969,409,'유리 천장 아래에서 씨앗을 틔우고 화단을 키웁니다.'],
  ['Riverside Garden','Garden',629,124,'분수를 따라 강변 전망 데크와 장미 퍼걸러가 이어집니다.'],
  ['Pool & Bathhouse','Pool',1093,485,'타일 수영장 옆으로 사우나와 휴식 공간이 이어집니다.'],
  ['Arts & West Tower','West Tower',219,411,'닫힌 무대의 막 너머에서 연주회가 열릴 예정이에요.'],
  ['Grand Hall & Roof','Grand Hall',621,424,'대계단에서 샹들리에가 빛나는 연회장과 옥상 정원으로 올라갑니다.'],
  ['River Landing','Landing',627,-327,'정원 계단에서 배로 본관 현관까지. 105장 이후에는 배나 부두를 눌러 두 나루를 오갈 수 있어요.']
];
const master=$('world'),pins=$('districts'),tour=$('tour'),manor=$('manor');
const lockIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4" y="11" width="16" height="11" rx="3" fill="currentColor" stroke="none"/><path stroke="#343433" d="M12 15v4"/></svg>';
const rangeFor=i=>'Ch. '+(i*10+1)+'–'+((i+1)*10);
let zoom=1,worldScale=1,sf=1,baseX=0,baseY=0,viewX=0,viewY=0;
let [centerX,centerY]=house.focus, region=0,manual=false,lastTour='',paintId=0,moveId=0;
function fit(w,h){
 const theatre=overview&&look;
 const width=w*.94, height=h*(theatre ? .91:.59);
 const normal=Math.min(w*.705/393,h*.44/330);
 const fitScale=Math.min(width/house.size,height/(house.size-riverTop));
 return {normal,min:fitScale/normal,x:w/2,y:h*(theatre ? .5:.46)}
}
function resetScene(area=workArea()){
 stopMapMotion();manual=false;
 [centerX,centerY]=area?area===1?[250,895]:areas[area].slice(2,4):house.focus;region=area;
 zoom=editing>=20?Math.max(roomData(editing)[0][2],1.53):editing>=0?1.34:area>=2?newWings[area-2][0][2]:area?1.16:1;
 if(editing>=100&&draft)[centerX,centerY]=[draft[0],draft[1]+riverTop];
 else if(editing>=20&&draft)[centerX,centerY]=draft;
 else if(area===10){
  [centerX,centerY]=landingFocus();
  if(editing<0&&chapter()===105&&flash===104&&!atHouse)centerY=-127
 }
 else if(area===6)[centerX,centerY]=gardenFocus();overview=false;positionScene()
}
function stopMapMotion(){
 cancelAnimationFrame(moveId);moveId=0;stopCrossing()
}
function glideTo(x,y,z,area,duration=360){
 stopMapMotion();
 const start=[centerX,centerY,zoom],t0=performance.now();
 region=area;manual=false;
 const run=t=>{
  const u=s.motion?clamp((t-t0)/duration,0,1):1,k=u*u*(3-2*u);
  centerX=start[0]+(x-start[0])*k;centerY=start[1]+(y-start[1])*k;zoom=start[2]+(z-start[2])*k;
  positionScene();
  if(u<1)moveId=requestAnimationFrame(run);else moveId=0
 };
 moveId=requestAnimationFrame(run)
}
function showEstate(open){
 if(editing>=0)return;
 if(!open){visitArea(workArea());return}
 const {min}=fit(viewport.clientWidth,viewport.clientHeight);
 overview=true;look=false;game.classList.remove('view');
 glideTo(627,estateMiddle,min,region);renderMap()
}
function visitArea(i){
 if(!areas[i]||editing>=0)return;
 closeDialog();overview=false;look=false;
 setPage('map');
 const [, ,x,y]=areas[i];const point=i===10?landingFocus():i===6?gardenFocus():i?[x,y]:house.focus;
 glideTo(point[0],point[1],newWings[i-2]?.[0][2]??(i?1.12:1),i);
 renderMap()
}
function exploreArea(i){
 if(overview){
  if(i===region)visitArea(i);else{region=i;positionScene()}
 }else visitArea(i)
}
function positionScene(){
 const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
 const box=fit(w,h);
 if(overview&&!moveId){zoom=box.min;centerY=estateMiddle;centerX=627}
 zoom=clamp(zoom,editing>=0?1:box.min,3.75);
 worldScale=zoom*box.normal;
 const edgeX=Math.min(627,zoom>1?92:box.x/worldScale), edgeY=Math.min(627,zoom>1?95:h*.257/worldScale);
 // Scale from the complete two-house view without shifting the pinch midpoint.
 const half=(house.size-riverTop)/2;
 const drift=half-Math.min(half,zoom>1?edgeY:box.min*half/zoom);
 centerY=clamp(centerY,estateMiddle-drift,estateMiddle+drift);
 centerX=clamp(centerX,edgeX,1254-edgeX);
 if(editing>=20){
  const [x1,x2,y1,y2]=roomData(editing)[1];
  centerX=clamp(centerX,x1-70,x2+70);const offset=editing>=100?riverTop:0;
  centerY=clamp(centerY,y1-85+offset,y2+60+offset)
 }else if(editing>=0){
  centerX=editing>=10?clamp(centerX,99,415):clamp(centerX,454,805);
  centerY=clamp(centerY,714,1065)
 }
 viewX=box.x-centerX*worldScale;viewY=box.y-centerY*worldScale;
 baseX=viewX+house.left*worldScale;baseY=viewY+house.top*worldScale;sf=worldScale*house.scale;
 master.style.transform='translate3d('+viewX+'px,'+viewY+'px,0) scale('+worldScale+')';
 const focus=zoom<.73&&!overview&&editing<0;
 const side=overview||focus;
 const spotSize=clamp(w*.12,44,63)/sf;
 wingLayer.style.setProperty('--libraryHit',spotSize*house.scale+'px');wingWeather();
 library.style.setProperty('--libraryHit',spotSize*house.scale+'px');
 $('buildSpot').style.setProperty('--hit',spotSize+'px');
 if(manual&&!overview&&editing<0&&!moveId&&!side){
  let next=region,dist=Infinity;
  for(let i=0;i<areas.length;i++){
   const a=areas[i],d=i===10&&centerY<0?0:(a[2]-centerX)**2+((a[3]-centerY)*1.17)**2;
   if(d<dist){dist=d;next=i}
  }
  region=next
 }
 manor.classList.toggle("evening",!overview&&!!(s.reno.night&(1<<region)));
 const touring=editing<0&&(overview||focus||region!==workArea());
 manor.classList.toggle('touring',touring);manor.classList.toggle('atlas',overview);
 manor.classList.toggle('smallScale',side);
 manor.classList.toggle('placing',editing>=0);
 if(!look&&editing<0)paintPins(w,h,side);
 if(touring)updateTour();
 const show=!(overview||side||baseX>w||baseX+sf*1024<0||baseY+sf*1350<0||baseY+sf*180>h);
 library.classList.toggle('paused',!s.motion||overview||document.hidden||game.inert||dialog.open||viewX+432*worldScale<0||viewY+1040*worldScale<0);
 if(show!==showFoyerFX){showFoyerFX=show;weather()}
}
let showFoyerFX=true;
function paintSoon(){
 if(!paintId)paintId=requestAnimationFrame(()=>{paintId=0;positionScene()})
}
function magnify(target,cx,cy,dx=0,dy=0){
 const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
 stopMapMotion();manual=true;
 const b=fit(w,h),n=clamp(target,editing>=0?1:b.min,3.75);
 const prev=b.normal*zoom,next=b.normal*n;
 cx??=b.x;cy??=b.y;
 centerX+=(cx-dx-b.x)/prev-(cx-b.x)/next;
 centerY+=(cy-dy-b.y)/prev-(cy-b.y)/next;
 zoom=n;
 if(overview&&zoom>b.min+.002){overview=false;renderMap()}
 paintSoon()
}


// The pins live in screen space, keeping touch targets usable at every scale.
function setupEstate(){
 pins.innerHTML=areas.map(([title,short],i)=>
  '<button class="areaPin" data-area="'+i+'" aria-label="'+title+' · '+rangeFor(i)+'"><span>'+(i?lockIcon:svg('check'))+'<b>'+String(i+1).padStart(2,'0')+'</b><em>'+short+'</em></span></button>'
 ).join('');
 pins.addEventListener('click',e=>{
  const button=e.target.closest('[data-area]');
  if(button&&e.detail===0)exploreArea(Number(button.dataset.area))
 })
}
function paintPins(w,h,compact){
 const homeView=!overview&&!compact&&region===0&&zoom<1.3;
 for(let i=0;i<areas.length;i++){
  const pin=pins.children[i],a=areas[i];
  let x=viewX+a[2]*worldScale, y=viewY+a[3]*worldScale;
  // Separate closely spaced pins at the smallest overview scale.
  if(compact&&worldScale<.24){
   if(i===5)x-=17;
   if(i===7)x+=14;
   if(i===10)y-=18;
  }
  if(pin.dataset.open!==String(openArea(i))){
   pin.dataset.open=String(openArea(i));
   pin.querySelector('svg').outerHTML=openArea(i)?svg('check'):lockIcon
  }
  const edge=(homeView&&(i===1||i===2)||!overview&&!compact&&region===1&&i===0&&zoom<1.42)&&(x<45||x>w-45);
  if(edge){x=i===1?27:w-27;y=h*.49}
  const visible=overview||edge||(
   x>18&&x<w-18&&y>Math.min(115,h*.18)&&y<h*.75&&
   (compact||region!==i)&&(compact||!homeView||i===1||i===2)&&
   (compact||x>55&&x<w-55)
  );
  pin.hidden=!visible;
  if(!visible)continue;
  const cls='areaPin'+(edge?' edge '+(i===1?'west':'east'):'')+(i===region?' target':'')+(i===workArea()?' activeRoom':'');
  if(pin.className!==cls)pin.className=cls;
  pin.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-50%)'
 }
}
function updateTour(){
 const stamp=[region,overview,chapter(),s.pending].join(':');
 if(lastTour===stamp)return;
 lastTour=stamp;
 const built=Math.max(0,Math.min(10,chapter()-region*10)),playable=openArea(region);
 const a=areas[region],prev=(region+areas.length-1)%areas.length,next=(region+1)%areas.length;
 tour.innerHTML='<div class="location">'+(overview?'Estate &nbsp; · &nbsp; '+chapter()+' / '+jobs.length:(region===10?'Main House':'Staff Quarters')+' &nbsp; · &nbsp; '+String(region+1).padStart(2,'0')+' / '+areaCount)+'</div>'+
 '<section class="wood areaCard"><div class="tourHead">'+btn('zone:'+prev,svg('left'),'round','Previous area')+
 '<div><small>'+(!playable?lockIcon+' Preview':'<i></i> '+built+'/10 complete')+' &nbsp; · &nbsp; '+rangeFor(region)+'</small><h2>'+a[0]+'</h2></div>'+
 btn('zone:'+next,svg('right'),'round','Next area')+'</div><p>'+a[4]+'</p>'+
 '<div class="tourButtons">'+btn('areaIndex','Chapters','soft')+
 (overview&&region!==workArea()?btn('visit:'+region,'Explore','gold'):'')+btn('visit:'+workArea(),activeName(),'mainBtn')+'</div></section>'
}
function chapterIndex(){
 const rows=areas.map(([name],i)=>{
  const items=milestones[i].map((text,k)=>{
   const index=i*10+k,part=index<chapter()?'built':index===chapter()&&index<jobs.length?'current':'';
   return '<li class="'+part+'"><span>'+String(index+1).padStart(2,'0')+'</span><b>'+(jobs[index]?.[1]||text)+'</b>'+(part==='built'?svg('check'):part==='current'?'Now':'')+'</li>'
  }).join('');
  return '<details '+(region===i?'open':'')+'><summary><small>'+rangeFor(i)+'</small><b>'+name+'</b>'+(!openArea(i)?lockIcon:Math.min(10,chapter()-10*i)+'/10')+'</summary>'+
  '<ol>'+items+'</ol>'+btn('visit:'+i,i?'Explore Area':'View Foyer','soft')+'</details>'
 }).join('');
 popup('Estate Chapters','<div id="chapters">'+btn('panorama','<span>Estate Preview '+svg('zoom')+'</span>','vision')+
 '<p>생활관 1–100장 · 본관 나루 101–110장. 두 손가락으로 지도를 줄이거나 강 쪽으로 밀어 보세요.</p>'+rows+'</div>'+actions(btn('close','Back to Map','mainBtn')));
 const current=inner.querySelector('details[open]');
 if(region)inner.querySelector('.dialogbody').scrollTop=current.offsetTop-inner.querySelector('.dialogbody').offsetTop
}
function panorama(){
 popup('Estate Preview','<img class="riverVision" src="assets/river-vision.webp" alt="생활관과 본관을 연결한 완공 예상도"><p>두 건물의 완공 예상도입니다. 현재는 본관 출입 데스크까지 만들 수 있어요.</p>'+actions(btn('areaIndex','Chapters','soft'),btn('close','Map','mainBtn')));
 const box=inner.querySelector('.panorama');
 box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;
}

// Planned furnishings, in order from the original Hudson Row chapter plan.
const milestones=[
 ["두 단 현관장","참나무 우편함","인출식 신발 선반","접이식 옷걸이판","격자 우산꽂이","창가 벤치","가족 일정판","쌍여닫이 중문","곡선 난간","홀 바닥 러너"],
 ["구부린 잡지꽂이","회전 사전대","낮은 독서 소파","덮개식 필기 책상","불티막이 철망","긴 팔 독서등","벨트식 턴테이블","호두나무 스피커","미닫이 도서 사다리","이동식 서가 벽"],
 ["접이식 빵 도마","매일 쓰는 찬장","무쇠 조리 화구","채소 손질대","서랍식 냉장고","구리 차 주전자","보온 배식창","양면 주방 섬","확장형 가족 식탁","계단 밑 식기장"],
 ["이중 차광막","벽걸이 세면대","침구 보관함","서랍형 침대","방음 덧창","발 달린 욕조","손잡이 빨래 슈트","양면 칸막이 옷장","접이식 게스트 베드","접이식 다락 계단"],
 ["바늘 정리함","길이 조절 재단대","기울임 제도판","발판 재봉기","회전 공구 벽","회전식 도장대","평면도 보관대","회전 목공 선반","완충 운반 카트","다락 화물 승강기"],
 ["씨앗 발아장","파종 선반","주방 허브 정원","안개 분무대","사막 유리 정원","저수 벤치","통풍 천창","덩굴 아치","이동식 과수 화단","둥근 유리 지붕"],
 ["둥근 디딤길","낮은 새 목욕대","강변 꽃 담장","석조 분수대","야외 보드 코트","돌출 전망 데크","장미 퍼걸러","정원 지름문","빗물 개울","하부 테라스 계단"],
 ["환기 수납 벽","전신 세정 부스","자동 여과기","계단형 물놀이장","온열 수건장","건식 한증막","개인 연습 레인","허드슨 수중 벽화","온돌 휴식 평상","서탑 유리 승강기"],
 ["테이블 메트로놈","북향 이젤","서랍형 작품 진열함","반원형 하프","실내악 단상","핀 스폿 장치","월넛 그랜드 피아노","양면 무대 장막","나선 초상 갤러리","공중 회랑"],
 ["조각 난간벽","대형 참나무 정문","층층 벽돌 박공","구리 지붕 배수로","계단 샹들리에","석고 열주 아치","허드슨 옥상 정원","녹청 전망탑","이동식 연회 뷔페","27번지 준공 문장"],
 jobs.slice(100).map(j=>j[1])
];
