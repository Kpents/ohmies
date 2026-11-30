import {character,animationStates} from '../data/characters.js';
export class AnimationController{constructor(onChange=()=>{},clock=()=>Date.now()){this.clock=clock;this.onChange=onChange;this.state='idle';this.queue=[];this.last=new Map();this.timer=null}transition(next,{duration=2500,cooldown=0,force=false}={}){if(!animationStates.includes(next))return false;const now=this.clock();if(!force&&now-(this.last.get(next)||0)<cooldown)return false;clearTimeout(this.timer);this.last.set(next,now);this.state=next;this.onChange(next);if(duration>0)this.timer=setTimeout(()=>{const n=this.queue.shift();if(n)this.transition(n.state,n.options);else this.transition('idle',{duration:0})},duration);return true}enqueue(state,options={}){if(animationStates.includes(state)&&this.queue.length<6)this.queue.push({state,options})}dispose(){clearTimeout(this.timer);this.queue=[]}}
export const activities=[
['solar','pip','experimenting','solar','Renewable Energy Systems','Testing a small solar cell','Shall we compare voltage before and after changing the load?'],
['robot','pip','troubleshooting','motor','Robotics','Repairing the rover’s wheel sensor','A sensor reading is a measurement, not a guess.'],
['components','all','idle','components','Introduction to Electrical Engineering','Sorting a tray of components','These resistors all deserve labels.'],
['led','arc','experimenting','breadboard','Analog Electronics I','Testing an LED indicator','The resistor gets a vote in how bright this should be.'],
['sketch','arc','writing','notebook','Engineering Design Project','Sketching a new door indicator','I’m separating the sensing problem from the display problem.'],
['books','nova','reading','books','Electromagnetic Fields and Waves','Reading about electric fields','The picture helps, but the equation tells us what we can predict.'],
['plants','nova','resting','plant','Instrumentation and Measurement','Taking a quiet plant-care break','A short break is part of studying well.'],
['notes','nova','writing','notebook','Calculus I','Drawing a visual explanation','One page, one idea, a little more clarity.'],
['scope','bram','studying','scope','Digital Signal Processing','Inspecting an oscilloscope trace','First the time scale. Then the voltage scale.'],
['pcb','bram','troubleshooting','breadboard','Circuit Analysis I','Checking a regulator layout','I’m checking the return path before blaming the component.'],
['tolerance','bram','writing','multimeter','Instrumentation and Measurement','Recording resistor tolerances','A measured value deserves its uncertainty.'],
['motor','rook','experimenting','motor','Control Systems','Testing a motor-control model','A faster response is useful only if it stays stable.'],
['challenge','rook','curious','notebook','Power Electronics','Comparing two design tradeoffs','Efficiency, cost, and response: choose your tradeoff carefully.'],
['bench','all','walking','components','Engineering Design Project','Making space for the next experiment','A clear bench makes a surprisingly good starting point.'],
['break','all','resting','books','Study skills','Taking a short study break','No lost streaks here. Come back when you’re ready.'],
['review','all','studying','notebook','Revision','Reviewing the project notes','What did the last experiment actually show?']
].map((x,i)=>({id:x[0],compatible:x[1],state:x[2],object:x[3],topic:x[4],title:x[5],dialogue:x[6],duration:60000+(i%4)*15000,weight:1+(i%3),cooldown:180000,interaction:x[3]==='scope'?'nodal':x[3]==='solar'||x[3]==='motor'?'buck':'ohm'}));
export function selectActivity({partner,now=Date.now(),previous=null,equipment=[],topic='',completed=0,recent={}}){const slot=Math.floor(now/75000);let candidates=activities.filter(a=>(a.compatible==='all'||a.compatible===partner)&&(!equipment.length||equipment.includes(a.object)));const fresh=candidates.filter(a=>a.id!==previous&&(!recent[a.id]||now-recent[a.id]>=a.cooldown));if(fresh.length)candidates=fresh;else{const different=candidates.filter(a=>a.id!==previous);if(different.length)candidates=different}const seed=slot+partner.charCodeAt(0)+completed*7;const expanded=candidates.flatMap(a=>Array(a.weight+(topic&&a.topic===topic?2:0)).fill(a));return expanded[Math.abs(seed)%expanded.length]||activities[2]}
export const stages=['Idea','Requirements','Design','Simulation','Construction','Testing','Troubleshooting','Completion'];
export const projectTasks=[
{prompt:'Choose one measurable requirement for our project.',options:['The indicator must use less than 20 mA.','It should be nice.','Make it perfect.'],answer:0,why:'A measurable requirement can be verified with a test.'},
{prompt:'What should we do before powering a physical prototype?',options:['Increase the supply until it responds.','Check ratings, polarity, and current limiting.','Trust the diagram.'],answer:1,why:'Ratings, polarity and a current-limited supply are basic safeguards. This app is a virtual lab.'},
{prompt:'A design predicts 2 A but the simulation shows 1 A. What next?',options:['Hide the result.','Double every component.','Check assumptions, units and topology.'],answer:2,why:'Investigate the model before changing the hardware.'},
{prompt:'Which evidence belongs in our design notebook?',options:['Parameters, assumptions, prediction and measured result.','Only a screenshot.','Only the successful attempts.'],answer:0,why:'Reproducible engineering records include conditions and unexpected results.'},
{prompt:'Why simulate before a real build?',options:['Simulation guarantees real-world safety.','It helps test assumptions within the model’s limits.','It replaces component ratings.'],answer:1,why:'A simulation predicts its model; real hardware still needs qualified review and suitable protection.'},
{prompt:'Which test best checks our requirement?',options:['A test that looks impressive.','A single power-on.','A measurement with known units and a pass criterion.'],answer:2,why:'Tie verification to the requirement and account for uncertainty.'},
{prompt:'The project is complete when…',options:['Every requirement has supporting test evidence.','We have spent enough time.','There are no more ideas.'],answer:0,why:'Completion is about evidence against requirements, not elapsed time.'}
];
export function environment(now=new Date()){const h=now.getHours();return h<11?'morning':h<17?'afternoon':'evening'}
export function idleState(id){const c=character(id);return c.idle[Math.floor(Date.now()/15000)%c.idle.length]}
