import test from 'node:test';
import assert from 'node:assert/strict';
import {captureAuthCallback,completeAuthCallback,emailFailure,resendLabel,createSessionRefresh} from '../src/lib/auth.js';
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

test('email limits explain the service restriction without claiming an exact reset',()=>{
  const failure=emailFailure(429,{code:'over_email_send_rate_limit'});
  assert.equal(failure.wait,3600000);assert.match(failure.message,/exact reset time/);
  assert.equal(emailFailure(429,{}).wait,60000);
  assert.equal(emailFailure(503,{}).wait,0);
  assert.equal(resendLabel(61000,0),'Try again in 1:01');
  assert.equal(resendLabel(0,1),'Email me a sign-in link');
});

const oldSession=()=>({access_token:'old-access',refresh_token:'old-refresh',expires_at:1,user:{id:'student'}});
const newSession=()=>({access_token:'new-access',refresh_token:'rotated-refresh',expires_at:5000,user:{id:'student'}});
const authConfig={authConfigured:true,supabaseUrl:'https://project.supabase.co',supabaseAnonKey:'public'};
test('concurrent account actions share one renewal and keep rotated credentials',async()=>{
 let session=oldSession(),calls=0,release;
 const renew=createSessionRefresh({getSession:()=>session,setSession:s=>session=s,getConfig:()=>authConfig,clock:()=>100000,
 fetchImpl:async(url,options)=>{calls++;assert.match(url,/token\?grant_type=refresh_token$/);assert.equal(JSON.parse(options.body).refresh_token,'old-refresh');return new Promise(r=>release=r)}});
 const first=renew(),second=renew();assert.equal(calls,1);release(new Response(JSON.stringify(newSession())));
 const results=await Promise.all([first,second]);assert.equal(results[0],results[1]);assert.equal(session.refresh_token,'rotated-refresh');
 await renew();assert.equal(calls,1);
});
test('temporary account renewal failures retain credentials, revoked sessions clear them',async()=>{
 for(const status of [429,503,400,401,403]){
 let session=oldSession();const previous=session;
 const renew=createSessionRefresh({getSession:()=>session,setSession:s=>session=s,getConfig:()=>authConfig,clock:()=>100000,fetchImpl:async()=>new Response('{}',{status})});
 await assert.rejects(renew);assert.equal(session,status===429||status===503?previous:null);
 }
 let session=oldSession();const previous=session;
 const renew=createSessionRefresh({getSession:()=>session,setSession:s=>session=s,getConfig:()=>authConfig,fetchImpl:async()=>{throw Error('offline')}});
 await assert.rejects(renew,/Check your connection/);assert.equal(session,previous);
});
test('a pending renewal cannot restore a signed-out account or switch its owner',async()=>{
 let session=oldSession(),release;
 let renew=createSessionRefresh({getSession:()=>session,setSession:s=>session=s,getConfig:()=>authConfig,fetchImpl:()=>new Promise(r=>release=r)});
 const result=renew();session=null;release(new Response(JSON.stringify(newSession())));await assert.rejects(()=>result,/account changed/);assert.equal(session,null);
 session=oldSession();const previous=session;
 renew=createSessionRefresh({getSession:()=>session,setSession:s=>session=s,getConfig:()=>authConfig,fetchImpl:async()=>new Response(JSON.stringify({...newSession(),user:{id:'other-student'}}))});
 await assert.rejects(renew,/could not be verified/);assert.equal(session,previous);
});
