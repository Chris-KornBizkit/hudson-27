"use strict";
// Screen-space anchors on a fixed isometric floor. Separate depth order and wall constraints.
const plan=[
 [480,598,172,0],[102,605,106,0],[207,825,189,0],[832,580,145,1],[838,792,152,1],
 [302,688,240,0],[559,437,96,1],[698,528,248,1],[692,875,230,1],[480,844,376,0],
 [927,772,125,1],[118,784,91,0],[428,612,165,0],[334,910,112,0]
];
// Keep foyer decoration IDs separate from the new chapter numbers.
const decorPlan=plan.splice(10);
plan.push(...libraryPlan,...newWings.flatMap(a=>a[3]));
const visual=[0,1,2,3,4,5,6,7,8,9,10,11,15,13];
let editing=-1,draft=null,overview=false,look=false,flash=-1;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const viewport=$("viewport"),room=$("foyer"),estate=$("estate");
const desktop=()=>matchMedia("(min-width:900px) and (min-height:580px)").matches;
// Turns are relative to each original pose. Pre-rotation saves have no turns.
const backs={0:0,2:1,4:2,5:3};
const isWall=i=>[1,3,6,7].includes(i);
const turnCount=i=>i>=20?(rearFrames[roomOf(i)-2].includes(i%10+10)?4:2):(i>=10?rearArt:backs)[i]===undefined?2:4;
let draftTurn=0;
function facing(i){
 const turns=i===editing?draftTurn:s.turns?.[i]??0;
 return (plan[i][3]+turns)%turnCount(i)
}
// The window and door share the same opening on opposite walls. Keep the
// artwork out of the glass without rewriting another item's saved position.
function westDoor(){
 return !!(editing===7||s.loc[7])&&facing(7)===0
}
function mounting(i){
 if(i!==1&&i!==3)return null;
 const side=facing(i)?1:-1;
 if((side>0)!==westDoor())return null;
 if(i===3)return [side*90,46,8,36];
 if((editing===3||s.loc[3])&&facing(3)===facing(1))return [-side*354,-91,8,12];
 return [0,0,16,38]
}
function onPanel(i,pos){
 const mount=mounting(i);
 if(!mount)return pos;
 const [x,y,dx,dy]=mount,cx=facing(i)===plan[i][3]?plan[i][0]:1024-plan[i][0],cy=plan[i][1];
 return [x+clamp(pos[0],cx-dx,cx+dx),y+clamp(pos[1],cy-dy,cy+dy)]
}
function turnLabel(){
 return ['↘','↙','↖','↗'][facing(editing)]+' '+(draftTurn+1)+' / '+turnCount(editing)
}
function previewPose(){
 const indicator=$('turnCount');
 if(indicator)indicator.textContent=turnLabel();
 const [x,y]=onPanel(editing,draft);
 const [ox,oy,scale]=surfaceFrame();
 const px=ox+x*scale,py=oy+y*scale;
 if(px<25||px>viewport.clientWidth-25||py<90||py>viewport.clientHeight*.72)resetScene();
 renderObjects()
}
function rotateDraft(){
 if(editing<0)return;
 draftTurn=(draftTurn+1)%turnCount(editing);
 // A wall anchor changes walls. Floor pieces pivot about their own base.
 if(isWall(editing))draft=[1024-draft[0],draft[1]];
 if(editing===18||editing===19)draft=clampLibrary(editing,...draft);
 previewPose()
}
function restorePose(){
 if(editing<0)return;
 draft=plan[editing].slice(0,2);draftTurn=0;previewPose()
}
function furnish(i,xy,art=visual[i],extra=false){
 const item=i;
 const decor=extra&&i>=10;
 if(decor)i+=plan.length-10;
 const spec=decor?xy:plan[i];
 const [x,y]=extra?xy:onPanel(i,xy),w=spec[2],heading=extra?spec[3]:facing(i);
 const flip=heading%2,back=heading>=2;
 const z=i===9?1:i===7?2:isWall(i)?4:Math.round(y+w*.32);
 // Match the long edge to the floor / wall slope without tipping the verticals.
 const pitch=extra?0:(back?[-.06,0,-.13,0,0,-.105]:[-.13,-.19,-.17,-.18,0,-.12,-.26,-.25,0,.075])[i];
 const artStyle='transform:scaleX('+(flip?-1:1)+') skewY('+Math.atan(pitch)+'rad) scaleY('+(back?(i===0 ? .91 : i===5 ? .93 : .96):1)+')';
 const raw=back?sprite('reverse',backs[i]):sprite('furniture',art);
 const picture=extra?raw:styled(i,back,raw)+linkedAccent(i,back);
 const detailArt=!extra||item===12?detail(item):'';
 const ring=i===editing&&!isWall(i)?'<div class="turnBase" aria-hidden="true"><i style="transform:rotate('+(45+heading*90)+'deg)"></i></div>':'';
 return '<div class="obj '+(i===editing?'focus ':'')+(i===9?'floor ':'')+(extra?'plant ':'')+(flash===i?'installed':'')+'" data-object="'+i+'" style="width:'+w/10.24+'%;left:'+x/10.24+'%;top:'+y/15.36+'%;z-index:'+z+'">'+ring+
  '<div class="pose" style="'+artStyle+'">'+picture+detailArt+'</div></div>'
}
function renderObjects(){
 room.classList.toggle('doorWest',westDoor());
 let html='';
 s.loc.forEach((pos,i)=>{if(i<10&&i!==editing)html+=furnish(i,pos)});
 if(s.step<2&&editing!==0)html+=furnish(0,[557,722],12,true);
 if(s.step<6&&editing!==2)html+=furnish(2,[204,838],13,true);
 if(s.step<10&&editing!==4)html+=furnish(4,[847,783],14,true);
 s.decor.forEach((v,k)=>{if(v)html+=furnish(k+10,decorPlan[k],visual[k+10],true)});
 if(editing>=0&&editing<10)html+=furnish(editing,draft);
 drawLibrary();drawWings();
 $('objects').innerHTML=html;
 flash=-1;
 let spot="";
 if(!hasLibrary()&&editing<0&&!look){
 let i=chapter(),[x,y]=plan[i];
 spot=btn('task',ready()||s.pending?svg('check'):sprite('nails',5),'spot '+(ready()||s.pending?'ready':''),jobs[i][1]+' · Task').replace('<button','<button style="left:'+x/10.24+'%;top:'+y/15.36+'%"')
 }
 $('buildSpot').innerHTML=spot;
}
function beginPlace(i){
 if(!s.loc[i]&&!(s.pending&&i===chapter()))return;
 closeDialog();overview=look=false;editing=i;draftTurn=s.turns?.[i]??0;draft=(s.loc[i]||plan[i]).slice(0,2);setPage('map');resetScene();renderMap()
}
function cancelPlace(){editing=-1;draft=null;resetScene(region);renderMap()}
function constrain(i,x,y){
 if(i>=20)return clampWing(i,x,y);
 if(i>=10)return clampLibrary(i,x,y);
 const [ox,oy]=plan[i];
 const right=facing(i)%2===1;
 if(isWall(i)){
  const slot=mounting(i);
  if(slot){
   const [, ,dx,dy]=slot,cx=Number(right)===plan[i][3]?ox:1024-ox;
   return [Math.round(clamp(x,cx-dx,cx+dx)),Math.round(clamp(y,oy-dy,oy+dy))]
  }
  // Use distance along the wall, measured from the far corner.
  const side=right?1:-1,origin=Math.abs(ox-512);
  const [lo,hi]=i===7?[159,211]:i===6?[47,99]:i===3?[275,413]:[351,421];
  const offset=clamp((x-512)*side,lo,hi);
  x=512+side*offset;
  const line=oy+(offset-origin)*.46;
  y=i===7?line:clamp(y,line-46,line+55)
 }else if(i===8){
  x=clamp(x,251,773);
  y=clamp(y,704+Math.abs(x-512)*.42,938-Math.abs(x-512)*.39)
 }else if(i===9){
  x=clamp(x,362,662);y=clamp(y,766,934-Math.abs(x-512)*.37)
 }else{
  // Project the footprint onto both diagonals. Taller furniture may overlap
  // the wall while its feet must remain inside the parquet.
  const w=plan[i][2],base=w*[.3,0,.27,0,.43,.21][i];
  const span=w*(i===4?.23:.43),depth=w*(i===4?.22:.15);
  const left=right?span:depth,east=right?depth:span;
  x=clamp(x,46+span+depth,978-span-depth);
  const minY=583+Math.max(.46*(512-x)+left,.46*(x-512)+east);
  const maxY=Math.min(1047-depth,1118-Math.max(.59*(x-512)+left,.59*(512-x)+east));
  y=clamp(y,minY-base,maxY-base)
 }
 return [Math.round(x),Math.round(y)]
}
function applyPlace(){
 if(editing<0)return;
 const id=editing,adding=!s.loc[id];
 if(adding){
 if(!install(...draft))return;
 }else s.loc[id]=draft.slice();
 if(draftTurn||s.turns){s.turns??=Array(10).fill(0);while(id>=s.turns.length)s.turns.push(...Array(10).fill(0));s.turns[id]=draftTurn}
 editing=-1;draft=null;flash=id;undo=null;selected=-1;save();resetScene(roomOf(id));renderAll();
 const el=document.querySelector('[data-object="'+id+'"]');if(el)burst(el,22);
 chime('win');ambience.buzz('install');if(adding){playLinks(id);showCompletion(id);}else toast("배치가 저장됐어요.")
}
let tappedFurniture=-1,tappedArea=-1,tappedSpot=false,tappedLaunch=false;
const fingers=new Map();
let touchBase=null,slid=false,dragFurniture=false,dragOffset=[0,0],startPoint=[0,0];
function gesturePoint(){
 const [a,b]=fingers.values();if(!a)return null;
 return {x:b?(a[0]+b[0])/2:a[0],y:b?(a[1]+b[1])/2:a[1],d:b?Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])):0}
}
function surfacePoint(e){const r=viewport.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
viewport.addEventListener('pointerdown',e=>{
 if(e.button)return;
 stopMapMotion();
 const p=surfacePoint(e);
 if(!fingers.size){
  slid=false;startPoint=p;
  tappedFurniture=Number(e.target.closest('.obj:not(.plant)')?.dataset.object??-1);
  tappedArea=Number(e.target.closest('[data-area]')?.dataset.area??-1);
  tappedLaunch=!!e.target.closest('#launch,.pierRide');
  tappedSpot=!!e.target.closest('.spot');
  dragFurniture=editing>=0&&!!e.target.closest('.focus');
  if(dragFurniture){const [x,y,z]=surfaceFrame();dragOffset=[draft[0]-(p[0]-x)/z,draft[1]-(p[1]-y)/z]}
 }else{slid=true;dragFurniture=false}
 fingers.set(e.pointerId,p);touchBase=gesturePoint();viewport.setPointerCapture(e.pointerId)
});
viewport.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId)||!touchBase)return;
 const p=surfacePoint(e);fingers.set(e.pointerId,p);
 if(!slid&&Math.hypot(p[0]-startPoint[0],p[1]-startPoint[1])<5)return;
 slid=true;const now=gesturePoint();
 if(dragFurniture&&editing>=0){
  const [ox,oy,z]=surfaceFrame();draft=constrain(editing,(p[0]-ox)/z+dragOffset[0],(p[1]-oy)/z+dragOffset[1]);
  const el=$(editing>=20?'wings':editing>=10?'salonItems':'objects').querySelector('.focus');
  if(el){const [x,y]=onPanel(editing,draft);el.style.left=editing>=10?x+'px':x/10.24+'%';el.style.top=editing>=10?y+'px':y/15.36+'%'}
 }else{
  const ratio=touchBase.d&&now.d?now.d/touchBase.d:1;
  magnify(zoom*ratio,now.x,now.y,now.x-touchBase.x,now.y-touchBase.y)
 }
 touchBase=now
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(evt,e=>{
 if(!fingers.has(e.pointerId))return;
 const [x,y]=surfacePoint(e);
 const tap=!slid&&evt==='pointerup'&&Math.hypot(x-startPoint[0],y-startPoint[1])<7;
 fingers.delete(e.pointerId);touchBase=gesturePoint();
 if(tap){
  if(editing>=0&&!dragFurniture){const [dx,dy]=mounting(editing)||[0,0];const [ox,oy,z]=surfaceFrame();draft=constrain(editing,(x-ox)/z-dx,(y-oy)/z-dy);renderObjects()}
  else if(!look&&editing<0){
   if(tappedArea>=0)exploreArea(tappedArea);
   else if(tappedLaunch)crossRiver();
   else if(tappedSpot)doTask();
   else if(tappedFurniture>=0&&s.loc[tappedFurniture]&&!overview){if(canTrace(tappedFurniture))openReference(tappedFurniture);else beginPlace(tappedFurniture)}
  }
 }
 if(!fingers.size)dragFurniture=false
});
viewport.addEventListener('click',e=>{if(e.detail>0)e.stopPropagation()},true);
viewport.addEventListener('wheel',e=>{
 e.preventDefault();const p=surfacePoint(e);
 const factor=e.deltaMode===1 ? .035 : e.deltaMode===2 ? .45 : .0022;
 magnify(zoom*Math.exp(-e.deltaY*factor),...p)
},{passive:false});
setupEstate();
new ResizeObserver(()=>{positionScene();weather()}).observe(viewport);
let leaves=[],leafFrame=0,lastTime=0;
function drawLeaves(t){
 leafFrame=0;
 if(!s.motion||document.hidden||!viewport.clientWidth||overview||!showFoyerFX)return;
 leafFrame=requestAnimationFrame(drawLeaves);
 if(t-lastTime<32)return;
 const dt=Math.min(.08,(t-lastTime)/1000);lastTime=t;
 const c=$('weather'),w=c.clientWidth,h=c.clientHeight,r=Math.min(1.5,devicePixelRatio);
 if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
 const ctx=c.getContext('2d');ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h);
 hallLight(ctx,t/1000);
 if(leaves.length<8)leaves.push({x:Math.random()*w*1.3,y:Math.random()*h,v:25+Math.random()*30,a:Math.random()*7,k:.45+Math.random()*.7});
 for(const l of leaves){
 l.a+=dt*(1.45+l.k);l.x+=dt*(Math.sin(l.a)*31-14);l.y+=dt*(l.v+7*Math.cos(l.a));
 if(l.x< -18||l.y>h+18){l.y=-12;l.x=Math.random()*w*1.3}
 ctx.save();ctx.translate(l.x,l.y);ctx.rotate(Math.sin(l.a)*1.3+l.a*.42);ctx.scale(l.k,l.k*Math.cos(l.a*.83));ctx.globalAlpha=.9;
 ctx.fillStyle=l.k>.83?'#9aaf25':'#f2bf36';ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-3,-8,9,0);ctx.quadraticCurveTo(1,8,-8,0);ctx.fill();ctx.fillStyle='#45651c88';ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(9,0);ctx.quadraticCurveTo(1,8,-8,0);ctx.fill();ctx.restore()
 }
}
function weather(){
 wingWeather();
 if(leafFrame)cancelAnimationFrame(leafFrame);leafFrame=0;
 const c=$('weather');
 c.hidden=!s.motion||!showFoyerFX||overview||document.hidden||!viewport.clientWidth||game.inert||dialog.open;
 room.classList.toggle('paused',c.hidden);
 library.classList.toggle('paused',!s.motion||overview||document.hidden||!viewport.clientWidth||game.inert||dialog.open||viewX+432*worldScale<0||viewY+1040*worldScale<0);
 if(!c.hidden)leafFrame=requestAnimationFrame(drawLeaves)
}
new MutationObserver(weather).observe($('game'),{attributes:true,attributeFilter:['inert']});
document.addEventListener('visibilitychange',weather);
window.addEventListener('resize',weather);

// These layers share the furniture's transform and depth, including during a move.
function detail(i){
 if(i===1)return '<svg class="letter" viewBox="0 0 80 52" aria-hidden="true"><rect x="2" y="1" width="76" height="50" rx="3" fill="#ffdfae" stroke="#905525" stroke-width="2"/><path d="M3 49L37 19L77 49" fill="#fff0d2" stroke="#d8a774"/><path d="M3 3L40 32L77 3" fill="#fff9e3" stroke="#ac7240"/><circle cx="40" cy="30" r="7" fill="#ac3921" stroke="#ffae49"/></svg>';
 if(i===5)return '<svg class="tabby" viewBox="0 0 128 96" aria-hidden="true">'+
 '<defs><linearGradient id="fur" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#ffdc91"/><stop offset=".45" stop-color="#df8d41"/><stop offset="1" stop-color="#9f4b20"/></linearGradient></defs>'+
 '<ellipse cx="60" cy="65" rx="49" ry="13" fill="#4b210d70"/>'+
 '<g class="nap"><path d="M14 60Q13 27 54 23Q93 20 100 49Q103 67 64 71Q22 77 14 60Z" fill="url(#fur)" stroke="#783717" stroke-width="2"/>'+
 '<path d="M29 32Q28 45 37 52L38 27M47 24Q42 34 55 43L56 23M66 24L72 37L75 26" fill="#a74d20"/>'+
 '<path d="M50 67Q62 50 90 55Q116 60 108 66Q83 72 50 67Z" fill="#fff0d7"/>'+
 '<path d="M61 39L62 14L80 26Q90 23 99 26L116 12L112 39Q120 65 91 67Q55 68 61 39Z" fill="url(#fur)" stroke="#783717" stroke-width="2"/>'+
 '<path d="M65 32L65 20L74 27M103 29L112 19L110 33" fill="#dd8271"/>'+
 '<path d="M77 27L82 37L85 25M89 25L92 37L96 25" fill="#af541f"/>'+
 '<path d="M66 54Q79 55 89 41Q95 54 111 53Q98 73 76 65" fill="#fff3d9"/>'+
 '<path d="M72 44q5 6 10 0m14 0q5 5 10 -1" fill="none" stroke="#482810" stroke-width="2.7" stroke-linecap="round"/><path d="M85 53L93 53L89 57Z" fill="#a13827"/></g>'+
 '<g class="tail" stroke-linecap="round" fill="none"><path d="M30 54C-3 86 46 92 65 79" stroke="#74371b" stroke-width="15"/><path d="M30 54C-3 86 46 92 65 79" stroke="#d57b36" stroke-width="12"/><path d="M21 66l-1 4m7 11l4 2m12 1h4" stroke="#9f4924" stroke-width="11"/><path d="M57 82l9-4" stroke="#ffe7bf" stroke-width="12"/></g></svg>';
 if(i===12)return '<i class="readingLight"></i>';
 return ''
}
const butterflyWing=new Path2D('M0 0C10 -27 32 -28 25 -11Q24 -5 16 -1C31 9 16 26 6 13Z');
function butterfly(ctx,x,y,time,blue){
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(time*2.1)*.8+.45);
 const size=blue ? .8 : 1;ctx.scale(size,size);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side*(.16+.84*Math.abs(Math.cos(time*14))),1);
  ctx.fillStyle=blue?'#66ddeb':'#ffaf27';ctx.strokeStyle='#532a1c';ctx.lineWidth=3.4;
  ctx.fill(butterflyWing);ctx.stroke(butterflyWing);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(16,-1);ctx.moveTo(5,0);ctx.lineTo(21,-17);ctx.strokeStyle='#5d2d1788';ctx.lineWidth=1.3;ctx.stroke();
  ctx.fillStyle='#fff8cd';ctx.beginPath();ctx.arc(21,-14,2.6,0,7);ctx.arc(14,9,2,0,7);ctx.fill();ctx.restore()
 }
 ctx.fillStyle='#412013';ctx.beginPath();ctx.ellipse(0,0,2.6,12,0,0,7);ctx.fill();ctx.restore()
}
function hallLight(ctx,t){
 ctx.save();ctx.translate(baseX,baseY);ctx.scale(sf,sf);
 const sway=22*Math.sin(.62*t);
 // Light shafts and pollen stay pinned to the foyer when zooming.
 const light=ctx.createLinearGradient(248,492,444,844);
 light.addColorStop(0,'rgba(255,251,193,.18)');light.addColorStop(1,'rgba(255,237,158,0)');
 ctx.fillStyle=light;ctx.globalAlpha=.72+.28*Math.sin(.91*t);
 for(const x of [180,291]){
  const y=521-(x-180)*.47;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+67,y-32);ctx.lineTo(x+373+sway,y+323);ctx.lineTo(x+146+sway,y+378);ctx.fill()
 }
 ctx.fillStyle='#fff7c3';
 for(let i=0;i<23;i++){
  const phase=(i*.618+t*.055)%1;
  const px=204+i*11+23*Math.sin(t*.82+i*71),py=804-314*phase+21*Math.sin(i*20);
  ctx.globalAlpha=(.62+.28*Math.sin(2*t+i))*Math.sin(phase*Math.PI);
  ctx.beginPath();ctx.arc(px,py,i%3+1.1,0,7);ctx.fill()
 }
 ctx.globalAlpha=1;
 butterfly(ctx,142+93*Math.sin(t*.68)+22*Math.sin(t*3.44),1082+68*Math.cos(t*1.41)+13*Math.sin(t*4),t,false);
 butterfly(ctx,844+88*Math.cos(.43*t)+28*Math.sin(1.77*t),1040+71*Math.cos(.83*t)+16*Math.cos(t*3.5),t+4,true);
 if(s.step>=10)butterfly(ctx,836+108*Math.cos(.45*t),1122+80*Math.sin(t*1.11)+18*Math.sin(2.8*t),t*.83,true);
 if(editing<0)for(const [index,dx,dy] of [[0,-33,-28],[4,-9,-43],[7,14,16],[8,54,-54]]){
  if(!s.loc[index])continue;
  const k=Math.max(0,Math.cos(1.13*t+index*2.6))**12;
  if(k<.025)continue;
  const [x,y]=s.loc[index];ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(t*.46);ctx.scale(k,k);
  ctx.fillStyle='#fffbdc';ctx.beginPath();ctx.moveTo(0,-20);ctx.quadraticCurveTo(1,-2,16,0);ctx.quadraticCurveTo(2,1,0,20);ctx.quadraticCurveTo(-2,1,-16,0);ctx.quadraticCurveTo(-2,-2,0,-20);ctx.fill();ctx.restore()
 }
 ctx.restore()
}
