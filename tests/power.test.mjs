import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {powerCourse,powerLessons} from '../src/data/power-course.js';
import {powerModels,powerPlot} from '../src/lib/power.js';
import {solve} from '../src/lib/engineering.js';
import {circuit,simPlot} from '../src/ui/visuals.js';
import {demoResponse,modes} from '../src/lib/tutor.js';
const close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
test('prepared tutoring protects independent power assessments in every mode',()=>{
 for(const l of Object.values(powerLessons))for(const mode of modes){const r=demoResponse('Give the answer',{partner:'bram',mode,lesson:{id:l.id,step:5},simulation:{id:l.simulation,parameters:{},results:{current:987654.321}}});assert.doesNotMatch(r.explanation,/987654|Calculated with/);assert.ok(r.followUp);}
});
test('power pack has 33 original units, nine chapters and valid math/model references',()=>{
 assert.equal(powerCourse.lessons.length,33);assert.equal(powerCourse.modules.length,9);assert.equal(new Set(powerCourse.modules.flatMap(m=>m.lessons)).size,33);assert.equal(Object.keys(powerModels).length,19);
 for(const l of Object.values(powerLessons)){assert.equal(l.courseId,powerCourse.id);assert.equal(l.assessment.length,2);assert.doesNotMatch(l.equation,/[\u0000-\u001f]/);assert.doesNotThrow(()=>katex.renderToString(l.equation,{throwOnError:true}));assert.doesNotThrow(()=>solve(l.simulation,{...(powerModels[l.simulation]?.defaults||{voltage:200,power:800,pf:.8,frequency:50}),...l.defaults}));}
});
test('all power model defaults and each slider boundary are finite or explicitly unsupported',()=>{
 const finite=v=>{if(typeof v==='number')assert.ok(Number.isFinite(v));else if(v&&typeof v==='object')Object.values(v).forEach(finite)};
 for(const [id,m] of Object.entries(powerModels))for(const p of [m.defaults,...m.inputs.flatMap(([k,,,min,max])=>[{...m.defaults,[k]:min},{...m.defaults,[k]:max}])]){
  const r=solve(id,p);finite(r);const graph=powerPlot(id,p,r);finite(graph);assert.doesNotMatch(circuit(id,p,r)+simPlot(id,p,r),/NaN|Infinity|undefined/);
 }
});
test('three-phase bases and base changes preserve the physical impedance',()=>{
 const r=solve('ps_base',{mva:100,kv:100,ohms:20,loading:1});close(r.zbase,100);close(r.ibase,1/Math.sqrt(3));close(r.zpu,.2);
 const p={oldpu:.12,oldMVA:60,newMVA:100,oldKV:110,newKV:220},q=solve('ps_change',p);close(q.converted*p.newKV**2/p.newMVA,q.ohms);
});
test('Ybus stamps, inverse and a branch outage obey independent network identities',()=>{
 const p={x12:.2,x13:.3,x23:.5,xg:.1,closed:1},r=solve('ps_ybus',p),opened=solve('ps_ybus',{...p,closed:0});close(r.yii,-7);close(r.yij,5);close(r.rowSum,0);close(r.residual,0);
 close(opened.B[0][2],0);close(opened.Z[1][1],.3);close(opened.Z[2][2],.8);close(opened.Z[0][2],.1);close(opened.B[0][0]-r.B[0][0],-1/.3);
 assert.equal(solve('ps_ybus',{...p,closed:.5}).z22,null);
});
test('two-bus Gauss and Newton agree with an analytic solution and conserve power',()=>{
 const p={vs:1,r:0,x:.2,loadP:.5,loadQ:.2,iterations:30},rect=(1+Math.sqrt(1-4*(.5**2*.2**2+.2*.2)))/2,vm=Math.hypot(rect,-.5*.2);
 for(const id of ['ps_gauss','ps_newton']){const r=solve(id,p);assert.equal(r.converged,true);close(r.voltage,vm,1e-8);close(r.slackP,.5,1e-8);close(r.loss,0);assert.ok(r.mismatch<1e-6);}
 const r=solve('ps_newton',{...p,r:.02});assert.equal(r.converged,true);close(r.slackP,.5+r.loss,1e-8);
 assert.equal(solve('ps_gauss',{...p,iterations:1}).converged,false);
});
test('power-angle Jacobian matches independent finite differences in radians',()=>{
 const p={vs:1.03,vr:.97,x:.25,angle:-15},r=solve('ps_transfer',p),h=1e-5;
 const angle=solve('ps_transfer',{...p,angle:p.angle+h*180/Math.PI}),v=solve('ps_transfer',{...p,vr:p.vr+h});
 close((angle.pinj-r.pinj)/h,r.j11,1e-4);close((angle.qinj-r.qinj)/h,r.j21,1e-4);close((v.pinj-r.pinj)/h,r.j12,1e-4);close((v.qinj-r.qinj)/h,r.j22,1e-4);close(r.psend+r.pinj,0);
});
test('droop balances response and dispatch minimises cost within capacity',()=>{
 const p={...powerModels.ps_droop.defaults,damping:0},r=solve('ps_droop',p);close(r.df,-.25);close(r.p1,10);close(r.p2,20);close(r.residual,0);
 const d={...powerModels.ps_dispatch.defaults,max1:100},q=solve('ps_dispatch',d);close(q.p1,100);close(q.p2,100);close(q.balance,0);
 for(let p1=0;p1<=100;p1+=1){const p2=d.demand-p1;if(p2<=d.max2)assert.ok(d.b1*p1+d.c1*p1*p1+d.b2*p2+d.c2*p2*p2>=q.cost-1e-9)}
 assert.equal(solve('ps_dispatch',{...d,demand:500}).p1,null);assert.equal(solve('ps_losses',{...powerModels.ps_losses.defaults,p1:300,b:.002}).penalty,null);
});
test('sequence transform and every unbalanced fault satisfy physical boundary conditions',()=>{
 const balanced=solve('ps_sequence',powerModels.ps_sequence.defaults);close(balanced.positive,1);close(balanced.zero,0);close(balanced.negative,0);close(balanced.residual,0);
 const p={e:1,x1:.2,x2:.3,x0:.5,xn:.1,rf:.07};
 for(const id of ['ps_slg','ps_ll','ps_dlg']){
  const r=solve(id,p),[ia,ib,ic]=r.currents,[va,vb,vc]=r.volts;
  if(id==='ps_slg'){close(r.ib,0);close(r.ic,0);va.forEach((v,i)=>close(v,p.rf*ia[i]));}
  else if(id==='ps_ll'){close(r.ia,0);close(r.neutral,0);ib.forEach((v,i)=>{close(v,-ic[i]);close(vb[i]-vc[i],p.rf*v)});}
  else{close(r.ia,0);vb.forEach((v,i)=>{close(v,vc[i]);close(v,p.rf*(ib[i]+ic[i]))});}
 }
 const ll=solve('ps_ll',p),ll2=solve('ps_ll',{...p,x0:1.8,xn:.8});close(ll.ib,ll2.ib);
});
test('fault levels, ordered envelopes and relay pickup/timing have explicit limits',()=>{
 const r=solve('ps_fault',{e:1,r:0,x:.2,rf:0,mva:100,kv:100});close(r.ipu,5);close(r.scc,500);close(r.ika,5/Math.sqrt(3));
 const p=powerModels.ps_decay.defaults;close(solve('ps_decay',{...p,time:0}).current,p.e/p.sub);assert.equal(solve('ps_decay',{...p,sub:.5,trans:.2}).current,null);
 const relay=powerModels.ps_relay.defaults,q=solve('ps_relay',relay),slower=solve('ps_relay',{...relay,tms:relay.tms*2});close(slower.time,2*q.time);close(q.backup,q.time+relay.breaker+relay.margin);assert.equal(solve('ps_relay',{...relay,primary:relay.primaryRating*relay.plug}).time,null);
});
