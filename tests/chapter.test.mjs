import test from 'node:test';
import assert from 'node:assert/strict';
import {createChapterChallenge,answerSprint,advanceSprint,finishChapterChallenge} from '../src/lib/sprint.js';
import {initialState,clearHistory,exportData} from '../src/lib/state.js';
import {parseLearningBackup} from '../src/lib/backup.js';
import {circuitsCourse} from '../src/data/circuits-course.js';
import {powerCourse} from '../src/data/power-course.js';
import {lessons} from '../src/data/lessons.js';
import {questionScenario} from '../src/ui/sprint.js';
test('all chapters offer four distinct checks scoped to their own topics',()=>{
 for(const course of [circuitsCourse,powerCourse])for(const chapter of course.modules){
  const s=createChapterChallenge(initialState(),course,chapter.id,lessons);assert.equal(s.cards.length,4);assert.equal(new Set(s.cards.map(c=>c.lesson+'/'+c.question)).size,4);assert.ok(s.cards.every(c=>chapter.lessons.includes(c.lesson)));assert.equal(new Set(s.cards.map(c=>c.lesson)).size,Math.min(chapter.lessons.length,4));
 }
 assert.throws(()=>createChapterChallenge(initialState(),powerCourse,'missing',lessons));
});
test('cleared checkpoints persist once, survive backup and do not complete full missions',()=>{
 const state=initialState(),s=createChapterChallenge(state,powerCourse,'bases',lessons,100);
 assert.equal(finishChapterChallenge(state,s,100),false);
 for(const card of s.cards){const q=lessons[card.lesson].assessment.find(q=>q.id===card.question);answerSprint(state,s,lessons,q.answer,100);advanceSprint(s)}
 assert.equal(finishChapterChallenge(state,s,100),true);finishChapterChallenge(state,s,200);
 assert.deepEqual(state.chapterChecks['power-system-analysis/bases'],{at:100,checks:4});assert.equal(state.xp,60);assert.equal(state.sessions.length,0);assert.ok(Object.values(state.progress).every(p=>!p.completed));
 assert.deepEqual(parseLearningBackup(exportData(state)).chapterChecks,state.chapterChecks);
 clearHistory(state);assert.deepEqual(state.chapterChecks,{});
});
test('a skipped check cannot clear a checkpoint; backups reject unknown chapters and invalid marks',()=>{
 const state=initialState(),s=createChapterChallenge(state,powerCourse,'bases',lessons);while(s.index<s.cards.length)advanceSprint(s,true);
 assert.equal(finishChapterChallenge(state,s),false);assert.deepEqual(state.chapterChecks,{});
 for(const checks of [{'unknown/chapter':{at:1,checks:4}},{'power-system-analysis/bases':{at:1,checks:3}},{'power-system-analysis/bases':{at:-1,checks:4}}])assert.throws(()=>parseLearningBackup(JSON.stringify({...state,chapterChecks:checks})));
 const legacy={...state};delete legacy.chapterChecks;assert.deepEqual(parseLearningBackup(JSON.stringify(legacy)).chapterChecks,{});
});
test('dependent practice questions include their stated givens without publishing an answer key',()=>{
 const l=lessons['ce-signs'],q=l.assessment[1];assert.match(questionScenario(l,q),/8 V/);assert.doesNotMatch(questionScenario(l,q),/0\.032/);
 const gauss=lessons['ps-gauss'];assert.equal(questionScenario(gauss,gauss.assessment[1]),gauss.example.text);
 assert.equal(questionScenario(l,l.assessment[0]),'');
});
