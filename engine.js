"use strict";
// Hudson 27. Five independent material families. The units digit is the tier.
const WIDTH=7, SIZE=56, CAP=50, REFILL=20000, REST=14000, BURST=8;
const PROP_BONUS={coins:4,energy:2}, FINISH_BONUS={coins:12,energy:4};
const names=[
 ["Oak Log","Oak Board","Drawer Box","Wood Frame","Panel Frame","Oak Frame"],
 ["Brass Ingot","Brass Plate","Ring Pull","Brass Key","Lockset","Door Hardware"],
 ["Red Thread","Canvas","Seat Pad","Back Cushion","Slipcovers","Sofa Cover"],
 ["Pigment","Color Dust","Mixed Paint","Wall Paint","Pattern Roller","Paint Kit"],
 ["Nail","Nail Bundle","Nail Box","Nail Organizer"]
];
const makers=["Wood Chest","Brass Toolbox","Sewing Basket","Paint Can","Nail Kit"];
const family=["Wood","Brass","Fabric","Paint","Nails"];
const special=["Crate","Parcel","Energy Bottle","Treasure Chest","Coins"];
const cast=["Jian","Miles","Lucia","Theo"];
// small part, furnishing, first recipe, second recipe, speaker, problem, result
const jobs=[
 ["Key Tray","Hall Cabinet",[2,12],[3,13],0,"다들 열쇠를 창턱에 두네요. 쟁반부터 만들어요.","현관장 위에 열쇠 자리가 생겼어요. 내일부터 예비 열쇠도 여기 둘게요."],
 ["Swing Sign","Oak Mailbox",[12,32,41],[2,33,42],3,"또 식당 앞으로 편지가 왔어요. 문패를 달아 주세요.","이제 우편물이 식재료랑 섞이지 않겠군요."],
 ["Shoehorn","Shoe Rack",[2,22],[4,22,43],1,"작업화를 벗고 나면 통로가 꽉 차요.","선반 아래를 당겨 보세요. 제 장화도 쏙 들어갑니다."],
 ["Coat Hook","Coat Rack",[12,42],[13,2,43],0,"비 오는 날엔 코트 때문에 의자가 모자라요.","빈 고리는 접어 두세요. 수레가 지나가도 안 걸리겠어요."],
 ["Drip Bowl","Umbrella Stand",[13,32],[12,34,42],2,"어제 우산에서 떨어진 물이 마룻결에 스몄어요.","받침에 모인 물은 제가 화분에 줄게요."],
 ["Lap Quilt","Window Seat",[23,22,32],[23,4,43],2,"여기서 햇볕을 쬐며 잠깐 앉아도 될까요?","점심 교대 때 여기 앉아 모종을 손질하면 딱이겠어요."],
 ["Pocket Diary","Shift Board",[3,13,22],[22,33,43],3,"주방 당번이 두 번 겹쳤어요. 교대표가 필요해요.","파란 쪽지가 아침조예요. 이제 야근하고 늦잠 자도 안심이네요."],
 ["Door Sill","Double Doors",[4,13,43],[15,4,44],1,"문턱에 수레가 걸려요. 양쪽 문을 다 열 수 있게 하죠.","이 폭이면 서재에 들일 긴 소파도 지나가겠네요."],
 ["Rail Wrap","Curved Rail",[24,13,33],[5,34,44],1,"층계 옆이 휑해서 짐을 옮기기가 영 불안해요.","휘어진 손잡이가 계단 끝까지 이어집니다. 짐은 제가 올리죠."],
 ["Rug Pattern","Hall Runner",[4,24,33],[35,22,24],0,"입구에서 서쪽 문까지 이어질 길을 표시해 볼까요?","현관 공사 끝! 열쇠를 찾고, 코트를 걸고, 신발을 갈아 신을 수 있는 집이 됐어요."]
];
function group(n){return Math.floor(Math.abs(n)/10)}
function part(n){return Number.isInteger(n)&&n>0&&n<50&&!!names[group(n)]?.[n%10-1]}
function maker(n){return n>=100&&n<=104}
function getName(n){
 n=Math.abs(n);
 if(maker(n))return makers[n-100];
 if(n>=200)return special[n-200];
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
 return s&&s.version===1&&int(s.step,20)&&typeof s.pending==="boolean"&&(!s.pending||s.step%2===1)&&
 int(s.energy)&&int(s.coins)&&int(s.merges)&&int(s.tick)&&int(s.stamp)&&int(s.extra)&&
 arr(s.board,SIZE,n=>Number.isInteger(n)&&(n===0||maker(n)||(n>=200&&n<=204)||part(Math.abs(n))))&&
 makers.every((_,i)=>s.board.filter(n=>n===100+i).length===1)&&arr(s.cool,5,n=>int(n))&&arr(s.used,5,n=>int(n,BURST))&&
 int(s.capacity,12)&&s.capacity>=4&&Array.isArray(s.bag)&&s.bag.length<=s.capacity&&s.bag.every(part)&&
 Array.isArray(s.seen)&&s.seen.every(part)&&arr(s.loc,Math.floor(s.step/2),p=>arr(p,2,v=>int(v,1600)))&&
 (s.turns===undefined||arr(s.turns,10,(v,i)=>int(v,[0,2,4,5].includes(i)?3:1)))&&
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
 s.cool.forEach((t,i)=>{if(t&&t<=now){s.cool[i]=0;s.used[i]=0}});
}
const complete=()=>s.step===20, chapter=()=>Math.floor(s.step/2), job=()=>jobs[chapter()], needs=()=>job()?.[2+s.step%2]||[];
function count(t){return s.board.filter(n=>n===t).length+s.bag.filter(n=>n===t).length}
function ready(){return !s.pending&&!complete()&&needs().every(t=>count(t)>0)}
function price(t){return 2**(t%10-1)}
function gain(t){if(part(t)&&!s.seen.includes(t))s.seen.push(t)}
function neighbors(index){
 const a=[];
 for(let j=0;j<SIZE;j++)if(j!==index&&Math.abs(Math.floor(j/WIDTH)-Math.floor(index/WIDTH))<=1&&Math.abs(j%WIDTH-index%WIDTH)<=1)a.push(j);
 return a
}
function spawn(i){
 refresh();const k=s.board[i]-100;
 if(!maker(s.board[i]))return;
 if(s.cool[k])return {wait:k};
 if(!s.energy)return {energy:true};
 const dist=j=>Math.hypot(Math.floor(j/WIDTH)-Math.floor(i/WIDTH),j%WIDTH-i%WIDTH);
 const j=s.board.map((_,j)=>j).filter(j=>!s.board[j]).sort((a,b)=>dist(a)-dist(b))[0];
 if(j===undefined)return {fail:"빈칸이 없어요. 합치거나 가방에 넣어 보세요."};
 if(s.energy>=CAP)s.tick=Date.now();
 s.energy--;s.used[k]++;
 const t=10*k+(s.used[k]===6?2:1);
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
 const n=s.board[i];if(n<=200)return;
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
 return pool[(j*13+Math.floor(s.step/4)*7)%pool.length]
}
