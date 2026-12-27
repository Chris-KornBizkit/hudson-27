"use strict";
// Each scene is a conversation, with no right answer or material cost.
const conversations=[
 ['The Spare Key',0,1,
 '마일스, 첫 출근부터 미안한데요. 정문 열쇠가 혹시 그 공구함에 있어요?',
 '아뇨. 창턱에서 세 개나 찾았죠. 어느 게 정문 거예요?',
 ['가장 반짝이는 거요.','그건 제 도시락 자물쇠 열쇠인데요. 일단 쟁반을 만들어서 하나씩 맞춰 보죠.'],
 ['세 개 다 돌려 보죠.','좋아요. 대신 열쇠 쟁반부터 만들죠. 방금 하나 더 굴러갔거든요.']],
 ['Special Delivery',3,0,
 '오늘 아침 주방에 온 편지예요. 받는 사람이 ‘현관에서 왼쪽 두 번째 문’이래요.',
 '우리가 어제 그 문을 떼어 냈는데요.',
 ['그럼 주방에서 뜯어 볼까요?','안 돼요, 테오. 문패부터 달고 우편함은 여기 두죠. 다음엔 제대로 올 거예요.'],
 ['제 냄비에 꽂아 둘까요?','그 냄비엔 수프를 부탁해요. 편지는 새 우편함으로 보내고요.']],
 ['A Muddy Trail',1,2,
 '루시아, 부츠 한 짝이 온실에서 현관까지 혼자 걸어왔던데요.',
 '한 짝은 제가 신고 있어요. 나머지는 누가 화분으로 썼나 봐요.',
 ['안에 토마토 싹이 났어요.','그럼 수확은 나중에 하고, 신발은 오늘부터 선반에 넣죠.'],
 ['오늘은 짝짝이도 멋이죠.','멋은 좋은데 발자국이 세 종류예요. 선반에 늘어놓고 주인부터 찾읍시다.']],
 ['A Table for Four',0,3,
 '테오, 점심에 네 명 자리 예약했는데 왜 한 자리밖에 없어요?',
 '나머지 세 자리는 코트 두 벌이랑 앞치마가 먼저 왔어요.',
 ['코트도 점심 먹나요?','벌써 토마토소스를 먹었죠. 다음부턴 벽에 옷걸이를 달아 주세요.'],
 ['앞치마는 주방으로 복귀!','네, 주방장님. 코트 두 벌은 입구에 고리만 달아 주시면 제가 모실게요.']],
 ['Rain Check',2,1,
 '밤에 비가 안 왔는데 현관 바닥이 왜 젖어 있죠?',
 '제가 우산에 물을 부어 봤어요. 새는지 확인하려고요.',
 ['펼치고 부으셨어요?','…다음엔 그렇게 해 보죠. 우선 받침 그릇부터 만들겠습니다.'],
 ['그 물, 수국에 주세요.','좋은 생각이에요. 우산꽂이 밑에 그릇을 빼낼 수 있게 만들죠.']],
 ['The Sunny Seat',2,3,
 '테오, 이 창가에 열한 시 십 분부터 딱 스무 분 동안 해가 들어요.',
 '어쩐지 식빵 반죽이 여기서만 잘 부풀더라고요.',
 ['오늘은 제가 앉을래요.','그럼 두 자리짜리 벤치로 하죠. 반죽은 제 무릎에 앉히고요.'],
 ['벤치에서 같이 아침 먹을까요?','좋죠. 담요는 루시아가, 갓 구운 빵은 제가 준비할게요.']],
 ['Double Shift',3,1,
 '마일스, 오늘 아침 당번이 두 명이라 달걀을 열여섯 개나 삶았어요.',
 '그런데 설거지 당번은 한 명도 안 보이는군요.',
 ['달걀 두 개에 접시 한 장 어때요?','여덟 장이면 되겠네요. 다음부터는 제가 근무표를 벽에 걸어 둘게요.'],
 ['둘 다 제가 할게요.','그럼 제가 닦죠. 누가 뭘 했는지도 일정판에 적어 둡시다.']],
 ['The Long Way In',1,0,
 '지안, 소파를 들고 문 앞에서 세 번이나 돌았어요. 아직도 바깥이에요.',
 '도면엔 문 두 짝이 다 열리게 되어 있는데요.',
 ['경첩부터 살펴볼까요?','왼쪽 문턱이 들떠 있어요. 보호대를 대고 양문을 다시 맞춰요.'],
 ['소파를 세워 볼까요?','천장에 자국이 하나 더 생기겠네요. 이번엔 문 두 짝을 다 열어 보죠.']],
 ['Mind the Steps',1,2,
 '루시아, 양손에 화분을 들고 계단을 오르시게요?',
 '사실 세 개예요. 작은 건 앞치마 주머니에 있어요.',
 ['하나는 제가 들어 드리죠.','고마워요. 남은 손으로 잡을 난간도 하나 부탁드릴게요.'],
 ['그 주머니에 흙이 새는데요.','저런. 화분은 내려놓고 난간부터 달아요. 청소는 제가 할게요.']],
 ['The First Guest',0,2,
 '첫 손님이 오려면 십 분 남았어요. 현관에서 서쪽 문까지 길을 어떻게 알려 드리죠?',
 '제가 화분을 일렬로 세울까요? 키 순서로요.',
 ['손님보다 큰 화분은 빼고요.','그럼 딱 한 개 남네요. 바닥에 긴 러너를 깔면 길이 보이겠어요.'],
 ['오늘은 바닥에 길을 깔죠.','양탄자 무늬를 서쪽 문까지 이어 볼게요. 첫 발자국은 손님 몫이에요.']],
 ['Room for One More',0,1,
 '현관 완공이에요! 그런데 첫 손님은 아직 안 오셨어요?',
 '아까부터 문 앞에 계세요. 양손에 짐이 많아서 벨을 못 누르시나 봐요.',
 ['제가 문을 열게요.','손님이 아니라 이삿짐 기사님이네요. 상자에 ‘서쪽 동 주방’이라고 쓰여 있어요.'],
 ['열쇠는 쟁반에 있죠?','정문 열쇠는 여기 있어요. 그런데 이 작은 열쇠에는 ‘서쪽 동 주방’이라고 적혀 있군요.']]
];
let scene=null;
function sceneList(){
 const unlocked=conversations.slice(0,chapter()+1);
 popup('Conversations',unlocked.map(([name,a,b],i)=>line('replay:'+i,face(a),name,cast[a]+' & '+cast[b],i===10?'Finale':'Ch. '+(i+1))).join('')+actions(btn('album','Journal','soft')))
}
function showScene(i,returnTo){
 if(!Number.isInteger(i)||i<0||i>chapter()||!conversations[i])return;
 scene={i,returnTo,turn:0,choice:null};
 drawScene()
}
function introduction(){
 if(!s.step&&!s.stamp&&!s.merges&&!dialog.open&&!game.inert)showScene(0,'foyer')
}
function drawScene(){
 const {i,turn,choice,returnTo}=scene;
 const [title,a,b,opening,reply,option1,option2]=conversations[i];
 const side=turn===0?0:1, speaker=side?b:a;
 const text=turn===0?opening:turn===1?reply:choice[1];
 const progress=[0,1,2].map(k=>'<i class="'+(k<=turn?'lit':'')+'"></i>').join('');
 const portrait=(id,n)=>'<i aria-hidden="true" class="actor side'+n+' actor'+id+(side===n?' speaking':'')+'"></i>';
 const control=turn===1?'<div class="answers"><small>Reply as '+cast[a]+'</small>'+[option1,option2].map((opt,k)=>btn('reply:'+k,opt[0]+svg('right'),'answer')).join('')+'</div>':
  actions(turn===0?btn('sceneExit','Skip','soft'):'',btn(turn===2?'sceneExit':'sceneNext',turn===0?'Next':returnTo==='board'?'Merge':returnTo==='archive'?'Stories':'Foyer','mainBtn'));
 inner.innerHTML='<section class="story"><div class="storyArt">'+portrait(a,0)+portrait(b,1)+
  '<div class="sceneTag"><small>'+(i===10?'Finale':'Chapter '+(i+1))+'</small><h2 id="modalTitle">'+title+'</h2></div>'+
  btn('sceneExit',svg('close'),'round close','Skip')+'</div><div class="sceneBody"><div class="sceneHead"><b>'+cast[speaker]+'</b><span>'+progress+'</span></div>'+
  (turn===2?'<div class="quoted">'+cast[a]+' · '+choice[0]+'</div>':'')+'<p lang="ko" aria-live="polite">'+text+'</p>'+control+'</div></section>';
 if(!dialog.open)dialog.showModal();
 inner.querySelector(turn===1?'.answer':'.mainBtn').focus({preventScroll:true})
}
function sceneAction(id,n){
 if(!scene||!dialog.open||!inner.querySelector('.story'))return;
 if(id==='sceneNext'&&scene.turn===0){scene.turn=1;drawScene()}
 else if(id==='reply'&&scene.turn===1&&(n===0||n===1)){
  scene.choice=conversations[scene.i].slice(-2)[n];scene.turn=2;drawScene()
 }else if(id==='sceneExit'){
  const {i,returnTo}=scene;scene=null;closeDialog();
  if(returnTo==='archive')sceneList();
  else if(returnTo==='board')goWork();
  else if(i===0&&!s.stamp)save()
 }
}
