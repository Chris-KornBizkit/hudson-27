"use strict";
const fs = require("node:fs");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const path = require("node:path");
const world=vm.createContext({window:{matchMedia:()=>({matches:false})},assert});
const run=js=>vm.runInContext(js,world);
run(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8"));
run(`
let now=Date.now();
Date.now=()=>now;
assert.ok(jobs.every(([a,b])=>/[가-힣]/.test(a)&&/[가-힣]/.test(b)));
assert.equal(REST,8000);
assert.equal(BURST,12);
for(let k=0;k<makers.length;k++){
 s=fresh();
 s.step=lastStep;
 s.loc=jobs.map(()=>[300,450]);
 s.board=s.board.map(x=>maker(x)?x:0);
 const take=()=>k<5?spawn(s.board.indexOf(100+k)):spawn(3,k);
 for(let i=1;i<=12;i++){
  const result=take();
  assert.ok(result?.t);
  assert.equal(group(result.t),k);
  assert.ok(valid(JSON.parse(JSON.stringify(s))));
  assert.equal(s.cool[k],i===12?now+8000:0);
 }
 now+=7999;
 assert.equal(take().wait,k);
 assert.equal(s.energy,38);
 now++;
 assert.ok(take().t);
 assert.equal(s.used[k],1);
}
s.used[0]=8;s.cool[0]=now+14000;refresh();
assert.equal(s.cool[0],0);
`);
console.log("PASS: Korean labels and 12 / 8s timing for all sources");
