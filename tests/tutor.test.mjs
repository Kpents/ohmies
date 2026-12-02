import test from 'node:test';
import assert from 'node:assert/strict';
import {validateResponse,demoResponse,modes} from '../src/lib/tutor.js';

test('invalid structured actions and HTML are never executed as app commands',()=>{const r=validateResponse({dialogue:'A thought',animation:'eval',tool:'delete everything',diagram:{type:'script'},memoryProposal:'Student prefers examples'});assert.equal(r.animation,'speaking');assert.equal(r.diagram,null);assert.equal(r.tool,undefined)});

const simulation=id=>({id,parameters:{voltage:6,resistance:3},results:{current:123.456,power:789.123,va:123.456,vb:789.123,kclA:0,ccm:true,output:123.456,minimum:789.123,ripple:123.456}});
test('guided and challenge modes withhold solved results across companions and labs',()=>{
 for(const partner of ['pip','arc','nova','bram','rook'])for(const id of ['ohm','nodal','buck','calculus','linear','capacitor','programming'])for(const mode of ['Guide me','Challenge me','Exam preparation','Teach it back','Check my work']){
  const response=demoResponse('Help',{partner,mode,simulation:simulation(id)});
  assert.doesNotMatch(response.explanation,/123\.456|789\.123|calculator gives|solver gives/);
  assert.ok(response.followUp);assert.ok(response.explanation);
 }
});
test('independent assessment help cannot expose computed results through another mode',()=>{
 for(const mode of modes){
 const response=demoResponse('Tell me the answer',{partner:'nova',mode,lesson:{id:'nodal',step:5},simulation:simulation('nodal')});
 assert.doesNotMatch(response.explanation,/123\.456|789\.123|solver gives/);
 assert.match(response.explanation,/outgoing branch current/);
 }
});
test('guided partners offer distinct first steps and free-form checking is labelled honestly',()=>{
 const hints=new Set(['pip','arc','nova','bram','rook'].map(partner=>demoResponse('Help',{partner,mode:'Guide me',lesson:{id:'ohm',step:3}}).explanation));
 assert.equal(hints.size,5);
 assert.match(demoResponse('My answer is 5',{partner:'bram',mode:'Check my work'}).explanation,/cannot grade/);
 assert.match(demoResponse('Help',{partner:'pip',mode:'Exam preparation',simulation:simulation('ohm')}).explanation,/not a real exam paper/);
});
