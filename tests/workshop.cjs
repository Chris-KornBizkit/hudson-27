// Run with node tests/workshop.cjs. Includes legacy progress at every checkpoint.
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const game=vm.createContext({window:{matchMedia:()=>({matches:false})},assert,console,
 asset:key=>fs.existsSync(path.join(__dirname,"../assets",key+".webp"))});
for(const file of ["engine.js","finishes.js","workshop.js"]){
 vm.runInContext(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),game)
}
vm.runInContext(`
const plan=jobs.map((_,i)=>[100+i,450]);
function seed(i,phase=0){
 s=fresh();s.step=2*i+Math.min(phase,1);s.pending=phase===2;
 s.puzzles=2**Math.floor(i/10)-1;s.loc=plan.slice(0,i).map(p=>p.slice(0,2));
 s.turns=jobs.map((_,j)=>j<i?maxTurn(j):0);s.decor=[1,0,1,0];s.merges=513;
 s.used[0]=BURST;s.cool[0]=Date.now()+REST;s.bag=[3,11,12];s.coins=6000;
}
const copy=x=>JSON.parse(JSON.stringify(x));
function check(){assert.ok(valid(s),'invalid state at step '+s.step);s=copy(s);assert.ok(valid(s))}
function stock(a){
 s.bag=[];s.board=s.board.map(t=>maker(t)?t:0);
 for(const t of a)s.board[s.board.indexOf(0)]=t
}
assert.equal(projects.length,110);
assert.equal(partSlots.length,100);assert.equal(new Set(partSlots).size,100);
assert.equal(projects.filter(p=>p.master).length,12);
for(let i=0;i<5;i++)assert.ok(asset('parts-r2-'+i));
for(let i=0;i<jobs.length;i++){
 const p=projects[i];
 assert.ok(p.links.every(n=>n>=0&&n<i));
 assert.equal(p.looks.length,2);
 if(i<100)assert.equal(finishFrames[i].length,maxTurn(i)===3?4:2,'views at '+(i+1));
 for(const [key,x,y,w,h,W,H] of finishFrames[i]||[]){
  assert.ok(asset('finish-'+key));
  assert.ok(w>0&&h>0&&x>=0&&y>=0&&x+w<=W&&y+h<=H)
 }
 for(const items of p.type==='Q'?[p.left.concat(p.right)]:[p.left,p.right,p.alt]){
  assert.equal(new Set(items).size,items.length);
  for(const t of items)assert.ok(part(t)&&sourceChapters[group(t)]<=i+1)
 }
 for(let ph=0;i<100&&ph<3;ph++){
  seed(i,ph);delete s.reno;s.version=1;check();
  const before=copy(s);upgradeGame(s);check();
  assert.deepEqual({...s,version:1,reno:null},{...before,reno:null});
  assert.deepEqual(upgradeGame(copy(s)),s);
  assert.equal(s.reno.tickets,Math.floor(i/10));
  assert.equal(project(),null);assert.deepEqual(job(),priorJobs[i]);
  while(!s.pending){
   assert.deepEqual(needs(),priorJobs[i][2+s.step%2]);
   stock(needs());assert.ok(submit());check()
  }
  assert.ok(install(...plan[i].slice(0,2)));check();
  if(i<99)assert.equal(project(),projects[i+1])
 }
 for(let alt=0;alt<=(p.alt.length?1:0);alt++){
  seed(i);check();
  assert.equal(chooseBuild(alt),p.type==='P');
  const before=s.coins;
  stock(needs());assert.ok(submit());check();
  if(p.type!=='Q'){
   const bill=(alt?p.alt:p.right).slice();
   assert.deepEqual(needs(),bill);
   stock(bill.slice(0,2));assert.ok(canJoin()&&joinParts());check();
   assert.ok(!chooseBuild(1-alt)&&!joinParts());
   assert.deepEqual(needs(),bill.slice(2));assert.equal(ready(),bill.length===2);
   const joined=copy(s);
   s.board=s.board.map(n=>n||1);s.bag=[11,11,11,11];assert.equal(detachParts(),false);
   s=joined;assert.ok(detachParts());assert.deepEqual(needs(),bill);
   stock(bill);assert.ok(joinParts()&&ready()&&submit());check();
   if(p.master)assert.ok(s.seen.includes(p.master))
  }
  assert.ok(s.pending&&!submit());assert.ok(!setStyle(i+1,1));
  assert.ok(setStyle(i,1)&&setStyle(i,0)&&setStyle(i,1)&&setStyle(i,2));check();
  assert.equal(s.coins,before+4-8-12);
  assert.ok(install(420,530)&&!install(400,500));check();
  assert.equal(s.coins,before+16-8-12);
  assert.equal(s.reno.looks[i],2);assert.equal(s.reno.paths,alt<<pathBit(i))
 }
}
seed(100);delete s.reno;s.version=1;upgradeGame(s);check();assert.ok(!complete()&&chapter()===100&&project()===projects[100]);
for(let a=0;a<10;a++){
 const i=10*a,coins=s.coins;
 assert.ok(setStyle(i,2,true)&&setStyle(i,2,true));
 assert.equal(s.reno.tickets,9-a);
 assert.ok(toggleEvening(a)&&toggleEvening(a)&&toggleEvening(a));
 assert.ok(recordLayout(a)&&recordLayout(a));const old=s.loc[i].slice();
 s.loc[i]=[314,159];s.turns[i]=0;setStyle(i,0);
 assert.ok(swapLayout(a));assert.deepEqual(s.loc[i],old);
 assert.equal(s.turns[i],maxTurn(i));assert.equal(s.reno.looks[i],2);
 assert.ok(swapLayout(a));assert.deepEqual(s.loc[i],[314,159]);
 assert.equal(s.reno.looks[i],0);assert.equal(s.coins,coins-25);
 const t=commissions[a][0];assert.ok(part(t));stock([t,t]);s.reno.keep=[t];
 assert.ok(!fillOrder(a,t));s.reno.keep=[];assert.ok(fillOrder(a,t)&&!fillOrder(a,t));
 assert.equal(s.coins,coins-10);assert.equal(count(t),1);check()
}
s.coins=0;assert.ok(!setStyle(9,2)&&!setStyle(9,1,true));
for(const change of [{joined:true},{pins:[0,0]},{tickets:11},{paths:4096},{keep:[100]},{since:101}]){
 assert.ok(!valid({...s,reno:{...s.reno,...change}}))
}
s.seen=names.flatMap((a,k)=>a.map((_,n)=>baseFor(k)+n+1));check();
assert.ok(JSON.stringify(s).length<30000);
console.log('PASS workshop: 301 legacy checkpoints, 122 recipe paths, all finishes and layouts, orders, saves');
`,game,{timeout:10000});
