import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
test('new releases precache with HTTP-cache bypass so updated lessons are not stale',async()=>{
 const handlers={},requests=[];let skipped=false,pending;
 const source=(await readFile('public/sw.js','utf8')).replace('/* GENERATED_PRECACHE */ []',JSON.stringify(['./app.js','./polish.css']));
 class CacheRequest{constructor(url,options){this.url=url;this.cache=options.cache}}
 vm.runInNewContext(source,{Request:CacheRequest,self:{addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:()=>{skipped=true}},caches:{open:async()=>({addAll:async items=>requests.push(...items)})}});
 handlers.install({waitUntil:p=>pending=p});await pending;
 assert.equal(requests.length,2);assert.ok(requests.every(r=>r.cache==='reload'));assert.equal(skipped,true);
});
test('worker cleans up only Ohmies caches and leaves other GitHub Pages projects alone',async()=>{
  const handlers={},deleted=[];
  const source=await readFile('public/sw.js','utf8');
  const context={self:{addEventListener:(name,fn)=>handlers[name]=fn,clients:{claim:async()=>{}}},caches:{keys:async()=>['other-project-assets','ohmies-v2-5','ohmies-v2-20'],delete:async key=>deleted.push(key)}};
  vm.runInNewContext(source,context);let pending;handlers.activate({waitUntil:p=>pending=p});await pending;assert.deepEqual(deleted,['ohmies-v2-5']);
});
