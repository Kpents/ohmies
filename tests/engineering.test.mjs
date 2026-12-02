import test from 'node:test';
import assert from 'node:assert/strict';
import {ohm,series,parallel,divider,nodal,buck,calculus,linear,capacitor,programming} from '../src/lib/engineering.js';
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
test('Ohm and power identities hold, including negative source orientation',()=>{near(ohm({voltage:12,resistance:4}).current,3);near(ohm({voltage:12,resistance:4}).power,36);near(ohm({voltage:-12,resistance:4}).power,36)});
test('series, parallel and loaded divider respect topology',()=>{near(series([10,20]),30);near(parallel([10,10]),5);near(divider({voltage:12,r1:1000,r2:1000}).output,6);near(divider({voltage:12,r1:1000,r2:1000,load:1000}).output,4)});
test('two-node solution, KCL, KVL and power conservation',()=>{for(const voltage of [1,12,24])for(const r1 of [100,1000,10000]){const r=nodal({voltage,r1,r2:2000,r3:1000,r4:2000});near(r.kclA,0);near(r.kclB,0);near(r.kvl,0);near(r.powerSource,r.powerResistors);assert.ok(r.va>=r.vb&&r.va<voltage&&r.vb>0)}const r=nodal({voltage:12,r1:1000,r2:2000,r3:1000,r4:2000});near(r.va,72/11);near(r.vb,48/11)});
test('buck CCM volt-second balance and ripple, refuse DCM outputs',()=>{const r=buck({vin:24,duty:.5,frequency:50000,inductance:.001,load:10});assert.equal(r.ccm,true);near(r.output,12);near(r.ripple,.12);near(r.minimum,1.14);const d=buck({vin:24,duty:.2,frequency:10000,inductance:.00001,load:100});assert.equal(d.ccm,false);assert.equal(d.output,null);assert.equal(d.ripple,null);assert.ok(d.warning)});
test('invalid engineering inputs fail instead of producing misleading results',()=>{for(const resistance of [0,-1,NaN,Infinity])assert.throws(()=>ohm({voltage:6,resistance}));assert.throws(()=>ohm({voltage:Infinity,resistance:3}));assert.throws(()=>parallel([]));assert.throws(()=>nodal({voltage:12,r1:0,r2:2,r3:3,r4:4}));for(const duty of [0,1,-.1,NaN])assert.throws(()=>buck({vin:12,duty,frequency:1000,inductance:.001,load:10}))});

test('charge derivatives agree with finite differences and average-current limits',()=>{
 const p={rate:.002,time:3,interval:1};const r=calculus(p);
 near(r.charge,.018);near(r.current,.012);near(r.average,.014);
 const h=1e-5,forward=calculus({...p,time:p.time+h}).charge,back=calculus({...p,time:p.time-h}).charge;
 near((forward-back)/(2*h),r.current,1e-9);
 assert.ok(calculus({...p,interval:.01}).gap<r.gap);
 assert.throws(()=>calculus({...p,interval:0}));assert.throws(()=>calculus({...p,time:-1}));
});
test('fixed linear system satisfies both original equations including negative solutions',()=>{
 for(const sum of [0,10,20])for(const difference of [-10,0,10]){const r=linear({sum,difference});near(r.x+r.y,sum);near(r.x-r.y,difference);near(r.residualSum,0);near(r.residualDifference,0)}
 assert.equal(linear({sum:0,difference:-10}).x,-5);assert.throws(()=>linear({sum:Infinity,difference:0}));
});
test('capacitor charge and energy obey unit conversions, scaling and zero-voltage limits',()=>{
 const r=capacitor({capacitance:200e-6,voltage:5});near(r.charge,.001);near(r.energy,.0025);
 const doubled=capacitor({capacitance:200e-6,voltage:10});near(doubled.charge/r.charge,2);near(doubled.energy/r.energy,4);
 assert.deepEqual(capacitor({capacitance:200e-6,voltage:0}),{charge:0,energy:0});assert.throws(()=>capacitor({capacitance:0,voltage:5}));
});

test('sensor program chooses the correct branch below, at and above the limit',()=>{
 for(const [signal,alarm]of [[1.7,false],[1.75,true],[1.8,true]]){const r=programming({signal,limit:35});assert.equal(r.alarm,alarm);near(r.temperature,signal*20);near(r.thresholdVoltage,1.75)}
 assert.equal(programming({signal:0,limit:0}).alarm,true);assert.equal(programming({signal:5,limit:100}).alarm,true);
 for(const signal of [-1,6,NaN,Infinity])assert.throws(()=>programming({signal,limit:35}));
});
