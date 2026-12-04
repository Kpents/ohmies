import {recordAttempt} from './state.js';

// Reuse authored assessment identities so a sprint cannot mint duplicate XP.
export function createSprint(state,course,lessons,now=Date.now(),count=3){
  const rank=id=>{const p=state.progress[id];return p?.reviewAt<=now?0:p?.completed?1:p?.lastAttempt?2:3};
  const ids=course.lessons.filter(id=>lessons[id]?.assessment?.length).sort((a,b)=>rank(a)-rank(b)||(rank(a)===0?(state.progress[a].reviewAt-state.progress[b].reviewAt):0));
  const cards=ids.slice(0,count).map(id=>{
    const latest=new Map((state.attempts||[]).filter(a=>a.lesson===id&&a.at<=now).map(a=>[a.question,a]));
    const questions=[...lessons[id].assessment].sort((a,b)=>{
      const order=q=>latest.get(q.id)?.correct===false?0:!latest.has(q.id)?1:2;
      return order(a)-order(b)||(latest.get(a.id)?.at||0)-(latest.get(b.id)?.at||0);
    });
    return {lesson:id,question:questions[0].id,reason:rank(id)===0?'Ready for review':rank(id)<3?'Keep it connected':'A new connection',misses:0,result:null,draft:''};
  });
  return {cards,index:0,startXP:state.xp,feedback:null};
}
export function answerSprint(state,sprint,lessons,raw,now=Date.now()){
  const card=sprint.cards[sprint.index];
  if(!card||card.result||String(raw).trim()==='')return null;
  const value=Number(raw),q=lessons[card.lesson].assessment.find(q=>q.id===card.question);
  if(!Number.isFinite(value))return null;
  card.draft=String(raw);
  const correct=Math.abs(value-q.answer)<=q.tolerance;
  recordAttempt(state,card.lesson,q.id,value,correct,now);
  if(correct)card.result='correct';else card.misses++;
  sprint.feedback={correct};return correct;
}
export function advanceSprint(sprint,skip=false){const card=sprint.cards[sprint.index];if(!card)return false;if(skip&&!card.result)card.result='skipped';if(!card.result)return false;sprint.index++;sprint.feedback=null;return true}
export function createChapterChallenge(state,course,moduleId,lessons,now=Date.now()){
  const chapter=course.modules.find(m=>m.id===moduleId);if(!chapter)throw new Error('Choose a valid chapter.');
  const sprint=createSprint(state,{...course,lessons:chapter.lessons},lessons,now,4);
  for(const id of chapter.lessons)for(const q of lessons[id].assessment){
    if(sprint.cards.length>=4)break;
    if(!sprint.cards.some(c=>c.lesson===id&&c.question===q.id))sprint.cards.push({lesson:id,question:q.id,reason:'Connect the chapter',misses:0,result:null,draft:''});
  }
  return {...sprint,courseId:course.id,chapter:{id:chapter.id,title:chapter.title}};
}
export function finishChapterChallenge(state,sprint,now=Date.now()){
  if(!sprint?.chapter||sprint.cards.length!==4||sprint.index!==4||sprint.cards.some(c=>c.result!=='correct'))return false;
  state.chapterChecks||={};const key=sprint.courseId+'/'+sprint.chapter.id;
  state.chapterChecks[key]||={at:now,checks:4};return true;
}
