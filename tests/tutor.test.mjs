import test from 'node:test';
import assert from 'node:assert/strict';
import {validateResponse} from '../src/lib/tutor.js';

test('invalid structured actions and HTML are never executed as app commands',()=>{const r=validateResponse({dialogue:'A thought',animation:'eval',tool:'delete everything',diagram:{type:'script'},memoryProposal:'Student prefers examples'});assert.equal(r.animation,'speaking');assert.equal(r.diagram,null);assert.equal(r.tool,undefined)});
