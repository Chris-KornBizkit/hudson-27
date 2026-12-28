"use strict";
// Both maps share the existing world transform. Save anchors are local to their painting.
const riverTop=-1210,estateMiddle=(riverTop+1254)/2;
const river=$('river'),ferryButton=$('launch');
const riverFrames={
 style0:[1983,793,[[74,21,261,347],[418,75,310,263],[780,80,397,249],[1246,5,249,362],[1589,66,355,294],[57,396,275,377],[460,397,227,372],[774,388,369,372],[1218,389,279,377],[1555,460,402,295]]],
 style1:[1983,793,[[66,27,261,340],[428,90,301,263],[785,71,383,276],[1248,12,278,369],[1596,55,345,310],[56,387,276,395],[445,387,232,382],[737,387,407,381],[1184,387,334,385],[1558,458,410,292]]],
 style2:[1983,793,[[79,19,239,352],[437,89,337,268],[820,121,361,212],[1247,13,259,360],[1590,64,345,310],[59,400,276,380],[455,401,223,373],[756,407,386,366],[1203,410,303,362],[1561,465,401,280]]],
 kit:[1254,1254,[[15,33,190,174],[229,51,181,149],[439,22,160,190],[641,44,180,153],[847,51,188,137],[1060,23,179,187],[20,241,175,172],[230,244,171,163],[420,243,203,160],[636,232,169,191],[826,237,204,177],[1038,229,211,192],[14,452,183,156],[217,452,195,163],[422,451,195,164],[636,446,185,166],[842,442,183,178],[1047,440,196,181],[23,646,172,181],[223,644,170,176],[438,644,153,186],[657,626,126,206],[827,653,205,160],[1079,630,134,208],[6,835,200,204],[216,848,195,179],[421,848,200,183],[638,844,184,188],[839,851,197,175],[1052,853,192,180],[20,1050,188,189],[222,1049,190,188],[427,1055,172,174],[620,1050,208,179],[836,1056,202,171],[1047,1052,197,191]]],
 cargo:[1448,1086,[[44,4,1362,308],[57,331,188,269],[370,321,104,295],[578,358,235,234],[905,345,190,254],[1165,331,244,271],[40,632,181,188],[279,623,266,203],[582,635,245,180],[860,648,268,171],[1152,621,283,193],[13,866,302,163],[313,839,294,235],[634,836,220,242],[901,837,234,224],[1179,834,242,245]]]
};
function riverSprite(key,i,cls=''){
 const [W,H,frames]=riverFrames[key],[x,y,w,h]=frames[i],k=Math.max(w,h);
 return '<span class="sprite customArt '+cls+'" aria-hidden="true"><i style="width:'+100*w/k+'%;height:'+100*h/k+'%"><img loading="'+(key==='kit'?'eager':'lazy')+'" decoding="async" alt="" src="assets/river-'+key+'.webp" style="width:'+100*W/w+'%;height:'+100*H/h+'%;left:'+(-100*x/w)+'%;top:'+(-100*y/h)+'%"></i></span>'
}
const northFocus=()=>viewport.clientHeight<680?-255:-356;
let atHouse=false,riverOwner=null;
function landingFocus(){
 const c=chapter();
 return [c>=100&&c<110?clamp(plan[c][0],552,702):627,c<105?-131:northFocus()]
}
function updateRiver(w,h,stop){
 if(s!==riverOwner){
  riverOwner=s;atHouse=chapter()>=105;
 }
 const top=viewY+riverTop*worldScale,bottom=viewY+(riverTop+1254)*worldScale;
 const hidden=!w||!h||bottom< -40||top>h+40;
 if(river.hidden!==hidden)river.hidden=hidden;
 if(hidden)return;
 if(!river.classList.contains('visible'))river.classList.add('visible');
 const c=chapter();
 if(!river.classList.contains('near')&&worldScale>.38&&bottom>h*.13&&top<h){
  river.classList.add('near')
 }
 river.classList.toggle('lit',c>=100);
 river.classList.toggle('arrival',c>=105);
 river.classList.toggle('lamps',c>=107);
 river.classList.toggle('open',c>=110);
 river.classList.toggle('paused',stop||viewY-260*worldScale>h||bottom<0);
 if(c<105)atHouse=false;
 if(ferryButton.hidden!==(c<102))ferryButton.hidden=c<102;
 if(c>=102&&!ferryButton.firstChild)ferryButton.innerHTML=riverSprite('cargo',0);
 const locked=editing>=0||c<105||overview||look;
 if(ferryButton.disabled!==locked)ferryButton.disabled=locked;
 river.classList.toggle('canRide',!locked);
 ferryButton.classList.toggle('north',atHouse);
}
function crossRiver(first=false){
 if(chapter()<105||overview||editing>=0)return;
 closeDialog();look=false;
 atHouse=first||!atHouse;
 ferryButton.classList.toggle('north',atHouse);
 glideTo(627,atHouse?northFocus():-120,atHouse?1.12:1.05,10,1050);
 if(!first){chime('tap');toast(atHouse?'본관 현관으로 이동합니다.':'생활관 정원으로 돌아갑니다.')}
}
ferryButton.addEventListener('click',e=>{if(e.detail===0)crossRiver()});

function firstTicket(){
 if(chapter()<100)return;
 popup('첫 배표','<div class="bigItem">'+riverSprite('kit',28)+'</div>'+
  talk(3,'어제 만찬을 마치고 준공 문장을 닦다가 나루 번호를 찾았어요. 인원은 넷인데 표가 다섯 장이네요.')+
  '<p>베라 선장의 메모 · “다섯 번째 손님에겐 바퀴가 네 개 달렸어요. 저 짐까지 태워야 출발하죠.”</p>'+
  '<p>생활관 문장과 정원 계단의 도안을 본떠 첫 배표를 찍습니다. 기존 가구는 그대로 남아요.</p>'+
  actions(btn('visit:10','River Landing','soft'),chapter()===100?btn('recipe','Workshop','mainBtn'):btn('project:100','도안 보기','mainBtn')))
}

// A replay uses the player's actual anchors and finishes. No timers, rewards or save writes.
let crossing=null;
function stopCrossing(){
 if(!crossing)return;
 const {animations,props}=crossing;crossing=null;
 animations.forEach(a=>a.cancel());props.remove()
}
function houseTour(){
 look=true;setPage('map');overview=true;
 glideTo(627,estateMiddle,fit(viewport.clientWidth,viewport.clientHeight).min,10,1100);
 renderMap()
}
function firstCrossing(){
 if(!complete())return;
 goHome(true);
 if(!s.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return houseTour();
 atHouse=true;centerX=627;centerY=-225;zoom=.97;positionScene();
 const props=document.createElement('div');
 props.className='crossingProps';
 props.innerHTML=sprite('furniture',13)+jobIcon(109,true);
 wingLayer.querySelector('[data-wing="8"]').append(props);
 const animations=[],movie=crossing={props,animations};
 const play=(el,frames)=>animations.push(el.animate(frames,{duration:4320,fill:'both'}));
 const xy=(x,y)=>x+'px '+y+'px';
 const [cx,cy]=s.loc[105],[dx,dy]=s.loc[109],[gx,gy]=s.loc[108];
 const point=([x,y],offset,opacity=1)=>({translate:xy(x,y),offset,opacity});
 const sail=[{translate:xy(-111,102),offset:0},{translate:xy(-111,102),offset:.17},{translate:xy(0,0),offset:.44},{translate:xy(0,0),offset:1}];
 play(ferryButton,sail);
 play(props.children[0],[point(s.loc[100],0),point(s.loc[104],.12),point([568,1064],.17),point([679,962],.44),point([cx,cy-16],.58),point([gx,gy-20],.77),point([gx,gy-44],.8,0),point([gx,gy-44],1,0)]);
 const part=i=>wingLayer.querySelector('[data-object="'+i+'"] .pose');
 play(part(105),[point([0,0],0),point([0,0],.58),point([gx-cx,gy-cy],.77),point([0,0],.98)]);
 play(part(108).firstElementChild,[{scale:'1 1',offset:.62},{scale:'.2 1',offset:.70},{scale:'1 1',offset:.8}]);
 play(props.children[1],[point([gx,gy],0,0),point([gx,gy],.74,0),point([dx,dy-65],.9),point([dx,dy-22],1)]);
 animations[0].onfinish=()=>{if(crossing===movie){stopCrossing();houseTour()}}
}
