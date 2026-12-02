import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,recordAttempt,complete,clearHistory} from '../src/lib/state.js';
import {journey,missionStars,nextMission} from '../src/lib/journey.js';
import {circuitsCourse as course} from '../src/data/circuits-course.js';
const now=new Date(2026,11,2,12).getTime(),day=86400000;
test('quests use distinct checks, local practice days and actual earlier practice',()=>{
 const s=initialState(),id=course.lessons[0];
 recordAttempt(s,id,'q1',1,true,now-day);complete(s,id,now-day);
 recordAttempt(s,id,'q1',1,true,now);recordAttempt(s,id,'q1',1,true,now);complete(s,id,now);
 let g=journey(s,course,now);assert.equal(g.streak,2);assert.deepEqual(g.quests.map(q=>q.value),[1,1,1]);assert.equal(missionStars(s,id),3);assert.equal(s.xp,45);
 recordAttempt(s,id,'q2',1,true,now);g=journey(s,course,now);assert.deepEqual(g.quests.map(q=>q.value),[1,2,1]);assert.equal(s.xp,60);
 assert.equal(journey(s,course,now+day).streak,2);assert.equal(journey(s,course,now+2*day).streak,0);assert.equal(s.xp,60);
});
test('badges, chapter completion and next mission derive from existing progress',()=>{
 const s=initialState();assert.equal(journey(s,course,now).badges.filter(b=>b.earned).length,0);
 for(const id of course.modules[0].lessons)complete(s,id,now);
 const g=journey(s,course,now);assert.equal(g.modules,1);assert.equal(g.badges[0].earned,true);assert.equal(g.badges[1].earned,true);assert.equal(g.badges[3].earned,true);assert.equal(nextMission(s,course,course.lessons[0]),course.lessons[course.modules[0].lessons.length]);
 clearHistory(s);assert.equal(journey(s,course,now).done,0);assert.equal(journey(s,course,now).streak,0);
});
test('future evidence does not satisfy quests and a historical three-day badge survives a break',()=>{
 const s=initialState();s.attempts=[0,1,2].map(i=>({lesson:'x',question:'q',correct:false,at:now-(i+5)*day}));
 s.sessions=[{lesson:'x',at:now+day}];const g=journey(s,course,now);assert.equal(g.streak,0);assert.equal(g.badges[2].earned,true);assert.deepEqual(g.quests.map(q=>q.value),[0,0,0]);
});
