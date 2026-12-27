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
 return '<div class="obj '+(i===editing?'focus ':'')+(i===9?'floor ':'')+(extra?'plant ':'')+(flip?'mirror ':'')+(flash===i?'installed':'')+'" data-object="'+i+'" style="width:'+w/10.24+'%;left:'+x/10.24+'%;top:'+y/15.36+'%;z-index:'+z+'">'+sprite('furniture',art)+(!extra||i===12?detail(i):'')+'</div>'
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
 chime('win');ambience.buzz('install');if(adding)showCompletion(id);else toast("배치가 저장됐어요.")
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
 if(leafFrame)cancelAnimationFrame(leafFrame);leafFrame=0;
 const c=$('weather');
 c.hidden=!s.motion||overview||document.hidden||!viewport.clientWidth||game.inert||dialog.open;
 room.classList.toggle('paused',c.hidden);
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
 butterfly(ctx,193+104*Math.sin(t*.68)+22*Math.sin(t*3.44),181+58*Math.cos(t*1.41)+13*Math.sin(t*4),t,false);
 butterfly(ctx,844+88*Math.cos(.43*t)+28*Math.sin(1.77*t),1040+71*Math.cos(.83*t)+16*Math.cos(t*3.5),t+4,true);
 if(s.step>=10)butterfly(ctx,826+108*Math.cos(.45*t),245+80*Math.sin(t*1.11)+18*Math.sin(2.8*t),t*.83,true);
 if(editing<0)for(const [index,dx,dy] of [[0,-33,-28],[4,-9,-43],[7,14,16],[8,54,-54]]){
  if(!s.loc[index])continue;
  const k=Math.max(0,Math.cos(1.13*t+index*2.6))**12;
  if(k<.025)continue;
  const [x,y]=s.loc[index];ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(t*.46);ctx.scale(k,k);
  ctx.fillStyle='#fffbdc';ctx.beginPath();ctx.moveTo(0,-20);ctx.quadraticCurveTo(1,-2,16,0);ctx.quadraticCurveTo(2,1,0,20);ctx.quadraticCurveTo(-2,1,-16,0);ctx.quadraticCurveTo(-2,-2,0,-20);ctx.fill();ctx.restore()
 }
 ctx.restore()
}
