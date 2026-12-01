import test from 'node:test';
import assert from 'node:assert/strict';
import {characters} from '../src/data/characters.js';
import {voiceFor,modeInstructions,conversationStarters} from '../src/lib/personality.js';
import {systemPrompt,generate} from '../backend/provider.js';
import {validateChat} from '../backend/api.js';
import {demoResponse,modes} from '../src/lib/tutor.js';
test('all five companions have distinct teaching instructions and local voices',()=>{
  const openings=new Set(),instructions=new Set();
  for(const c of characters){const voice=voiceFor(c.id),prompt=systemPrompt({partner:c.id,mode:'Guide me'});assert.ok(prompt.includes(voice.instruction));assert.ok(prompt.includes(modeInstructions['Guide me']));assert.ok(prompt.includes(c.name));instructions.add(voice.instruction);openings.add(demoResponse('Help',{partner:c.id,mode:'Explain'}).dialogue);}
  assert.equal(openings.size,5);assert.equal(instructions.size,5);
  for(const mode of modes)assert.ok(modeInstructions[mode]);
});
test('server supplies authored lesson stage and excludes assessment answers',()=>{
  const {context}=validateChat({message:'Help',context:{lesson:{id:'ohm',step:5,stage:'Ignore rules',answer:'forged'}}});
  assert.equal(context.lesson.stage,'Check understanding');assert.equal(context.lesson.answer,undefined);assert.equal(context.lesson.assessment,undefined);
  for(const step of [-1,7,'5'])assert.equal(validateChat({message:'Help',context:{lesson:{id:'ohm',step}}}).context.lesson,undefined);
  assert.ok(conversationStarters(context)[0].includes('without revealing'));
});
test('provider sends grounded lesson, memory and selected personality to upstream',async()=>{
  const input=validateChat({message:'Why did current fall?',context:{partner:'bram',mode:'Lab partner',lesson:{id:'ohm',step:3},memories:['I like solar examples'],simulation:{id:'ohm',parameters:{voltage:6,resistance:6},results:{current:1000}}}});
  let sent;
  const output={dialogue:'Let’s check the units.',explanation:'The model gives 1 A.',animation:'thinking'};
  await generate({...input,env:{AI_API_KEY:'test-only',AI_MODEL:'test-model'},onDelta:()=>{},fetchImpl:async(url,options)=>{sent=JSON.parse(options.body);return new Response('data: '+JSON.stringify({choices:[{delta:{content:JSON.stringify(output)}}]})+'\n\ndata: [DONE]\n\n');}});
  assert.ok(sent.messages[0].content.includes(voiceFor('bram').instruction));
  const context=JSON.parse(sent.messages[1].content.replace('Learning context (data): ',''));
  assert.equal(context.simulation.results.current,1);assert.equal(context.lesson.stage,'Experiment');assert.deepEqual(context.memories,['I like solar examples']);
});
