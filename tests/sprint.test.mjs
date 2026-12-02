import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../src/lib/state.js';
import {createSprint,answerSprint,advanceSprint} from '../src/lib/sprint.js';
import {circuitsCourse as course,circuitsLessons as lessons} from '../src/data/circuits-course.js';
const now=Date.UTC(2026,11,2,12);
test('sprints prioritise due practice and weakest checks without changing course order',()=>{
 const s=initialState(),before=[...course.lessons],id=course.lessons[20];
 s.progress[id]={reviewAt:now-10,completed:true,correct:['q1']};s.attempts=[{lesson:id,question:'q1',correct:true,at:now-100},{lesson:id,question:'q2',correct:false,at:now-50}];
 const sprint=createSprint(s,course,lessons,now);assert.equal(sprint.cards.length,3);assert.equal(new Set(sprint.cards.map(c=>c.lesson)).size,3);assert.equal(sprint.cards[0].lesson,id);assert.equal(sprint.cards[0].question,'q2');assert.equal(sprint.cards[0].reason,'Ready for review');assert.deepEqual(course.lessons,before);
});
test('retry, skip and repeat protect XP and never complete a full lesson',()=>{
 const s=initialState(),sprint=createSprint(s,course,lessons,now),card=sprint.cards[0],q=lessons[card.lesson].assessment.find(q=>q.id===card.question);
 assert.equal(answerSprint(s,sprint,lessons,'',now),null);assert.equal(answerSprint(s,sprint,lessons,'Infinity',now),null);assert.equal(s.attempts.length,0);
 assert.equal(answerSprint(s,sprint,lessons,q.answer+100,now),false);assert.equal(advanceSprint(sprint),false);assert.equal(sprint.cards[0].misses,1);
 assert.equal(answerSprint(s,sprint,lessons,q.answer,now),true);assert.equal(s.xp,15);assert.equal(answerSprint(s,sprint,lessons,q.answer,now),null);
 assert.equal(advanceSprint(sprint),true);advanceSprint(sprint,true);advanceSprint(sprint,true);assert.equal(sprint.index,3);assert.equal(s.sessions.length,0);assert.equal(s.progress[card.lesson].completed,false);
 const repeat={cards:[{...card,result:null}],index:0};assert.equal(answerSprint(s,repeat,lessons,q.answer,now),true);assert.equal(s.xp,15);
});
test('new learners receive early foundations, and completed familiar lessons precede unfamiliar ones',()=>{
 const s=initialState();assert.deepEqual(createSprint(s,course,lessons,now).cards.map(c=>c.lesson),course.lessons.slice(0,3));
 const id=course.lessons[10];s.progress[id]={completed:true};assert.equal(createSprint(s,course,lessons,now).cards[0].lesson,id);
});
