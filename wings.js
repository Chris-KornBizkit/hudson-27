"use strict";
const newWings=[
 [[1000,910,1.4],[875,1128,848,1000],"M824 805L996 720 1222 815 1203 901 1108 968 977 1040 824 954Z",[[898,922,46,0],[936,865,68,0],[1037,869,72,1],[1085,909,50,1],[1160,878,78,1],[1021,975,47,1],[887,889,56,0],[980,913,65,1],[950,963,84,0],[983,844,75,0]],"--v--vlg--"],
 [[302,670,1.22],[125,480,630,736],"M30 610L270 522 367 558 427 582 489 577 549 605 544 715 400 780 262 717 90 774 64 732Z",[[190,629,86,0],[114,675,68,0],[280,654,49,1],[213,705,93,0],[368,643,86,1],[152,712,65,0],[471,670,60,1],[422,662,80,1],[326,714,74,1],[386,724,68,0]],"s--z-v--z-"],
 [[949,678,1.32],[775,1112,638,751],"M704 603L858 562 974 554 1053 578 1140 637 1184 708 1176 754 1138 781 998 719 862 777 707 719Z",[[815,714,40,0],[889,735,64,0],[952,692,58,0],[886,679,61,0],[1074,653,80,1],[1012,705,51,1],[809,677,57,0],[1087,715,73,1],[939,715,50,0],[1009,624,86,1]],"---m-g-m-l"],
 [[969,409,1.75],[892,1035,371,488],"M852 291L968 177 1076 259 1088 382 1033 516 950 519 852 435Z",[[920,435,38,0],[892,405,54,0],[967,445,49,0],[1009,403,43,1],[935,468,37,0],[1009,472,49,1],[1019,299,60,1],[947,391,59,0],[1040,372,58,1],[952,261,102,0]],"--srg-wssg"],
 [[629,124,1.23],[313,953,75,184],"M0 0H1254V291L1087 276 969 175 853 268 823 206 406 206 350 250 166 179 0 279Z",[[553,159,65,0],[436,137,49,0],[358,162,89,0],[629,114,97,0],[773,154,70,1],[522,78,79,0],[883,111,96,1],[726,86,65,1],[803,109,63,0],[702,167,67,0]],"-rsr--s-r-"],
 [[1093,485,1.44],[1081,1225,351,607],"M1088 286L1196 274 1254 382 1254 612 1141 660 1032 511 1088 382Z",[[1099,360,45,0],[1182,357,55,1],[1201,467,40,1],[1157,579,71,0],[1220,514,43,1],[1108,559,61,0],[1146,465,65,0],[1136,319,66,0],[1211,571,60,1],[1085,444,69,0]],"-rgwvvrgvl"],
 [[219,411,1.32],[90,334,343,526],"M20 204L150 169 397 276 388 490 294 523 84 590 23 521Z",[[185,436,35,0],[117,428,59,0],[151,498,63,0],[234,385,58,0],[276,412,82,1],[341,400,43,1],[244,469,98,1],[277,328,119,1],[90,367,83,0],[172,330,82,0]],"m--n-lnsgg"],
 [[621,424,1.07],[413,814,285,555],"M385 200H853V589H385Z",[[477,484,104,0],[624,375,95,0],[474,218,89,0],[753,208,84,1],[611,277,110,0],[465,397,102,0],[696,329,77,1],[815,192,91,1],[734,510,103,1],[623,492,135,0]],"gg--lgsslg"],
 [[627,-225,1.05],[340,914,745,1214],"",[[545,1173,78,0],[789,1166,72,1],[624,1174,110,0],[438,1161,105,0],[703,1125,84,1],[456,830,90,0],[820,873,99,0],[745,790,131,0],[627,738,121,0],[594,850,122,0]],"g----vls-g"]
];
const events=[
 ["Brunch Service","브런치 리허설","식탁 끝에 손님 한 분이 더 오셨어요. 뭘 먼저 내볼까요?","따뜻한 빵부터.","접이식 도마를 펼쳤어요. 끝 조각은 제 몫이죠?","주전자부터 돌려요.","서재에서 찻잔 소리를 듣고 두 사람이 더 왔어요.","이제 아침 조가 쉬러 갈 위층을 손볼 차례예요."],
 ["Sleep In","늦잠 보장","야간조가 잠들었어요. 어디서 옷을 갈아입을까요?","옷장 뒤가 좋죠.","칸막이 하나로 불 켤 공간이 생겼어요.","욕실을 쓰죠.","새 수전 덕에 찬물 세례도 끝났어요.","다락 계단을 내려 보니 낡은 재봉틀과 도면이 있어요."],
 ["Open Workshop","공방 공개일","첫 승강기에 뭘 실을까요?","파종함을 실어요.","문이 손가락 하나 차이로 닫혔어요.","밀린 수선품부터요.","수건 더미 사이에서 씨앗 봉투를 찾았어요.","승강기 맞은편 온실에 볕이 들기 시작했어요."],
 ["First Harvest","첫 수확","온실에서 오렌지 세 알이 열렸어요. 어떻게 나눌까요?","브런치 주스로 짜요.","유리잔 세 개는 충분하겠어요.","껍질로 잼을 만들죠.","빵 도마 옆에 올려둘게요.","정원으로 이어지는 배수관을 따라가 보죠."],
 ["Water Test","물길 시운전","분수 물이 계단 아래로 흘러요. 물길을 어디로 돌리죠?","개울로 보내요.","새 한 마리가 날아와 발을 담그네요.","꽃밭에 대요.","장미 밑동까지 흙이 젖었어요.","하부 테라스에서 수영장 입구를 찾았어요."],
 ["First Swim","첫 입수","물이 다 찼어요. 오늘 첫 기록을 누가 세울까요?","마일스가 먼저요.","수건을 챙기러 간 사이 벌써 한 바퀴 돌았네요.","같이 들어가요.","첫 기록은 물장구 대회로 남기죠.","유리 승강기 위로 무대가 보이네요. 서탑에 가 봐요."],
 ["Chamber Concert","작은 공연","막 뒤에서 신호가 왔어요. 첫 곡은 뭐로 할까요?","하프 독주요.","객석에서 숨소리까지 들려요.","피아노 연탄곡이요.","둘이 한 의자를 쓰려니 자꾸 웃음이 나네요.","마지막 음이 그레이트 홀까지 퍼졌어요. 이제 다리를 건너요."],
 ["Housewarming","집들이 사진","열쇠 쟁반 하나로 시작해서 방 열 곳을 채웠어요. 단체 사진은 어디서 찍죠?","문장 앞에 모여요.","타이머 켰어요. 제 자리는 비워 뒀죠?","정원 분수 앞이요.","물줄기가 솟을 때 다 같이 뛰어요. 하나, 둘, 셋!","27번지 생활관 준공. 새 의뢰는 강 건너 본관의 닫힌 문에서 시작합니다."],
 ["First Crossing","첫 손님 체크인","배에서 내린 손님이 다시 표를 내미네요. 무슨 일일까요?","가방을 잊으셨나요?","모자 상자에 고양이가 들었어요. 수레를 조심히 밀어야겠어요.","벌써 돌아가시게요?","생활관 식당의 사과 파이가 생각나신대요. 막배 자리를 비워 뒀어요.","본관 데스크에 두 집의 열쇠가 걸렸어요. 배를 눌러 정원과 본관을 오가거나 지도를 줄여 함께 감상하세요."]
];

// All placements use the same coordinates as the base estate illustration.
const roomData=i=>newWings[roomOf(i)-2];
const openArea=a=>a*10<jobs.length&&a*10<=chapter();
const activeName=()=>areas[workArea()][1];
const roomProgress=()=>activeName()+' '+(chapter()-10*workArea());
const latestEvent=()=>events[events.length-1];
const wingLayer=$('wings');
function gardenFocus(){
 const active=!complete()&&workArea()===6&&chapter()>=60;
 return [active?clamp(plan[chapter()][0],480,770):629,229]
}
// Project the timber walkways over the waterline, leaving the lap channel open.
function poolDeck(){
 return '<svg class="poolDeck" viewBox="0 0 1254 1254" aria-hidden="true"><defs>'+
  '<pattern id="planks" patternUnits="userSpaceOnUse" width="36" height="9"><path fill="#c79b67" d="M0 0H36V9H0Z"/><path stroke="#80512e" stroke-width="1.3" d="M0 0H36M0 0V9"/><path stroke="#ffe1ae" stroke-width=".65" d="M0 1H36M7 5h19"/></pattern></defs>'+
  '<path fill="#633c24" transform="translate(0 4)" d="M1072 433L1093 370H1195L1251 584 1226 629 1135 635 1087 580Z"/>'+
  '<path fill="#338a96" d="M1105 390H1159L1202 556H1123Z"/>'+
  '<path fill="url(#planks)" fill-rule="evenodd" stroke="#ffe2ab" stroke-width="2" d="M1072 433L1093 370H1195L1251 584 1226 629 1135 635 1087 580Z M1105 390H1159L1202 556H1123Z"/>'+
  '<path fill="none" stroke="#b5f5f2" stroke-width="1.5" d="M1108 393H1157L1198 553H1126Z"/>'+
  '<path class="wake" stroke="#c7fffa" stroke-width="2" stroke-dasharray="11 20 4 7" fill="none" d="M1112 408h43m-36 34h44m-46 47h56m-49 39h66"/></svg>'
}
function clampWing(i,x,y){
 const [,bounds,,slots]=roomData(i);
 const [left,right,top,bottom]=bounds,[ox,oy,w]=slots[i%10];
 const half=.25*w;
 if(i>=100){
  const [dx,dy]=[[66,25],[90,24],[86,24],[67,19],[84,16],[97,62],[120,42],[82,35],[16,16],[99,39]][i-100];
  return [Math.round(clamp(x,ox-dx,ox+dx)),Math.round(clamp(y,oy-dy,oy+dy))]
 }
 // Architectural pieces stay near their mounting points.
 if(roomOf(i)===7){
  if(i===76)return [Math.round(clamp(x,1136,1157)),Math.round(clamp(y,459,481))];
  const edge=i===73||i===77?24:12;
  return [Math.round(clamp(x,ox-edge,ox+edge)),Math.round(clamp(y,oy-16,oy+16))]
 }
 const fixed=[30,31,34,36,39,44,49,56,59,67,69,70,77,79,87,88,89,90,91,92,93,94,95,97].includes(i);
 if(fixed)return [Math.round(clamp(x,ox-w*.44,ox+w*.44)),Math.round(clamp(y,oy-w*.3,oy+w*.3))];
 x=clamp(x,Math.min(left+half,ox),Math.max(right-half,ox));
 const side=Math.max(-1,Math.min(1,(x-left)/(right-left)*2-1));
 const rise=[56,53,52,32,5,0,32,0][roomOf(i)-2]*Math.abs(side);
 return [Math.round(x),Math.round(clamp(y,Math.min(top+rise*.5,oy),Math.max(bottom-rise,oy)))]
}
function drawWings(){
 let paths='',markup='';
 for(let r=0;r<newWings.length&&openArea(r+2);r++){
  const [,,path,slots,effects]=newWings[r],start=(r+2)*10;
  if(path)paths+='<path d="'+path+'"/>';
  let html=r===5?poolDeck():r===7&&chapter()>=100?hallLights():'';
  for(let j=0;j<10;j++){
   const i=start+j, [ox,oy,w]=slots[j],pos=i===editing?draft:s.loc[i];
   if(!pos){
    if(i===chapter()&&editing<0&&!look){
     const lit=ready()||s.pending;
     html+=btn('task',lit?svg('check'):sprite('nails',5),'spot '+(lit?'ready':''),jobs[i][1]+' · Task').replace('<button','<button style="left:'+ox+'px;top:'+oy+'px"')
    }
    continue
   }
   const [x,y]=pos,dir=facing(i),frame=dir>=2?10+rearFrames[r].indexOf(10+j):j;
   const effect=effects[j],z=i===editing?2800:Math.round(y+w*.33);
   const transform='scaleX('+(dir%2?-1:1)+')'+(r===8?'':' skewY(-6deg)');
   html+='<div class="obj libItem'+(i===editing?' focus':'')+(flash===i?' installed':'')+'" data-object="'+i+'" data-side="'+dir+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;z-index:'+z+'">'+
    (i===editing?'<i class="turnBase"><i style="transform:rotate('+(45+90*dir)+'deg)"></i></i>':'')+
    '<div class="pose" style="transform:'+transform+'">'+(r===8?jobIcon(i):styled(i,dir>=2,(i===76?'<i class="laneRope"></i>':sprite(chaptersArt[r],frame))))+linkedAccent(i,dir>=2)+'</div>'+
    (effect==='-'?'':'<i class="wingFx fx'+effect+'">'+({n:'♫',z:'z',s:'❧',g:'✦'}[effect]||'')+'</i>')+'</div>'
  }
  markup+='<div class="roomGroup" data-wing="'+r+'">'+html+'</div>'
 }
 if($('renovated').dataset.paths!==paths){$('renovated').innerHTML=paths;$('renovated').dataset.paths=paths}
 $('shade').style.opacity=openArea(9)?0:1;
 if(wingLayer.cache!==markup||editing>=20){wingLayer.innerHTML=markup;wingLayer.cache=markup}
 wingWeather()
}
function wingWeather(){
 const w=viewport.clientWidth,h=viewport.clientHeight;
 const stop=!s.motion||overview||document.hidden||game.inert||dialog.open||!w||zoom<.73;
 updateRiver(w,h,stop);
 for(const group of wingLayer.children){
  const [x,y]=newWings[group.dataset.wing][0];
  const dx=Math.abs(viewX+x*worldScale-w/2),dy=Math.abs(viewY+y*worldScale-h/2);
  group.classList.toggle('paused',stop||dx>w/2+worldScale*170||dy>h/2+worldScale*130);
  group.hidden=!!w&&!overview&&(dx>w/2+worldScale*410||dy>h/2+worldScale*285)
 }
}
function roomParty(r){
 const ev=events[r],end=(r+3)*10;
 if(!ev||chapter()<end)return;
 const next=end<jobs.length,finale=end===jobs.length;
 popup(ev[0],'<div class="center"><div class="bigItem">'+(r===8?riverSprite('cargo',15):sprite(chaptersArt[r]+'kit',34))+'</div><h3>'+ev[1]+' · '+end+' / '+jobs.length+'</h3></div><p>'+ev[7]+'</p>'+
  actions(btn('visit:'+(r+2),areas[r+2][1],'soft'),next?btn('nextRoom:'+end,'Ch. '+(end+1)+' · '+areas[r+3][1],'mainBtn'):btn('wholeEstate',finale?'House Tour':'Estate','mainBtn'))+
  (end===100?actions(btn('firstTicket','첫 배표','gold')):'')+
  actions(btn('album','Journal','soft'),btn('work',next?'Merge':'Free Play','soft')))
}
function kitMenu(){
 const choices=[];
 for(let a=1;a<=workArea();a++){
  const start=5+(a-1)*4,needed=needs().filter(t=>!s.pending&&!count(t)&&group(t)>=start&&group(t)<start+4);
  choices.push(line('kit:'+a,piece(start+100),areas[a][0],family.slice(start,start+4).join(' · '),needed.length?'Needed':stationPage===a?'Active':'Select',stationPage===a?'sel':''))
 }
 popup('Tool Kits',choices.join('')+actions(btn('work','Board','soft')))
}
// Two swags of warm bulbs span the completed hall. The whole layer is inert.
function hallLights(){
 let rows='';
 for(const [x,y,width] of [[406,328,202],[614,328,169]]){
  rows+='<path d="M'+x+' '+y+'q'+width/2+' 62 '+width+' 0" stroke="#704523" stroke-width="2" fill="none"/>';
  for(let j=0;j<=10;j++){
   const t=j/10,px=x+width*t,py=y+124*t*(1-t);
   rows+='<g transform="translate('+px+' '+py+')"><path d="M-1 -1H1V5H-1" fill="#8a5a23"/>'+
    (j%2?'<path d="M-6 0H6L0 14Z" fill="'+(j%4===1?'#922738':'#196060')+'" stroke="#ecc77f"/>':'<circle class="festoon" cx="0" cy="7" r="4" fill="#fff4b4" stroke="#d9a342"/>')+'</g>'
  }
 }
 return '<svg class="hallLights" viewBox="0 0 1254 1254" aria-hidden="true">'+rows+'</svg>'
}
