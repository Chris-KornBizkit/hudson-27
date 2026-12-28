// Run with node tests/progression.cjs. No browser or account required.
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const world=vm.createContext({window:{matchMedia:()=>({matches:false})},assert});
const run=code=>vm.runInContext(code,world);
run(fs.readFileSync(path.join(__dirname,"..","engine.js"),"utf8"));
run(`
assert.equal(jobs.length,100);
assert.equal(names.flat().length,240);
for(const [i,j] of jobs.entries()){
 for(const phase of j.slice(2,4)){
  assert.equal(new Set(phase).size,phase.length);
  for(const item of phase){
   assert.ok(part(item),j[1]);
   assert.ok(sourceChapters[group(item)]<=i+1,j[1]);
  }
 }
}
// Simulate a v4 completion with a full board, ten old rotations and five timers.
s.version=1;delete s.reno;
Date.now=()=>s.tick;
s.step=20;s.turns=[2,1,3,0,1,2,0,0,0,0];
s.loc=Array.from({length:10},(_,i)=>[300+i,650]);
s.bag=[13,22,41];s.board=s.board.map(x=>x||1);
const old=JSON.stringify(s);
assert.ok(valid(s)&&hasLibrary()&&!complete());
assert.ok(spawn(3,5).fail);
assert.equal(spawn(3,7),undefined);
assert.equal(JSON.stringify(s),old);
s.board[0]=0;
assert.equal(spawn(3,5).t,51);
assert.equal(s.cool.length,9);
assert.equal(s.used[5],1);
assert.ok(valid(s));
const original=JSON.parse(old);upgradeGame(s);
assert.deepEqual(s.board.slice(1),original.board.slice(1));
assert.deepEqual(s.bag,original.bag);
assert.ok(!valid({...s,turns:Array(20).fill(8)}));
for(let i=10;i<jobs.length;i++){
 for(let partIndex=0;partIndex<2&&!s.pending;partIndex++){
  assert.equal(chapter(),i);
  // Supply the exact recipe to isolate the save boundary from board strategy.
  s.bag=needs().slice();
  assert.ok(submit());
  assert.ok(valid(JSON.parse(JSON.stringify(s))));
 }
 assert.ok(s.pending);
 assert.ok(install(240,915));
 assert.ok(!install(240,915));
 assert.ok(valid(s));
 assert.deepEqual(s.loc.slice(0,10),original.loc);
}
assert.ok(complete());
for(let i=20;i<jobs.length;i++){
 s.turns=Array(Math.ceil((i+1)/10)*10).fill(0);
 s.turns[i]=rearFrames[Math.floor(i/10)-2].includes(i%10+10)?3:1;
 assert.ok(valid(s));
}
for(let k=9;k<makers.length;k++){
 s=fresh();s.step=(sourceChapters[k]-2)*2;
 assert.equal(spawn(3,k),undefined);
 s.step+=2;s.loc=Array.from({length:chapter()},()=>[240,900]);
 const t=spawn(3,k).t;
 assert.equal(t,baseFor(k)+1);
 assert.ok(getName(t));assert.ok(valid(s));
 const slot=s.board.indexOf(t);
 assert.equal(collect(slot),undefined);assert.equal(s.board[slot],t)
}
s.step=lastStep;s.loc=jobs.map(()=>[200,800]);
assert.equal(submit(),false);
`);
console.log("PASS: recipes, unlocks, v2 saves, full board, placements, finale");
