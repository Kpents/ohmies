"""Independent SI calculations for the source-aligned circuits course.

Request parameter bounds are enforced by core.validate_chat before these models run.
No source PDFs, quiz keys, symbolic execution or device-control tools are loaded.
"""
import cmath
import math


def solve(model, p):
    if model == 'bridge':
        va=p['voltage']*p['r2']/(p['r1']+p['r2']);vb=p['voltage']*p['r4']/(p['r3']+p['r4'])
        return dict(va=va,vb=vb,difference=va-vb,leftRatio=p['r1']/p['r2'],rightRatio=p['r3']/p['r4'],balanced=abs(va-vb)<1e-10)
    if model == 'delta_wye':
        total=p['ab']+p['bc']+p['ca']
        return dict(ra=p['ab']*p['ca']/total,rb=p['ab']*p['bc']/total,rc=p['bc']*p['ca']/total,terminalAB=1/(1/p['ab']+1/(p['bc']+p['ca'])),terminalBC=1/(1/p['bc']+1/(p['ab']+p['ca'])),terminalCA=1/(1/p['ca']+1/(p['ab']+p['bc'])))
    if model in ('diode_or','diode_and'):
        return dict(output=max(0,max(p['first'],p['second'])-p['drop']) if model=='diode_or' else min(5,min(p['first'],p['second'])+p['drop']))
    if model == 'limiter':
        output=max(-p['limit'],min(p['limit'],p['source']));current=(p['source']-output)/p['resistance']
        return dict(output=output,current=current,power=abs(output*current),clipping=abs(p['source'])>p['limit'])
    if model == 'network':
        v = p['voltage']*p['r2']/(p['r1']+p['r2'])
        r = 1/(1/p['r1']+1/p['r2'])
        out = v*p['load']/(r+p['load'])
        current = out/p['load']
        return dict(vth=v,rth=r,output=out,current=current,power=current**2*p['load'],norton=v/r,maxPower=v*v/(4*r),unloadedRatio=p['r2']/(p['r1']+p['r2']))
    if model == 'mesh':
        a,d,b = p['r1']+p['shared'],p['r2']+p['shared'],-p['shared']
        determinant = a*d-b*b
        left = (p['v1']*d-b*p['v2'])/determinant
        right = (a*p['v2']-b*p['v1'])/determinant
        return dict(i1=left,i2=right,sharedCurrent=left-right,residual1=a*left+b*right-p['v1'],residual2=b*left+d*right-p['v2'],power=p['v1']*left+p['v2']*right)
    if model == 'twoeq':
        a,b,c,d,e,f = (p[k] for k in ('a','b','c','d','e','f'))
        det = a*d-b*c
        if abs(det)<1e-10:
            return dict(valid=False,determinant=det,x=None,y=None,residual1=None,residual2=None,warning='This matrix is singular. There is no unique solution; inspect whether the equations are dependent or inconsistent.')
        x,y = (e*d-b*f)/det,(a*f-e*c)/det
        return dict(valid=True,determinant=det,x=x,y=y,residual1=a*x+b*y-e,residual2=c*x+d*y-f,warning=None)
    if model.startswith('amp_') and model != 'amp_limits':
        ratio = p['rf']/p['rin']
        gain = 1+ratio if model=='amp_noninv' else ratio if model=='amp_diff' else -ratio
        candidate = -ratio*(p['input']+p['second']) if model=='amp_sum' else ratio*(p['second']-p['input']) if model=='amp_diff' else gain*p['input']
        saturated = abs(candidate)>=p['rail']
        return dict(gain=gain,gainDb=20*math.log10(abs(gain)),candidate=candidate,output=max(-p['rail'],min(p['rail'],candidate)),saturated=saturated,warning='The linear gain requests a voltage at or beyond the rails. Output is hard-clipped in this simplified model; the virtual-short assumption no longer predicts the output.' if saturated else None)
    if model in ('integrator','differentiator'):
        tau = p['resistance']*p['capacitance']
        candidate = -p['input']*p['time']/tau if model=='integrator' else -tau*p['input']
        saturated = abs(candidate)>=p['rail']
        return dict(tau=tau,candidate=candidate,output=max(-p['rail'],min(p['rail'],candidate)),saturated=saturated,warning='The ideal output reaches a rail. This static clamp omits recovery, bandwidth and slew-rate effects.' if saturated else None)
    if model == 'diode_dc':
        current = max(0,(p['source']-p['drop'])/p['resistance'])
        return dict(current=current,output=current*p['resistance'],diodeVoltage=p['drop'] if current>0 else p['source'],conducting=current>0,power=current*p['drop'])
    if model == 'zener':
        candidate = p['source']*p['load']/(p['sourceR']+p['load'])
        regulated = candidate>=p['zener']
        out = p['zener'] if regulated else candidate
        source,load = (p['source']-out)/p['sourceR'],out/p['load']
        zener = max(0,source-load)
        return dict(output=out,sourceCurrent=source,loadCurrent=load,zenerCurrent=zener,power=out*zener,regulated=regulated,warning=None if regulated else 'The source cannot maintain the Zener voltage with this load. The Zener is off and the output follows a resistor divider.')
    if model in ('rect_half','rect_full'):
        full = model=='rect_full'
        peak = max(0,math.sqrt(2)*p['rms']-(2 if full else 1)*p['drop'])
        frequency = (2 if full else 1)*p['frequency']
        out = peak/(1+1/(2*frequency*p['capacitance']*p['load']))
        ripple = out/(frequency*p['capacitance']*p['load'])
        valid = peak>0 and ripple/peak<=.2
        return dict(valid=valid,peak=peak,rippleFrequency=frequency,output=out if valid else None,ripple=ripple if valid else None,current=out/p['load'] if valid else None,warning=None if valid else 'The small-ripple estimate is outside its supported range (ripple must be at most 20% of peak). Increase capacitance or load resistance. No filtered DC output is reported.')
    if model in ('rc_step','rl_step'):
        tau = p['resistance']*p['storage'] if model=='rc_step' else p['storage']/p['resistance']
        exponential = math.exp(-p['multiple'])
        return dict(tau=tau,time=p['multiple']*tau,value=p['final']+(p['initial']-p['final'])*exponential,pole=-1/tau,fraction=1-exponential)
    if model == 'laplace':
        return dict(transform=p['amplitude']/(p['s']+p['rate']),value=p['amplitude']*math.exp(-p['rate']*p['time']),pole=-p['rate'],initial=p['amplitude'],final=0)
    if model == 'rlc_step':
        omega = 1/math.sqrt(p['inductance']*p['capacitance'])
        alpha = p['resistance']/(2*p['inductance'])
        zeta,time = alpha/omega,p['multiple']/omega
        if abs(zeta-1)<1e-8:
            regime='Critical';value=p['voltage']*(1-math.exp(-alpha*time)*(1+alpha*time))
        elif zeta<1:
            regime='Underdamped';wd=math.sqrt(omega*omega-alpha*alpha)
            value=p['voltage']*(1-math.exp(-alpha*time)*(math.cos(wd*time)+alpha/wd*math.sin(wd*time)))
        else:
            regime='Overdamped';root=math.sqrt(alpha*alpha-omega*omega)
            r1,r2=-omega*omega/(alpha+root),-alpha-root
            value=p['voltage']*(1+(r2*math.exp(r1*time)-r1*math.exp(r2*time))/(r1-r2))
        return dict(omega0=omega,alpha=alpha,zeta=zeta,time=time,value=value,regime=regime)
    if model == 'ac_rlc':
        w = 2*math.pi*p['frequency']
        xl,xc = w*p['inductance'],1/(w*p['capacitance'])
        z = complex(p['resistance'],xl-xc)
        current = p['voltage']/abs(z)
        return dict(xl=xl,xc=xc,reactance=z.imag,impedance=abs(z),current=current,phase=-math.degrees(cmath.phase(z)),power=current*current*z.real,reactive=current*current*z.imag,apparent=p['voltage']*current,pf=z.real/abs(z),resonance=1/(2*math.pi*math.sqrt(p['inductance']*p['capacitance'])))
    if model == 'pf_correct':
        q = p['power']*math.tan(math.acos(p['pf']))
        return dict(reactive=q,capacitance=q/(2*math.pi*p['frequency']*p['voltage']**2),before=p['power']/(p['voltage']*p['pf']),after=p['power']/p['voltage'],apparentBefore=p['power']/p['pf'],apparentAfter=p['power'])
    if model in ('three_wye','three_delta'):
        phase = p['lineVoltage']/math.sqrt(3) if model=='three_wye' else p['lineVoltage']
        z = complex(p['resistance'],p['reactance'])
        current = phase/abs(z)
        line = current if model=='three_wye' else math.sqrt(3)*current
        angle = math.degrees(cmath.phase(z))
        return dict(phaseVoltage=phase,phaseCurrent=current,lineCurrent=line,power=3*current*current*z.real,reactive=3*current*current*z.imag,apparent=math.sqrt(3)*p['lineVoltage']*line,pf=z.real/abs(z),neutral=0,lineAngle=-angle,branchAngle=(30 if model=='three_delta' else 0)-angle)
    if model == 'bjt_dc':
        ib = max(0,(p['supply']-.7)/p['baseR'])
        candidate,ceiling = p['beta']*ib,max(0,(p['supply']-.2)/p['collectorR'])
        saturated = ib>0 and candidate>=ceiling
        ic = 0 if ib==0 else min(candidate,ceiling)
        vce = p['supply']-ic*p['collectorR']
        transition = not saturated and ib>0 and vce<.7
        mode = 'Cutoff' if ib==0 else 'Saturation approximation' if saturated else 'Transition: unsupported' if transition else 'Forward-active approximation'
        warning = 'The proposed operating point forward-biases the base-collector junction. The active approximation is not reported; use a more detailed device model.' if transition else 'Fixed VBE = 0.7 V and VCE(sat) = 0.2 V are rough teaching approximations, not a physical transistor model.' if saturated else None
        return dict(valid=not transition,baseCurrent=ib,current=None if transition else ic,vce=None if transition else vce,mode=mode,power=None if transition else vce*ic,warning=warning)
    if model in ('bjt_ce','bjt_follower'):
        gm=p['bias']/.025;rpi=p['beta']/gm
        input_r=rpi+(p['beta']+1)*p['emitterR']
        load=1/(1/p['collectorR']+1/p['load']) if model=='bjt_ce' else None
        gain=(p['beta']+1)*p['emitterR']/input_r if model=='bjt_follower' else -p['beta']*load/input_r
        vbe=p['signal']*rpi/input_r;valid=vbe<=.0025
        return dict(valid=valid,gm=gm,rpi=rpi,inputR=input_r,gain=gain,vbe=vbe,output=gain*p['signal'] if valid else None,warning=None if valid else 'The incremental base-emitter signal exceeds 2.5 mV (10% of the assumed 25 mV thermal voltage). Output amplitude is withheld outside this small-signal teaching limit.')
    if model == 'diode_exp':
        low,high=0,p['source']/p['resistance']
        for _ in range(80):
            middle=(low+high)/2
            required=middle*p['resistance']+p['ideality']*.025*math.log1p(middle/p['saturation'])
            if required>p['source']:high=middle
            else:low=middle
        current=(low+high)/2
        voltage=p['ideality']*.025*math.log1p(current/p['saturation'])
        return dict(current=current,diodeVoltage=voltage,dynamicR=p['ideality']*.025/(current+p['saturation']),residual=p['source']-current*p['resistance']-voltage)
    if model == 'rc_frequency':
        tau=p['resistance']*p['capacitance'];ratio=2*math.pi*p['frequency']*tau
        gain=1/math.hypot(1,ratio)
        return dict(tau=tau,cutoff=1/(2*math.pi*tau),gain=gain,gainDb=20*math.log10(gain),phase=-math.degrees(math.atan(ratio)),output=p['input']*gain)
    if model == 'amp_limits':
        cutoff=p['gbw']/p['gain'];ratio=p['frequency']/cutoff;gain=p['gain']/math.hypot(1,ratio)
        out=p['input']*gain;required=2*math.pi*p['frequency']*out;valid=out<p['rail'] and required<=p['slew']
        return dict(valid=valid,cutoff=cutoff,gain=gain,phase=-math.degrees(math.atan(ratio)),requiredSlew=required,output=out if valid else None,warning=None if valid else 'The small-signal sine response exceeds the output rail or slew-rate limit. A waveform amplitude is not predicted under clipping or slew limitation.')
    if model == 'ac_match':
        current=p['voltage']/abs(complex(p['sourceR']+p['loadR'],p['sourceX']+p['loadX']))
        return dict(current=current,power=current*current*p['loadR'],maxPower=p['voltage']**2/(4*p['sourceR']),matched=abs(p['sourceR']-p['loadR'])<1e-9 and abs(p['sourceX']+p['loadX'])<1e-9)
    if model == 'ac_nodal':
        w=2*math.pi*p['frequency'];yc=1j*w*p['capacitance'];yl=1/(1j*w*p['inductance'])
        a=1/p['r1']+1/p['r2']+yc;b=-yc;d=yc+yl;rhs=p['voltage']/p['r1'];det=a*d-b*b
        va=rhs*d/det;vb=-b*rhs/det;i1=(p['voltage']-va)/p['r1']
        return dict(va=abs(va),vaAngle=math.degrees(cmath.phase(va)),vb=abs(vb),vbAngle=math.degrees(cmath.phase(vb)),current=abs(i1),kclA=abs(a*va+b*vb-rhs),kclB=abs(b*va+d*vb),power=(p['voltage']*i1.conjugate()).real,dissipated=abs(i1)**2*p['r1']+abs(va)**2/p['r2'])
    if model == 'bjt_divider':
        vth=p['supply']*p['bottom']/(p['top']+p['bottom']);rth=1/(1/p['top']+1/p['bottom'])
        ib=max(0,(vth-.7)/(rth+(p['beta']+1)*p['emitterR']))
        ic=p['beta']*ib;vce=p['supply']-ic*p['collectorR']-(ic+ib)*p['emitterR'];mode='Cutoff' if ib==0 else 'Forward-active approximation'
        if ib>0 and vce<=.2:
            a,b,d=rth+p['emitterR'],p['emitterR'],p['collectorR']+p['emitterR'];det=a*d-b*b
            ib=((vth-.7)*d-b*(p['supply']-.2))/det;ic=(a*(p['supply']-.2)-b*(vth-.7))/det;vce=.2;mode='Saturation approximation'
        valid=ib>=0 and ic>=0 and (ib==0 or vce>=.7 or mode=='Saturation approximation')
        return dict(valid=valid,vth=vth,rth=rth,baseCurrent=ib,current=ic if valid else None,vce=vce if valid else None,emitterVoltage=(ic+ib)*p['emitterR'] if valid else None,mode=mode,warning=None if valid else 'This parameter set violates the assumed transistor region. A detailed device model is required.')
    if model == 'wien':
        tau=p['resistance']*p['capacitance'];alpha=(3-p['gain'])/2;t=p['multiple'];wd2=1-alpha*alpha
        if abs(wd2)<1e-10:response=math.exp(-alpha*t)*(1+alpha*t)
        elif wd2>0:
            wd=math.sqrt(wd2);response=math.exp(-alpha*t)*(math.cos(wd*t)+alpha/wd*math.sin(wd*t))
        else:
            root=math.sqrt(-wd2);r1,r2=-alpha+root,-alpha-root;response=(r2*math.exp(r1*t)-r1*math.exp(r2*t))/(r2-r1)
        return dict(frequency=1/(2*math.pi*tau),loopGain=p['gain']/3,poleReal=-alpha/tau,value=p['amplitude']*response,mode='Decaying' if p['gain']<3 else 'Marginal ideal oscillation' if p['gain']==3 else 'Growing / unstable',warning='Ideal linear Wien network with characteristic (sRC)² + (3−A)sRC + 1. No amplitude stabilization, output rails or nonlinear steady-state amplitude is modelled.')
    raise ValueError('Unknown simulation.')
