import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceEndpoint,hostedBackend} from '../src/lib/service.js';
test('public Ohmies connects to its hosted backend while local and unrelated sites stay same-origin',()=>{
  assert.equal(serviceEndpoint('',{hostname:'kpents.github.io',pathname:'/ohmies/'}),hostedBackend);
  assert.equal(serviceEndpoint('',{hostname:'localhost',pathname:'/'}),'');
  assert.equal(serviceEndpoint('',{hostname:'kpents.github.io',pathname:'/another-project/'}),'');
  assert.equal(serviceEndpoint('https://custom.example/',{hostname:'kpents.github.io',pathname:'/ohmies/'}),'https://custom.example');
});
