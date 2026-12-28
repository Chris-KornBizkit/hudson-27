"use strict";
// Verify the exact v2 array sizes, including in-progress work and all the optional room data.
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const game=vm.createContext({assert,console,window:{matchMedia:()=>({matches:false})},
 $:()=>({addEventListener(){}}),asset:file=>fs.existsSync(path.join(__dirname,"../assets/river-"+file+".webp"))});
for(const f of ["engine.js","river.js"])vm.runInContext(read(f),game);
vm.runInContext(`
const copy=x=>JSON.parse(JSON.stringify(x));
let checkpoints=0;
function seed(i,phase){
 s=fresh();s.version=2;
 s.step=2*i+(phase?1:0);s.pending=phase===2;
 s.loc=Array.from({length:i},(_,n)=>[n+101,700-n]);
 s.turns=Array.from({length:100},(_,n)=>n<i?maxTurn(n):0);
 s.puzzles=(1<<Math.floor(i/10))-1;
 s.coins=1123;s.energy=33;s.merges=92;s.bag=[11,3,42];s.decor=[1,1,0,1];
 const r=s.reno;
 for(const key of ['looks','owned'])r[key].length=100;
 for(const key of ['rooms','orders'])r[key].length=10;
 r.keep=[3];r.pins=[1];r.lights=r.night=1;
 if(i>0){r.looks[0]=2;r.owned[0]=3;r.rooms[0]=[[211,507,1,2]]}
 if(i>=10)r.orders[0]=commissions[0][0];
 if(i>=100){r.paths=1023;r.tickets=2;r.lights=r.night=1023}
 if(i<100){
  const p=projects[i];r.choice=Number(p.type==='P');r.traced=!!p.links.length;
  r.joined=phase===1;
 }
 s.used[0]=12;s.cool[0]=Date.now()+8000;
}
for(let i=0;i<=100;i++){
 for(let phase=0;phase<(i===100?1:3);phase++){
  if(phase===1&&projects[i].type==='Q')continue;
  seed(i,phase);const old=copy(s);
  assert.ok(valid(old),'invalid v2 fixture at '+i+' / '+phase);
  s=upgradeGame(copy(old));
  assert.ok(valid(s));assert.equal(s.version,3);
  assert.deepEqual(upgradeGame(copy(s)),s);
  const restored=copy(s);restored.version=2;
  for(const key of ['looks','owned','orders','rooms'])restored.reno[key].length=old.reno[key].length;
  assert.deepEqual(restored,old);
  if(i===100){
   assert.equal(job()[1],'승선 확인대');assert.deepEqual(needs(),[12,1412]);
   assert.ok(!complete()&&!finishPuzzle(10));
   assert.ok(!valid({...old,step:201}))
  }
  checkpoints++
 }
}
for(let a=0;a<2;a++)for(let b=0;b<2;b++){
 seed(100,0);upgradeGame(s);const old=s.loc.slice();s.capacity=12;
 for(let i=100;i<110;i++){
  if(project().type==='P')assert.ok(chooseBuild(i===103?a:b));
  while(!s.pending){
   s.bag=needs().slice();assert.ok(submit());s=copy(s);assert.ok(valid(s))
  }
  assert.ok(setStyle(i,2));assert.ok(install(550,800));s=copy(s);assert.ok(valid(s));
 }
 assert.deepEqual(s.loc.slice(0,100),old);assert.equal(s.reno.paths,1023+(a<<10)+(b<<11));
 assert.ok(complete()&&finishPuzzle(10)&&!finishPuzzle(10));
 assert.ok(toggleEvening(10)&&recordLayout(10)&&swapLayout(10));
 const t=commissions[10][0];s.bag=[t];assert.ok(fillOrder(10,t));assert.ok(valid(s))
}
for(const [key,[w,h,frames]] of Object.entries(riverFrames)){
 assert.ok(asset(key));assert.equal(frames.length,key==='kit'?36:key==='cargo'?16:10);
 for(const [x,y,W,H] of frames)assert.ok(x>=0&&y>=0&&W>0&&H>0&&x+W<=w&&y+H<=h)
}
for(const k of ['house','far','vision'])assert.ok(asset(k));
console.log('PASS River Landing:',checkpoints,'v2 checkpoints, four branch combinations, turn data, exhibits, atlas bounds');
`,game);
