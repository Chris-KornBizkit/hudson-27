// Use only public engine operations. Advance a simulated clock between charges.
"use strict";
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const assert=require("node:assert/strict");
for(const alternate of [false,true]){
const context=vm.createContext({alternate,window:{matchMedia:()=>({matches:false})},assert,console});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8"),context);
vm.runInContext(`
let time=Date.now();Date.now=()=>time;
s=fresh();
const copy=()=>{const saved=JSON.stringify(s); s=JSON.parse(saved);assert.ok(valid(s));assert.equal(JSON.stringify(s),saved)};
const usedKits=new Set();
for(let i=0;i<jobs.length;i++){
 if(i===100)assert.equal(s.merges,alternate?2002:1984);
 const before=s.loc.map(p=>p.slice());
 if(alternate&&project().type==='P')assert.ok(chooseBuild(1));
 for(let phase=0;phase<2&&!s.pending;phase++){
  assert.equal(s.step,2*i+phase);
  for(const goal of [...needs()].sort((a,b)=>b-a)){
   const k=group(goal),base=baseFor(k);usedKits.add(k);
   attempt:for(let attempt=0;!count(goal);attempt++){
    assert.ok(attempt<250,'board stalled at '+i+' / '+goal);
    for(let t=goal-1;t>base;t--){
     const a=s.board.indexOf(t);
     if(a<0)continue;
     const b=s.board.includes(-t)?s.board.indexOf(-t):s.board.indexOf(t,a+1);
     if(b<0)continue;
     assert.equal(merge(a,b).t,t+1);
     continue attempt
    }
    const reward=s.board.findIndex(n=>n>=201&&n<=204);
    if(reward>=0){collect(reward);continue}
    if(!s.energy||s.cool[k]){
     time+=s.energy?REST:REFILL;refresh();
     if(!s.energy)continue
    }
    if(!s.board.includes(0)){
     // Simulate the Sell action, without ever removing a goal or a source.
     const slot=s.board.findIndex(n=>part(n)&&!needs().some(v=>group(v)===group(n)));
     assert.ok(slot>=0,'no spare slot '+i);
     s.coins+=price(s.board[slot]);s.board[slot]=0;continue
    }
    const r=k<5?spawn(s.board.indexOf(k+100)):spawn(3,k);
    assert.ok(part(r.t)&&group(r.t)===k);
   }
  }
  assert.ok(ready()&&submit());copy()
 }
 assert.ok(s.pending);assert.ok(install(300+i,500));copy();
 assert.deepEqual(s.loc.slice(0,i),before);
}
assert.ok(complete());
assert.equal(usedKits.size,makers.length);
assert.equal(s.reno.paths,alternate?4095:0);
assert.equal(s.merges,alternate?2209:2191);
console.log('PASS',alternate?'alternate':'standard',jobs.length,'chapters,',s.merges,'merges,',makers.length,'sources, round trips at every submit and install');
`,context,{timeout:10000});
}
