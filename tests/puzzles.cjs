// Run with node tests/puzzles.cjs. Verify all boards and save boundaries without a browser.
"use strict";
const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const source=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const context=vm.createContext({window:{matchMedia:()=>({matches:false})},assert});
const run=js=>vm.runInContext(js,context);
run(source("engine.js"));
run(source("puzzles.js").split("const miniGames=")[0]);
run(`
let seed=872169;
Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
for(let k=0;k<areaCount;k++){
 for(let r=0;r<3;r++){
  for(let i=0;i<60;i++){
   const q=puzzleRules.start(k,r);q.heard=true;
   assert.equal(q.won,false);
   // Some runs begin with arbitrary moves before requesting help.
   const size=[2*q.n,q.cells?.length,6,q.cells?.length,q.cells?.length,q.cells?.length,3,q.cells?.length,5,9,2*q.n][k];
   for(let x=0;x<i%11;x++)puzzleRules.move(q,Math.floor(Math.random()*size));
   for(let x=0;!q.won&&x<140;x++){
    const h=puzzleRules.hint(q);
    assert.ok(Number.isInteger(h)&&h>=0&&h<size,'bad hint in '+k+' / '+r);
    puzzleRules.move(q,h)
   }
   assert.ok(q.won,'unsolved '+k+' / '+r)
  }
 }
}
for(let step=0;step<=lastStep;step++){
 s=fresh();if(step<=200){delete s.reno;s.version=1}s.step=step;if(step>200&&step%2&&project()?.type==="Q")s.pending=true;s.loc=Array.from({length:chapter()},()=>[240,450]);s.bag=[41,13];s.turns=Array(10).fill(0);
 assert.ok(valid(s));assert.equal(s.puzzles,undefined);
 const state=JSON.stringify(s);
 assert.ok(!finishPuzzle(-1)&&!finishPuzzle(11)&&!finishPuzzle(.5));
 for(let k=0;k<areaCount;k++)if(step<(k+1)*20)assert.ok(!finishPuzzle(k));
 assert.equal(JSON.stringify(s),state);
 for(let k=0;k<Math.floor(step/20);k++){
  assert.ok(finishPuzzle(k));assert.ok(valid(s));s=JSON.parse(JSON.stringify(s));assert.ok(!finishPuzzle(k));
 }
 const original=JSON.parse(state),n=Math.floor(step/20);
 if(n)original.puzzles=(1<<n)-1;
 original.energy+=n*8;original.coins+=n*8;
 assert.equal(JSON.stringify(s),JSON.stringify(original));
 for(const v of [-1,2**n,3.5,'1',null])assert.ok(!valid({...s,puzzles:v}));
}
`);
console.log('PASS: 1980 puzzle rounds, 221 save boundaries, completion masks and replay rewards');
