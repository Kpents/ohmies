import courses from '../data/catalog.js';
import {initialState} from './state.js';
import {restoreCheckpoint} from './lesson-session.js';
import {lessons} from '../data/lessons.js';
const fail=()=>{throw new Error('This is not a supported Ohmies learning backup. Your current data has not changed.');};
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const text=(v,max)=>typeof v==='string'&&v.length<=max?v:fail();
const number=v=>Number.isFinite(v)&&v>=0?v:fail();
const list=(v,max,fn)=>Array.isArray(v)&&v.length<=max?v.map(fn):fail();
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v)?v:fail();
const boolean=v=>typeof v==='boolean'?v:fail();
const lesson=v=>Object.hasOwn(lessons,v)?v:fail();
const nullableNumber=v=>v==null?null:number(v);

// Deliberately restore learning records only. A file cannot select a remote
// backend, change an account, or replace the current conversations/materials.
export function parseLearningBackup(raw,current=initialState()){
  if(typeof raw!=='string'||new TextEncoder().encode(raw).length>5*1024*1024)throw new Error('Use an Ohmies JSON backup smaller than 5 MB.');
  let data;try{data=JSON.parse(raw,(key,value)=>{if(['__proto__','constructor','prototype'].includes(key))fail();return value;});}catch{fail();}
  if(!object(data)||data.version!==2||!object(data.profile)||!object(data.progress))fail();
  const defaults=initialState(),profile={};
  for(const key of Object.keys(defaults.profile)){
    profile[key]=key==='year'?([1,2,3,4].includes(data.profile.year)?data.profile.year:fail()):key==='courses'?list(data.profile.courses,20,v=>text(v,500)):text(data.profile[key]??defaults.profile[key],key==='name'?40:1000);
  }
  const notes=list(data.notes,2000,n=>{if(!object(n))fail();return {id:id(n.id),title:text(n.title,500),text:text(n.text,50000),at:number(n.at),...(n.updatedAt!=null?{updatedAt:number(n.updatedAt)}:{})};});
  if(new Set(notes.map(n=>n.id)).size!==notes.length)fail();
  const tombstones=[...new Set([...current.memoryTombstones,...list(data.memoryTombstones??[],2000,id)])];
  const memories=list(data.memories,1000,m=>{if(!object(m))fail();return {id:id(m.id),text:text(m.text,500),source:text(m.source||'student',100),updatedAt:number(m.updatedAt)};}).filter(m=>!tombstones.includes(m.id));
  const progress={};for(const [key,p]of Object.entries(data.progress)){lesson(key);if(!object(p))fail();progress[key]={status:['exploring','practicing','developing'].includes(p.status)?p.status:'exploring',completed:boolean(p.completed??false),correct:list(p.correct??[],20,v=>text(v,100)),reviewAt:nullableNumber(p.reviewAt),lastAttempt:nullableNumber(p.lastAttempt),completedAt:nullableNumber(p.completedAt),misconception:p.misconception==null?null:text(p.misconception,500)};}
  const attempts=list(data.attempts,1000,a=>{if(!object(a))fail();return {lesson:lesson(a.lesson),question:text(a.question,100),answer:typeof a.answer==='number'?(Number.isFinite(a.answer)?a.answer:fail()):text(a.answer,500),correct:boolean(a.correct),at:number(a.at)};});
  const sessions=list(data.sessions,200,a=>({lesson:lesson(a.lesson),at:number(a.at)}));
  const lessonDrafts={};if(data.lessonDrafts!=null&&!object(data.lessonDrafts))fail();for(const [key,d]of Object.entries(data.lessonDrafts||{})){lesson(key);const restored=restoreCheckpoint(d,key);if(!restored)fail();lessonDrafts[key]={id:key,step:restored.step,parameters:restored.parameters,prediction:restored.prediction,predictionChecked:restored.predictionChecked,assessmentPassed:restored.assessmentPassed,reflection:restored.reflection,updatedAt:number(d.updatedAt)};}
  const chapterChecks={};if(data.chapterChecks!=null&&!object(data.chapterChecks))fail();
  const chapters=new Set(courses.filter(c=>c.modules).flatMap(c=>c.modules.map(m=>c.id+'/'+m.id)));
  for(const [key,value] of Object.entries(data.chapterChecks||{})){if(!chapters.has(key)||!object(value)||value.checks!==4)fail();chapterChecks[key]={at:number(value.at),checks:4};}
  const partner=['pip','arc','nova','bram','rook'].includes(data.partner)?data.partner:fail();
  return {...current,profile,partner,onboarded:boolean(data.onboarded),notes,memories,memoryTombstones:tombstones,progress,attempts,sessions,lessonDrafts,chapterChecks,xp:number(data.xp),theme:['light','dark','system'].includes(data.theme)?data.theme:'system',reducedMotion:boolean(data.reducedMotion??false),memoryEnabled:boolean(data.memoryEnabled??true)};
}
