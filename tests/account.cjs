// Mock only Firestore's transaction interface. No network, credentials or live save.
"use strict";
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const assert=require("node:assert/strict");
const docs=new Map();
const uid='player';
let queue=Promise.resolve();
const ctx=vm.createContext({
 user:()=>({uid}),database:'db',doc:(...p)=>p.join('/'),collection:(...p)=>p.join('/'),
 serverTimestamp:()=>({toMillis:Date.now}),
 runTransaction:(_,fn)=>{
  const next=queue.then(async()=>{
   const pending=new Map();
   const result=await fn({
    get:async key=>({exists:()=>docs.has(key),data:()=>docs.get(key)}),
    set:(key,obj)=>pending.set(key,obj)
   });
   for(const [key,obj] of pending)docs.set(key,obj);
   return result
  });
  queue=next.catch(()=>{});return next
 }
});
const file=fs.readFileSync(path.join(__dirname,'../store.mjs'),'utf8');
vm.runInContext(file.slice(file.indexOf('function devices(')).replaceAll('export ',''),ctx);
(async()=>{
 const raw=JSON.stringify({version:1,step:57,coins:100});
 const first=await ctx.initialize(uid,'phone',raw);
 const make=(name,coins)=>({uid,name,draft:'draft-'+name,revision:first.revision,
  raw:JSON.stringify({version:2,step:57,coins,reno:{since:29}})});
 const drafts=[make('phone',92),make('desktop',88),make('tablet',100)];
 const [winner,other,offline]=await Promise.all(drafts.map(ctx.publish));
 assert.equal(winner.revision,2);
 const archive=i=>docs.get('db/hudsonPlayers/player/devices/'+drafts[i].draft).raw;
 assert.equal(archive(0),raw);
 for(const [index,r] of [[1,other],[2,offline]]){
  assert.ok(r.conflict);assert.equal(r.raw,winner.raw);assert.equal(archive(index),drafts[index].raw)
 }
 assert.equal((await ctx.publish(drafts[0])).revision,2);
 assert.equal((await ctx.publish(drafts[1])).conflict,true);
 assert.equal(docs.size,4);
 await assert.rejects(ctx.publish({...drafts[1],revision:2,raw}),/invalid/);
 const restored=await ctx.publish({...make('restore',100),revision:2,replace:true});
 assert.equal(restored.revision,3);
 assert.equal(docs.get('db/hudsonPlayers/player/devices/draft-restore').raw,winner.raw);
 assert.equal(docs.get('db/hudsonPlayers/player/sync/current').raw,restored.raw);
 const river={...make('river',100),revision:3,raw:JSON.stringify({version:3,step:57,coins:100})};
 const v3=await ctx.publish(river);
 assert.equal(v3.revision,4);
 assert.equal(docs.get('db/hudsonPlayers/player/devices/draft-river').raw,restored.raw);
 await assert.rejects(ctx.publish({...make('stale',80),revision:4}),/invalid/);
 const stale=await ctx.publish({...make('offline',40),revision:3});
 assert.ok(stale.conflict&&stale.raw===v3.raw);
 console.log('PASS account simulation: v1 & v2 backup, 3 writers, conflict archives, retry, downgrade guard, restore');
})().catch(e=>{console.error(e);process.exitCode=1});
