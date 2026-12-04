import {circuitsCourse,circuitsLessons} from '../src/data/circuits-course.js';
import {powerCourse,powerLessons} from '../src/data/power-course.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import {initialState} from '../src/lib/state.js';
let code;
async function browser(saved=null,backendConfig=null,account=null,fetchImpl=null){code||=(await build({entryPoints:['src/app.js'],bundle:true,write:false,format:'iife',platform:'browser',target:'es2022',logLevel:'silent'})).outputFiles[0].text;const dom=new JSDOM('<!doctype html><div id="app"></div>',{url:'http://localhost:4173',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;w.matchMedia=()=>({matches:false,addEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollTo=()=>{};w.confirm=()=>true;w.fetch=fetchImpl|| (async()=>new Response(JSON.stringify(backendConfig||{}),{status:backendConfig?200:404}));if(account)w.sessionStorage.setItem('ohmies-session',JSON.stringify(account));w.AbortSignal=AbortSignal;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.URL.createObjectURL=()=>'';w.URL.revokeObjectURL=()=>{};if(saved)w.localStorage.setItem('ohmies-v2',JSON.stringify(saved));w.eval(code);await new Promise(r=>setTimeout(r,20));return dom}
const click=(d,s)=>{const el=d.window.document.querySelector(s);assert.ok(el,`Missing ${s}`);el.click()};
const submit=(d,s)=>d.window.document.querySelector(s).dispatchEvent(new d.window.Event('submit',{bubbles:true,cancelable:true}));
test('chapter checkpoint saves a clear mark and returns to the correct adventure',async()=>{
 const s=initialState();s.onboarded=true;s.reducedMotion=true;const d=await browser(s);
 try{click(d,'[data-course="power-system-analysis"]');click(d,'[data-action=start-challenge][data-chapter=bases]');
 assert.match(d.window.document.querySelector('h1').textContent,/Connect the chapter/);
 for(const id of powerCourse.modules[0].lessons){const q=powerLessons[id].assessment[0];d.window.document.querySelector('#sprint-answer').value=String(q.answer);submit(d,'#sprint-form');click(d,'[data-action=sprint-next]');}
 assert.match(d.window.document.querySelector('h1').textContent,/Chapter checkpoint cleared/);
 const saved=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(saved.chapterChecks['power-system-analysis/bases'].checks,4);assert.equal(saved.xp,60);assert.ok(Object.values(saved.progress).every(p=>!p.completed));
 click(d,'.mission-celebration [data-action=course]');assert.match(d.window.document.querySelector('.chapter-checkpoint').textContent,/Checkpoint cleared/);assert.equal(d.window.document.querySelector('h1').textContent,'Power System Analysis');
 }finally{d.window.close()}
});
test('every power mission renders its equation, prediction and experiment in the selected adventure',async()=>{
 const s=initialState();s.onboarded=true;s.reducedMotion=true;const d=await browser(s);
 try{for(const id of powerCourse.lessons){
 click(d,'.navigation [data-action=learn]');click(d,'[data-course="power-system-analysis"]');assert.equal(d.window.document.querySelectorAll('.course-module').length,9);
 click(d,`.module-content [data-lesson="${id}"]`);click(d,'[data-action=next-step]');assert.ok(d.window.document.querySelector('.katex'));click(d,'[data-action=next-step]');
 click(d,`[data-action=prediction][data-index="${powerLessons[id].prediction.answer}"]`);click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');
 assert.ok(d.window.document.querySelector('.metrics'));assert.doesNotMatch(d.window.document.querySelector('#lab-live').textContent,/NaN|undefined/);
 }}finally{d.window.close()}
});
test('power completion, course selection and Spark Sprints stay in the correct course',async()=>{
 const s=initialState();s.onboarded=true;s.reducedMotion=true;let d=await browser(s);
 try{click(d,'[data-course="power-system-analysis"]');click(d,'[data-action=start-sprint]');assert.match(d.window.document.querySelector('.course-status').textContent,/One line, three phases/);
 click(d,'.navigation [data-action=learn]');click(d,'[data-course="power-system-analysis"]');click(d,'[data-lesson="ps-newton"]');
 click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');click(d,'[data-action=prediction][data-index="1"]');click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');
 const input=d.window.document.querySelector('#number-loadP');input.value='.6';input.dispatchEvent(new d.window.Event('input',{bubbles:true}));assert.match(d.window.document.querySelector('#lab-live').textContent,/Converged/);
 for(let i=0;i<2;i++)click(d,'[data-action=next-step]');d.window.document.querySelector('#answer-q1').value='5';d.window.document.querySelector('#answer-q2').value='-.1';submit(d,'#assessment-form');click(d,'#assessment-feedback button');submit(d,'#reflection-form');
 assert.equal(d.window.document.querySelector('.mission-celebration [data-action=open-lesson]').dataset.lesson,'ps-pv-limits');assert.equal(d.window.document.querySelector('.mission-celebration [data-action=course]').dataset.course,'power-system-analysis');
 const saved=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(saved.xp,60);assert.equal(saved.progress['ps-newton'].completed,true);assert.equal(saved.progress.ps_newton,undefined);assert.equal(saved.selectedCourse,powerCourse.id);
 d.window.close();d=await browser(saved);assert.equal(d.window.document.querySelector('.sprint-invite button').dataset.sprintCourse,powerCourse.id);
 click(d,'[data-course="circuits-and-electronics"]');click(d,'[data-action=start-sprint]');assert.match(d.window.document.querySelector('.course-status').textContent,/Voltage, current/);
 }finally{d.window.close()}
});
test('Spark Sprint supports hints, draft retention, retry and skip without marking missions complete',async()=>{
 const s=initialState();s.onboarded=true;s.reducedMotion=true;const d=await browser(s);
 try{
 click(d,'[data-action=start-sprint]');const doc=d.window.document;
 assert.match(doc.querySelector('h1').textContent,/One connection/);
 assert.match(doc.querySelector('.sprint-hint').textContent,/volts and ohms/);
 doc.querySelector('#sprint-answer').value='100';submit(d,'#sprint-form');assert.ok(doc.querySelector('#sprint-feedback .feedback:not(.correct)'));
 assert.equal(doc.querySelector('#sprint-answer').value,'100');assert.equal(doc.querySelector('[data-action=sprint-next]'),null);
 doc.querySelector('#sprint-answer').value='.004';submit(d,'#sprint-form');click(d,'[data-action=sprint-next]');click(d,'[data-action=sprint-skip]');click(d,'[data-action=sprint-skip]');
 assert.match(doc.querySelector('h1').textContent,/kept the spark/);assert.match(doc.querySelector('.completion-stats').textContent,/1\/3/);
 const saved=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(saved.xp,15);assert.equal(saved.sessions.length,0);assert.equal(saved.progress['ce-signs'].completed,false);assert.equal(doc.querySelectorAll('.sprint-recap-row').length,3);
 click(d,'.sprint-recap-row');assert.match(doc.querySelector('h1').textContent,/A question worth exploring/);
 }finally{d.window.close()}
});
test('Sprint tutoring preserves a draft and uses independent assessment guidance',async()=>{
 const s=initialState();s.onboarded=true;s.reducedMotion=true;const d=await browser(s);
 try{click(d,'[data-action=start-sprint]');const doc=d.window.document,input=doc.querySelector('#sprint-answer');input.value='.003';input.dispatchEvent(new d.window.Event('input',{bubbles:true}));
 click(d,'.tutor-launch');assert.equal(doc.querySelector('#sprint-answer').value,'.003');assert.match(doc.querySelector('.context-label').textContent,/independent practice/);
 doc.querySelector('#tutor-input').value='Give me the answer';submit(d,'#tutor-form');await new Promise(r=>setTimeout(r,600));
 assert.match(doc.querySelector('.tutor-messages').textContent,/independent|hint|reasoning/i);assert.doesNotMatch(doc.querySelector('.tutor-messages').textContent,/0\.004|0\.032/);
 }finally{d.window.close()}
});
test('adventure rewards existing progress and opens every mission without a paywall or lock',async()=>{
 const s=initialState();s.onboarded=true;s.reducedMotion=true;s.progress[circuitsCourse.lessons[0]]={completed:true,correct:['q1','q2']};s.xp=60;
 const d=await browser(s);try{
 assert.match(d.window.document.querySelector('.journey-dashboard').textContent,/Level 1/);
 click(d,'[data-course="circuits-and-electronics"]');
 assert.equal(d.window.document.querySelectorAll('.mission-node').length,46);
 assert.equal(d.window.document.querySelectorAll('.mission-node:disabled').length,0);
 assert.equal(d.window.document.querySelector('.mission-node').getAttribute('aria-label').includes('2 of 3 stars'),true);
 assert.equal(d.window.document.querySelector('.mission-current button').dataset.lesson,circuitsCourse.lessons[1]);
 assert.equal(d.window.document.querySelectorAll('.journey-badge.earned').length,1);
 click(d,'.mission-current button');assert.ok(d.window.document.querySelector('.mission-coach'));
 assert.equal(d.window.document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'),'1');
 assert.equal(JSON.parse(d.window.localStorage.getItem('ohmies-v2')).xp,60);
 }finally{d.window.close()}
});
test('guest onboarding, all companion previews, choice and persisted profile',async()=>{const d=await browser();try{click(d,'[data-action=begin]');const answers=['Allen','Year 2','Circuit Analysis I','Knowing where to start','Understand my courses','Visual analogies','Theory and the reasons why','Steady'];for(const a of answers){d.window.document.querySelector('#onboarding-answer').value=a;submit(d,'#onboarding-form')}assert.match(d.window.document.body.textContent,/I have someone/);click(d,'[data-action=reveal]');for(const id of ['pip','arc','nova','bram','rook']){click(d,`[data-partner=${id}]`);assert.match(d.window.document.querySelector('h1').textContent,new RegExp(id,'i'))}click(d,'[data-partner=arc]');click(d,'[data-action=select-partner]');const s=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(s.partner,'arc');assert.equal(s.profile.name,'Allen');assert.equal(s.profile.year,2);assert.ok(d.window.document.querySelector('.room'));assert.equal(d.window.document.querySelectorAll('.navigation button').length,5)}finally{d.window.close()}});
test('course catalog filters, lesson predictions, parameter changes, assessment and completion',async()=>{const s=initialState();s.onboarded=true;s.profile.name='Test';const d=await browser(s);try{click(d,'[data-action=learn]');assert.equal(d.window.document.querySelectorAll('.course-card').length,82);const search=d.window.document.querySelector('#course-search');search.value='Power Electronics';search.dispatchEvent(new d.window.Event('input',{bubbles:true}));assert.equal(d.window.document.querySelectorAll('.course-card').length,1);click(d,'[data-action=home]');click(d,'[data-action=open-lesson][data-lesson=ohm]');click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');click(d,'[data-action=prediction][data-index="1"]');click(d,'[data-action=check-prediction]');assert.match(d.window.document.body.textContent,/Doubling resistance/);click(d,'[data-action=next-step]');const range=d.window.document.querySelector('#range-resistance');range.value='6';range.dispatchEvent(new d.window.Event('input',{bubbles:true}));assert.match(d.window.document.querySelector('.metrics').textContent,/1 A/);click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');d.window.document.querySelector('#answer-i').value='3';d.window.document.querySelector('#answer-p').value='36';submit(d,'#assessment-form');click(d,'#assessment-feedback button');d.window.document.querySelector('#reflection').value='At fixed voltage, more resistance means less current.';submit(d,'#reflection-form');assert.match(d.window.document.querySelector('h1').textContent,/That clicked/);const saved=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(saved.progress.ohm.completed,true);assert.equal(saved.xp,60);assert.equal(saved.notes.length,1)}finally{d.window.close()}});
test('memories can be corrected and deleted; notebook and theme persist',async()=>{const s=initialState();s.onboarded=true;s.profile.name='Test';const d=await browser(s);try{click(d,'[data-action=profile]');d.window.document.querySelector('#memory-text').value='Prefer examples';submit(d,'#memory-form');const row=d.window.document.querySelector('[data-memory]');row.querySelector('textarea').value='Prefer derivations';submit(d,'[data-memory]');assert.equal(JSON.parse(d.window.localStorage.getItem('ohmies-v2')).memories[0].text,'Prefer derivations');click(d,'[data-action=delete-memory]');assert.equal(JSON.parse(d.window.localStorage.getItem('ohmies-v2')).memories.length,0);click(d,'[data-action=theme]');assert.equal(d.window.document.documentElement.dataset.theme,'dark');click(d,'[data-action=notebook]');d.window.document.querySelector('#note-title').value='A safe note';d.window.document.querySelector('#note-text').value='<img src=x onerror=alert(1)> **Hello**';submit(d,'#note-form');assert.equal(d.window.document.querySelectorAll('.rich-text img').length,0);assert.match(d.window.document.querySelector('.notes-list').textContent,/Hello/)}finally{d.window.close()}});
for(const [id,prediction,values]of [['nodal',1,[72/11,48/11]],['buck',0,[8,.12]]])test(`${id} complete lesson flow saves independent assessment evidence`,async()=>{const s=initialState();s.onboarded=true;s.profile.name='Lab learner';const d=await browser(s);try{click(d,`[data-action=open-lesson][data-lesson=${id}]`);click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');click(d,`[data-action=prediction][data-index="${prediction}"]`);click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');if(id==='buck'){const l=d.window.document.querySelector('#number-inductance');l.value='.00001';l.dispatchEvent(new d.window.Event('change',{bubbles:true}));assert.match(d.window.document.querySelector('#lab-live').textContent,/does not solve discontinuous conduction/);click(d,'[data-action=reset-sim]')}assert.ok(d.window.document.querySelector('.engineering-diagram'));click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');d.window.document.querySelectorAll('#assessment-form input').forEach((el,i)=>el.value=String(values[i]));submit(d,'#assessment-form');click(d,'#assessment-feedback button');submit(d,'#reflection-form');const result=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(result.progress[id].completed,true);assert.equal(result.attempts.filter(a=>a.correct).length,2)}finally{d.window.close()}});
test('tutor local guide receives real experiment state and can save its explanation',async()=>{const s=initialState();s.onboarded=true;s.profile.name='QA';const d=await browser(s);try{click(d,'[data-action=open-lesson][data-lesson=ohm]');click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');click(d,'[data-action=prediction][data-index="1"]');click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');click(d,'.tutor-launch');const input=d.window.document.querySelector('#tutor-input');input.value='Explain this result';submit(d,'#tutor-form');await new Promise(r=>setTimeout(r,600));assert.match(d.window.document.querySelector('.tutor-messages').textContent,/2.000 A/);assert.match(d.window.document.querySelector('.response-source').textContent,/Prepared local guide/);click(d,'[data-action=save-response]');assert.equal(JSON.parse(d.window.localStorage.getItem('ohmies-v2')).notes.length,1);click(d,'[data-action=close-tutor]');assert.ok(d.window.document.querySelector('#range-voltage'))}finally{d.window.close()}});
test('workshop project decisions persist and diagnostic recommends only demonstrated gaps',async()=>{const s=initialState();s.onboarded=true;s.profile.name='QA';const d=await browser(s);try{click(d,'[data-action=workshop]');click(d,'[data-action=project-answer][data-answer="0"]');const data=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(data.projects.nova.stage,1);click(d,'[data-action=profile]');click(d,'[data-action=diagnostic]');click(d,'[data-action=diagnostic-answer][data-answer="0"]');click(d,'[data-action=diagnostic-answer][data-answer="0"]');click(d,'[data-action=diagnostic-answer][data-answer="0"]');assert.equal(d.window.document.querySelectorAll('.note-card [data-action=course]').length,1);assert.match(d.window.document.body.textContent,/Worth a refresher: laplace/)}finally{d.window.close()}});
test('leaving and reloading a lesson preserves the experiment and current step',async()=>{const s=initialState();s.onboarded=true;s.profile.name='QA';let d=await browser(s);try{click(d,'[data-action=open-lesson][data-lesson=ohm]');click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');click(d,'[data-action=prediction][data-index="1"]');click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');const r=d.window.document.querySelector('#range-resistance');r.value='6';r.dispatchEvent(new d.window.Event('input',{bubbles:true}));click(d,'.navigation [data-action=home]');const saved=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(saved.lessonDrafts.ohm.step,3);assert.equal(saved.lessonDrafts.ohm.parameters.resistance,6);d.window.close();d=await browser(saved);assert.match(d.window.document.body.textContent,/RIGHT WHERE WE PAUSED/);click(d,'.home-next [data-action=open-lesson]');assert.equal(d.window.document.querySelector('#range-resistance').value,'6');assert.match(d.window.document.querySelector('h1').textContent,/Your experiment/);click(d,'[data-action=restart-lesson]');assert.match(d.window.document.querySelector('h1').textContent,/A question worth/)}finally{d.window.close()}});
test('notebook editing updates a saved entry instead of creating a duplicate',async()=>{const s=initialState();s.onboarded=true;s.profile.name='QA';s.notes=[{id:'entry',title:'First thought',text:'Original',at:1}];const d=await browser(s);try{click(d,'.navigation [data-action=notebook]');click(d,'[data-action=edit-note]');assert.equal(d.window.document.querySelector('#note-title').value,'First thought');d.window.document.querySelector('#note-title').value='A clearer thought';d.window.document.querySelector('#note-text').value='At fixed voltage, current falls when resistance rises.';submit(d,'#note-form');const saved=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(saved.notes.length,1);assert.equal(saved.notes[0].id,'entry');assert.equal(saved.notes[0].title,'A clearer thought')}finally{d.window.close()}});


test('companion starters send a real question and retain the local-source label',async()=>{const s=initialState();s.onboarded=true;s.partner='rook';s.reducedMotion=true;const d=await browser(s);try{click(d,'[data-action=tutor]');assert.match(d.window.document.querySelector('.tutor-empty').textContent,/Ready for a useful challenge/);assert.equal(d.window.document.querySelectorAll('[data-action=starter]').length,3);click(d,'[data-action=starter]');await new Promise(r=>setTimeout(r,60));assert.match(d.window.document.querySelector('.tutor-message.user').textContent,/Help me understand a concept/);assert.match(d.window.document.querySelector('.response-source').textContent,/Prepared local guide/);assert.match(d.window.document.querySelector('.dialogue').textContent,/Ready for a useful challenge/);}finally{d.window.close()}});

test('learning restore previews a valid backup and rejects invalid files without changing notes',async()=>{const state=initialState();state.onboarded=true;state.profile.name='Current';const d=await browser(state);try{click(d,'[data-action=profile]');const doc=d.window.document;assert.ok(doc.querySelector('#restore-form'));let incoming=initialState();incoming.onboarded=true;incoming.profile.name='Restored';incoming.notes=[{id:'restored_note',title:'Recovered',text:'A useful explanation.',at:100}];let file={size:100,text:async()=>JSON.stringify(incoming)};Object.defineProperty(doc.querySelector('#restore-file'),'files',{get:()=>[file],configurable:true});submit(d,'#restore-form');await new Promise(r=>setTimeout(r,30));assert.equal(JSON.parse(d.window.localStorage.getItem('ohmies-v2')).notes[0].title,'Recovered');file={size:100,text:async()=>'{bad json'};Object.defineProperty(doc.querySelector('#restore-file'),'files',{get:()=>[file],configurable:true});submit(d,'#restore-form');await new Promise(r=>setTimeout(r,30));assert.equal(JSON.parse(d.window.localStorage.getItem('ohmies-v2')).notes[0].title,'Recovered');assert.match(doc.querySelector('#toast').textContent,/not a supported/);}finally{d.window.close()}});

test('typing a valid numerical experiment value updates the solver before blur or asking the tutor',async()=>{const s=initialState();s.onboarded=true;s.reducedMotion=true;const d=await browser(s);try{click(d,'[data-action=open-lesson][data-lesson=ohm]');for(let i=0;i<2;i++)click(d,'[data-action=next-step]');click(d,'[data-action=prediction][data-index="1"]');click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');const input=d.window.document.querySelector('#number-resistance');input.focus();input.value='6';input.dispatchEvent(new d.window.Event('input',{bubbles:true}));assert.match(d.window.document.querySelector('.metrics').textContent,/1 A/);assert.equal(d.window.document.querySelector('#range-resistance').value,'6');click(d,'[data-action=tutor]');assert.equal(d.window.document.querySelector('#number-resistance').value,'6');}finally{d.window.close()}});

test('signed-out live tutoring keeps the draft and offers a route to Profile without submitting a question',async()=>{const s=initialState();s.onboarded=true;const d=await browser(s,{aiConfigured:true,requireAuth:true,authConfigured:false,model:'test-model'});try{click(d,'[data-action=tutor]');d.window.document.querySelector('#tutor-input').value='Why is current 2 A?';submit(d,'#tutor-form');await new Promise(r=>setTimeout(r,20));assert.match(d.window.document.querySelector('.error-state').textContent,/Sign in from Profile/);assert.equal(d.window.document.querySelector('#tutor-input').value,'Why is current 2 A?');assert.equal(d.window.document.querySelectorAll('.tutor-message.user').length,0);click(d,'.error-state [data-action=profile]');assert.equal(d.window.document.querySelector('.tutor-drawer'),null);assert.match(d.window.document.querySelector('h1').textContent,/Make yourself at home/);}finally{d.window.close()}});

test('email request prevents duplicates, preserves address and explains the rate limit inline',async()=>{
 const s=initialState();s.onboarded=true;
 const d=await browser(s,{authConfigured:true,supabaseUrl:'https://project.supabase.co',supabaseAnonKey:'public'});
 try{click(d,'[data-action=profile]');let calls=0,release;
 d.window.fetch=()=>{calls++;return new Promise(resolve=>release=resolve)};
 const doc=d.window.document;doc.querySelector('#account-email').value='synthetic@example.com';
 submit(d,'#email-form');submit(d,'#email-form');assert.equal(calls,1);assert.equal(doc.querySelector('#email-form button').disabled,true);
 release(new Response(JSON.stringify({code:'over_email_send_rate_limit'}),{status:429}));
 await new Promise(r=>setTimeout(r,30));assert.match(doc.querySelector('#email-status').textContent,/sending limit/);
 assert.equal(doc.querySelector('#account-email').value,'synthetic@example.com');
 assert.ok(Number(d.window.sessionStorage.getItem('ohmies-email-until'))>Date.now());
 click(d,'.navigation [data-action=home]');click(d,'[data-action=profile]');
 assert.equal(doc.querySelector('#email-form button').disabled,true);submit(d,'#email-form');assert.equal(calls,1);
 }finally{d.window.close()}
});
test('first workshop discovery opens the full guest lesson and disappears after completion',async()=>{
 const s=initialState();s.onboarded=true;s.partner='arc';let d=await browser(s);
 try{click(d,'[data-action=workshop]');assert.match(d.window.document.querySelector('.first-discovery').textContent,/give this idea a picture/);
 click(d,'.first-discovery [data-action=open-lesson]');assert.match(d.window.document.querySelector('h1').textContent,/A question worth/);
 assert.match(d.window.document.body.textContent,/No equipment|your place is saved/);
 }finally{d.window.close()}
 s.progress.ohm={completed:true};d=await browser(s);
 try{click(d,'[data-action=workshop]');assert.equal(d.window.document.querySelector('.first-discovery'),null)}finally{d.window.close()}
});

test('expired accounts renew before a hosted question without requesting another email',async()=>{
 const state=initialState();state.onboarded=true;let renewals=0,chats=0;
 const config={authConfigured:true,aiConfigured:true,requireAuth:true,supabaseUrl:'https://project.supabase.co',supabaseAnonKey:'public'};
 const account={access_token:'old',refresh_token:'refresh',expires_at:1,user:{id:'student'}};
 const d=await browser(state,config,account,async(url,options)=>{
 if(url.endsWith('/api/config'))return new Response(JSON.stringify(config));
 if(url.includes('/auth/v1/token')){renewals++;return new Response(JSON.stringify({access_token:'renewed',refresh_token:'rotated',expires_at:Date.now()/1000+3600,user:{id:'student'}}))}
 if(url.endsWith('/api/chat')){chats++;assert.equal(options.headers.Authorization,'Bearer renewed');return new Response(JSON.stringify({type:'result',value:{dialogue:'The renewed session works.',animation:'speaking'}})+'\n')}
 throw Error('Unexpected request');
 });
 try{click(d,'[data-action=tutor]');d.window.document.querySelector('#tutor-input').value='Explain voltage';submit(d,'#tutor-form');await new Promise(r=>setTimeout(r,50));assert.equal(renewals,1);assert.equal(chats,1);assert.match(d.window.document.querySelector('.dialogue').textContent,/renewed session works/)}finally{d.window.close()}
});

test('switching tutor modes preserves a draft and shows hint-specific starters',async()=>{
 const state=initialState();state.onboarded=true;state.reducedMotion=true;
 const d=await browser(state);try{
 click(d,'[data-action=tutor]');let input=d.window.document.querySelector('#tutor-input');input.value='Please help with my first step';input.dispatchEvent(new d.window.Event('input',{bubbles:true}));
 const select=d.window.document.querySelector('#tutor-mode');select.value='Guide me';select.dispatchEvent(new d.window.Event('change',{bubbles:true}));
 assert.equal(d.window.document.querySelector('#tutor-input').value,'Please help with my first step');
 assert.match(d.window.document.querySelector('.tutor-starters').textContent,/next hint/);
 submit(d,'#tutor-form');await new Promise(r=>setTimeout(r,30));
 assert.match(d.window.document.querySelector('.tutor-message.assistant').textContent,/first step/);
 }finally{d.window.close()}
});

for(const lesson of [
 {id:'calculus',course:'calculus-i',prediction:0,answers:{current:.012,average:.015},parameter:'interval',value:.1,expected:/Instantaneous current/},
 {id:'linear',course:'linear-algebra',prediction:1,answers:{x:8,y:6},parameter:'difference',value:-10,expected:/Sum residual/},
 {id:'capacitor',course:'physics-ii-electricity-and-magnetism',prediction:2,answers:{charge:.001,energy:.005},parameter:'voltage',value:0,expected:/Stored energy/}
])test(`first-year ${lesson.id} lesson is discoverable, adjustable and completable`,async()=>{
 const state=initialState();state.onboarded=true;state.reducedMotion=true;const d=await browser(state);
 try{click(d,'[data-action=learn]');click(d,`[data-course="${lesson.course}"]`);assert.match(d.window.document.querySelector('a[target="_blank"]').href,/openstax/);
 click(d,`[data-action=open-lesson][data-lesson="${lesson.id}"]`);click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');
 click(d,`[data-action=prediction][data-index="${lesson.prediction}"]`);click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');
 assert.match(d.window.document.querySelector('.metrics').textContent,lesson.expected);
 const input=d.window.document.querySelector('#number-'+lesson.parameter);input.value=lesson.value;input.dispatchEvent(new d.window.Event('input',{bubbles:true}));
 assert.ok(d.window.document.querySelector('.engineering-diagram'));assert.ok(d.window.document.querySelector('.plot'));
 click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');
 for(const [id,value]of Object.entries(lesson.answers))d.window.document.querySelector('#answer-'+id).value=value;
 submit(d,'#assessment-form');click(d,'#assessment-feedback button');d.window.document.querySelector('#reflection').value='I checked the relationship and its assumptions.';submit(d,'#reflection-form');
 const result=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(result.progress[lesson.id].completed,true);assert.equal(result.xp,60);assert.equal(result.notes.length,1);
 }finally{d.window.close()}
});

test('programming lesson traces branches and records independent assessment evidence',async()=>{
 const state=initialState();state.onboarded=true;const d=await browser(state);
 try{click(d,'[data-action=learn]');click(d,'[data-course="introduction-to-programming"]');click(d,'[data-action=open-lesson][data-lesson="programming"]');
 click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');click(d,'[data-action=prediction][data-index="0"]');click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');
 assert.match(d.window.document.querySelector('.program-trace').textContent,/else → alarm = False/);
 const input=d.window.document.querySelector('#number-signal');input.value='1.75';input.dispatchEvent(new d.window.Event('input',{bubbles:true}));
 assert.match(d.window.document.querySelector('.program-trace').textContent,/if → alarm = True/);assert.match(d.window.document.querySelector('.program-trace code').textContent,/voltage = 1.75/);
 click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');d.window.document.querySelector('#answer-temperature').value='40';d.window.document.querySelector('#answer-alarm').value='1';submit(d,'#assessment-form');click(d,'#assessment-feedback button');submit(d,'#reflection-form');
 const result=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(result.progress.programming.completed,true);assert.equal(result.attempts.length,2);
 }finally{d.window.close()}
});

test('the full circuits pack renders every experiment with its shared calculator',async()=>{
 const state=initialState();state.onboarded=true;state.reducedMotion=true;const d=await browser(state);
 try{for(const id of circuitsCourse.lessons){
 click(d,'.navigation [data-action=learn]');click(d,'[data-course="circuits-and-electronics"]');
 assert.equal(d.window.document.querySelectorAll('.course-module').length,10);
 click(d,`.module-content [data-lesson="${id}"]`);click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');
 click(d,`[data-action=prediction][data-index="${circuitsLessons[id].prediction.answer}"]`);click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');
 assert.match(d.window.document.querySelector('h1').textContent,/Your experiment/);assert.ok(d.window.document.querySelector('.metrics'));assert.doesNotMatch(d.window.document.querySelector('#lab-live').textContent,/undefined|NaN/);
 }}finally{d.window.close()}
});
test('a shared-model course lesson resumes parameters and records the correct lesson evidence',async()=>{
 const state=initialState();state.onboarded=true;state.reducedMotion=true;let d=await browser(state);
 try{click(d,'[data-action=learn]');click(d,'[data-course="circuits-and-electronics"]');click(d,'.module-content [data-lesson="ce-inverting"]');
 click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');click(d,'[data-action=prediction][data-index="0"]');click(d,'[data-action=check-prediction]');click(d,'[data-action=next-step]');
 const input=d.window.document.querySelector('#number-rf');input.value='30000';input.dispatchEvent(new d.window.Event('input',{bubbles:true}));
 click(d,'.navigation [data-action=learn]');let saved=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(saved.lessonDrafts['ce-inverting'].parameters.rf,30000);
 d.window.close();d=await browser(saved);click(d,'[data-action=learn]');click(d,'[data-course="circuits-and-electronics"]');click(d,'.course-overview [data-action=open-lesson]');
 assert.equal(d.window.document.querySelector('#number-rf').value,'30000');
 click(d,'[data-action=next-step]');click(d,'[data-action=next-step]');d.window.document.querySelector('#answer-q1').value='-4';d.window.document.querySelector('#answer-q2').value='-1.2';submit(d,'#assessment-form');click(d,'#assessment-feedback button');submit(d,'#reflection-form');
 saved=JSON.parse(d.window.localStorage.getItem('ohmies-v2'));assert.equal(saved.progress['ce-inverting'].completed,true);assert.equal(saved.progress.amp_inv,undefined);assert.equal(saved.xp,60);
 click(d,'.navigation [data-action=learn]');click(d,'[data-course="circuits-and-electronics"]');assert.match(d.window.document.querySelector('.course-overview').textContent,/1 of 46/);
 }finally{d.window.close()}
});
