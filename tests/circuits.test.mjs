import test from 'node:test';
import assert from 'node:assert/strict';
import {circuitsModels,network,mesh,twoeq,amplifier,rectifier,transient,rlcStep,ac,correction,threePhase,exponentialDiode,frequencyResponse,acNodal,wien,bridge,deltaWye,diodeLogic,limiter,modelPlot} from '../src/lib/circuits.js';
import {circuitsCourse,circuitsLessons} from '../src/data/circuits-course.js';
import {simulations} from '../src/lib/engineering.js';
import {checkpoint,restoreCheckpoint} from '../src/lib/lesson-session.js';
import {demoResponse,modes} from '../src/lib/tutor.js';
import {circuit,simPlot} from '../src/ui/visuals.js';
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);

test('course modules cover every authored lesson once and every lesson resolves to a calculator',()=>{
  assert.equal(circuitsCourse.modules.length,10);assert.equal(circuitsCourse.lessons.length,46);
  const ids=circuitsCourse.modules.flatMap(m=>m.lessons);assert.equal(new Set(ids).size,46);assert.deepEqual(ids,circuitsCourse.lessons);
  for(const lesson of Object.values(circuitsLessons)){
    const model=simulations[lesson.simulation];assert.ok(model,lesson.id);assert.equal(lesson.assessment.length,2);
    assert.ok(lesson.example.steps.length>=3);assert.ok(lesson.concept.length>100);
    for(const q of lesson.assessment){assert.ok(Number.isFinite(q.answer));assert.ok(q.hint)}
    const params={...model.defaults,...lesson.defaults};const saved=checkpoint({id:lesson.id,step:3,parameters:params});
    assert.deepEqual(restoreCheckpoint(saved,lesson.id).parameters,Object.fromEntries(model.inputs.map(([key])=>[key,params[key]])));
  }
});
test('every new calculator and plot reports finite values or an explicit unsupported state',()=>{
  for(const [id,m]of Object.entries(circuitsModels)){
    for(const p of [m.defaults,...m.inputs.flatMap(([key,,,min,max])=>[{...m.defaults,[key]:min},{...m.defaults,[key]:max}])]){
      const r=m.calculate(p);
      for(const value of Object.values(r))if(typeof value==='number')assert.ok(Number.isFinite(value),id);
      if(r.valid===false)assert.ok(r.warning,id);
      assert.match(circuit(id,p,r),/Model topology/);
      const graph=modelPlot(id,p,r);if(graph)for(const s of graph.series)for(const point of s.points)assert.ok(point.every(Number.isFinite),id);
      assert.doesNotMatch(simPlot(id,p,r),/NaN|Infinity|undefined/,id);
    }
  }
});
test('DC port equivalence, power matching and mesh conservation agree with independent identities',()=>{
  const p={voltage:12,r1:1000,r2:1000,load:1000},r=network(p);
  near(r.output,4);near(r.rth,500);near(r.vth,6);near(r.norton,.012);
  near(network({...p,load:r.rth}).power,r.maxPower);
  const m=mesh({v1:12,v2:-3,r1:1000,r2:2000,shared:500});near(m.residual1,0);near(m.residual2,0);
  near(m.power,m.i1*m.i1*1000+m.i2*m.i2*2000+(m.i1-m.i2)**2*500);
  const singular=twoeq({a:1,b:2,c:2,d:4,e:3,f:6});assert.equal(singular.valid,false);assert.equal(singular.x,null);
});
test('amplifier clipping and rectifier approximation limits are explicit',()=>{
  const p={input:2,rin:1000,rf:10000,rail:5};const r=amplifier('amp_inv',p);near(r.candidate,-20);near(r.output,-5);assert.ok(r.saturated);
  const input={rms:6,frequency:50,load:1000,capacitance:.001,drop:.7};
  const half=rectifier('rect_half',input),full=rectifier('rect_full',input);near(full.rippleFrequency,2*half.rippleFrequency);
  assert.ok(full.ripple<half.ripple);const invalid=rectifier('rect_half',{...input,load:100,capacitance:.0001});assert.equal(invalid.valid,false);assert.equal(invalid.output,null);
});
test('first and second order responses obey endpoints and all damping regimes',()=>{
  const p={resistance:1000,storage:.0001,initial:2,final:6,multiple:0};near(transient('rc_step',p).value,2);
  near(transient('rc_step',{...p,multiple:1}).value,6-4/Math.E);
  const q={voltage:5,inductance:.1,capacitance:.00001,multiple:0};
  for(const [resistance,regime]of [[100,'Underdamped'],[200,'Critical'],[400,'Overdamped']]){
    const r=rlcStep({...q,resistance});near(r.value,0);assert.equal(r.regime,regime);near(rlcStep({...q,resistance,multiple:100}).value,5,1e-8);
  }
});
test('AC power and complex KCL conserve real power and balanced delta relations',()=>{
  const p=circuitsModels.ac_rlc.defaults,r=ac(p);near(r.apparent**2,r.power**2+r.reactive**2);near(r.pf,r.power/r.apparent);
  const c=correction({voltage:100,power:80,pf:.8,frequency:50});near(c.before,1);near(c.after,.8);near(c.reactive,60);
  const d=threePhase('three_delta',{lineVoltage:24,resistance:12,reactance:0});near(d.phaseCurrent,2);near(d.lineCurrent,2*Math.sqrt(3));near(d.power,144);
  for(const frequency of [10,100,500,2000]){const n=acNodal({...circuitsModels.ac_nodal.defaults,frequency});near(n.kclA,0);near(n.kclB,0);near(n.power,n.dissipated)}
});
test('exponential diode solves its load line and filter/oscillator limits match analytic checks',()=>{
  const p=circuitsModels.diode_exp.defaults,r=exponentialDiode(p);near(r.current*p.resistance+r.diodeVoltage,p.source);near(r.current,p.saturation*Math.expm1(r.diodeVoltage/(p.ideality*.025)),1e-12);
  const f={input:1,resistance:1000,capacitance:.000001,frequency:1/(2*Math.PI*.001)};const q=frequencyResponse(f);near(q.gain,1/Math.sqrt(2));near(q.phase,-45);
  const base=circuitsModels.wien.defaults;near(wien({...base,gain:3}).poleReal,0);assert.ok(wien({...base,gain:2}).poleReal<0);assert.ok(wien({...base,gain:4}).poleReal>0);
});
test('course assessments withhold calculator answers in every prepared tutor mode',()=>{
  for(const lesson of Object.values(circuitsLessons))for(const mode of modes){const model=simulations[lesson.simulation],r=demoResponse('Give the answer',{partner:'nova',mode,lesson:{id:lesson.id,step:5},simulation:{id:lesson.simulation,parameters:model.defaults,results:{current:987654.321}}});assert.doesNotMatch(r.explanation,/987654|Calculated with/);assert.ok(r.followUp)}
});

test('bridge balance, delta/wye terminal equivalence and diode application boundaries hold',()=>{
 const b=bridge({voltage:12,r1:1000,r2:1000,r3:2000,r4:2000});near(b.difference,0);assert.equal(b.balanced,true);
 const p={ab:300,bc:600,ca:900},w=deltaWye(p);near(w.ra+w.rb,w.terminalAB);near(w.rb+w.rc,w.terminalBC);near(w.ra+w.rc,w.terminalCA);
 for(const first of [0,5])for(const second of [0,5]){near(diodeLogic('diode_or',{first,second,drop:0}).output,Math.max(first,second));near(diodeLogic('diode_and',{first,second,drop:0}).output,Math.min(first,second))}
 const r=limiter({source:-3,resistance:1000,limit:.7});near(r.output,-.7);near(r.current,-.0023);assert.ok(r.power>0);
});
