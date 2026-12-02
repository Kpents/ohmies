import test from 'node:test';
import assert from 'node:assert/strict';
import courses from '../src/data/curriculum.json' with {type:'json'};
import {initialState,migrate,persist,load,addMemory,editMemory,deleteMemory,recordAttempt,complete,mastery,clearHistory} from '../src/lib/state.js';
import {AnimationController,selectActivity,activities} from '../src/lib/world.js';
import {recommend,animationStates} from '../src/data/characters.js';
import {retrieve,ingest} from '../src/lib/documents.js';
test('catalog has 80 unique courses, eight paths, valid graph references and three real lessons',()=>{assert.equal(courses.length,80);assert.equal(new Set(courses.map(c=>c.id)).size,80);assert.equal(new Set(courses.filter(c=>c.specialization).map(c=>c.specialization)).size,8);assert.equal(courses.flatMap(c=>c.lessons).length,3);courses.forEach(c=>c.prerequisites.forEach(p=>assert.ok(courses.find(c=>c.id===p))));const visiting=new Set(),done=new Set();function visit(id){assert.ok(!visiting.has(id),'cycle');if(done.has(id))return;visiting.add(id);courses.find(c=>c.id===id).prerequisites.forEach(visit);visiting.delete(id);done.add(id)}courses.forEach(c=>visit(c.id))});
test('legacy progress migration does not invent mastery',()=>{const s=migrate({name:'Allen',year:'Year 3',partner:'arc',onboarded:true,completed:['ohms-law'],notes:'hello',xp:40});assert.equal(s.profile.year,3);assert.equal(s.partner,'arc');assert.equal(mastery(s,'ohm'),'Exploring');assert.equal(s.notes[0].text,'hello')});
test('memory correction, deletion and persistence do not restore old values',()=>{const storage=new Map(),adapter={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};const s=initialState(),m=addMemory(s,'I need examples');editMemory(s,m.id,'I prefer derivations');assert.equal(s.memories[0].text,'I prefer derivations');deleteMemory(s,m.id);persist(s,adapter);const restored=load(adapter);assert.equal(restored.memories.length,0);assert.ok(restored.memoryTombstones.includes(m.id));s.memoryEnabled=false;assert.equal(addMemory(s,'should not save'),null)});
test('assessment evidence controls progress and repetition cannot farm XP',()=>{const s=initialState(),at=Date.now();recordAttempt(s,'ohm','i',2,false,at);assert.equal(s.xp,0);recordAttempt(s,'ohm','i',3,true,at);recordAttempt(s,'ohm','i',3,true,at);recordAttempt(s,'ohm','p',36,true,at);complete(s,'ohm',at);complete(s,'ohm',at);assert.equal(s.xp,60);assert.equal(mastery(s,'ohm',at),'Developing understanding');assert.equal(mastery(s,'ohm',at+4*86400000),'Review recommended');clearHistory(s);assert.equal(s.attempts.length,0)});
test('animation allowlist, queue, cooldown and cleanup',()=>{let now=10000,seen=[];const a=new AnimationController(s=>seen.push(s),()=>now);assert.equal(animationStates.length,16);assert.equal(a.transition('arbitrary-code'),false);assert.equal(a.transition('writing',{duration:0,cooldown:1000}),true);assert.equal(a.transition('writing',{duration:0,cooldown:1000}),false);now+=1001;assert.equal(a.transition('writing',{duration:0,cooldown:1000}),true);a.enqueue('celebrating');assert.equal(a.queue.length,1);a.dispose();assert.equal(a.queue.length,0)});
test('scheduled activities vary, respect compatibility and avoid immediate repeats',()=>{for(const partner of ['pip','arc','nova','bram','rook']){let previous=null;const found=new Set();for(let i=0;i<20;i++){const a=selectActivity({partner,now:i*75000,previous});assert.ok(['all',partner].includes(a.compatible));assert.notEqual(a.id,previous);found.add(a.id);previous=a.id}assert.ok(found.size>=4)}});
test('matching distinguishes all five without claiming a psychological diagnosis',()=>{assert.equal(recommend({style:'Patient explanations'}).id,'nova');assert.equal(recommend({style:'Visual analogies'}).id,'arc');assert.equal(recommend({style:'Practical experiments'}).id,'pip');assert.equal(recommend({style:'Methodical verification'}).id,'bram');assert.equal(recommend({style:'A good challenge'}).id,'rook')});
test('retrieval returns real page metadata and ingestion rejects unsupported files',async()=>{const file=new File(['Ohm resistance voltage'],'notes.txt',{type:'text/plain'});const d=await ingest(file,{course:'circuits'});const r=retrieve([d],'Explain resistance','circuits');assert.equal(r[0].name,'notes.txt');assert.equal(r[0].page,1);assert.equal(retrieve([d],'transmission antenna').length,0);await assert.rejects(()=>ingest(new File(['x'],'evil.exe')))});

test('retrieval ranks unique terms, preserves ties and excludes unrelated courses',()=>{
 const documents=[
 {id:'a',name:'Circuit notes',course:'circuits',chunks:[{page:1,text:'VOLTAGE voltage'},{page:2,text:'Current and voltage'}]},
 {id:'b',name:'Shared notes',chunks:[{page:3,text:'Current voltage'},{page:4,text:'A voltage source'}]},
 {id:'c',name:'Other course',course:'machines',chunks:[{page:5,text:'Current voltage'}]}
 ];
 const matches=retrieve(documents,'current voltage voltage','circuits');
 assert.deepEqual(matches.map(m=>[m.documentId,m.page]),[['a',2],['b',3],['a',1]]);
 assert.equal(matches[0].text,'Current and voltage');assert.equal('score' in matches[0],false);
 assert.deepEqual(retrieve(documents,'what about the'),[]);
});
