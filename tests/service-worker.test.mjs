import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
test('worker cleans up only Ohmies caches and leaves other GitHub Pages projects alone',async()=>{
  const handlers={},deleted=[];
  const source=await readFile('public/sw.js','utf8');
  const context={self:{addEventListener:(name,fn)=>handlers[name]=fn,clients:{claim:async()=>{}}},caches:{keys:async()=>['other-project-assets','ohmies-v2-5','ohmies-v2-14'],delete:async key=>deleted.push(key)}};
  vm.runInNewContext(source,context);let pending;handlers.activate({waitUntil:p=>pending=p});await pending;assert.deepEqual(deleted,['ohmies-v2-5']);
});
