import {lessons} from '../data/lessons.js';
import {simulations} from './engineering.js';
export function checkpoint({id,step,parameters,prediction=null,predictionChecked=false,assessmentPassed=false,reflection=''},now=Date.now()){
  if(!simulations[lessons[id]?.simulation||id])throw new Error('Unknown lesson');
  return {id,step,parameters:{...parameters},prediction,predictionChecked,assessmentPassed,reflection:reflection.slice(0,3000),updatedAt:now};
}
export function restoreCheckpoint(value,id){
  const model=simulations[lessons[id]?.simulation||id];if(!model||!value||value.id!==id)return null;
  if(!Number.isInteger(value.step)||value.step<0||value.step>6)return null;
  const parameters={};for(const [key,,,min,max]of model.inputs){const n=value.parameters?.[key];if(!Number.isFinite(n)||n<min||n>max)return null;parameters[key]=n;}
  const prediction=[0,1,2].includes(value.prediction)?value.prediction:null;
  const step=value.step===6&&!value.assessmentPassed?5:value.step;
  return {...value,step,parameters,prediction,predictionChecked:prediction!==null&&!!value.predictionChecked,assessmentPassed:!!value.assessmentPassed,reflection:typeof value.reflection==='string'?value.reflection.slice(0,3000):''};
}
export function latestUnfinished(drafts,progress){return Object.values(drafts||{}).filter(d=>restoreCheckpoint(d,d.id)&&!progress[d.id]?.completed).sort((a,b)=>b.updatedAt-a.updatedAt)[0]||null}
