import test from 'node:test';
import assert from 'node:assert/strict';
import {captureAuthCallback,completeAuthCallback} from '../src/lib/auth.js';
test('email-link credentials are removed from the URL before user verification',async()=>{
  let cleanURL;
  const callback=captureAuthCallback({href:'https://kpents.github.io/ohmies/#access_token=synthetic-token&refresh_token=synthetic-refresh'},{replaceState:(_,__,url)=>cleanURL=url});
  assert.equal(cleanURL,'/ohmies/');
  const result=await completeAuthCallback(callback,{authConfigured:true,supabaseUrl:'https://project.supabase.co',supabaseAnonKey:'public-key'},async(url,options)=>{
    assert.equal(url,'https://project.supabase.co/auth/v1/user');assert.equal(options.headers.Authorization,'Bearer synthetic-token');return new Response(JSON.stringify({id:'verified-student'}));
  });
  assert.equal(result.user.id,'verified-student');
});
test('invalid callbacks do not create sessions and unrelated hash anchors remain untouched',async()=>{
  assert.equal(captureAuthCallback({href:'https://kpents.github.io/ohmies/#main'},{replaceState:()=>assert.fail('Do not remove ordinary anchors')}),null);
  await assert.rejects(()=>completeAuthCallback({accessToken:'invalid'},{authConfigured:true,supabaseUrl:'https://project.supabase.co',supabaseAnonKey:'public'},async()=>new Response('{}',{status:401})),/expired/);
  await assert.rejects(()=>completeAuthCallback({tokenHash:'synthetic',type:'recovery'},{authConfigured:true,supabaseUrl:'https://project.supabase.co',supabaseAnonKey:'public'}),/not an Ohmies sign-in/);
});
