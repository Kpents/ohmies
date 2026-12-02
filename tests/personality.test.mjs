import test from 'node:test';
import assert from 'node:assert/strict';
import {characters} from '../src/data/characters.js';
import {voiceFor,modeInstructions,conversationStarters} from '../src/lib/personality.js';
import {demoResponse,modes} from '../src/lib/tutor.js';
test('all five companions have distinct teaching instructions and local voices',()=>{
  const openings=new Set(),instructions=new Set();
  for(const c of characters){const voice=voiceFor(c.id);instructions.add(voice.instruction);openings.add(demoResponse('Help',{partner:c.id,mode:'Explain'}).dialogue);}
  assert.equal(openings.size,5);assert.equal(instructions.size,5);
  for(const mode of modes)assert.ok(modeInstructions[mode]);
});
test('independent assessment starters ask for hints rather than answers',()=>{assert.match(conversationStarters({lesson:{step:5}})[0],/without revealing/)});
