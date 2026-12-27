"use strict";
// Screen-space anchors on a fixed isometric floor. Separate depth order and wall constraints.
const plan=[
 [480,598,172,0],[102,605,106,0],[207,825,189,0],[832,580,145,1],[838,792,152,1],
 [302,688,240,0],[559,437,96,1],[698,528,248,1],[692,875,230,1],[480,844,376,0],
 [927,772,125,1],[118,784,91,0],[428,612,165,0],[334,910,112,0]
];
const visual=[0,1,2,3,4,5,6,7,8,9,10,11,15,13];
let editing=-1,draft=null,overview=false,look=false,flash=-1;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const viewport=$("viewport"),room=$("foyer"),estate=$("estate");
let zoom=1,panX=0,panY=0,sf=1,baseX=0,baseY=0;
const desktop=()=>matchMedia("(min-width:900px) and (min-height:580px)").matches;
function positionScene(){
 const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
 const bw=overview?1536:1024,bh=overview?1024:1536;
 const unit=overview?w/bw:Math.min(w/1024*1.02,h/(look?1130:1360));
 sf=unit*zoom;
 const ow=sf*bw,oh=sf*bh;
 const rx=Math.max(0,(ow-w)/2),ry=Math.max(0,(oh-h)/2);
 panX=clamp(panX,-rx,rx);panY=clamp(panY,-ry,ry);
 baseX=(w-ow)/2+panX;baseY=(h-oh)/2+panY;
 const el=overview?estate:room;
 el.style.width=ow+"px";el.style.height=oh+"px";el.style.transform='translate3d('+baseX+'px,'+baseY+'px,0)';
 estate.style.visibility=overview?"visible":"hidden";room.style.visibility=overview?"hidden":"visible";
 viewport.style.background=overview?'#163f34a3':'';
}
function resetScene(){panX=panY=0;zoom=1;positionScene()}
function magnify(target,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){
 const n=clamp(target,1,3.6),ratio=n/zoom;
 panX=cx-viewport.clientWidth/2-(cx-viewport.clientWidth/2-panX)*ratio;
 panY=cy-viewport.clientHeight/2-(cy-viewport.clientHeight/2-panY)*ratio;
 zoom=n;positionScene();
}
function showEstate(b){
 if(editing>=0)return;
 overview=b;resetScene();renderMap()
}
function furnish(i,xy,art=visual[i],extra=false){
 const [x,y]=xy,w=plan[i][2],flip=plan[i][3];
 const z=i===9?1:i===7?2:i===1||i===3||i===6?4:Math.round(y+w*.32);
 return '<div class="obj '+(i===editing?'focus ':'')+(i===9?'floor ':'')+(extra?'plant ':'')+(flip?'mirror ':'')+(flash===i?'installed':'')+'" data-object="'+i+'" style="width:'+w/10.24+'%;left:'+x/10.24+'%;top:'+y/15.36+'%;z-index:'+z+'">'+sprite('furniture',art)+'</div>'
}
function renderObjects(){
 let html='';
 s.loc.forEach((pos,i)=>{if(i!==editing)html+=furnish(i,pos)});
 if(s.step<2&&editing!==0)html+=furnish(0,[557,722],12,true);
 if(s.step<6&&editing!==2)html+=furnish(2,[204,838],13,true);
 if(s.step<10&&editing!==4)html+=furnish(4,[847,783],14,true);
 s.decor.forEach((v,k)=>{if(v)html+=furnish(k+10,plan[k+10],visual[k+10],true)});
 if(editing>=0)html+=furnish(editing,draft);
 $('objects').innerHTML=html;
 flash=-1;
 let spot="";
 if(!complete()&&editing<0&&!look){
 let i=chapter(),[x,y]=plan[i];
 spot=btn('task',ready()||s.pending?svg('check'):sprite('nails',5),'spot '+(ready()||s.pending?'ready':''),jobs[i][1]+' · Task').replace('<button','<button style="left:'+x/10.24+'%;top:'+y/15.36+'%"')
 }
 $('buildSpot').innerHTML=spot;
}
function beginPlace(i){
 if(!s.loc[i]&&!(s.pending&&i===chapter()))return;
 closeDialog();overview=look=false;editing=i;draft=(s.loc[i]||plan[i]).slice(0,2);setPage('map');resetScene();renderMap()
}
function cancelPlace(){editing=-1;draft=null;renderMap()}
function constrain(i,x,y){
 let [ox,oy]=plan[i];
 if([1,3,6,7].includes(i)){
  x=clamp(x,ox-(i===6?15:42),ox+(i===6?15:42));
  y=oy+(x-ox)*(i===1?-.49:.49)+clamp(y-oy,i===7?-3:-23,i===7?3:23)
 }else if(i===5||i===0){
  x=clamp(x,ox-(i===0?28:58),ox+(i===0?28:58));
  y=oy-(x-ox)*.49+clamp(y-oy,0,165);
 }else if(i===8){x=clamp(x,618,772);y=clamp(y,813,908)-(x-665)*.51}
 else if(i===9){x=clamp(x,394,600);y=clamp(y,767,933)}
 else{
  x=clamp(x,127,904);
  y=clamp(y,631+Math.abs(x-511)*.5,1040-Math.abs(x-512)*.51);
 }
 return [Math.round(x),Math.round(y)]
}
function applyPlace(){
 if(editing<0)return;
 const id=editing,adding=!s.loc[id];
 if(adding){
 if(!install(...draft))return;
 }else s.loc[id]=draft.slice();
 editing=-1;draft=null;flash=id;undo=null;selected=-1;save();renderAll();
 const el=document.querySelector('[data-object="'+id+'"]');if(el)burst(el,22);
 chime('win');if(adding)showCompletion(id);else toast("배치가 저장됐어요.")
}
let tappedFurniture=-1;
let fingers=new Map(),touchBase=null,slid=false,dragFurniture=false,dragOffset=[0,0],startPoint=[0,0],lastZoomSwap=0;
function sample(){
 const [a,b]=fingers.values();if(!a)return null;
 return {x:b?(a[0]+b[0])/2:a[0],y:b?(a[1]+b[1])/2:a[1],d:b?Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])):0}
}
function surfacePoint(e){const r=viewport.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
viewport.addEventListener('pointerdown',e=>{
 if(e.button||e.target.closest('button'))return;
 let p=surfacePoint(e);
 if(!fingers.size){
 slid=false;startPoint=p;
 tappedFurniture=Number(e.target.closest('.obj:not(.plant)')?.dataset.object??-1);
 dragFurniture=editing>=0&&!!e.target.closest('.focus');
 if(dragFurniture)dragOffset=[draft[0]-(p[0]-baseX)/sf,draft[1]-(p[1]-baseY)/sf]
 }else{slid=true;dragFurniture=false}
 fingers.set(e.pointerId,p);touchBase=sample();viewport.setPointerCapture(e.pointerId)
});
viewport.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId)||!touchBase)return;
 const p=surfacePoint(e);fingers.set(e.pointerId,p);
 if(!slid&&Math.hypot(p[0]-startPoint[0],p[1]-startPoint[1])<4)return;
 slid=true;const now=sample();
 if(dragFurniture){draft=constrain(editing,(p[0]-baseX)/sf+dragOffset[0],(p[1]-baseY)/sf+dragOffset[1]);
 const el=$('objects').querySelector('.focus');el.style.left=draft[0]/10.24+'%';el.style.top=draft[1]/15.36+'%';
 }else{
 panX+=now.x-touchBase.x;panY+=now.y-touchBase.y;
 if(touchBase.d&&now.d){
 if(zoom===1&&!overview&&editing<0&&now.d<touchBase.d&&Date.now()-lastZoomSwap>850&&touchBase.d>50){
 if(!fingers.pad)fingers.pad=touchBase.d;
 if(now.d<fingers.pad*.74){showEstate(true);lastZoomSwap=Date.now()}
 }else magnify(zoom*now.d/touchBase.d,now.x,now.y);
 }else positionScene()
 }
 touchBase=now
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(evt,e=>{
 if(!fingers.has(e.pointerId))return;
 const [x,y]=surfacePoint(e);
 if(!slid&&evt==='pointerup'&&editing<0&&tappedFurniture>=0&&!look&&s.loc[tappedFurniture])beginPlace(tappedFurniture);
 else if(!slid&&evt==='pointerup'&&editing>=0&&!dragFurniture){draft=constrain(editing,(x-baseX)/sf,(y-baseY)/sf);renderObjects()}
 fingers.delete(e.pointerId);touchBase=sample();fingers.pad=0;if(!fingers.size)dragFurniture=false
});
viewport.addEventListener('wheel',e=>{e.preventDefault();const p=surfacePoint(e);magnify(zoom*Math.exp(-e.deltaY*.0022),...p)},{passive:false});
new ResizeObserver(positionScene).observe(viewport);
let leaves=[],leafFrame=0,lastTime=0;
function drawLeaves(t){
 leafFrame=0;
 if(!s.motion||document.hidden||!viewport.clientWidth||overview)return;
 leafFrame=requestAnimationFrame(drawLeaves);
 if(t-lastTime<32)return;
 const dt=Math.min(.08,(t-lastTime)/1000);lastTime=t;
 const c=$('weather'),w=c.clientWidth,h=c.clientHeight,r=Math.min(1.5,devicePixelRatio);
 if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
 const ctx=c.getContext('2d');ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,w,h);
 if(leaves.length<11)leaves.push({x:Math.random()*w*1.3,y:Math.random()*h,v:25+Math.random()*30,a:Math.random()*7,k:.45+Math.random()*.7});
 for(const l of leaves){
 l.a+=dt*(1.45+l.k);l.x+=dt*(Math.sin(l.a)*31-14);l.y+=dt*(l.v+7*Math.cos(l.a));
 if(l.x< -18||l.y>h+18){l.y=-12;l.x=Math.random()*w*1.3}
 ctx.save();ctx.translate(l.x,l.y);ctx.rotate(Math.sin(l.a)*1.3+l.a*.42);ctx.scale(l.k,l.k*Math.cos(l.a*.83));ctx.globalAlpha=.9;
 ctx.fillStyle=l.k>.83?'#9aaf25':'#f2bf36';ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-3,-8,9,0);ctx.quadraticCurveTo(1,8,-8,0);ctx.fill();ctx.fillStyle='#45651c88';ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(9,0);ctx.quadraticCurveTo(1,8,-8,0);ctx.fill();ctx.restore()
 }
}
function weather(){
 if(leafFrame)cancelAnimationFrame(leafFrame);leafFrame=0;
 const c=$('weather');c.hidden=!s.motion||overview;
 if(!c.hidden)leafFrame=requestAnimationFrame(drawLeaves)
}
document.addEventListener('visibilitychange',weather);
window.addEventListener('resize',weather);
