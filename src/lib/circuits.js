/** Purpose-built ideal models for the Circuits and Electronics course. SI units. */
const number=(v,name)=>{if(!Number.isFinite(v))throw new RangeError(`${name} must be finite.`);return v};
const positive=(v,name)=>{number(v,name);if(v<=0)throw new RangeError(`${name} must be positive.`);return v};
const parallel=(a,b)=>a*b/(a+b);
const clamp=(v,rail)=>Math.max(-rail,Math.min(rail,v));
const input=(key,label,unit,min,max,step)=>[key,label,unit,min,max,step];
const metric=(key,label,unit='',scale=1)=>({key,label,unit,scale});

export function network(p){
  positive(p.r1,'R1');positive(p.r2,'R2');positive(p.load,'Load');number(p.voltage,'Source');
  const vth=p.voltage*p.r2/(p.r1+p.r2),rth=parallel(p.r1,p.r2),output=vth*p.load/(rth+p.load),current=output/p.load;
  return {vth,rth,output,current,power:current*current*p.load,norton:vth/rth,maxPower:vth*vth/(4*rth),unloadedRatio:p.r2/(p.r1+p.r2)};
}
export function mesh(p){
  for(const k of ['r1','r2','shared'])positive(p[k],k);
  number(p.v1,'V1');number(p.v2,'V2');
  const a=p.r1+p.shared,d=p.r2+p.shared,b=-p.shared,det=a*d-b*b;
  const i1=(p.v1*d-b*p.v2)/det,i2=(a*p.v2-b*p.v1)/det;
  return {i1,i2,sharedCurrent:i1-i2,residual1:a*i1+b*i2-p.v1,residual2:b*i1+d*i2-p.v2,power:p.v1*i1+p.v2*i2};
}
export function twoeq(p){
  for(const k of ['a','b','c','d','e','f'])number(p[k],k);
  const determinant=p.a*p.d-p.b*p.c;
  if(Math.abs(determinant)<1e-10)return {valid:false,determinant,x:null,y:null,residual1:null,residual2:null,warning:'This matrix is singular. There is no unique solution; inspect whether the equations are dependent or inconsistent.'};
  const x=(p.e*p.d-p.b*p.f)/determinant,y=(p.a*p.f-p.e*p.c)/determinant;
  return {valid:true,determinant,x,y,residual1:p.a*x+p.b*y-p.e,residual2:p.c*x+p.d*y-p.f,warning:null};
}
export function amplifier(kind,p){
  positive(p.rin,'Input resistor');positive(p.rf,'Feedback resistor');positive(p.rail,'Rail');number(p.input,'Input');
  const ratio=p.rf/p.rin;
  const gain=kind==='amp_noninv'?1+ratio:kind==='amp_diff'?ratio:-ratio;
  const candidate=kind==='amp_sum'?-ratio*(p.input+number(p.second,'Second input')):kind==='amp_diff'?ratio*(number(p.second,'Second input')-p.input):gain*p.input;
  const saturated=Math.abs(candidate)>=p.rail;
  return {gain,gainDb:20*Math.log10(Math.abs(gain)),candidate,output:clamp(candidate,p.rail),saturated,warning:saturated?'The linear gain requests a voltage at or beyond the rails. Output is hard-clipped in this simplified model; the virtual-short assumption no longer predicts the output.':null};
}
export function opDynamics(kind,p){
  positive(p.resistance,'Resistance');positive(p.capacitance,'Capacitance');positive(p.rail,'Rail');number(p.input,'Input');number(p.time,'Time');if(p.time<0)throw new RangeError('Time must be nonnegative.');
  const tau=p.resistance*p.capacitance,candidate=kind==='integrator'?-p.input*p.time/tau:-tau*p.input;
  return {tau,candidate,output:clamp(candidate,p.rail),saturated:Math.abs(candidate)>=p.rail,warning:Math.abs(candidate)>=p.rail?'The ideal output reaches a rail. This static clamp omits recovery, bandwidth and slew-rate effects.':null};
}
export function diode(p){
  positive(p.resistance,'Resistance');number(p.source,'Source');number(p.drop,'Forward drop');if(p.drop<0)throw new RangeError('Drop must be nonnegative.');
  const current=Math.max(0,(p.source-p.drop)/p.resistance);
  return {current,output:current*p.resistance,diodeVoltage:current>0?p.drop:p.source,conducting:current>0,power:current*p.drop};
}
export function zener(p){
  positive(p.sourceR,'Source resistor');positive(p.load,'Load');positive(p.zener,'Zener voltage');number(p.source,'Source');if(p.source<0)throw new RangeError('Source must be nonnegative.');
  const unloaded=p.source*p.load/(p.sourceR+p.load),regulated=unloaded>=p.zener,output=regulated?p.zener:unloaded;
  const sourceCurrent=(p.source-output)/p.sourceR,loadCurrent=output/p.load,zenerCurrent=Math.max(0,sourceCurrent-loadCurrent);
  return {output,sourceCurrent,loadCurrent,zenerCurrent,power:output*zenerCurrent,regulated,warning:regulated?null:'The source cannot maintain the Zener voltage with this load. The Zener is off and the output follows a resistor divider.'};
}
export function rectifier(kind,p){
  for(const k of ['rms','frequency','load','capacitance'])positive(p[k],k);number(p.drop,'Diode drop');if(p.drop<0)throw new RangeError('Drop must be nonnegative.');
  const full=kind==='rect_full',peak=Math.max(0,Math.SQRT2*p.rms-(full?2:1)*p.drop),rippleFrequency=(full?2:1)*p.frequency;
  const candidate=peak/(1+1/(2*rippleFrequency*p.capacitance*p.load)),rippleCandidate=candidate/(rippleFrequency*p.capacitance*p.load);
  const valid=peak>0&&rippleCandidate/peak<=.2;
  return {valid,peak,rippleFrequency,output:valid?candidate:null,ripple:valid?rippleCandidate:null,current:valid?candidate/p.load:null,warning:valid?null:'The small-ripple estimate is outside its supported range (ripple must be at most 20% of peak). Increase capacitance or load resistance. No filtered DC output is reported.'};
}
export function transient(kind,p){
  positive(p.resistance,'Resistance');positive(p.storage,'Storage element');number(p.initial,'Initial value');number(p.final,'Final value');number(p.multiple,'Time multiple');if(p.multiple<0)throw new RangeError('Time must be nonnegative.');
  const tau=kind==='rc_step'?p.resistance*p.storage:p.storage/p.resistance,time=p.multiple*tau,value=p.final+(p.initial-p.final)*Math.exp(-p.multiple);
  return {tau,time,value,pole:-1/tau,fraction:1-Math.exp(-p.multiple)};
}
export function laplace(p){
  positive(p.rate,'Decay rate');number(p.amplitude,'Amplitude');number(p.s,'s');number(p.time,'Time');if(p.s<0||p.time<0)throw new RangeError('s and time must be nonnegative.');
  return {transform:p.amplitude/(p.s+p.rate),value:p.amplitude*Math.exp(-p.rate*p.time),pole:-p.rate,initial:p.amplitude,final:0};
}
export function rlcStep(p){
  for(const k of ['resistance','inductance','capacitance'])positive(p[k],k);number(p.voltage,'Source');number(p.multiple,'Time');if(p.multiple<0)throw new RangeError('Time must be nonnegative.');
  const omega0=1/Math.sqrt(p.inductance*p.capacitance),alpha=p.resistance/(2*p.inductance),zeta=alpha/omega0,time=p.multiple/omega0;
  let value,regime;
  if(Math.abs(zeta-1)<1e-8){regime='Critical';value=p.voltage*(1-Math.exp(-alpha*time)*(1+alpha*time))}
  else if(zeta<1){regime='Underdamped';const wd=Math.sqrt(omega0*omega0-alpha*alpha);value=p.voltage*(1-Math.exp(-alpha*time)*(Math.cos(wd*time)+alpha/wd*Math.sin(wd*time)))}
  else{regime='Overdamped';const root=Math.sqrt(alpha*alpha-omega0*omega0),r1=-omega0*omega0/(alpha+root),r2=-alpha-root;value=p.voltage*(1+(r2*Math.exp(r1*time)-r1*Math.exp(r2*time))/(r1-r2))}
  return {omega0,alpha,zeta,time,value,regime};
}
export function ac(p){
  for(const k of ['resistance','inductance','capacitance','frequency'])positive(p[k],k);number(p.voltage,'RMS voltage');if(p.voltage<0)throw new RangeError('RMS voltage must be nonnegative.');
  const omega=2*Math.PI*p.frequency,xl=omega*p.inductance,xc=1/(omega*p.capacitance),reactance=xl-xc,impedance=Math.hypot(p.resistance,reactance),current=p.voltage/impedance,angle=Math.atan2(reactance,p.resistance);
  return {xl,xc,reactance,impedance,current,phase:-angle*180/Math.PI,power:current*current*p.resistance,reactive:current*current*reactance,apparent:p.voltage*current,pf:p.resistance/impedance,resonance:1/(2*Math.PI*Math.sqrt(p.inductance*p.capacitance))};
}
export function correction(p){
  for(const k of ['voltage','power','frequency'])positive(p[k],k);number(p.pf,'Power factor');if(p.pf<=0||p.pf>1)throw new RangeError('Power factor must be in (0, 1].');
  const reactive=p.power*Math.tan(Math.acos(p.pf));
  return {reactive,capacitance:reactive/(2*Math.PI*p.frequency*p.voltage*p.voltage),before:p.power/(p.voltage*p.pf),after:p.power/p.voltage,apparentBefore:p.power/p.pf,apparentAfter:p.power};
}
export function threePhase(kind,p){
  positive(p.resistance,'Phase resistance');number(p.reactance,'Phase reactance');number(p.lineVoltage,'Line RMS voltage');if(p.lineVoltage<0)throw new RangeError('Voltage must be nonnegative.');
  const impedance=Math.hypot(p.resistance,p.reactance),phaseVoltage=kind==='three_wye'?p.lineVoltage/Math.sqrt(3):p.lineVoltage,phaseCurrent=phaseVoltage/impedance,lineCurrent=kind==='three_wye'?phaseCurrent:Math.sqrt(3)*phaseCurrent,angle=Math.atan2(p.reactance,p.resistance)*180/Math.PI;
  return {phaseVoltage,phaseCurrent,lineCurrent,power:3*phaseCurrent*phaseCurrent*p.resistance,reactive:3*phaseCurrent*phaseCurrent*p.reactance,apparent:Math.sqrt(3)*p.lineVoltage*lineCurrent,pf:p.resistance/impedance,neutral:0,lineAngle:-angle,branchAngle:(kind==='three_delta'?30:0)-angle};
}
export function transistor(p){
  for(const k of ['baseR','collectorR','beta'])positive(p[k],k);number(p.supply,'Supply');if(p.supply<0)throw new RangeError('Supply must be nonnegative.');
  const baseCurrent=Math.max(0,(p.supply-.7)/p.baseR),candidate=p.beta*baseCurrent,ceiling=Math.max(0,(p.supply-.2)/p.collectorR),saturated=baseCurrent>0&&candidate>=ceiling,current=baseCurrent===0?0:Math.min(candidate,ceiling),vce=p.supply-current*p.collectorR;
  const transition=!saturated&&baseCurrent>0&&vce<.7;
  return {valid:!transition,baseCurrent,current:transition?null:current,vce:transition?null:vce,mode:baseCurrent===0?'Cutoff':saturated?'Saturation approximation':transition?'Transition: unsupported':'Forward-active approximation',power:transition?null:vce*current,warning:transition?'The proposed operating point forward-biases the base-collector junction. The active approximation is not reported; use a more detailed device model.':saturated?'Fixed VBE = 0.7 V and VCE(sat) = 0.2 V are rough teaching approximations, not a physical transistor model.':null};
}
export function smallSignal(kind,p){
  for(const k of ['bias','beta','emitterR'])positive(p[k],k);if(kind==='bjt_ce'){positive(p.collectorR,'Collector resistor');positive(p.load,'Load');}number(p.signal,'Signal');if(p.signal<0)throw new RangeError('Signal must be nonnegative.');
  const gm=p.bias/.025,rpi=p.beta/gm,inputR=rpi+(p.beta+1)*p.emitterR,gain=kind==='bjt_follower'?(p.beta+1)*p.emitterR/inputR:-p.beta*parallel(p.collectorR,p.load)/inputR,vbe=p.signal*rpi/inputR,valid=vbe<=.0025;
  return {valid,gm,rpi,inputR,gain,vbe,output:valid?gain*p.signal:null,warning:valid?null:'The incremental base-emitter signal exceeds 2.5 mV (10% of the assumed 25 mV thermal voltage). Output amplitude is withheld outside this small-signal teaching limit.'};
}
export function exponentialDiode(p){
  for(const k of ['resistance','saturation','ideality'])positive(p[k],k);number(p.source,'Source');if(p.source<0)throw new RangeError('Forward-only model: source must be nonnegative.');
  let low=0,high=p.source/p.resistance;
  for(let i=0;i<80;i++){const mid=(low+high)/2;if(mid*p.resistance+p.ideality*.025*Math.log1p(mid/p.saturation)>p.source)high=mid;else low=mid}
  const current=(low+high)/2,diodeVoltage=p.ideality*.025*Math.log1p(current/p.saturation);
  return {current,diodeVoltage,dynamicR:p.ideality*.025/(current+p.saturation),residual:p.source-current*p.resistance-diodeVoltage};
}
export function frequencyResponse(p){
  for(const k of ['resistance','capacitance','frequency'])positive(p[k],k);number(p.input,'Input');
  const tau=p.resistance*p.capacitance,ratio=2*Math.PI*p.frequency*tau,gain=1/Math.hypot(1,ratio);
  return {tau,cutoff:1/(2*Math.PI*tau),gain,gainDb:20*Math.log10(gain),phase:-Math.atan(ratio)*180/Math.PI,output:p.input*gain};
}
export function amplifierLimits(p){
  for(const k of ['gain','gbw','frequency','slew','rail'])positive(p[k],k);number(p.input,'Input');if(p.input<0)throw new RangeError('Peak input must be nonnegative.');
  const cutoff=p.gbw/p.gain,ratio=p.frequency/cutoff,gain=p.gain/Math.hypot(1,ratio),candidate=p.input*gain,required=2*Math.PI*p.frequency*candidate,valid=candidate<p.rail&&required<=p.slew;
  return {valid,cutoff,gain,phase:-Math.atan(ratio)*180/Math.PI,requiredSlew:required,output:valid?candidate:null,warning:valid?null:'The small-signal sine response exceeds the output rail or slew-rate limit. A waveform amplitude is not predicted under clipping or slew limitation.'};
}
export function acMatching(p){
  positive(p.sourceR,'Source resistance');positive(p.loadR,'Load resistance');for(const k of ['sourceX','loadX','voltage'])number(p[k],k);
  const current=p.voltage/Math.hypot(p.sourceR+p.loadR,p.sourceX+p.loadX);
  return {current,power:current*current*p.loadR,maxPower:p.voltage*p.voltage/(4*p.sourceR),matched:Math.abs(p.sourceR-p.loadR)<1e-9&&Math.abs(p.sourceX+p.loadX)<1e-9};
}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[0],-a[1]],mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],div=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]},abs=a=>Math.hypot(...a),angle=a=>Math.atan2(a[1],a[0])*180/Math.PI;
export function acNodal(p){
  for(const k of ['r1','r2','inductance','capacitance','frequency'])positive(p[k],k);number(p.voltage,'Voltage');
  const w=2*Math.PI*p.frequency,yc=[0,w*p.capacitance],yl=[0,-1/(w*p.inductance)],a=add([1/p.r1+1/p.r2,0],yc),b=neg(yc),d=add(yc,yl),rhs=[p.voltage/p.r1,0],det=add(mul(a,d),neg(mul(b,b))),va=div(mul(rhs,d),det),vb=div(neg(mul(b,rhs)),det),i1=div(add([p.voltage,0],neg(va)),[p.r1,0]);
  const residualA=add(add(mul(a,va),mul(b,vb)),neg(rhs)),residualB=add(mul(b,va),mul(d,vb));
  return {va:abs(va),vaAngle:angle(va),vb:abs(vb),vbAngle:angle(vb),current:abs(i1),kclA:abs(residualA),kclB:abs(residualB),power:p.voltage*i1[0],dissipated:abs(i1)**2*p.r1+abs(va)**2/p.r2};
}
export function dividerBias(p){
  for(const k of ['top','bottom','collectorR','emitterR','beta'])positive(p[k],k);number(p.supply,'Supply');if(p.supply<0)throw new RangeError('Supply must be nonnegative.');
  const vth=p.supply*p.bottom/(p.top+p.bottom),rth=parallel(p.top,p.bottom),baseCurrent=Math.max(0,(vth-.7)/(rth+(p.beta+1)*p.emitterR));
  let current=p.beta*baseCurrent,ib=baseCurrent,vce=p.supply-current*p.collectorR-(current+ib)*p.emitterR,mode=ib===0?'Cutoff':'Forward-active approximation';
  if(ib>0&&vce<=.2){const a=rth+p.emitterR,b=p.emitterR,d=p.collectorR+p.emitterR,det=a*d-b*b;ib=((vth-.7)*d-b*(p.supply-.2))/det;current=(a*(p.supply-.2)-b*(vth-.7))/det;vce=.2;mode='Saturation approximation'}
  const valid=ib>=0&&current>=0&&(ib===0||vce>=.7||mode==='Saturation approximation');
  return {valid,vth,rth,baseCurrent:ib,current:valid?current:null,vce:valid?vce:null,emitterVoltage:valid?(current+ib)*p.emitterR:null,mode,warning:valid?null:'This parameter set violates the assumed transistor region. A detailed device model is required.'};
}
export function wien(p){
  positive(p.resistance,'Resistance');positive(p.capacitance,'Capacitance');positive(p.gain,'Amplifier gain');number(p.amplitude,'Initial amplitude');number(p.multiple,'Normalized time');if(p.multiple<0)throw new RangeError('Time must be nonnegative.');
  const tau=p.resistance*p.capacitance,alpha=(3-p.gain)/2,t=p.multiple,wd2=1-alpha*alpha;
  let response;
  if(Math.abs(wd2)<1e-10)response=Math.exp(-alpha*t)*(1+alpha*t);
  else if(wd2>0){const wd=Math.sqrt(wd2);response=Math.exp(-alpha*t)*(Math.cos(wd*t)+alpha/wd*Math.sin(wd*t))}
  else{const d=Math.sqrt(-wd2),r1=-alpha+d,r2=-alpha-d;response=(r2*Math.exp(r1*t)-r1*Math.exp(r2*t))/(r2-r1)}
  return {frequency:1/(2*Math.PI*tau),loopGain:p.gain/3,poleReal:-alpha/tau,value:p.amplitude*response,mode:p.gain<3?'Decaying':p.gain===3?'Marginal ideal oscillation':'Growing / unstable',warning:'Ideal linear Wien network with characteristic (sRC)² + (3−A)sRC + 1. No amplitude stabilization, output rails or nonlinear steady-state amplitude is modelled.'};
}
export function bridge(p){
  for(const k of ['r1','r2','r3','r4'])positive(p[k],k);number(p.voltage,'Source');
  const va=p.voltage*p.r2/(p.r1+p.r2),vb=p.voltage*p.r4/(p.r3+p.r4);
  return {va,vb,difference:va-vb,leftRatio:p.r1/p.r2,rightRatio:p.r3/p.r4,balanced:Math.abs(va-vb)<1e-10};
}
export function deltaWye(p){
  for(const k of ['ab','bc','ca'])positive(p[k],k);
  const total=p.ab+p.bc+p.ca,ra=p.ab*p.ca/total,rb=p.ab*p.bc/total,rc=p.bc*p.ca/total;
  return {ra,rb,rc,terminalAB:parallel(p.ab,p.bc+p.ca),terminalBC:parallel(p.bc,p.ab+p.ca),terminalCA:parallel(p.ca,p.ab+p.bc)};
}
export function diodeLogic(kind,p){
  for(const k of ['first','second','drop'])number(p[k],k);
  if(p.first<0||p.first>5||p.second<0||p.second>5||p.drop<0)throw new RangeError('Use inputs from 0 to 5 V and a nonnegative drop.');
  return {output:kind==='diode_or'?Math.max(0,Math.max(p.first,p.second)-p.drop):Math.min(5,Math.min(p.first,p.second)+p.drop)};
}
export function limiter(p){
  positive(p.resistance,'Series resistor');positive(p.limit,'Clamp voltage');number(p.source,'Input');
  const output=clamp(p.source,p.limit),current=(p.source-output)/p.resistance;
  return {output,current,power:Math.abs(output*current),clipping:Math.abs(p.source)>p.limit};
}

const resistorInputs=[input('voltage','Source','V',1,24,1),input('r1','Top resistor','Ω',100,10000,100),input('r2','Bottom resistor','Ω',100,10000,100),input('load','Load resistor','Ω',100,100000,100)];
const ampInputs=[input('input','Input voltage','V',-2,2,.01),input('rin','Input / ground resistor','Ω',1000,10000,1000),input('rf','Feedback resistor','Ω',1000,100000,1000),input('rail','Symmetric rails','V',3,15,1)];
const acInputs=[input('voltage','Source RMS voltage','V',1,24,1),input('resistance','Series resistance','Ω',10,1000,10),input('inductance','Inductance','H',.001,.1,.001),input('capacitance','Capacitance','F',.000001,.0001,.000001),input('frequency','Frequency','Hz',10,2000,10)];
export const circuitsModels={
  network:{name:'Loaded divider and port equivalent',defaults:{voltage:12,r1:1000,r2:1000,load:1000},inputs:resistorInputs,calculate:network,topology:['Ideal source → R1 → output node.','R2 and RL each connect output to ground.','Equivalent port: Vth in series with Rth.'],assumptions:'Positive ideal resistors and an independent DC voltage source. The load is connected across R2. Maximum power refers to a freely adjustable positive resistive load, not a hardware rating.',metrics:[metric('vth','Open-circuit voltage','V'),metric('rth','Thévenin resistance','Ω'),metric('output','Loaded voltage','V'),metric('power','Load power','mW',1000)]},
  mesh:{name:'Two clockwise mesh currents',defaults:{v1:12,v2:0,r1:1000,r2:1000,shared:1000},inputs:[input('v1','Left mesh source','V',-12,12,1),input('v2','Right mesh source','V',-12,12,1),input('r1','Left-only resistor','Ω',100,10000,100),input('r2','Right-only resistor','Ω',100,10000,100),input('shared','Shared resistor','Ω',100,10000,100)],calculate:mesh,topology:['Two meshes share resistor Rs. Both mesh currents clockwise.','Left: (R1+Rs)i1 − Rs i2 = V1.','Right: −Rs i1 + (R2+Rs)i2 = V2.'],assumptions:'The signed source voltages are rises in each clockwise mesh direction. Shared-branch reference current is i1 − i2. Ideal linear DC network.',metrics:[metric('i1','Left mesh','mA',1000),metric('i2','Right mesh','mA',1000),metric('sharedCurrent','Shared branch','mA',1000),metric('power','Net source power','mW',1000)]},
  twoeq:{name:'Circuit equation workspace',defaults:{a:2,b:-1,c:-1,d:2,e:12,f:0},inputs:[input('a','Coefficient a','',-10,10,.1),input('b','Coefficient b','',-10,10,.1),input('c','Coefficient c','',-10,10,.1),input('d','Coefficient d','',-10,10,.1),input('e','Right side e','',-24,24,1),input('f','Right side f','',-24,24,1)],calculate:twoeq,topology:['a x + b y = e','c x + d y = f','Use the coefficients of your derived circuit equations.'],assumptions:'Two displayed linear equations; coefficients must be normalized consistently before entry. This is an equation workspace, not an arbitrary circuit editor. Singular systems are refused.',metrics:[metric('x','Unknown x'),metric('y','Unknown y'),metric('determinant','Determinant'),metric('residual1','First residual')]},
  diode_dc:{name:'Series diode and resistor',defaults:{source:5,resistance:1000,drop:.7},inputs:[input('source','Source voltage','V',-5,12,.1),input('resistance','Series resistor','Ω',100,10000,100),input('drop','Constant forward drop','V',0,1,.05)],calculate:diode,topology:['Source → forward-oriented diode → resistor → ground.','Output is across the resistor.','The diode is off when source ≤ forward drop.'],assumptions:'Constant-drop diode, zero reverse current and no reverse breakdown. A drop of zero gives the ideal-diode approximation. No Shockley exponential or temperature dependence is solved.',metrics:[metric('current','Current','mA',1000),metric('diodeVoltage','Diode voltage','V'),metric('output','Resistor voltage','V'),metric('power','Diode power','mW',1000)]},
  zener:{name:'Shunt Zener regulator',defaults:{source:12,sourceR:1000,load:10000,zener:5},inputs:[input('source','Source','V',0,24,.5),input('sourceR','Series resistor','Ω',100,5000,100),input('load','Load resistor','Ω',1000,100000,1000),input('zener','Zener voltage','V',2,12,.5)],calculate:zener,topology:['Source → series resistor → output.','Load and reverse-oriented Zener connect output to ground.','Regulation requires nonnegative Zener current.'],assumptions:'Ideal fixed breakdown voltage and zero current below breakdown. Knee current, dynamic resistance, power ratings and temperature are omitted.',metrics:[metric('output','Output','V'),metric('loadCurrent','Load current','mA',1000),metric('zenerCurrent','Zener current','mA',1000),metric('power','Zener power','mW',1000)]},
  laplace:{name:'Stable exponential transform pair',defaults:{amplitude:5,rate:2,s:1,time:1},inputs:[input('amplitude','Initial amplitude','',-10,10,.5),input('rate','Decay rate a','1/s',.1,10,.1),input('s','Real s evaluation','1/s',0,10,.1),input('time','Time','s',0,10,.1)],calculate:laplace,topology:['f(t) = A exp(−a t), for t ≥ 0.','F(s) = A / (s + a).','Stable pole at s = −a, with a > 0.'],assumptions:'Unilateral Laplace transform of a stable causal exponential. The displayed transform value is evaluated only on nonnegative real s. This is not a symbolic transform engine.',metrics:[metric('value','Time-domain value'),metric('transform','Transform value'),metric('pole','Pole','1/s'),metric('initial','Initial value')]},
  rlc_step:{name:'Series RLC capacitor step response',defaults:{voltage:5,resistance:100,inductance:.1,capacitance:.00001,multiple:5},inputs:[input('voltage','Step voltage','V',1,12,1),input('resistance','Resistance','Ω',10,1000,10),input('inductance','Inductance','H',.01,1,.01),input('capacitance','Capacitance','F',.000001,.0001,.000001),input('multiple','Normalized time ω0t','',0,12,.1)],calculate:rlcStep,topology:['Ideal source step → R → L → C → ground.','Output is capacitor voltage; all initial energy is zero.','ω0 = 1/√(LC), α = R/(2L), ζ = α/ω0.'],assumptions:'Series RLC, ideal positive components, zero initial conditions and a DC voltage step. Analytic underdamped, critical and overdamped solutions are used; no switching parasitics.',metrics:[metric('value','Capacitor voltage','V'),metric('zeta','Damping ratio'),metric('omega0','Natural frequency','rad/s'),metric('time','Elapsed time','s')]},
  ac_rlc:{name:'Series RLC sinusoidal steady state',defaults:{voltage:12,resistance:100,inductance:.05,capacitance:.00001,frequency:100},inputs:acInputs,calculate:ac,topology:['R, L and C in series across a sinusoidal source.','Z = R + j(ωL − 1/(ωC)).','RMS source phase is 0°; current phase is −arg(Z).'],assumptions:'Single-frequency sinusoidal steady state, ideal components and RMS phasors. Transients are excluded. Positive reactive power means net inductive loading.',metrics:[metric('impedance','Impedance magnitude','Ω'),metric('current','RMS current','mA',1000),metric('phase','Current phase','°'),metric('power','Real power','W'),metric('reactive','Reactive power','var'),metric('pf','Power factor')]},
  pf_correct:{name:'Unity power-factor correction',defaults:{voltage:24,power:20,pf:.8,frequency:50},inputs:[input('voltage','RMS supply','V',12,240,12),input('power','Real load power','W',10,1000,10),input('pf','Initial lagging power factor','',.2,1,.01),input('frequency','Frequency','Hz',50,60,10)],calculate:correction,topology:['A lagging single-phase load remains unchanged.','An ideal shunt capacitor supplies the load vars locally.','Target power factor is unity at this frequency.'],assumptions:'Constant real load power and voltage, initial lagging displacement power factor, sinusoidal waveforms and ideal shunt capacitor. Harmonics, switching and utility requirements are not modelled.',metrics:[metric('reactive','Required capacitor vars','var'),metric('capacitance','Shunt capacitance','µF',1e6),metric('before','Line current before','A'),metric('after','Line current after','A')]},
  bjt_dc:{name:'Fixed-base NPN bias and load line',defaults:{supply:10,baseR:220000,collectorR:1000,beta:100},inputs:[input('supply','Collector/base supply','V',0,15,.5),input('baseR','Base resistor','Ω',10000,500000,10000),input('collectorR','Collector resistor','Ω',100,10000,100),input('beta','Forward current gain β','',50,300,10)],calculate:transistor,topology:['NPN emitter is grounded.','Base connects to VCC through RB; collector through RC.','Load line: VCE = VCC − IC RC.'],assumptions:'Teaching approximation: fixed VBE = 0.7 V, constant β in active operation, VCE(sat) = 0.2 V ceiling. Transition points that violate the active assumption without reaching the saturation ceiling are refused.',metrics:[metric('baseCurrent','Base current','µA',1e6),metric('current','Collector current','mA',1000),metric('vce','Collector-emitter voltage','V'),metric('power','Transistor power','mW',1000)]}
};

for(const kind of ['amp_inv','amp_noninv','amp_sum','amp_diff'])circuitsModels[kind]={
  name:{amp_inv:'Inverting amplifier',amp_noninv:'Non-inverting amplifier',amp_sum:'Equal-weight summing amplifier',amp_diff:'Matched-ratio difference amplifier'}[kind],
  defaults:{input:.5,rin:10000,rf:20000,rail:12,...(['amp_sum','amp_diff'].includes(kind)?{second:.2}:{})},
  inputs:[...ampInputs,...(['amp_sum','amp_diff'].includes(kind)?[input('second','Second input','V',-2,2,.01)]:[])],calculate:p=>amplifier(kind,p),
  topology:kind==='amp_noninv'?['Input connects to +.','Rf connects output to −; Rin connects − to ground.','Negative-feedback gain: 1 + Rf/Rin.']:kind==='amp_diff'?['Matched resistor ratios on the two input paths.','Output = (Rf/Rin) × (second input − first input).','Four resistors are represented by two matched values.']:['Input resistor(s) connect to −; + is grounded.','Rf connects output back to −.','Inverting gain per equal input path: −Rf/Rin.'],
  assumptions:'Ideal op-amp with negative feedback in its linear range; symmetric rails use an illustrative hard clamp. Infinite input resistance, no offset, bandwidth or slew-rate limits. A saturated output invalidates the virtual-short assumption.',
  metrics:[metric('gain','Linear gain','V/V'),metric('candidate','Linear output request','V'),metric('output','Clamped output','V'),metric('gainDb','Gain magnitude','dB')]
};
for(const kind of ['integrator','differentiator'])circuitsModels[kind]={
  name:kind==='integrator'?'Ideal inverting integrator':'Ideal inverting differentiator',defaults:{input:kind==='integrator'?.1:1,resistance:10000,capacitance:.00001,rail:12,time:1},
  inputs:[input('input',kind==='integrator'?'Constant input':'Input ramp slope',kind==='integrator'?'V':'V/s',-1,1,.05),input('resistance','Resistance','Ω',1000,100000,1000),input('capacitance','Capacitance','F',.000001,.0001,.000001),input('rail','Symmetric rails','V',3,15,1),input('time','Elapsed time','s',0,5,.1)],calculate:p=>opDynamics(kind,p),
  topology:kind==='integrator'?['Input resistor → inverting node.','Feedback capacitor from output to inverting node.','Non-inverting node is grounded; output starts at 0 V.']:['Input capacitor → inverting node.','Feedback resistor from output to inverting node.','Input is a prescribed ramp; + input is grounded.'],
  assumptions:'Ideal inverting op-amp with zero initial output for integration, or a smooth constant-slope ramp for differentiation. Hard rail clamp only; no stability, drift, bandwidth or noise modelling.',metrics:[metric('tau','RC product','s'),metric('candidate','Ideal output','V'),metric('output','Clamped output','V')]
};
for(const kind of ['rect_half','rect_full'])circuitsModels[kind]={
  name:kind==='rect_half'?'Half-wave supply approximation':'Bridge supply approximation',defaults:{rms:6,frequency:50,load:1000,capacitance:.001,drop:.7},
  inputs:[input('rms','Input sine RMS','V',1,24,1),input('frequency','Input frequency','Hz',50,60,10),input('load','Load resistor','Ω',100,10000,100),input('capacitance','Smoothing capacitance','F',.0001,.01,.0001),input('drop','Drop per conducting diode','V',0,1,.05)],calculate:p=>rectifier(kind,p),
  topology:kind==='rect_half'?['Sinusoidal source → one diode → output.','Load resistor and capacitor connect output to ground.','Recharge occurs once per source period.']:['Sinusoidal source → full-wave bridge → output.','Two diode drops in each conducting path.','Load resistor and smoothing capacitor are in parallel.'],
  assumptions:'Constant diode drops and small triangular ripple, ΔV ≈ I/(fripple C). DC estimate uses VDC ≈ Vpeak − ΔV/2 and a resistive load. Estimates are refused above 20% ripple. The plot shows unfiltered rectification, not a transient simulation of the capacitor.',metrics:[metric('peak','Available peak','V'),metric('output','Approximate DC','V'),metric('ripple','Approximate ripple p-p','V'),metric('rippleFrequency','Recharge frequency','Hz')]
};
for(const kind of ['rc_step','rl_step'])circuitsModels[kind]={
  name:kind==='rc_step'?'First-order RC response':'First-order RL response',defaults:{resistance:1000,storage:kind==='rc_step'?.0001:1,initial:0,final:kind==='rc_step'?5:.01,multiple:1},
  inputs:[input('resistance','Resistance','Ω',100,10000,100),input('storage',kind==='rc_step'?'Capacitance':'Inductance',kind==='rc_step'?'F':'H',kind==='rc_step'?.00001:.1,kind==='rc_step'?.001:10,kind==='rc_step'?.00001:.1),input('initial','Initial '+(kind==='rc_step'?'voltage':'current'),kind==='rc_step'?'V':'A',0,kind==='rc_step'?12:.02,kind==='rc_step'?.5:.001),input('final','Final '+(kind==='rc_step'?'voltage':'current'),kind==='rc_step'?'V':'A',0,kind==='rc_step'?12:.02,kind==='rc_step'?.5:.001),input('multiple','Elapsed time / τ','',0,5,.1)],calculate:p=>transient(kind,p),
  topology:kind==='rc_step'?['First-order Thévenin resistance R seen by C.','State: capacitor voltage, continuous at switching.','τ = RC; vC = Vf + (Vi − Vf) exp(−t/τ).']:['First-order Thévenin resistance R seen by L.','State: inductor current, continuous at switching.','τ = L/R; iL = If + (Ii − If) exp(−t/τ).'],
  assumptions:'Ideal first-order stable circuit. Initial and final state values are supplied explicitly. Switching impulses, nonlinear elements and multiple independent storage states are excluded.',metrics:[metric('tau','Time constant','s'),metric('time','Elapsed time','s'),metric('value','State value',kind==='rc_step'?'V':'A'),metric('pole','Natural pole','1/s')]
};
for(const kind of ['three_wye','three_delta'])circuitsModels[kind]={
  name:kind==='three_wye'?'Balanced wye load':'Balanced delta load',defaults:{lineVoltage:24,resistance:10,reactance:5},inputs:[input('lineVoltage','Line-to-line RMS','V',12,240,12),input('resistance','Per-branch resistance','Ω',1,100,1),input('reactance','Per-branch reactance','Ω',-50,50,1)],calculate:p=>threePhase(kind,p),
  topology:kind==='three_wye'?['Three identical impedances from lines a, b, c to neutral.','Positive abc sequence; ideal balanced supply.','Vphase = Vline/√3 and Iline = Iphase.']:['Three identical impedances connect a–b, b–c, c–a.','Positive abc sequence; ideal balanced supply.','Vphase = Vline and |Iline| = √3 |Iphase|.'],
  assumptions:'Balanced sinusoidal RMS quantities, identical passive per-branch impedances with R > 0, ideal source and zero line impedance. No unbalanced loads or neutral displacement. Waveforms are normalized phase voltages.',metrics:[metric('phaseVoltage','Branch RMS voltage','V'),metric('phaseCurrent','Branch RMS current','A'),metric('lineCurrent','Line RMS current','A'),metric('power','Total real power','W'),metric('reactive','Total reactive power','var'),metric('pf','Power factor')]
};
for(const kind of ['bjt_ce','bjt_follower'])circuitsModels[kind]={
  name:kind==='bjt_ce'?'Emitter-degenerated common-emitter stage':'Emitter follower small-signal stage',defaults:{bias:.001,beta:100,collectorR:2000,load:10000,emitterR:100,signal:.001},
  inputs:[input('bias','DC collector bias','A',.0001,.005,.0001),input('beta','Current gain β','',50,300,10),input('collectorR','Collector resistor','Ω',100,10000,100),input('load','Load resistor','Ω',1000,100000,1000),input('emitterR','Unbypassed emitter resistance','Ω',10,1000,10),input('signal','Base signal peak','V',.0001,.01,.0001)],calculate:p=>smallSignal(kind,p),
  topology:kind==='bjt_ce'?['Forward-active NPN, emitter resistor unbypassed.','Collector load is RC || RL.','Av = −β(RC || RL)/(rπ + (β+1)RE).']:['Collector at AC ground; output at emitter.','Emitter resistance is the total effective AC load.','Av = (β+1)RE/(rπ + (β+1)RE).'],
  assumptions:'Forward-active bias is assumed independently verified. Hybrid-π model with VT = 25 mV, no Early effect or frequency dependence. The follower uses RE as its effective emitter load. Output amplitude is withheld if incremental vBE exceeds 2.5 mV.',metrics:[metric('gm','Transconductance','S'),metric('rpi','rπ','Ω'),metric('inputR','Base input resistance','Ω'),metric('gain','Base-to-output gain','V/V'),metric('output','Output peak, signed','V')]
};

circuitsModels.bjt_follower.inputs=circuitsModels.bjt_follower.inputs.filter(([key])=>!['collectorR','load'].includes(key));

Object.assign(circuitsModels,{
  bridge:{name:'Unloaded Wheatstone bridge',defaults:{voltage:12,r1:1000,r2:1000,r3:1000,r4:1000},inputs:[input('voltage','Source across bridge','V',1,24,1),input('r1','Left top resistor','Ω',100,10000,100),input('r2','Left bottom resistor','Ω',100,10000,100),input('r3','Right top resistor','Ω',100,10000,100),input('r4','Right bottom resistor','Ω',100,10000,100)],calculate:bridge,topology:['Two resistor dividers share the same source and ground.','Detector reads VA − VB without drawing current.','Balance requires R1/R2 = R3/R4.'],assumptions:'Ideal positive resistors, ideal DC source and infinite-impedance detector. A finite detector resistance would load both midpoint nodes and requires a different network solve.',metrics:[metric('va','Left midpoint','V'),metric('vb','Right midpoint','V'),metric('difference','Detector voltage VA − VB','V'),metric('leftRatio','Left ratio'),metric('rightRatio','Right ratio')]},
  delta_wye:{name:'Three-terminal delta-to-wye equivalence',defaults:{ab:300,bc:300,ca:300},inputs:[input('ab','Delta A–B','Ω',100,10000,100),input('bc','Delta B–C','Ω',100,10000,100),input('ca','Delta C–A','Ω',100,10000,100)],calculate:deltaWye,topology:['Delta: resistors connect each pair of A, B and C.','Wye: RA, RB and RC connect terminals to a new center.','RA = RAB RCA / sum of all delta resistances.'],assumptions:'Positive linear resistors with three accessible terminals. Equivalence preserves terminal behavior, not each internal resistor current. Listed two-terminal checks leave the third terminal open.',metrics:[metric('ra','Wye RA','Ω'),metric('rb','Wye RB','Ω'),metric('rc','Wye RC','Ω'),metric('terminalAB','A–B resistance, C open','Ω')]},
  limiter:{name:'Symmetric constant-drop limiting',defaults:{source:2,resistance:1000,limit:.7},inputs:[input('source','Input voltage','V',-5,5,.1),input('resistance','Series resistor','Ω',100,10000,100),input('limit','Symmetric clamp level','V',.1,2,.1)],calculate:limiter,topology:['Input → series resistor → output.','Two idealized opposing clamp paths connect output to ground.','Output is limited to ± the stated clamp level.'],assumptions:'Static symmetric constant-drop clamp and infinite-impedance output load. No capacitance, recovery, leakage or physical voltage-reference source is modelled. Series current is referenced from input to output.',metrics:[metric('output','Limited output','V'),metric('current','Series current','mA',1000),metric('power','Conducting clamp power','mW',1000)]},
  diode_exp:{name:'Forward exponential diode load line',defaults:{source:1,resistance:1000,saturation:1e-12,ideality:1.5},inputs:[input('source','Forward source','V',0,5,.05),input('resistance','Series resistance','Ω',100,10000,100),input('saturation','Saturation current','A',1e-12,1e-9,1e-12),input('ideality','Ideality factor','',1,2,.1)],calculate:exponentialDiode,topology:['Source → diode → resistor → ground.','Vs = I R + n VT ln(1 + I/IS).','VT = 25 mV; solve the intersection by bisection.'],assumptions:'Forward region only, fixed thermal voltage 25 mV, no breakdown or temperature sweep. Series-resistor load line is solved with the exponential law, including the minus-one term.',metrics:[metric('current','Current','mA',1000),metric('diodeVoltage','Diode voltage','V'),metric('dynamicR','Incremental resistance','Ω'),metric('residual','KVL residual','V')]},
  rc_frequency:{name:'RC low-pass frequency response',defaults:{input:1,resistance:1000,capacitance:.000001,frequency:100},inputs:[input('input','Input RMS','V',.1,5,.1),input('resistance','Resistance','Ω',100,10000,100),input('capacitance','Capacitance','F',.0000001,.00001,.0000001),input('frequency','Frequency','Hz',1,10000,1)],calculate:frequencyResponse,topology:['Source → resistor → output.','Capacitor connects output to ground; no output load.','H(s) = 1/(1+sRC).'],assumptions:'Ideal unloaded RC low-pass filter in sinusoidal steady state. No source impedance beyond the specified resistor. Gain in dB is a voltage ratio.',metrics:[metric('cutoff','Corner frequency','Hz'),metric('gain','Magnitude gain'),metric('gainDb','Magnitude gain','dB'),metric('phase','Output phase','°')]},
  amp_limits:{name:'Single-pole op-amp bandwidth and slew limits',defaults:{gain:10,gbw:1000000,frequency:1000,slew:500000,rail:12,input:.1},inputs:[input('gain','Low-frequency closed-loop gain','',1,100,1),input('gbw','Gain-bandwidth product','Hz',100000,10000000,100000),input('frequency','Input frequency','Hz',100,1000000,100),input('slew','Available slew rate','V/s',10000,1000000,10000),input('rail','Symmetric output rails','V',3,15,1),input('input','Input sine peak','V',.01,1,.01)],calculate:amplifierLimits,topology:['Single-pole non-inverting amplifier approximation.','Closed-loop corner ≈ GBW / low-frequency gain.','A sine requires slew rate ≥ 2πf Vout,peak.'],assumptions:'Dominant-pole approximation with constant GBW. The model refuses output amplitude when rail or slew limits are exceeded; it does not simulate a slew-limited waveform or higher-order stability.',metrics:[metric('cutoff','Approximate corner','Hz'),metric('gain','Gain magnitude'),metric('requiredSlew','Required slew','V/µs',1e-6),metric('output','Output peak','V')]},
  ac_match:{name:'AC conjugate load matching',defaults:{voltage:12,sourceR:100,sourceX:50,loadR:100,loadX:-50},inputs:[input('voltage','Thévenin RMS','V',1,24,1),input('sourceR','Source resistance','Ω',10,1000,10),input('sourceX','Source reactance','Ω',-1000,1000,10),input('loadR','Load resistance','Ω',10,1000,10),input('loadX','Load reactance','Ω',-1000,1000,10)],calculate:acMatching,topology:['RMS Thévenin source and complex source impedance.','Load impedance is RL + jXL.','Unconstrained maximum occurs at ZL = conjugate(Zth).'],assumptions:'Single-frequency ideal source with positive source and load resistance. Reactive cancellation is allowed. Maximum load power does not imply maximum source efficiency.',metrics:[metric('current','RMS current','A'),metric('power','Real load power','W'),metric('maxPower','Theoretical maximum','W')]},
  ac_nodal:{name:'Two-node complex-admittance network',defaults:{voltage:12,r1:1000,r2:1000,inductance:.1,capacitance:.000001,frequency:500},inputs:[input('voltage','Source RMS, angle 0°','V',1,24,1),input('r1','Source-to-A resistor','Ω',100,10000,100),input('r2','A-to-ground resistor','Ω',100,10000,100),input('inductance','B-to-ground inductance','H',.01,1,.01),input('capacitance','A-to-B capacitance','F',.0000001,.00001,.0000001),input('frequency','Frequency','Hz',10,2000,10)],calculate:acNodal,topology:['Source → R1 → A; R2 connects A to ground.','C connects A to B; L connects B to ground.','Use complex admittances in the two KCL equations.'],assumptions:'Ideal sinusoidal steady-state network with RMS phasors and no initial-condition response. Node magnitudes can exceed the source near resonance; a DC resistor-network bound does not apply.',metrics:[metric('va','Node A magnitude','V'),metric('vaAngle','Node A phase','°'),metric('vb','Node B magnitude','V'),metric('vbAngle','Node B phase','°'),metric('kclA','KCL residual A','A'),metric('power','Real input power','W')]},
  bjt_divider:{name:'Divider-biased NPN with emitter feedback',defaults:{supply:12,top:100000,bottom:22000,collectorR:2000,emitterR:1000,beta:100},inputs:[input('supply','Supply','V',3,15,.5),input('top','Bias divider top','Ω',10000,200000,10000),input('bottom','Bias divider bottom','Ω',10000,100000,1000),input('collectorR','Collector resistor','Ω',100,10000,100),input('emitterR','Emitter resistor','Ω',100,5000,100),input('beta','Current gain β','',50,300,10)],calculate:dividerBias,topology:['Rtop/Rbottom bias divider drives the NPN base.','RC connects collector to VCC; RE connects emitter to ground.','Use the loaded divider Thévenin equivalent, not an unloaded base-voltage assumption.'],assumptions:'Fixed VBE = 0.7 V, constant active-region β and VCE(sat) = 0.2 V approximation. Base current loads the divider. Unsupported transition or inconsistent region assumptions are refused.',metrics:[metric('vth','Bias port open voltage','V'),metric('baseCurrent','Base current','µA',1e6),metric('current','Collector current','mA',1000),metric('vce','Collector-emitter voltage','V')]},
  wien:{name:'Ideal Wien-network stability',defaults:{resistance:10000,capacitance:.00000001,gain:3,amplitude:.1,multiple:3},inputs:[input('resistance','Equal network resistors','Ω',1000,100000,1000),input('capacitance','Equal network capacitors','F',.000000001,.0000001,.000000001),input('gain','Ideal amplifier gain A','',1,5,.1),input('amplitude','Initial voltage','V',.01,1,.01),input('multiple','Normalized time t/(RC)','',0,6,.1)],calculate:wien,topology:['Equal-R, equal-C Wien positive-feedback network.','β(s) = sRC / [(sRC)² + 3sRC + 1].','Characteristic: (sRC)² + (3−A)sRC + 1 = 0.'],assumptions:'Ideal frequency-independent non-inverting amplifier. Homogeneous initial-condition response with initial derivative zero. A = 3 is marginal, not an amplitude-stabilized physical oscillator.',metrics:[metric('frequency','Center frequency (A = 3)','Hz'),metric('loopGain','Loop gain at center'),metric('poleReal','Pole real part','1/s'),metric('value','Linear response value','V')]}
});
for(const kind of ['diode_or','diode_and'])circuitsModels[kind]={name:kind==='diode_or'?'Positive diode OR network':'Positive diode AND network',defaults:{first:5,second:0,drop:0},inputs:[input('first','First input','V',0,5,.5),input('second','Second input','V',0,5,.5),input('drop','Forward drop','V',0,1,.1)],calculate:p=>diodeLogic(kind,p),topology:kind==='diode_or'?['Input anodes feed diodes whose cathodes meet at output.','A resistor pulls output to ground.','Ideal source inputs drive the higher conducting path.']:['Output anodes feed diodes whose cathodes go to inputs.','A resistor pulls output toward the fixed 5 V supply.','The lower input can clamp the pulled-up output.'],assumptions:'Static constant-drop model, ideal input voltage sources and no external output load. A zero drop recovers an ideal 0/5 V truth-table example. Logic thresholds, fanout and real device families are not specified.',metrics:[metric('output','Output voltage','V')]};

export function modelPlot(id,p,r){
  if(r.valid===false)return null;
  const sample=(key,min,max,valueKey,scale=1)=>[{points:Array.from({length:81},(_,i)=>{const x=min+(max-min)*i/80;return [x,circuitsModels[id].calculate({...p,[key]:x})[valueKey]*scale]})}];
  if(id==='network')return {series:sample('load',100,10000,'power',1000),xLabel:'Load resistance (Ω)',yLabel:'Load power (mW)'};
  if(id==='mesh')return {series:sample('v1',-12,12,'i1',1000),xLabel:'Left source (V)',yLabel:'Left mesh current (mA)'};
  if(id==='twoeq')return {series:sample('e',-24,24,'x'),xLabel:'Right side e',yLabel:'Solution x'};
  if(id.startsWith('amp_')&&id!=='amp_limits')return {series:sample('input',-2,2,'output'),xLabel:'First input (V)',yLabel:'Clamped output (V)'};
  if(id==='integrator')return {series:sample('time',0,5,'output'),xLabel:'Time (s)',yLabel:'Output (V)'};
  if(id==='differentiator')return {series:sample('input',-1,1,'output'),xLabel:'Ramp slope (V/s)',yLabel:'Output (V)'};
  if(id==='diode_dc')return {series:sample('source',-5,12,'current',1000),xLabel:'Source voltage (V)',yLabel:'Current (mA)'};
  if(id==='zener')return {series:sample('source',0,24,'output'),xLabel:'Source voltage (V)',yLabel:'Output (V)'};
  if(id.startsWith('rect_'))return {series:[{points:Array.from({length:161},(_,i)=>{const phase=i/80*Math.PI*2,sine=Math.SQRT2*p.rms*Math.sin(phase);return [i/80,Math.max(0,(id==='rect_full'?Math.abs(sine):sine)-(id==='rect_full'?2:1)*p.drop)]})}],xLabel:'Source periods · unfiltered',yLabel:'Rectified voltage (V)'};
  if(id==='rc_step'||id==='rl_step')return {series:[{points:Array.from({length:81},(_,i)=>{const t=5*i/80;return [t*r.tau,transient(id,{...p,multiple:t}).value]})}],xLabel:'Time (s)',yLabel:id==='rc_step'?'Capacitor voltage (V)':'Inductor current (A)'};
  if(id==='laplace')return {series:sample('time',0,5/p.rate,'value'),xLabel:'Time (s)',yLabel:'Causal exponential value'};
  if(id==='rlc_step')return {series:[{points:Array.from({length:161},(_,i)=>{const t=12*i/160;return [t/r.omega0,rlcStep({...p,multiple:t}).value]})}],xLabel:'Time (s)',yLabel:'Capacitor voltage (V)'};
  if(id==='ac_rlc')return {series:[{points:Array.from({length:161},(_,i)=>[i/80,Math.cos(i/80*2*Math.PI)])},{color:'var(--gold)',points:Array.from({length:161},(_,i)=>[i/80,Math.cos(i/80*2*Math.PI+r.phase*Math.PI/180)])}],xLabel:'Periods · voltage / current',yLabel:'Normalized peak amplitude'};
  if(id==='pf_correct')return {series:sample('pf',.2,1,'before'),xLabel:'Lagging power factor',yLabel:'Supply current (A)'};
  if(id.startsWith('three_'))return {series:[0,-120,120].map((phase,i)=>({color:['var(--teal)','var(--gold)','var(--clay)'][i],points:Array.from({length:161},(_,j)=>[j/80,Math.cos(j/80*2*Math.PI+phase*Math.PI/180)])})),xLabel:'Periods · phase a / b / c',yLabel:'Normalized phase voltage'};
  if(id==='bjt_dc')return {series:[{points:[[0,p.supply/p.collectorR*1000],[p.supply,0]]},{color:'var(--gold)',points:[[r.vce,r.current*1000]],marker:true}],xLabel:'VCE (V) · load line / Q point',yLabel:'Collector current (mA)'};
  if(id==='bjt_ce'||id==='bjt_follower')return {series:[{points:Array.from({length:81},(_,i)=>{const v=(-1+2*i/80)*p.signal;return [v*1000,r.gain*v*1000]})}],xLabel:'Base input (mV)',yLabel:'Incremental output (mV)'};
  if(id==='diode_exp')return {series:sample('source',0,5,'current',1000),xLabel:'Forward source (V)',yLabel:'Current (mA)'};
  if(id==='rc_frequency')return {series:sample('frequency',1,5*r.cutoff,'gain'),xLabel:'Frequency (Hz)',yLabel:'Voltage magnitude ratio'};
  if(id==='amp_limits')return {series:sample('frequency',100,Math.min(1000000,5*r.cutoff),'gain'),xLabel:'Frequency (Hz)',yLabel:'Small-signal gain magnitude'};
  if(id==='ac_match')return {series:sample('loadX',-1000,1000,'power'),xLabel:'Load reactance (Ω)',yLabel:'Real load power (W)'};
  if(id==='ac_nodal')return {series:[{points:Array.from({length:161},(_,i)=>[i/80,Math.SQRT2*r.va*Math.cos(i/80*2*Math.PI+r.vaAngle*Math.PI/180)])},{color:'var(--gold)',points:Array.from({length:161},(_,i)=>[i/80,Math.SQRT2*r.vb*Math.cos(i/80*2*Math.PI+r.vbAngle*Math.PI/180)])}],xLabel:'Periods · node A / node B',yLabel:'Instantaneous node voltage (V)'};
  if(id==='bjt_divider')return {series:[{points:[[0,(p.supply-r.emitterVoltage)/p.collectorR*1000],[p.supply-r.emitterVoltage,0]]},{color:'var(--gold)',points:[[r.vce,r.current*1000]],marker:true}],xLabel:'VCE (V) · conditional load line',yLabel:'Collector current (mA)'};
  if(id==='wien')return {series:[{points:Array.from({length:161},(_,i)=>{const t=6*i/160;return [t*p.resistance*p.capacitance,wien({...p,multiple:t}).value]})}],xLabel:'Time (s)',yLabel:'Ideal homogeneous response (V)'};
  if(id==='bridge')return {series:sample('r4',100,10000,'difference'),xLabel:'Right bottom resistor (Ω)',yLabel:'Detector voltage VA − VB (V)'};
  if(id==='delta_wye')return {series:sample('ab',100,10000,'terminalAB'),xLabel:'Delta A–B resistor (Ω)',yLabel:'Terminal A–B resistance (Ω)'};
  if(id==='diode_or'||id==='diode_and')return {series:sample('first',0,5,'output'),xLabel:'First input (V)',yLabel:'Static output (V)'};
  if(id==='limiter')return {series:sample('source',-5,5,'output'),xLabel:'Input voltage (V)',yLabel:'Limited output (V)'};
  return null;
}
