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
 ['The Sunday Room',0,1,
 '현관까지 배달된 상자에 ‘서쪽 동 주방’이라고 적혀 있네요. 왜 잡지만 가득하죠?',
 '그 방은 지난달까지 식사 준비실이었어요. 일요일부터 동네 독서 모임이 여기서 열린대요.',
 ['창가에 잡지꽂이부터 놓죠.','가죽 공구와 제본기를 보드 위에 뒀어요. 첫 손님 오기 전에 정리하죠.'],
 ['상자 안 구독 신청서도 봤어요?','아홉 명이 각각 다른 잡지를 신청했네요. 펼쳐서 꽂아 두면 찾기 쉽겠어요.']],
 ['A Word in Dispute',3,2,
 '모임 첫날부터 ‘브런치’가 아침인지 점심인지 싸우고 있어요.',
 '사전이 돌아가면서 한쪽씩 읽으면 오늘 중엔 결론이 나겠죠.',
 ['받침 아래에 축을 달게요.','축 끝에 고리를 달면 한 손으로도 돌릴 수 있겠어요.'],
 ['음식은 일단 내올까요?','점심이 되기 전에요. 그동안 저는 책등에 라벨을 붙일게요.']],
 ['Reserved for Two',1,0,
 '창가를 예약한 사람이 둘이에요. 하나는 지안, 다른 하나는 고양이 발도장.',
 '쿠션이 두 개면 해결되죠. 책을 덮어도 쪽수를 기억할 물건도 필요해요.',
 ['가죽 끈을 잘라 둘게요.','끝을 꿰매면 책갈피가 되겠네요. 남은 가죽은 소파에 쓰죠.'],
 ['누가 창문 쪽이죠?','벌써 햇볕 드는 쪽을 차지했어요. 저는 팔걸이만 있으면 돼요.']],
 ['After Office Hours',2,3,
 '여기서 회비 장부와 초대장을 함께 쓰면 잉크가 번질 텐데요.',
 '저녁에는 일거리가 안 보였으면 해요. 덮개 달린 책상은 어때요?',
 ['윗판이 말려 올라가게 하죠.','그러면 잉크병도 매번 치우지 않아도 되겠군요.'],
 ['펜부터 고정해요.','새 조명 공구함에서 소켓을 꺼내요. 황동 받침에 꼭 맞겠어요.']],
 ['One Loose Spark',1,2,
 '누가 난로 옆에 종이 상자를 두고 갔죠?',
 '제가 치울게요. 성냥은 케이스에 넣고 불티막이도 세워 둡시다.',
 ['경첩을 양쪽에 달죠.','그러면 장작을 넣을 때 접어 둘 수 있어요.'],
 ['바닥에서 조금 띄울까요?','재받이를 꺼낼 만큼만요. 불빛은 망 사이로 잘 보이겠네요.']],
 ['The Last Page',0,1,
 '여섯 시만 되면 소파에서 책을 거꾸로 들고 읽는 사람이 있어요.',
 '글자가 안 보여서 그래요. 독서등을 길게 빼면 그림자가 사라질 거예요.',
 ['갓 끝에 술을 달죠.','실을 엮어 달면 불을 끈 뒤에도 손으로 찾기 쉽겠어요.'],
 ['소파 왼쪽에 놓죠.','기둥을 먼저 세우고 갓을 돌려 볼게요.']],
 ['Side B',3,0,
 '초대장 뒤에 B면 세 번째 곡이라는 메모가 있었어요.',
 '레코드 케이스를 찾아냈어요. 판부터 닦고 벨트를 다시 걸죠.',
 ['구겨진 속지도 바꿔요.','종이를 접어 새 속지를 만들게요. 판이 긁히면 안 되니까요.'],
 ['먼저 바늘을 확인하죠.','바늘은 멀쩡해요. 코일과 나무 틀만 새로 만들면 돼요.']],
 ['The Listening Test',1,3,
 '복도 끝에서는 잘 들리는데 소파에선 베이스가 사라져요.',
 '스피커가 벽을 보고 있잖아요. 케이블 길이를 더 빼서 돌려요.',
 ['케이블은 집게로 묶죠.','고양이 장난감이 되기 전에요. 울림통 안쪽도 가죽으로 받칠게요.'],
 ['소파 가운데서 들어 볼게요.','신호를 주면 제가 돌릴게요. 한 곡 다 들을 생각은 아니죠?']],
 ['The Top Shelf',2,1,
 '초대 손님이 기증한 음반을 맨 위에 올린 사람이 누구죠?',
 '제가 정리했어요. 사다리에 바퀴를 달면 양쪽 서가에서 꺼낼 수 있어요.',
 ['앰프 선이 바퀴에 걸리겠어요.','선은 레일 위로 뺄게요. 밀어 봐요. 저기 손잡이가 보이네요.'],
 ['잠깐, 이 뒤가 비었어요.','손잡이를 당기니까 책장 전체가 조금 움직였어요.']],
 ['A Room Behind the Books',0,2,
 '도면에 나온 통로가 책장 뒤에 있어요. 음식이 왜 매번 현관을 돌아서 왔는지 알겠어요.',
 '선집과 음반을 색인 카드에 옮겨 적고 서가를 밀어 볼까요?',
 ['주제별로 정리하죠.','재즈 옆에 요리책을 꽂았어요. 이제 한 번 밀어 보세요.'],
 ['한 칸은 비워 둬요.','다음 모임에서 받을 음반 자리죠? 좋아요. 마지막 걸쇠를 풀게요.']],
 ['The Record Party',3,0,
 '열렸어요! 주방 쪽에서 내민 쟁반에 쿠키가 가득해요.',
 '손님도 다 왔네요. 첫 곡은 누가 고르죠?',
 ['오늘은 턴테이블에 맡겨요.','좋아요. 여섯 곡을 섞어 틀고 다음 곡은 손님이 넘기게 하죠.'],
 ['쿠키를 가져온 분부터요.','다음번엔 주방에 큰 식탁을 놓자고 하시네요. 일단 한 곡 들어요.']]

];
// Room endings can be replayed from the Journal without awarding anything again.
for(let i=21;i<=jobs.length;i++){
 if(i%10===0){
  const [title,,question,a,resA,b,resB]=events[i/10-3];
  conversations.push([title,0,3,jobs[i-1][6],question,[a,resA],[b,resB]])
 }else{
  const [small,big,first,second,who,issue]=jobs[i],other=(who+1+i%3)%4;
  conversations.push([big,who,other,issue,
   ['제가 재료를 가져올까요?','가장 먼저 확인할 건 뭐죠?','이번엔 어떻게 나눠서 하죠?'][i%3],
   [small+'부터 만들어요.',first.map(getName).join(' · ')+' 준비할게요.'],
   [big+' 자리부터 볼까요?',second.map(getName).join(' · ')+' 조립할 공간을 비워 둘게요.']])
 }
}
let scene=null;
function sceneList(){
 const unlocked=conversations.slice(0,chapter()+1);
 popup('Conversations',unlocked.map(([name,a,b],i)=>line('replay:'+i,face(a),name,cast[a]+' & '+cast[b],i>=20&&i%10===0?'Finale':'Ch. '+(i+1))).join('')+actions(btn('album','Journal','soft')))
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
  actions(turn===0?btn('sceneExit','Skip','soft'):'',btn(turn===2?'sceneExit':'sceneNext',turn===0?'Next':returnTo==='board'?'Merge':returnTo==='archive'?'Stories':returnTo==='event'?'View':returnTo==='party'?'Party':returnTo==='library'?'Library':'Foyer','mainBtn'));
 inner.innerHTML='<section class="story"><div class="storyArt">'+portrait(a,0)+portrait(b,1)+
  '<div class="sceneTag"><small>'+(i>=20&&i%10===0?'Finale':'Chapter '+(i+1))+'</small><h2 id="modalTitle">'+title+'</h2></div>'+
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
  else if(returnTo==='library')visitArea(1);
  else if(returnTo==='event')roomParty(i/10-3);
  else if(returnTo==='party')recordParty();
  else if(i===0&&!s.stamp)save()
 }
}
