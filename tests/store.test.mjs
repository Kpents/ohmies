import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createStore} from '../backend/store.js';
test('SQLite quota survives reopening and feedback receives a durable identifier',()=>{const directory=mkdtempSync(path.join(tmpdir(),'ohmies-store-test-'));let store;try{store=createStore(directory);assert.equal(store.consume('daily',2),true);assert.equal(store.consume('daily',2),true);assert.equal(store.consume('daily',2),false);const id=store.feedback({type:'bug',text:'A test report',course:'ohm',at:Date.now()});assert.match(id,/^[a-f0-9-]{36}$/);store.close();store=createStore(directory);assert.equal(store.consume('daily',2),false)}finally{store?.close();rmSync(directory,{recursive:true,force:true})}});
