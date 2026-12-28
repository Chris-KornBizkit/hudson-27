"use strict";
// Room two is part of the master painting. Its positions are master pixels,
// independent of the foyer grid and the four paid foyer decorations.
const libraryPlan=[
 [209,938,37,0],[293,919,45,1],[279,966,78,0],[352,886,66,1],[180,900,43,0],
 [221,899,67,1],[354,933,43,0],[395,912,47,1],[249,853,84,0],[299,845,84,1]
];
let passageOpen=false;
function togglePassage(){
 if(chapter()<20||editing>=0)return;
 visitArea(1);
 passageOpen=!passageOpen;
 library.classList.toggle('passageOpen',passageOpen);
 if(passageOpen)toast('서가 뒤에서 주방으로 이어지는 통로를 찾았어요.');
 chime('win')
}
const rearArt={10:12,11:13,12:10,13:11,16:14,17:15};
const roomOf=i=>Math.floor(i/10);
const workArea=()=>editing<0?roomOf(Math.min(jobs.length-1,chapter())):roomOf(editing);
const library=$('library'),bookcase=$('stock');
function surfaceFrame(){
 return editing>=10?[viewX,viewY+(editing>=100?riverTop*worldScale:0),worldScale]:[baseX,baseY,sf]
}
function clampLibrary(i,x,y){
 if(i===14)return [Math.round(clamp(x,173,189)),Math.round(clamp(y,897,906))];
 if(i===18||i===19){
  const offset=Math.round(clamp(Math.abs(x-267),i===18?15:31,i===18?42:72));
  const dir=facing(i)%2?1:-1;
  return [267+dir*offset,Math.round(874+offset*.43-(i===19?46:31))]
 }
 const w=plan[i][2],foot=w*([.34,.4,.23,.36,.35,.43,.42,.41][i-10]);
 x=clamp(x,163+w*.45,416-w*.58);
 const top=877+Math.abs(x-267)*.435+w*.21;
 const bottom=Math.min(1027-Math.abs(x-274)*.55-w*.19,1010);
 return [Math.round(x),Math.round(clamp(y,top-foot,Math.max(top,bottom)-foot))]
}
function salonFurniture(i,pos){
 const [x,y]=pos,w=plan[i][2],angle=facing(i),back=angle>=2;
 const slant=[-.15,-.1,-.18,-.22,-.22,0,-.17,-.15,0,-.26][i-10];
 const tilt='scaleX('+(angle%2?-1:1)+') skewY('+Math.atan(slant)+'rad)';
 const z=i===19?2:i===18?3:Math.round(y+w*.32);
 let ornament='';
 if(i===15)ornament='<i class="shadeLight"></i>';
 if(i===16)ornament=(!back?'<i class="record"><i></i></i>':'')+'<i class="notes">♪</i><i class="notes offbeat">♫</i>';
 if(i===17&&!back)ornament='<i class="soundRing"></i>';
 if(i===11&&!back)ornament='<i class="pageEdge"></i>';
 return '<div data-object="'+i+'" class="obj libItem '+(i===editing?'focus ':'')+(flash===i?'installed':'')+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;z-index:'+z+'">'+
 (i===19?'<div class="hatch '+(angle?'eastWall':'westWall')+'"><i></i></div>':'')+
 (i===editing?'<i class="turnBase"><i style="transform:rotate('+(45+angle*90)+'deg)"></i></i>':'')+
 '<div class="pose" style="transform:'+tilt+'">'+styled(i,back,sprite('salon',back?rearArt[i]:i-10))+linkedAccent(i,back)+ornament+'</div></div>'
}
function stockBooks(){
 const level=Math.max(0,Math.min(9,chapter()-11));
 if(bookcase.dataset.level===String(level))return;
 bookcase.dataset.level=level;
 // Fixed shelf origins follow the three banks of millwork around the hearth.
 let html='';
 const colors=['#9c3931','#d2a456','#254759','#6c2030','#448076','#a25425','#335235'];
 for(const [x,y,side] of [[229,784,-1],[274,772,1],[328,796,1]]){
  for(let row=0;row<Math.min(5,Math.ceil(level*.59));row++){
   const count=Math.min(9,2+level+row%2);
   for(let j=0;j<count;j++){
    const left=x+j*3.5,base=y+row*17+j*side*1.48;
    const height=8+((j*7+x+row)%7);
    html+='<rect x="'+left+'" y="'+(base-height)+'" width="3.4" height="'+height+'" rx=".55" fill="'+colors[(x+row+j)%7]+'" stroke="#3c2918" stroke-width=".36"/><path d="M'+left+' '+(base-2.5)+'h3" stroke="#f3c671" stroke-width=".8"/>'
   }
  }
 }
 bookcase.innerHTML=html
}
function drawLibrary(){
 const active=hasLibrary();
 if(chapter()<20||editing>=0)passageOpen=false;
 library.classList.toggle('passageOpen',passageOpen);
 library.hidden=!active;
 $('shade').setAttribute('d',baseShade+(active?' M42 813L266 724 429 805 429 950 285 1030 73 892 55 882Z':''));
 manor.classList.toggle('westOpen',active);
 if(!active){$('salonItems').innerHTML='';return}
 stockBooks();
 library.classList.toggle('lit',chapter()>=15);
 library.classList.toggle('musicRoom',chapter()>=17);
 library.classList.toggle('celebrate',chapter()>=20);
 let html='';
 for(let i=10;i<20;i++){
  const pos=i===editing?draft:s.loc[i];
  if(pos)html+=salonFurniture(i,pos)
 }
 if(editing<0&&chapter()<20&&!look){
  const i=chapter(),[x,y]=plan[i];
  html+=btn('task',ready()||s.pending?svg('check'):sprite('nails',5),'spot '+(ready()||s.pending?'ready':''),jobs[i][1]+' · Task').replace('<button','<button style="left:'+x+'px;top:'+y+'px"')
 }
 $('salonItems').innerHTML=html
}
const baseShade=$('shade').getAttribute('d');
