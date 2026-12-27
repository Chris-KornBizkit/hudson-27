"use strict";
// Hudson 27. Independent material families. The units digit is the tier.
const RELEASE="1.4.0";
const WIDTH=7, SIZE=56, CAP=50, REFILL=20000, REST=8000, BURST=12;
const PROP_BONUS={coins:4,energy:2}, FINISH_BONUS={coins:12,energy:4};
const names=[
 ["Oak Log","Oak Board","Drawer Box","Wood Frame","Panel Frame","Oak Frame"],
 ["Brass Ingot","Brass Plate","Ring Pull","Brass Key","Lockset","Door Hardware"],
 ["Red Thread","Canvas","Seat Pad","Back Cushion","Slipcovers","Sofa Cover"],
 ["Pigment","Color Dust","Mixed Paint","Wall Paint","Pattern Roller","Paint Kit"],
 ["Nail","Nail Bundle","Nail Box","Nail Organizer"],
 ["Paper","Folded Pages","Hardcover","Book Stack","Anthology"],
 ["Leather Scrap","Leather Strap","Stitched Pad","Leather Cushion","Tufted Cover"],
 ["Wire","Brass Socket","Edison Bulb","Pleated Shade","Banker Lamp"],
 ["Audio Coil","Ring Magnet","Speaker Driver","Tube Amplifier","Vinyl Record"]
];
const makers=["Wood Chest","Brass Toolbox","Sewing Basket","Paint Can","Nail Kit","Book Press","Leather Kit","Lamp Kit","Record Case"];
const family=["Wood","Brass","Fabric","Paint","Nails","Bookbinding","Leather","Lighting","Hi-Fi"];
const special=["Crate","Parcel","Energy Bottle","Treasure Chest","Coins"];
const cast=["Jian","Miles","Lucia","Theo"];
// small part, furnishing, first recipe, second recipe, speaker, problem, result
const jobs=[
 ["열쇠 쟁반","두 단 현관장",[2,12],[3,13],0,"다들 열쇠를 창턱에 두네요. 쟁반부터 만들어요.","현관장 위에 열쇠 자리가 생겼어요. 내일부터 예비 열쇠도 여기 둘게요."],
 ["회전 문패","참나무 우편함",[12,32,41],[2,33,42],3,"또 식당 앞으로 편지가 왔어요. 문패를 달아 주세요.","이제 우편물이 식재료랑 섞이지 않겠군요."],
 ["구둣주걱","인출식 신발 선반",[2,22],[4,22,43],1,"작업화를 벗고 나면 통로가 꽉 차요.","선반 아래를 당겨 보세요. 제 장화도 쏙 들어갑니다."],
 ["코트 고리","접이식 옷걸이판",[12,42],[13,2,43],0,"비 오는 날엔 코트 때문에 의자가 모자라요.","빈 고리는 접어 두세요. 수레가 지나가도 안 걸리겠어요."],
 ["물받이 그릇","격자 우산꽂이",[13,32],[12,34,42],2,"어제 우산에서 떨어진 물이 마룻결에 스몄어요.","받침에 모인 물은 제가 화분에 줄게요."],
 ["덧댐 무릎담요","창가 벤치",[23,22,32],[23,4,43],2,"여기서 햇볕을 쬐며 잠깐 앉아도 될까요?","점심 교대 때 여기 앉아 모종을 손질하면 딱이겠어요."],
 ["포켓 수첩","가족 일정판",[3,13,22],[22,33,43],3,"주방 당번이 두 번 겹쳤어요. 교대표가 필요해요.","파란 쪽지가 아침조예요. 이제 야근하고 늦잠 자도 안심이네요."],
 ["문턱 보호대","쌍여닫이 중문",[4,13,43],[15,4,44],1,"문턱에 수레가 걸려요. 양쪽 문을 다 열 수 있게 하죠.","이 폭이면 서재에 들일 긴 소파도 지나가겠네요."],
 ["난간 마감끈","곡선 난간",[24,13,33],[5,34,44],1,"층계 옆이 휑해서 짐을 옮기기가 영 불안해요.","휘어진 손잡이가 계단 끝까지 이어집니다. 짐은 제가 올리죠."],
 ["바닥 무늬 본","홀 바닥 러너",[4,24,33],[35,22,24],0,"입구에서 서쪽 문까지 이어질 길을 표시해 볼까요?","현관 공사 끝! 열쇠를 찾고, 코트를 걸고, 신발을 갈아 신을 수 있는 집이 됐어요."],
 ["조각 받침","구부린 잡지꽂이",[2,51],[62,2,42],1,"잡지가 현관까지 밀려왔어요. 가죽을 굽혀 낮은 잡지꽂이를 만들죠.","손님들이 기다리는 동안 한 권씩 꺼내 보기 좋은 높이예요."],
 ["책등 라벨","회전 사전대",[52,32],[53,13,3],3,"사전 한 권이 탁자 절반을 차지해요. 돌아가는 전용 받침대를 만들어요.","이제 양쪽 자리에서 사전을 돌려 볼 수 있어요. 책등도 한눈에 보이고요."],
 ["가죽 책갈피","낮은 독서 소파",[62,52],[65,24,3],0,"창가에 한 사람만 앉으니 자꾸 제 자리를 뺏겨요. 둘이 앉을 소파가 필요해요.","책갈피를 꽂아 둔 자리에 테오가 벌써 앉았어요. 쿠션은 하나씩 나눠 가졌죠."],
 ["만년필 받침","덮개식 필기 책상",[72,12],[5,13,63],2,"초대장을 쓰다가 일어날 때마다 잉크가 묻어요. 펜 받침과 덮개를 만들어요.","서류를 그대로 두고 덮개만 닫으면 돼요. 이번 주 모임 명단도 여기 있어요."],
 ["성냥 케이스","불티막이 철망",[52,42],[12,34,73],1,"난로 앞에 앉을 사람이 늘었어요. 불씨가 튀지 않게 황동 망을 세우죠.","불티막이 너머로 불빛이 보여요. 소파를 조금 가까이 당겨도 되겠어요."],
 ["갓 장식 술","긴 팔 독서등",[22,62],[74,13,43],0,"해가 지면 책 위로 제 그림자가 져요. 팔이 긴 독서등을 달아요.","갓을 돌려 보세요. 맞은편 사람 눈에 빛이 안 들어오게 할 수 있어요."],
 ["레코드 속지","벨트식 턴테이블",[53,32],[81,4,75],3,"서랍 밑에 음반이 한 장 끼어 있어요. 바늘과 구동부를 살려 볼까요?","바늘이 첫 소리골에 걸렸어요. 이제 모임에서 틀 음악을 고를 수 있겠네요."],
 ["케이블 집게","호두나무 스피커",[82,42],[83,64,4],1,"현관에서는 저음밖에 안 들려요. 나무 울림통에 유닛을 달아 볼게요.","소파 쪽으로 돌리니 피아노까지 또렷하게 들려요. 손님을 받을 준비가 됐죠."],
 ["사다리 바퀴","미닫이 도서 사다리",[13,72],[5,44,84],2,"맨 위 칸의 음반은 손이 안 닿아요. 레일에 사다리와 앰프 선을 같이 걸어요.","끝까지 밀어 보니 책장 뒤에 손잡이가 하나 더 있어요. 문이 숨어 있었네요."],
 ["주제별 색인","이동식 서가 벽",[54,63,33],[55,5,85],0,"마지막 음반까지 분류하고 서가를 레일에 올려요. 오늘 저녁은 우리 집 첫 감상회예요.","서가가 열리자 주방으로 가는 통로가 나왔어요. 지금은 레코드 파티를 시작할 시간이네요!"]
];
// IDs above 1000 keep extended materials separate from tools and rewards.
const rearFrames=[[10,11,13,14,17,18],[12,13,15,16,17,18],[11,12,13,15,17,18],[10,11,12,14,15,18]];
const baseFor=k=>(k<9?0:1000)+10*k;
names.push(
 ["철 조각","쇳물","주철 원판","법랑 뚜껑","주물 냄비","무쇠 조리 세트"],
 ["점토 한 줌","둥근 소지","초벌 접시","유약 접시","수프 그릇","정찬 식기 세트"],
 ["구리 조각","구리 배관","냉각 핀","열교환기","냉각기","저온 저장 장치"],
 ["오크 손잡이","도마판","조리 주걱","요리 칼","조리대 도구함","전문 주방 도구"],
 ["솜 한 줌","누빔 솜","속베개","패딩 보","간절기 이불","호텔 침구 세트"],
 ["고무 패킹","나사 토막","수도 밸브","혼합 수전","샤워 수전","온도 조절 수전"],
 ["비누 조각","세탁 비누","세제 상자","세탁 망","빨래 바구니","리넨 운반차"],
 ["면 테이프","커튼 고리","나무 봉","속커튼","암막 커튼","이중 커튼 레일"],
 ["바늘","바늘첩","재단 가위","재봉틀 발","북집 장치","재봉틀 본체"],
 ["흑연","연필","제도 자","컴퍼스","평행자","도면 키트"],
 ["작은 자석","모터 축","소형 모터","벨트 풀리","구동 모듈","승강 구동기"],
 ["숫돌","강철 날","작은 끌","나무 대패","각도 톱","목수 공구 세트"],
 ["씨앗","새싹","허브 모종","화분 허브","혼식 플랜터","성목 화분"],
 ["유리 알","유리 조각","투명 판","곡면 유리","납선 패널","구조용 유리"],
 ["노즐","물조리개 헤드","실내 물뿌리개","분무 호스","미스트 바","점적 관수기"],
 ["흙 한 덩이","물받침","테라코타 화분","긴 파종함","바퀴 달린 화단","대형 식재통"]
);
family.push(...["주물","도자","냉장","조리","침구","수전","세탁","창호","재봉","제도","전동","수공구","원예","유리","관수","토분"]);
makers.push(...["주물 도구함","도자 도구함","냉장 도구함","조리 도구함","침구 도구함","수전 도구함","세탁 도구함","창호 도구함","재봉 도구함","제도 도구함","전동 도구함","수공구 도구함","원예 도구함","유리 도구함","관수 도구함","토분 도구함"]);
jobs.push(
 ["버터 나이프","접이식 빵 도마",[1121,12],[1122,13],2,"주방까지 들어가기도 전에 빵이 동나요. 복도에서 바로 잘라 줄까요?","날개를 접으니 수레 두 대가 지나가네요. 버터도 여기에 둘게요."],
 ["에그컵","매일 쓰는 찬장",[1102,32],[1103,4],0,"또 손님용 금테 접시에 달걀을 담았네요. 매일 쓰는 그릇은 손 닿는 곳에 둬요.","맨 아래 칸에 에그컵을 맞춰 놨어요. 다음 아침 당번은 테오예요."],
 ["팬 덮개","무쇠 조리 화구",[1092,13],[1093,12],3,"팬케이크를 굽는 동안 수프가 식었어요. 불을 두 군데 쓰면 어때요?","수프에 뚜껑을 덮고 옆 불에 반죽을 올렸어요. 이제 동시에 나가요."],
 ["소금 단지","채소 손질대",[1103,31],[1104,1123],2,"당근을 깎다 보니 빵에 흙이 묻었어요. 창가를 채소 전용으로 비워 주세요.","소금 단지는 오른쪽이에요. 내일 필요한 허브는 창가에 적어 뒀어요."],
 ["버터 보관기","서랍식 냉장고",[1112,1102],[1115,3],1,"냉장고 문을 열면 통로가 막혀요. 좁은 아래 칸부터 당겨서 열게 만들죠.","버터를 찾아서 꺼내는 데 딱 삼 초예요. 잼도 같은 서랍에 넣어 둘게요."],
 ["잔 받침","구리 차 주전자",[1103,22],[1103,1112],0,"서재에 차를 들고 가다 자꾸 흘려요. 주전자째 밀고 갈까요?","찻잔 자국이 안 남게 받침도 챙겼어요. 첫 배달은 창가 소파로 갑니다."],
 ["냄비 받침","보온 배식창",[1093,41],[1093,1114],3,"야간조는 늘 식은 저녁을 먹네요. 배식창 아래에 따뜻한 자리를 만들어요.","마지막 접시까지 따뜻해요. 빈 그릇은 아래 칸으로 보내세요."],
 ["칼날 덮개","양면 주방 섬",[63,1122],[1125,5],1,"두 사람이 요리하면 칼을 건네다가 팔꿈치가 부딪혀요. 등을 맞댈 조리대가 필요해요.","양쪽에서 도구가 나와요. 칼날은 꼭 덮개를 씌워 넣으세요."],
 ["식기 링","확장형 가족 식탁",[13,22],[6,13],2,"네 명만 온다더니 의자를 벌써 여섯 개나 찾네요. 식탁 가운데를 늘려 볼까요?","상판을 더 끼웠어요. 냅킨 고리가 놓인 두 자리는 비워 두세요."],
 ["접시 표찰","계단 밑 식기장",[1103,52],[1105,5],0,"마지막 손님이 계단에 접시를 두고 갔어요. 여기 그릇 자리를 만들어 줘요.","한 벌도 깨지지 않았어요. 식기장 뒤 계단이 보이네요. 다들 브런치 먹고 올라가요!"],
 ["수면 안대","이중 차광막",[1132,22],[1164,22],0,"야간조가 아홉 시에 퇴근하는데 방은 벌써 한낮이에요. 햇빛부터 막죠.","안대를 벗어도 잘 수 있겠어요. 안쪽 커튼만 열면 아침 조는 옷을 고를 수 있고요."],
 ["목욕 비누망","벽걸이 세면대",[1151,22],[1143,1104],1,"세면대 다리 때문에 욕실 문이 반밖에 안 열려요. 벽에 걸어 볼게요.","비누망을 손잡이 옆에 달았어요. 세탁 바구니가 문을 통과하네요."],
 ["이불끈","침구 보관함",[1131,21],[1133,22],2,"베개가 하나씩 사라졌는데 다들 이불 속에 말아 뒀대요.","끈으로 이불을 묶으니 베개 여섯 개가 들어갔어요."],
 ["누빔 헤드쿠션","서랍형 침대",[1133,23],[1135,4],3,"침대 밑에서 양말 한 짝을 꺼내다 머리를 또 찧었어요. 서랍을 달죠.","서랍이 발치까지 와요. 다른 한 짝도 찾았습니다!"],
 ["커튼 자석","방음 덧창",[1162,12],[1163,5],1,"빛을 막아 놨더니 이번엔 아침 배달 트럭 소리가 커요.","창을 한 겹 더 달았어요. 택배는 이제 문 앞 종으로 알려 달라고 했죠."],
 ["천연 해면","발 달린 욕조",[1152,22],[1144,1095],2,"해면에 거품을 냈는데 앉아서 씻을 데가 없네요. 욕조를 들여요.","바닥에서 띄웠더니 밑에 떨어진 비누도 쉽게 줍겠어요."],
 ["분류 바구니","손잡이 빨래 슈트",[1153,13],[1154,4],0,"매번 빨랫감을 안고 계단을 내려가다가 손수건을 떨어뜨려요.","아래층 바구니에 정확히 떨어져요. 흰옷부터 내려보낼게요."],
 ["넥타이 홀더","양면 칸막이 옷장",[1162,62],[1162,6],1,"옷을 갈아입으려면 매번 복도 끝까지 가야 해요. 옷장으로 방을 나눌까요?","양쪽에 문을 달았어요. 넥타이는 출근하는 쪽에 걸어 뒀죠."],
 ["베갯잇 묶음","접이식 게스트 베드",[1133,23],[1134,15],2,"수리 기사님이 하룻밤 더 머무신대요. 낮엔 접어 두는 침대를 만들죠.","여분 베갯잇도 꺼냈어요. 기사님이 천장의 작은 고리를 가리키네요."],
 ["당김 꼬리끈","접이식 다락 계단",[1163,13],[15,5],3,"천장 고리에 끈을 달아 당겨 봐요. 접힌 계단이 걸려 있어요.","다락으로 올라가는 길이 생겼어요. 누가 망치 소리 내기 전에 일단 자요."],
 ["황동 골무","바늘 정리함",[1171,12],[1172,12],2,"찻잔 받침에 꽂아 둔 바늘이 하나 모자라요. 찾는 대로 번호를 매기죠.","마지막 바늘은 골무 속에 있었네요. 바늘첩 한 칸씩 채웠어요."],
 ["종이 옷본","길이 조절 재단대",[1182,52],[1173,1183],0,"옷본이 짧은 탁자 양쪽으로 흘러내려요. 끝을 늘리면 어떨까요?","긴 코트 한 벌도 접지 않고 재단할 수 있어요."],
 ["연필 컵","기울임 제도판",[1183,1102],[1185,4],3,"등을 굽히고 도면을 보다가 잉크병을 엎질렀어요.","판을 세우고 연필 컵을 옆에 붙였어요. 숨은 승강로가 도면에 보이네요."],
 ["페달 축","발판 재봉기",[1192,12],[1176,1192],1,"이 재봉기는 멀쩡한데 페달을 밟아도 바늘이 안 움직여요.","축이 맞물렸어요. 시험 삼아 공구집을 한 줄 박았죠."],
 ["날 보호집","회전 공구 벽",[1202,62],[1203,4],2,"끌을 찾으려고 나무 상자를 전부 뒤집었어요. 공구를 벽에 걸까요?","판을 돌리면 뒤에도 공구가 있어요. 날에는 덮개를 씌웠어요."],
 ["회전 받침핀","회전식 도장대",[1193,13],[1193,34],3,"페인트를 칠할 때마다 젖은 쪽을 손으로 잡고 마네요.","받침이 제자리에서 돌아요. 이제 손자국이 하나도 안 남아요."],
 ["치수 스티커","평면도 보관대",[1183,32],[1184,3],0,"승강로 도면이 의자 밑에서 또 구겨졌어요. 치수별로 정리하죠.","층마다 서랍을 하나씩 줬어요. 맨 아래에서 온실 도면을 발견했죠."],
 ["가죽 벨트","회전 목공 선반",[1194,62],[1195,1203],1,"낡은 선반의 벨트가 미끄러져요. 새 축을 깎으려면 먼저 고쳐야 해요.","나무가 고르게 깎여요. 수레 손잡이 두 개를 같은 굵기로 맞췄어요."],
 ["포장 펠트","완충 운반 카트",[1173,23],[63,1194],2,"유리판을 수레에 실으면 모서리가 바닥에 닿아요. 부드러운 걸 한 겹 대죠.","펠트가 흔들림을 잡아 줘요. 이대로 아래층까지 보낼 수 있겠어요."],
 ["층수 표시기","다락 화물 승강기",[1184,73],[1196,15],3,"도면 속 승강로를 찾았어요. 몇 층에 서 있는지 표시만 해 줘요.","바늘이 온실 층에 멈췄어요. 오늘 공방 첫 주문을 내려보내죠."],
 ["분갈이 삽","씨앗 발아장",[1211,1202],[1212,1223],2,"씨앗 봉투에 작년 날짜가 찍혀 있어요. 싹이 트는 것부터 골라내죠.","유리 덮개에 김이 서렸어요. 첫 두 잎이 나온 건 바질이에요."],
 ["식물 이름표","파종 선반",[1242,52],[1243,4],0,"누가 바질 화분에 민트 꼬리표를 꽂았어요. 한 줄에 한 종류씩 놓죠.","화분을 선반에 옮기고 심은 날짜도 적어 뒀어요."],
 ["잎 수확 가위","주방 허브 정원",[1213,1202],[1214,1244],1,"주방에서 허브 주문이 왔는데 가위로 한 포기를 몽땅 잘라 왔어요.","긴 상자에 여러 포기를 심었어요. 오늘은 끝잎만 조금 땄습니다."],
 ["습도 바늘","안개 분무대",[1231,12],[1234,1223],3,"정오가 되면 잎 끝이 말려요. 작은 물방울을 뿌려 볼까요?","습도계 바늘이 가운데로 왔어요. 저쪽 선인장은 얼른 옮기죠."],
 ["유리 자갈병","사막 유리 정원",[1222,1243],[1243,1224],2,"선인장만 자꾸 물을 두 번 받아요. 별도의 모래밭을 만들어 줘요.","자갈을 깔고 둥근 유리로 나눴어요. 여긴 일요일에만 물을 줄게요."],
 ["빗물 홈","저수 벤치",[1233,1112],[1232,1245],1,"천장 홈통을 타고 빗물이 의자에 떨어지네요. 밑에 모을 통이 필요해요.","앉은 자리에서 물뿌리개를 채울 수 있어요. 비가 또 오면 좋겠네요."],
 ["놋쇠 걸쇠","통풍 천창",[1223,13],[1224,1193],3,"한낮엔 온실 문을 다 열어도 덥네요. 위쪽 공기를 빼야 해요.","모터가 천창을 살짝 밀어요. 문 앞이 이제 시원해요."],
 ["포도 지지끈","덩굴 아치",[1213,22],[1215,13],0,"포도 덩굴이 자라서 옆 선반을 휘감았어요. 복도 위로 이끌어 볼까요?","열매가 손 닿는 높이에 매달렸어요. 그 아래로 수레도 지나가요."],
 ["오렌지 바구니","이동식 과수 화단",[1214,1243],[1216,1245],2,"오렌지 나무 한쪽만 열매가 열렸어요. 햇빛 따라 돌려 줘야겠어요.","바퀴가 있으니 혼자서도 움직일 만해요. 잘 익은 세 알을 땄어요."],
 ["스테인드 마름모","둥근 유리 지붕",[1224,33],[1226,1235],1,"마지막 유리 한 장이 모자라요. 남은 색유리를 마름모로 잘라 보죠.","지붕이 닫히니까 바닥에 초록빛 무늬가 생겼어요. 수확물을 모아 봐요."]
);
const lastStep=jobs.length*2;
const hasLibrary=()=>s.step>=20;
const sourceChapters=[1,1,1,1,1,11,11,14,17,23,22,25,21,31,32,32,31,41,42,44,45,51,51,54,52];
function group(n){return Math.floor(Math.abs(n)/10)-(Math.abs(n)>1000?100:0)}
function part(n){return Number.isInteger(n)&&n>0&&(n<90||n>=1091)&&!!names[group(n)]?.[n%10-1]}
function maker(n){return n>=100&&n<=104}
function getName(n){
 n=Math.abs(n);
 if(n>=100&&n<100+makers.length)return makers[n-100];
 if(n>=200&&n<=204)return special[n-200];
 return part(n)?names[group(n)][n%10-1]:"Empty";
}
function fresh(){
 return {version:1,step:0,pending:false,coins:45,energy:CAP,tick:Date.now(),merges:0,capacity:4,
 board:[
  200,200,-22,203,-32,200,200,
  200,-41,31,0,21,-13,200,
  -2,1,1,0,11,11,-12,
  0,100,101,104,102,103,0,
  -21,0,41,0,41,0,-31,
  200,0,0,21,0,31,200,
  200,-11,0,202,0,-42,200,
  200,200,-3,201,-23,200,200
 ],bag:[],cool:[0,0,0,0,0],used:[0,0,0,0,0],
 seen:[1,11,21,31,41],loc:[],decor:[0,0,0,0],muted:false,motion:!window.matchMedia('(prefers-reduced-motion: reduce)').matches,extra:0,stamp:0};
}
function valid(s){
 const int=(n,max=1e14)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 const arr=(a,n,fn)=>Array.isArray(a)&&a.length===n&&a.every(fn);
 return s&&s.version===1&&int(s.step,lastStep)&&typeof s.pending==="boolean"&&(!s.pending||s.step%2===1)&&
 int(s.energy)&&int(s.coins)&&int(s.merges)&&int(s.tick)&&int(s.stamp)&&int(s.extra)&&
 arr(s.board,SIZE,n=>Number.isInteger(n)&&(n===0||maker(n)||(n>=200&&n<=204)||part(Math.abs(n))))&&
 makers.slice(0,5).every((_,i)=>s.board.filter(n=>n===100+i).length===1)&&makers.map((_,i)=>i+1).filter(n=>n%4===1&&n>=5).some(len=>arr(s.cool,len,n=>int(n))&&arr(s.used,len,n=>int(n,BURST)))&&
 int(s.capacity,12)&&s.capacity>=4&&Array.isArray(s.bag)&&s.bag.length<=s.capacity&&s.bag.every(part)&&
 Array.isArray(s.seen)&&s.seen.every(part)&&arr(s.loc,Math.floor(s.step/2),p=>arr(p,2,v=>int(v,1600)))&&
 (s.turns===undefined||jobs.map((_,i)=>i+1).filter(n=>!(n%10)).some(len=>arr(s.turns,len,(v,i)=>int(v,(i<20?[0,2,4,5,10,11,12,13,16,17].includes(i):rearFrames[Math.floor(i/10)-2].includes(i%10+10))?3:1))))&&
 arr(s.decor,4,n=>int(n,1))&&typeof s.muted==='boolean'&&typeof s.motion==='boolean';
}
let saveError="",s=fresh();
function save(force=false){accounts.persist(force)}
function refresh(now=Date.now()){
 if(s.energy>=CAP||s.tick>now)s.tick=now;
 else{
 const gains=Math.floor((now-s.tick)/REFILL);
 s.energy=Math.min(CAP,s.energy+gains);s.tick+=gains*REFILL;
 }
 s.cool.forEach((t,i)=>{if(t&&(t<=now||s.used[i]<BURST)){s.cool[i]=0;s.used[i]=0}});
}
const complete=()=>s.step===lastStep, chapter=()=>Math.floor(s.step/2), job=()=>jobs[chapter()], needs=()=>job()?.[2+s.step%2]||[];
function count(t){return s.board.filter(n=>n===t).length+s.bag.filter(n=>n===t).length}
function ready(){return !s.pending&&!complete()&&needs().every(t=>count(t)>0)}
function price(t){return 2**(t%10-1)}
function gain(t){if(part(t)&&!s.seen.includes(t))s.seen.push(t)}
function neighbors(index){
 const a=[];
 for(let j=0;j<SIZE;j++)if(j!==index&&Math.abs(Math.floor(j/WIDTH)-Math.floor(index/WIDTH))<=1&&Math.abs(j%WIDTH-index%WIDTH)<=1)a.push(j);
 return a
}
function spawn(i,station){
 refresh();
 const k=station??(s.board[i]-100);
 if(station==null && !maker(s.board[i]))return;
 if(station!=null && (!Number.isInteger(k)||k<5||k>=makers.length||sourceChapters[k]>chapter()+1))return;

 if(s.cool[k])return {wait:k};
 if(!s.energy)return {energy:true};
 const dist=j=>Math.hypot(Math.floor(j/WIDTH)-Math.floor(i/WIDTH),j%WIDTH-i%WIDTH);
 const j=s.board.map((_,j)=>j).filter(j=>!s.board[j]).sort((a,b)=>dist(a)-dist(b))[0];
 if(j===undefined)return {fail:"빈칸이 없어요. 합치거나 가방에 넣어 보세요."};
 if(s.energy>=CAP)s.tick=Date.now();
 // Preserve a legacy board exactly. Extend the cooldown vectors only on first use.
 while(k>=s.cool.length){s.cool.push(0,0,0,0);s.used.push(0,0,0,0)}
 s.energy--;s.used[k]++;
 const t=baseFor(k)+(s.used[k]===6?2:1);
 if(s.used[k]>=BURST)s.cool[k]=Date.now()+REST;
 s.board[j]=t;gain(t);return {to:j,t}
}
function merge(a,b){
 const n=s.board[a],target=s.board[b];
 if(a===b||!part(n)||Math.abs(target)!==n||!part(n+1))return null;
 s.board[a]=0;s.board[b]=n+1;s.merges++;gain(n+1);
 const opened=[];
 for(const j of neighbors(b)){
  if(s.board[j]!==200)continue;
  let item=s.step>=4 ? crateDrop(j):({0:202,1:11,5:31,6:42,7:21,13:1,35:12,41:202,42:41,48:2,49:204,50:21,54:31,55:203})[j]||201;
  s.board[j]=item;gain(item);opened.push(j)
 }
 if(s.merges%5===0)s.coins+=2;
 return {to:b,t:n+1,opened,web:target<0}
}
function collect(i){
 const n=s.board[i];if(n<=200||n>204)return;
 const [e,c]=[[4,5],[10,0],[6,12],[0,9]][n-201];
 s.energy+=e;s.coins+=c;s.board[i]=0;
 return [e,c]
}
function submit(){
 if(!ready())return false;
 for(const t of needs()){
 const i=s.board.indexOf(t);
 if(i<0)s.bag.splice(s.bag.indexOf(t),1);else s.board[i]=0;
 }
 if(s.step%2===0){s.step++;s.coins+=PROP_BONUS.coins;s.energy+=PROP_BONUS.energy}else s.pending=true;
 return true
}
function install(x,y){
 if(!s.pending)return false;
 s.loc.push([x,y]);s.pending=false;s.step++;s.coins+=FINISH_BONUS.coins;s.energy+=FINISH_BONUS.energy;
 deliver();
 return true
}
// New moving crates only occupy empty spaces, leaving room even on a crowded board.
function deliver(){
 if(s.step>20){
  if(s.step%4||complete()||s.step%20===0)return;
  const stock={24:[51,61,52],28:[71,62,72],32:[81,71,52],36:[82,53,61]}[s.step]||needs().concat(job()[3]).map(t=>baseFor(group(t))+Math.max(1,Math.min(3,t%10-1)));
  const empty=s.board.flatMap((t,i)=>t?[]:[i]);
  const amount=Math.min(7,empty.length-14);
  for(let i=0;i<amount;i++){
   const cell=empty.splice((s.merges+i*13)%empty.length,1)[0];
   s.board[cell]=i%2===0?200:-stock[(i-1)/2]
  }
  return
 }
 if(s.step!==4&&s.step!==8&&s.step!==12&&s.step!==16)return;
 const batch=s.step/4;
 const slots=s.board.map((x,i)=>i).filter(i=>!s.board[i]);
 const free=Math.min(slots.length,Math.max(11,21-batch*3));
 const howMany=Math.min(17+batch,slots.length-free);
 const mix=[[1,41,21,11],[31,1,12,41],[42,11,21,32],[31,2,21,41]][batch-1];
 for(let i=0;i<howMany;i++){
 const idx=(7*batch+13*i+3*s.merges)%slots.length;
 const cell=slots.splice(idx,1)[0];
 s.board[cell]=i%3===0?-mix[(i/3)%4]:200
 }
}
function crateDrop(j){
 const pool=[1,11,21,31,41,204,1,11,31,41,42,21,41,2,22,11,1,31,41,204,11,21,1,31];
 if(chapter()>=20&&!complete()){
  const target=job()[3][j%2];
  return j%4===0?202:baseFor(group(target))+Math.max(1,Math.min(3,target%10-1))
 }
 if(hasLibrary())pool.push(51,52,61,62,chapter()>=13?71:53,chapter()>=16?81:63);
 return pool[(j*13+Math.floor(s.step/4)*7)%pool.length]
}
