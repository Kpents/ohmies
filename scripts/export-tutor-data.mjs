import {writeFile,mkdir} from 'node:fs/promises';
import {characters,animationStates} from '../src/data/characters.js';
import {lessons,learningSteps} from '../src/data/lessons.js';
import {simulations,solve} from '../src/lib/engineering.js';
import {teachingVoices,modeInstructions} from '../src/lib/personality.js';
await mkdir('backend_py',{recursive:true});
const data={characters,animationStates,learningSteps,teachingVoices,modeInstructions,lessons:Object.fromEntries(Object.entries(lessons).map(([id,l])=>[id,{id,title:l.title,concept:l.concept,question:l.question,simulation:l.simulation||l.id}])),simulations:Object.fromEntries(Object.entries(simulations).map(([id,s])=>[id,{name:s.name,defaults:s.defaults,inputs:s.inputs,assumptions:s.assumptions}]))};
await writeFile('backend_py/content.json',JSON.stringify(data,null,2)+'\n');
const fixtures=[];for(const [id,s]of Object.entries(simulations)){const inputs=[s.defaults,...s.inputs.flatMap(([key,,,min,max])=>[{...s.defaults,[key]:min},{...s.defaults,[key]:max}])];for(const parameters of inputs)fixtures.push({id,parameters,expected:solve(id,parameters)});}
await mkdir('tests_python',{recursive:true});await writeFile('tests_python/solver-fixtures.json',JSON.stringify(fixtures,null,2)+'\n');
