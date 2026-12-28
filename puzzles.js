"use strict";
// All ten games have three independent rounds. Only first clears affect the save.
const puzzleRules=(()=>{
 const seq=n=>Array.from({length:n},(_,i)=>i);
 function mix(a){
  const b=a.slice();
  for(let i=b.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
  return b
 }
 const shuffled=a=>{const b=mix(a);return b.every((v,i)=>a[i]===v)?a.slice(1).concat(a[0]):b};
 const same=(a,b)=>a.join()===b.join();
 const mod=(a,n)=>(a%n+n)%n;
 function adjacent(i,n){
  return [i>=n?i-n:-1,i%n<n-1?i+1:-1,i<n*(n-1)?i+n:-1,i%n?i-1:-1]
 }
 function network(q){
  const wet=new Set(),stops=[0];
  if(q.cells[0]&8)wet.add(0);
  else return wet;
  for(const a of stops)adjacent(a,q.n).forEach((b,d)=>{
   if(b>=0&&!wet.has(b)&&q.cells[a]&(1<<d)&&q.cells[b]&(1<<((d+2)%4))){
    wet.add(b);stops.push(b)
   }
  });
  return wet
 }
 function pipes(r){
  const n=r===2?5:4,road=[0],paths=[
   [1,5,4,8,9,10,14,15],
   [4,8,12,13,9,5,1,2,6,7,11,10,14,15],
   [1,6,5,10,15,16,11,12,7,2,3,8,9,14,13,18,17,22,23,24]
  ];
  road.push(...paths[r]);
  const goal=seq(n*n).map(()=>mix([3,6,9,12,5,10])[0]);
  road.forEach((a,i)=>{
   const around=adjacent(a,n);
   goal[a]=(i?1<<around.indexOf(road[i-1]):8)|(i+1===road.length?2:1<<around.indexOf(road[i+1]))
  });
  const cells=goal.map(v=>rotate(v,Math.floor(Math.random()*4)));
  cells[0]=rotate(goal[0],1);
  return {n,road,goal,cells}
 }
 function rotate(v,n=1){return ((v<<n)|(v>>(4-n)))&15}
 function pour(q,state,a,b){
  const amount=Math.min(state[a],q.cap[b]-state[b]),v=state.slice();
  v[a]-=amount;v[b]+=amount;return v
 }
 // Shortest reachable pour from the current volumes, including detours by the player.
 function waterHint(q){
  const queue=[[q.cells,null]],visited=new Set([q.cells.join()]);
  for(const [v,first] of queue){
   if(same(v,q.goal))return first;
   for(const a of seq(3))for(const b of seq(3)){
    const next=pour(q,v,a,b),key=next.join();
    if(a===b||visited.has(key))continue;
    visited.add(key);queue.push([next,first||[a,b]])
   }
  }
  return null
 }
 function groups(a){return a.join('').split(/0+/).filter(Boolean).map(x=>x.length).join(' ')||'0'}
 function clues(c,n){
  return seq(n*2).map(j=>groups(seq(n).map(i=>c[j<n?j*n+i:i*n+j-n])))
 }
 function toggle(v,i){for(const b of [i,...adjacent(i,3)])if(b>=0)v^=1<<b;return v}
 function lightsHint(v){
  for(let mask=1;mask<512;mask++){
   let x=v;for(let i=0;i<9;i++)if(mask&(1<<i))x=toggle(x,i);
   if(x===511)return seq(9).find(i=>mask&(1<<i))
  }
 }
 function start(k,r){
  const q={k,r,sel:-1,won:false,message:''},n=r+3;
  switch(k){
   case 10:{
    // Each passenger has a distinct route AND serial number. Punch both halves in manifest order.
    const manifest=mix(seq(12)).slice(0,n);
    return {...q,n,manifest,tickets:[...mix(manifest),...mix(manifest)],index:0}
   }
   case 0:{
    const keys=mix(seq(5)).slice(0,n);
    return {...q,n,keys,locks:shuffled(keys),matched:[]}
   }
   case 1:return {...q,cells:seq(n).map(()=>1+Math.floor(Math.random()*7))};
   case 2:return {...q,tickets:seq(n).map(()=>mix(seq(6)).slice(0,r+2)),served:0,pos:0};
   case 3:{
    const w=r===0?3:4,goal=mix(seq(w*w).map(i=>i%(3+r)));
    return {...q,n:w,goal,cells:shuffled(goal)}
   }
   case 4:{
    const goal=seq(n+2).map(()=>1+Math.floor(Math.random()*3));
    const cells=goal.map((x,i)=>!i||i===goal.length-1?x:1+(x+Math.floor(Math.random()*2))%3);
    return {...q,goal,cells,gaps:goal.slice(1).map((x,i)=>x+goal[i])}
   }
   case 5:return {...q,...pipes(r)};
   case 6:{
    const cap=[[6,4,2],[8,5,3],[10,7,3]][r];
    return {...q,cap,cells:[cap[0],0,0],goal:[[2,2,2],[4,4,0],[5,5,0]][r]}
   }
   case 7:{
    const w=r?5:4;
    const pattern=['0110/1111/0110/0110','00100/01110/11111/00100/00100','10101/11111/01110/10101/11111'][r];
    const rows=pattern.split('/');
    const goal=(Math.random()<.5?rows:rows.reverse()).join('').split('').map(Number);
    return {...q,n:w,goal,hints:clues(goal,w),cells:Array(w*w).fill(0)}
   }
   case 8:return {...q,notes:mix(seq(5)).slice(0,n).concat(r===2?[2]:[]),pos:0,heard:false};
   case 9:{
    let lights=511;
    for(const i of mix(seq(9)).slice(0,2+2*r))lights=toggle(lights,i);
    return {...q,lights}
   }
  }
 }
 function move(q,i){
  if(q.won||!Number.isInteger(i)||i<0)return;
  const c=q.cells,a=q.sel;
  q.message='';
  switch(q.k){
   case 10:{
    if(i>=q.tickets.length||q.manifest.indexOf(q.tickets[i])<q.index)return;
    if(q.tickets[i]!==q.manifest[q.index]){q.message='명단 맨 앞의 기호와 번호를 확인하세요.';return}
    if(a===i){q.sel=-1;return}
    if(a<0){q.sel=i;return}
    q.sel=-1;q.index++;q.won=q.index===q.n;return
   }
   case 0:{
    const n=q.n;if(i>=n*2)return;
    const key=j=>j<n?q.keys[j]:q.locks[j-n];
    if(q.matched.includes(key(i)))return;
    if(a<0||Math.floor(i/n)===Math.floor(a/n)){q.sel=i===a?-1:i;return}
    q.sel=-1;
    if(key(a)!==key(i)){q.message='홈 모양이 달라요. 다시 맞춰 보세요.';return}
    q.matched.push(key(i));q.won=q.matched.length===n;break
   }
   case 1:
    if(i>=c.length)return;
    c[i]=(c[i]+1)%8;
    if(q.r&&i+1<c.length)c[i+1]=(c[i+1]+1)%8;
    q.won=c.every(v=>!v);break;
   case 2:{
    const order=q.tickets[q.served];
    if(i!==order[q.pos]){q.message='다음 음식은 금색 테두리 안에 있어요.';return}
    if(++q.pos===order.length){q.pos=0;q.won=++q.served===q.tickets.length}
    break
   }
   case 3:
    if(i>=c.length)return;
    if(a<0){q.sel=i;return}
    q.sel=-1;[c[i],c[a]]=[c[a],c[i]];q.won=same(c,q.goal);break;
   case 4:
    if(!i||i>=c.length-1)return;
    c[i]=c[i]%3+1;q.won=q.gaps.every((v,j)=>c[j]+c[j+1]===v);break;
   case 5:{
    if(i>=c.length)return;
    c[i]=rotate(c[i]);
    const last=c.length-1;q.won=!!(c[last]&2)&&network(q).has(last);break
   }
   case 6:
    if(i>2)return;
    if(a<0){if(!c[i])q.message='물이 든 수조부터 고르세요.';else q.sel=i;return}
    q.sel=-1;
    if(i===a)return;
    q.cells=pour(q,c,a,i);
    if(same(c,q.cells))q.message='가득 찬 수조에는 부을 수 없어요.';
    q.won=same(q.cells,q.goal);break;
   case 7:
    if(i>=c.length)return;
    c[i]=1-c[i];q.won=same(clues(c,q.n),q.hints);break;
   case 8:
    if(!q.heard||i>=5)return;
    if(q.notes[q.pos]!==i){q.message='다른 음이에요. 지금까지 맞힌 음은 유지돼요.';return}
    q.won=++q.pos===q.notes.length;break;
   case 9:
    if(i>=9)return;
    q.lights=toggle(q.lights,i);q.won=q.lights===511;break
  }
 }
 function hint(q){
  const a=q.sel,c=q.cells;
  switch(q.k){
   case 10:return q.tickets.findIndex((t,i)=>i!==a&&t===q.manifest[q.index]);
   case 0:return a<0?q.keys.findIndex(v=>!q.matched.includes(v)):a<q.n?q.n+q.locks.indexOf(q.keys[a]):q.keys.indexOf(q.locks[a-q.n]);
   case 1:return c.findIndex(Boolean);
   case 2:return q.tickets[q.served][q.pos];
   case 3:{
    if(a<0)return c.findIndex((v,j)=>v!==q.goal[j]);
    if(c[a]===q.goal[a])return a;
    return c.findIndex((v,j)=>v!==q.goal[j]&&v===q.goal[a])
   }
   case 4:case 7:return c.findIndex((v,j)=>v!==q.goal[j]);
   case 5:return q.road.find(i=>c[i]!==q.goal[i]);
   case 6:{
    const pair=waterHint(q);
    return pair?(a<0?pair[0]:a===pair[0]?pair[1]:a):null
   }
   case 8:return q.notes[q.pos];
   case 9:return lightsHint(q.lights)
  }
 }
 return {start,move,hint,seq,network,clues}
})();

// All puzzle art is rendered locally. No extra room atlases or audio downloads.
const miniGames=(()=>{
 const {seq}=puzzleRules;
 const rules=[
  '열쇠와 같은 홈을 찾으세요. 위아래에서 하나씩 누르면 한 쌍이 돼요.',
  '숫자를 눌러 모든 금빛 표시를 12시로 맞추세요. 1번이 가장 바깥쪽이에요.',
  '주문서 왼쪽부터 순서대로 음식을 눌러 한 상씩 차리세요.',
  '아래 이불에서 두 조각을 눌러 위치를 바꾸세요. 위의 견본과 같으면 완성이에요.',
  '가운데 톱니를 누르면 크기가 변해요. 이웃한 두 숫자의 합을 사이의 눈금에 맞추세요.',
  '관을 눌러 돌리세요. 왼쪽 위에서 오른쪽 아래까지 물을 보내면 돼요.',
  '보낼 수조와 받을 수조를 차례로 누르세요. 한쪽이 비거나 가득 찰 때까지 흘러요.',
  '숫자만큼 연속된 타일을 칠하세요. 숫자가 둘이면 묶음 사이를 한 칸 이상 비워요.',
  'Listen을 누르고 빛나는 건반을 같은 순서로 따라 치세요. 소리 없이도 할 수 있어요.',
  '창을 누르면 그 창과 상하좌우 불빛이 함께 바뀌어요. 아홉 칸을 전부 밝히세요.',
  '승선 명단 순서대로 같은 표를 위아래에서 한 장씩 눌러 주세요. 기호와 번호를 모두 확인하세요.'
 ];
 const captions=['모든 자물쇠가 열렸어요.','턴테이블이 다시 돌아가요.','브런치 주문을 모두 냈어요.','침대에 이불을 펼쳤어요.','승강기의 동력이 돌아왔어요.','온실에 물이 닿았어요.','세 분수의 물높이가 맞았어요.','수영장 벽화가 완성됐어요.','마지막 음까지 연주했어요.','27번지의 모든 창에 불이 켜졌어요.','모든 승객이 본관에 도착했어요.'];
 let session=null,timers=[];
 const art=(inside,box='0 0 100 100')=>'<svg aria-hidden="true" viewBox="'+box+'">'+inside+'</svg>';
 const group=(a,content)=>'<g transform="'+a+'">'+content+'</g>';
 const circ=(x,y,r,fill,stroke='none',width=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 const path=(d,fill,stroke='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const gold='url(#mzGold)',ink='#172f30',cream='#ffe7ad',aqua='#67f1ed',green='#94d776';
 const type=(x,y,t,size=14,color=cream)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'" font-family="Georgia,serif" font-weight="bold">'+t+'</text>';
 const defs=art('<defs><linearGradient id="mzGold" x2=".3" y2="1"><stop stop-color="#fff7ce"/><stop offset=".45" stop-color="#edbf62"/><stop offset=".61" stop-color="#ffe29d"/><stop offset="1" stop-color="#b57730"/></linearGradient><linearGradient id="mzBlack" x2="1" y2="1"><stop stop-color="#0e1724"/><stop offset=".45" stop-color="#475360"/><stop offset=".55" stop-color="#17202e"/><stop offset="1" stop-color="#040d18"/></linearGradient></defs>');
 const shapes=['M50 15L85 50 50 85 15 50Z','M38 16H62V38H84V62H62V84H38V62H16V38H38Z','M50 14L62 38 89 42 69 60 73 86 50 73 27 86 31 60 11 42 38 38Z','M50 13Q57 42 87 50Q57 58 50 87Q43 58 13 50Q43 42 50 13Z','M50 81C-22 32 29 3 50 34C71 3 122 32 50 81Z'];
 const tileColors=['#367990','#ad4943','#627a43','#704f7b','#b66c2f'];
 const glyph=(i,color=cream)=>path(shapes[i],color);
 function pad(q,i,content,label,css='',disabled=false){
  return '<button type="button" data-move="'+i+'" class="mzPad '+css+(q.sel===i?' chosen':'')+(session.tip===i?' suggested':'')+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+content+'</button>'
 }
 const row=(items,css='')=>'<div class="mzRow '+css+'">'+items.join('')+'</div>';
 function locksmith(q){
  const names=['다이아몬드','십자','별','네 갈래 꽃','하트'];
  const card=(k,i,lock)=>{
   const done=q.matched.includes(k);
   const picture=lock?art(path('M11 11H89V88L50 101 11 88Z',gold,'#a06a2d',2)+circ(50,53,34,'#543625','#825731',2)+group('translate(12 15) scale(.76)',glyph(k,done?green:'#e9cd8d')),'0 0 100 110'):
    art(path('M43 60H57V108H75V122H57V132H72V146H43Z',gold,'#8c5e2d',2)+circ(50,48,42,gold,'#b58545',2)+circ(50,48,34,ink,'#fef5c9',2)+group('translate(11 9) scale(.78)',glyph(k,gold))+path('M39 93H61','none',cream,6),'0 0 100 155');
   return pad(q,i,picture,(lock?'자물쇠 ':'열쇠 ')+names[k],done?'matched':'',done)
  };
  return row(q.keys.map((k,i)=>card(k,i,false)),'mzKeys')+'<div class="mzRule">◆ &nbsp; '+q.matched.length+' / '+q.n+' &nbsp; ◆</div>'+row(q.locks.map((k,i)=>card(k,i+q.n,true)),'mzLocks')
 }
 function records(q){
  const w=77/q.cells.length;
  let disc=circ(110,110,106,'#b7874b','#ffda8b',1);
  q.cells.forEach((v,i)=>{
   const r=102-i*w;
   disc+=circ(110,110,r,'url(#mzBlack)',v?'#725742':green,1.6);
   disc+=seq(4).map(j=>circ(110,110,r-j*w/5-2,'none','#8f969733',.8)).join('');
   disc+=group('rotate('+45*v+' 110 110)',path('M110 '+(112-r)+'v'+(w-4),'none',v?cream:green,5)+circ(110,110-r+w/2,7,gold)+group('rotate('+(-45*v)+' 110 '+(110-r+w/2)+')',type(110,114-r+w/2,i+1,11,ink)))
  });
  disc+=circ(110,110,24,'#ae403b',gold,3)+type(110,116,'27',16)+path('M100 0H120L110 10Z',cream);
  return '<div class="mzDisc">'+art(disc,'0 0 220 220')+'</div>'+row(q.cells.map((v,i)=>pad(q,i,(i+1)+' ↻','음반 고리 '+(i+1)+' 회전',v?'':'aligned')))
 }
 const food=['달걀','크루아상','블루베리 잼','오렌지','차','토스트'];
 const dishes=[
  path('M19 58Q20 32 41 23C67 10 70 41 82 54C95 76 72 90 51 81Q11 92 19 58Z','#fffcee','#cca465',2)+circ(52,53,18,'#efa117','#d67417',2)+circ(46,47,4,'#fff7a0'),
  path('M16 74Q1 22 50 20T84 74L72 63Q74 48 62 45Q50 57 38 45Q26 48 28 63Z',gold,'#ac511a',4)+path('M37 24L42 48M63 24L58 48M20 40L30 53M80 40L70 53','none','#b86117',4),
  path('M29 20H71V37Q86 41 80 76Q49 89 20 76Q14 41 29 37Z','#79334f','#522243',3)+path('M23 20H77V32H23Z',gold)+circ(50,59,17,'#ffe5ac')+circ(46,60,8,'#44356f')+circ(56,57,7,'#876099'),
  circ(49,56,31,'#fc9022','#af5815',2)+path('M48 25Q60 4 84 17Q76 31 48 25Z','#488040')+path('M28 51Q30 39 40 37','none','#ffe999',5),
  circ(75,49,13,'none',gold,8)+path('M14 35H73Q73 79 44 79T14 35Z','#fffbdf','#af8243',2)+'<ellipse cx="44" cy="36" rx="28" ry="9" fill="#944720" stroke="#eac582" stroke-width="3"/>'+path('M36 23q-7 -6 0 -13M49 23q-7 -6 0 -13','none','#ffe9c8',4),
  path('M26 80V44C-9 13 108 13 74 44V80Z','#f6cb78','#9f451f',6)+path('M39 47L60 41 67 58 45 64Z','#fff3ab','#d99428',2)
 ];
 function brunch(q){
  return '<div class="mzRule">TABLE '+(1+q.served)+' / '+q.tickets.length+'</div>'+row((q.tickets[q.served]||q.tickets.at(-1)).map((d,j)=>'<span class="'+(j<q.pos?'served':j===q.pos?'active':'')+'">'+art(dishes[d])+'</span>'),'mzOrder')+
   '<div class="mzPlates">'+dishes.map((d,i)=>pad(q,i,art(circ(50,50,47,'#fff2d3',gold,4)+circ(50,50,38,'#fff8df','#44888b',2)+group('translate(8 8) scale(.84)',d)),food[i])).join('')+'</div>'
 }
 function quilt(q){
  const patch=v=>art(path('M0 0H100V100H0Z',tileColors[v])+'<path d="M6 6H94V94H6Z" stroke="#fff1caad" fill="none" stroke-dasharray="6 4" stroke-width="2"/>'+glyph(v));
  return '<div class="mzGrid mzSample">'+q.goal.map(v=>'<i>'+patch(v)+'</i>').join('')+'</div><div class="mzGrid mzQuilt">'+q.cells.map((v,i)=>pad(q,i,patch(v),'천 조각 '+(i+1)+' · 무늬 '+(v+1))).join('')+'</div>'
 }
 function gears(q){
  const wheels=q.cells.map((v,i)=>{
   const c=13+v*9;
   const ring=seq(6+v*2).map(j=>group('rotate('+360*j/(6+v*2)+' 50 50)',path('M45 '+(44-c)+'h10v12H45Z',gold))).join('');
   return pad(q,i,art(ring+circ(50,50,c,gold,'#a47137',2)+circ(50,50,17,ink,'#fef5c0',2)+type(50,58,v,23)),(i+1)+'번 톱니, 크기 '+v,'',!i||i===q.cells.length-1)
  });
  const marks=q.gaps.map((v,j)=>'<b class="'+(v===q.cells[j]+q.cells[j+1]?'aligned':'')+'">'+v+'</b>');
  return '<div class="mzRule">DRIVE &nbsp; ◆ &nbsp; '+marks.filter(t=>t.includes('aligned')).length+' / '+marks.length+' &nbsp; ◆ &nbsp; LIFT</div>'+row(wheels,'mzGears')+
    '<div class="mzRow mzMarks" style="margin-inline:'+50/q.cells.length+'%">'+marks.join('')+'</div><small>양 끝은 고정 · 초록색 눈금은 연결 완료</small>'
 }
 function pipes(q){
  const wet=puzzleRules.network(q);
  return '<div class="mzFlow">IN ↓</div><div class="mzGrid mzPipes">'+q.cells.map((v,i)=>{
   const pipe=seq(4).filter(d=>v&(1<<d)).map(d=>group('rotate('+d*90+' 50 50)',path('M50 50V0','none','#392d22',32)+path('M50 50V0','none',gold,26)+path('M50 50V0','none',wet.has(i)?aqua:'#906239',12))).join('');
   return pad(q,i,art(pipe+circ(50,50,17,gold)+circ(50,50,10,wet.has(i)?aqua:'#73442c')),'배관 '+(i+1)+' 회전')
  }).join('')+'</div><div class="mzFlow end">↓ OUT</div>'
 }
 function water(q){
  return row(q.cells.map((v,i)=>{
   const height=v/q.cap[i]*115;
   return pad(q,i,art(path('M12 15H88V138H12Z','#0d3a40',gold,4)+path('M17 134h66v-'+height+'h-66Z','#358db2')+
   seq(q.cap[i]-1).map(j=>path('M15 '+(135-115*(j+1)/q.cap[i])+'h9','none',cream,2)).join('')+
   path('M19 '+(134-height)+'h62','none',aqua,3)+path('M12 139H88L97 153H3Z',gold)+type(50,87,v,31)+type(50,178,'/ '+q.cap[i],19),'0 0 100 190')+'<b>목표 '+q.goal[i]+'</b>','수조 '+(i+1)+' · 물 '+v+' / '+q.cap[i]+' · 목표 '+q.goal[i],v===q.goal[i]?'aligned':'')
  }),'mzWater')
 }
 function mosaic(q){
  const now=puzzleRules.clues(q.cells,q.n);
  const clue=i=>'<b class="'+(now[i]===q.hints[i]?'ok':'')+'">'+q.hints[i]+'</b>';
  return '<div class="mzGrid mzMosaic"><i></i>'+seq(q.n).map(j=>clue(q.n+j)).join('')+q.cells.map((v,i)=>(i%q.n?'':clue(Math.floor(i/q.n)))+pad(q,i,v?art(path('M50 8L92 50 50 92 8 50Z','#95e5db')+circ(50,50,16,'#238f9d')):'','타일 '+(i+1)+(v?' 채움':' 비움'),v?'sea':'')).join('')+'</div>'
 }
 function piano(q){
  return '<div class="mzScore">'+q.notes.map((v,i)=>'<b>'+(i<q.pos?v+1:'·')+'</b>').join('')+'</div>'+
   row(seq(5).map(i=>pad(q,i,'<strong>'+(i+1)+'</strong>'+['도','레','미','파','솔'][i],'건반 '+(i+1))),'mzIvory')+
   '<button type="button" class="soft" data-mini="listen">♫ &nbsp;Listen</button>'
 }
 function lights(q){
  const roof=art(path('M0 49L150 1 300 49Z','#7b4333',gold,2)+path('M17 49L150 9 283 49Z','#294e51',gold,2)+circ(150,32,16,ink,gold,2)+type(150,37,'27'),'0 0 300 52');
  return '<div class="mzRoof">'+roof+'</div><div class="mzGrid mzHouse">'+seq(9).map(i=>{
   const on=q.lights&(1<<i);
   return pad(q,i,art(path('M18 89V40A32 32 0 0 1 82 40V89Z',on?'#ffdc70':'#172839',gold,4)+path('M50 9V89M20 43H80M20 66H80M12 91H88','none','#8e653a',5)),'창문 '+(i+1)+(on?' 켜짐':' 꺼짐'),on?'lit':'')
  }).join('')+'</div>'
 }
 function tickets(q){
  const label=t=>['◆','●','▲'][t%3]+' '+(1+Math.floor(t/3));
  const manifest=q.manifest.map((t,i)=>'<b class="'+(i<q.index?'past':i===q.index?'next':'')+'">'+label(t)+'</b>');
  const passes=q.tickets.map((t,i)=>{
   const used=q.manifest.indexOf(t)<q.index;
   return pad(q,i,'<small>'+(i<q.n?'PIER':'GATE')+'</small><b>'+label(t)+'</b>',(i<q.n?'부두 ':'현관 ')+label(t),used?'matched':'',used)
  });
  return '<div class="manifest">'+manifest.join('')+'</div>'+row(passes.slice(0,q.n))+row(passes.slice(q.n))
 }
 const renderers=[locksmith,records,brunch,quilt,gears,pipes,water,mosaic,piano,lights,tickets];
 function stopTimers(){for(const timer of timers)clearTimeout(timer);timers=[]}
 function stop(){stopTimers();session=null;ambience.dim(false)}
 function active(){
  return !!session&&session.owner===s&&dialog.open&&!!inner.querySelector('.mzGame')&&!document.hidden
 }
 const pass=()=>session.fromJournal?'Back':'Skip';
 function start(k,fromJournal){
  if(!unlockedPuzzle(k))return;
  stop();session={owner:s,k,fromJournal,tip:-1,q:puzzleRules.start(k,0)};
  popup(puzzleNames[k],'<div class="mzGame"></div>');draw()
 }
 function leave(){
  if(!session)return;
  const {k,fromJournal,owner}=session;
  stop();if(owner!==s)return closeDialog();
  if(fromJournal)puzzleHub();
  else act('chapterTalk:'+(k+1)*10)
 }
 function sound(i){
  if(s.muted)return;
  const ctx=ambience.audio();if(!ctx)return;
  const gain=ctx.createGain(),at=ctx.currentTime;
  gain.gain.setValueAtTime(.001,at);
  gain.gain.exponentialRampToValueAtTime(.25,at+.012);
  gain.gain.exponentialRampToValueAtTime(.001,at+.51);gain.connect(ctx.destination);
  const note=ctx.createOscillator();note.type='triangle';
  note.frequency.value=[261.63,293.66,329.63,349.23,392][i];
  note.connect(gain);note.start(at);note.stop(at+.53)
 }
 function listen(){
  const q=session.q;if(session.playing||q.won)return;
  q.heard=true;session.playing=true;q.message='빛나는 번호를 기억하세요.';session.tip=-1;
  draw();ambience.dim(true);
  const live=inner.querySelector('.mzStatus'),keys=inner.querySelectorAll('.mzIvory button');
  q.notes.forEach((v,i)=>{
   timers.push(setTimeout(()=>{
    if(!active())return;
    keys[v].classList.add('sounding');live.textContent=(i+1)+' / '+q.notes.length+'  ·  '+(v+1)+'번';sound(v)
   },i*710));
   timers.push(setTimeout(()=>keys[v].classList.remove('sounding'),i*710+515))
  });
  timers.push(setTimeout(()=>{
   session.playing=false;ambience.dim(false);q.message='이제 '+(q.pos+1)+'번째 음을 연주하세요.';if(active())draw()
  },q.notes.length*710))
 }
 function draw(){
  const {q,k,tip}=session,root=inner.querySelector('.mzGame');
  const title=rules[k]+(k===1&&q.r?' 안쪽 한 겹도 따라 돌아요.':'');
  const stage=seq(3).map(i=>'<i class="'+(q.r>i||q.r===i&&q.won?'past':i===q.r?'now':'')+'"></i>').join('');
  const next=(q.won&&q.r===2);
  let note=q.message||(k===8&&!q.heard?'Listen으로 시작하세요.':k===6?'큰 숫자는 현재 물의 양이에요.':'어려우면 Hint로 한 수를 확인하세요.');
  if(tip>=0)note=tip===q.sel?'선택한 칸을 다시 눌러 해제하세요.':'금색으로 표시된 칸을 누르세요.';
  const button=(id,text,cls)=>'<button type="button" data-mini="'+id+'" class="'+cls+'">'+text+'</button>';
  const oldFocus=root.contains(document.activeElement)?document.activeElement?.dataset.move:undefined;
  const oldTop=root.parentNode.scrollTop;
  root.style.setProperty('--mzN',q.n||3);
  root.innerHTML='<div class="mzDefs">'+defs+'</div>'+
   '<div class="mzHead"><b>CH. '+(k+1)*10+'</b><span>'+stage+'</span>ROUND '+(q.r+1)+' / 3</div>'+
   (next?'<div class="mzVictory"><span>✦</span>'+jobIcon(k*10+9)+'<h3>'+captions[k]+'</h3>'+
    (session.reward?'<div class="loot">'+bolt()+' +'+PUZZLE_BONUS.energy+' &nbsp; '+coin()+' +'+PUZZLE_BONUS.coins+'</div><p>첫 성공 보상을 받았어요.</p>':'<p>다시 도전 성공! 첫 보상은 이미 받았어요.</p>')+'</div>':
    '<p class="mzRuleText">'+title+'</p><div class="mzStage mzStage'+k+'">'+renderers[k](q)+'</div>'+
    '<div class="mzStatus" role="status" aria-live="polite">'+(q.won?'잘했어요! 다음 라운드로 넘어가세요.':note)+'</div>')+
    '<div class="actions">'+button('leave',next?(session.fromJournal?'Mini Games':'Continue'):pass(),next?'mainBtn':'soft')+
    (next?button('again','Replay','soft'):q.won?button('next','Next','mainBtn'):button('reset','Reset','soft')+button('hint','Hint','gold'))+'</div>';
  if(oldFocus!==undefined)root.querySelector('[data-move="'+oldFocus+'"]')?.focus({preventScroll:true});
  root.parentNode.scrollTop=next?0:oldTop;
  if(q.won&&!next)root.querySelector('[data-mini="next"]').focus({preventScroll:true})
 }
 function click(target){
  if(!active())return;
  const {q,k}=session,cmd=target.dataset.mini;
  if(cmd==='leave')return leave();
  if(cmd==='reset'||cmd==='again'||cmd==='next'&&q.won&&q.r<2){
   stopTimers();session.playing=false;ambience.dim(false);session.tip=-1;
   session.q=puzzleRules.start(k,cmd==='again'?0:q.r+(cmd==='next'?1:0));return draw()
  }
  if(q.won||session.playing)return;
  if(k===8&&(cmd==='listen'||!q.heard))return listen();
  if(cmd==='hint'){
   const i=puzzleRules.hint(q);
   session.tip=i??-1;
   if(i==null)q.message='Reset으로 이 라운드를 다시 시작하세요.';
   return draw()
  }
  const i=Number(target.dataset.move);
  if(!Number.isInteger(i))return;
  session.tip=-1;
  if(k===8)sound(i);
  puzzleRules.move(q,i);
  if(q.won){
   if(q.r===2){
    session.reward=finishPuzzle(k);
    if(session.reward){undo=null;changed()}
   }
   chime('win');ambience.buzz('craft')
  }else if(k!==8)chime(q.message?'tap':'pop');
  draw()
 }
 inner.addEventListener('click',e=>{
  const b=e.target.closest('[data-mini],[data-move]');
  if(b)click(b)
 });
 new MutationObserver(()=>{
  if(session&&(!dialog.open||!inner.querySelector('.mzGame')||session.owner!==s))stop()
 }).observe(inner,{childList:true});
 dialog.addEventListener('close',()=>{if(!dialog.open)stop()});
 document.addEventListener('visibilitychange',()=>{
  if(!session?.playing||!document.hidden)return;
  stopTimers();session.playing=false;session.q.heard=false;session.q.message='Listen으로 다시 들어보세요.';ambience.dim(false);
  if(inner.querySelector('.mzGame'))draw()
 });
 return {start,leave}
})();
