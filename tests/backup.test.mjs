import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLearningBackup} from '../src/lib/backup.js';
import {initialState,recordAttempt,exportData} from '../src/lib/state.js';
import {checkpoint} from '../src/lib/lesson-session.js';
test('learning restore recovers notes, assessment evidence and paused lesson without changing connections',()=>{
  const source=initialState();source.profile.name='Ama';source.onboarded=true;source.partner='pip';source.notes=[{id:'note_1',title:'Units',text:'Current is measured in amperes.',at:100}];source.memories=[{id:'memory_1',text:'Use solar examples',source:'student',updatedAt:100}];recordAttempt(source,'ohm','i','2',true,100);source.lessonDrafts.ohm=checkpoint({id:'ohm',step:3,parameters:{voltage:6,resistance:3}},100);
  source.backendUrl='https://untrusted.invalid';source.conversations=[{role:'user',text:'Do not import'}];
  recordAttempt(source,'ohm','p',-2,false,101);
  const current=initialState();current.backendUrl='https://my-service.invalid';current.documents=[{id:'existing'}];current.conversations=[{role:'user',text:'Keep local'}];
  const restored=parseLearningBackup(exportData(source),current);assert.equal(restored.profile.name,'Ama');assert.deepEqual(restored.notes,source.notes);assert.equal(restored.attempts[0].correct,true);assert.equal(restored.lessonDrafts.ohm.step,3);assert.equal(restored.backendUrl,current.backendUrl);assert.deepEqual(restored.conversations,current.conversations);assert.deepEqual(restored.documents,current.documents);assert.equal(current.profile.name,'');
});
test('invalid backups leave state unchanged and cannot inject attributes or prototypes',()=>{
  const current=initialState(),original=exportData(current);
  const bad=[{}, {...current,notes:[{id:'" onclick="evil',title:'x',text:'x',at:1}]},{...current,profile:{...current.profile,courses:{}}},{...current,progress:{unknown:{}}},{...current,attempts:[{lesson:'ohm',question:'i',answer:'2',correct:'yes',at:1}]},{...current,lessonDrafts:{ohm:{id:'ohm',step:3,parameters:{voltage:6,resistance:0}}}}];
  for(const value of bad)assert.throws(()=>parseLearningBackup(JSON.stringify(value),current));
  assert.throws(()=>parseLearningBackup('{"__proto__":{}}',current));assert.throws(()=>parseLearningBackup('x'.repeat(5*1024*1024+1),current));assert.equal(exportData(current),original);
});
test('learning restore respects memory deletions made on this device',()=>{
  const current=initialState(),old=initialState();current.memoryTombstones=['deleted'];old.memories=[{id:'deleted',text:'Old preference',source:'student',updatedAt:100}];assert.deepEqual(parseLearningBackup(exportData(old),current).memories,[]);
});
