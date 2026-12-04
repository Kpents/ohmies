"""Independent bounded power-system calculations; complex phasors use Python complex."""
import cmath
import math


def pair(z):
    return [z.real, z.imag]


def flow(p, newton=False):
    z = complex(p['r'], p['x']); y = 1/z; g, b = y.real, y.imag
    v = complex(p['vs']); trace = []; warning = None
    def injection(v): return v*((v-p['vs'])/z).conjugate()
    for k in range(math.floor(p['iterations']+.5)):
        if newton:
            vm, t = abs(v), cmath.phase(v); c, s = math.cos(t), math.sin(t)
            pq = injection(v); dp, dq = -p['loadP']-pq.real, -p['loadQ']-pq.imag
            h = p['vs']*vm*(g*s-b*c); n = 2*g*vm-p['vs']*(g*c+b*s)
            m = -p['vs']*vm*(g*c+b*s); l = -2*b*vm-p['vs']*(g*s-b*c); det = h*l-n*m
            if abs(det)<1e-12:
                warning = 'Singular Jacobian; no update is reported.'; break
            dt, dv = (dp*l-n*dq)/det, (h*dq-m*dp)/det; nv = vm+dv
            if nv<.05 or nv>3 or abs(dt)>math.pi:
                warning = 'Newton step left the supported voltage/angle region; stop and inspect the operating point.'; break
            v = cmath.rect(nv,t+dt)
        else:
            if abs(v)<.05:
                warning = 'Voltage collapsed below the supported iteration region.'; break
            v = p['vs']-z*(complex(p['loadP'],p['loadQ'])/v).conjugate()
        if not (math.isfinite(v.real) and math.isfinite(v.imag)) or abs(v)>3:
            warning = 'Iteration diverged; no solved operating point is reported.'; break
        pq = injection(v); error = max(abs(-p['loadP']-pq.real),abs(-p['loadQ']-pq.imag)); trace.append([k+1,error])
        if error<1e-9: break
    pq = injection(v); error = max(abs(-p['loadP']-pq.real),abs(-p['loadQ']-pq.imag))
    current = (p['vs']-v)/z; slack = p['vs']*current.conjugate(); converged = not warning and error<1e-6
    return dict(voltage=None if warning else abs(v),angle=None if warning else math.degrees(cmath.phase(v)),mismatch=error,
                slackP=None if warning else slack.real,slackQ=None if warning else slack.imag,loss=None if warning else p['r']*abs(current)**2,
                iterations=len(trace),converged=converged,mode='Converged' if converged else 'Unsupported iterate' if warning else 'Provisional iterate',
                warning=warning or (None if converged else 'Mismatch remains above 1e-6 p.u.; increase iterations. This is not a solved power flow.'),trace=trace,pcalc=pq.real,qcalc=pq.imag)


def solve(model,p):
    if model=='ps_base':
        z=p['kv']**2/p['mva']; i=p['mva']/(math.sqrt(3)*p['kv'])
        return dict(zbase=z,ibase=i,vphase=p['kv']/math.sqrt(3),zpu=p['ohms']/z,current=i*p['loading'],power=p['mva']*p['loading'])
    if model=='ps_change':
        return dict(converted=p['oldpu']*p['newMVA']/p['oldMVA']*(p['oldKV']/p['newKV'])**2,ohms=p['oldpu']*p['oldKV']**2/p['oldMVA'],ratio=p['newKV']/p['oldKV'])
    if model=='ps_ybus':
        if p['closed'] not in (0,1):
            return dict(yii=None,yij=None,z22=None,z23=None,rowSum=None,residual=None,B=[],Z=[],mode='Unsupported switch value',warning='Line status must be 0 or 1.')
        b12,b13,b23,g=1/p['x12'],p['closed']/p['x13'],1/p['x23'],1/p['xg']
        B=[[b12+b13+g,-b12,-b13],[-b12,b12+b23,-b23],[-b13,-b23,b13+b23]]
        A=[r[:]+[int(i==j) for j in range(3)] for i,r in enumerate(B)]
        for k in range(3):
            pivot=A[k][k]
            if abs(pivot)<1e-12: raise ValueError('Unreferenced or singular network.')
            A[k]=[v/pivot for v in A[k]]
            for i in range(3):
                if i!=k:
                    factor=A[i][k]; A[i]=[v-factor*w for v,w in zip(A[i],A[k])]
        Z=[r[3:] for r in A]
        return dict(yii=-B[1][1],yij=b12,z22=Z[1][1],z23=Z[1][2],rowSum=-sum(B[1]),residual=max(abs(sum(B[i][k]*Z[k][j] for k in range(3))-int(i==j)) for i in range(3) for j in range(3)),B=B,Z=Z)
    if model=='ps_transfer':
        t=math.radians(p['angle']); e,v,x=p['vs'],p['vr'],p['x']; P=e*v*math.sin(t)/x
        return dict(pinj=P,qinj=(v*v-e*v*math.cos(t))/x,psend=-P,qsend=(e*e-e*v*math.cos(t))/x,pmax=e*v/x,j11=e*v*math.cos(t)/x,j12=e*math.sin(t)/x,j21=e*v*math.sin(t)/x,j22=(2*v-e*math.cos(t))/x)
    if model in ('ps_gauss','ps_newton'): return flow(p,model=='ps_newton')
    if model=='ps_pv':
        ratio=p['netP']*p['x']/(p['vs']*p['target'])
        if abs(ratio)>1: return dict(requiredQ=None,angle=None,feasible=False,mode='No low-angle PV solution',warning='Requested active transfer exceeds this lossless line’s transfer bound.')
        t=math.asin(ratio); q=(p['target']**2-p['vs']*p['target']*math.cos(t))/p['x']+p['loadQ']; feasible=abs(q)<=p['limit']
        return dict(requiredQ=q,angle=math.degrees(t),feasible=feasible,mode='PV target within Q limits' if feasible else 'PV target violates Q limit',warning=None if feasible else 'Clamp generator Q at its violated limit, convert this bus to PQ and re-solve. This target check does not report the resulting PQ voltage.')
    if model=='ps_droop':
        k1=p['rating1']/(p['droop1']*p['hz']); k2=p['rating2']/(p['droop2']*p['hz']); df=-p['step']/(k1+k2+p['damping']); p1,p2=-k1*df,-k2*df
        return dict(df=df,frequency=p['hz']+df,p1=p1,p2=p2,loadRelief=-p['damping']*df,residual=p1+p2-p['damping']*df-p['step'],warning='Response exceeds assumed half-loaded headroom; this unsaturated droop estimate is not feasible.' if abs(p1)>p['rating1']/2 or abs(p2)>p['rating2']/2 else None)
    if model=='ps_reserve':
        return dict(margin=100*(p['capacity']-p['peak'])/p['peak'],available=p['capacity']-p['outage'],headroom=p['capacity']-p['outage']-p['peak'],loadFactor=p['average']/p['peak'],warning='Average demand cannot exceed the declared peak for the same period.' if p['average']>p['peak'] else 'Outage exceeds installed capacity.' if p['outage']>p['capacity'] else None)
    if model=='ps_machine':
        t=math.radians(p['angle']); e,v,x=p['e'],p['v'],p['x']
        return dict(power=e*v*math.sin(t)/x,vars=(e*v*math.cos(t)-v*v)/x,pmax=e*v/x)
    if model=='ps_dispatch':
        low,high=max(0,p['demand']-p['max2']),min(p['max1'],p['demand'])
        if low>high: return dict(p1=None,p2=None,cost=None,**{'lambda':None},balance=None,mode='Infeasible demand',warning='Demand exceeds combined capacity. No feasible dispatch is reported.')
        u=(p['b2']-p['b1']+2*p['c2']*p['demand'])/(2*(p['c1']+p['c2'])); p1=max(low,min(high,u)); p2=p['demand']-p1
        ic1=p['b1']+2*p['c1']*p1; ic2=p['b2']+2*p['c2']*p2
        return dict(p1=p1,p2=p2,cost=p['b1']*p1+p['c1']*p1*p1+p['b2']*p2+p['c2']*p2*p2,**{'lambda':ic1 if 1e-9<p1<p['max1']-1e-9 else ic2 if 1e-9<p2<p['max2']-1e-9 else None},balance=p1+p2-p['demand'],ic1=ic1,ic2=ic2,mode='Interior optimum' if abs(p1-u)<1e-8 else 'Capacity-limited optimum',warning=None)
    if model=='ps_losses':
        loss=p['b']*p['p1']**2; d=2*p['b']*p['p1']
        return dict(loss=loss,delivered=p['p1']+p['p2']-loss,derivative=d,penalty=1/(1-d) if d<1 else None,adjusted=p['incremental']/(1-d) if d<1 else None,warning='Incremental loss is at least one; the positive penalty-factor model is unsupported.' if d>=1 else None)
    if model=='ps_fault':
        i=p['e']/complex(p['r']+p['rf'],p['x']); ipu=abs(i)
        return dict(ipu=ipu,ika=ipu*p['mva']/(math.sqrt(3)*p['kv']),scc=p['mva']*ipu,angle=math.degrees(cmath.phase(i)))
    a=cmath.rect(1,2*math.pi/3); a2=a*a
    if model=='ps_sequence':
        phases=[cmath.rect(p[m],math.radians(p[t])) for m,t in [('ia','aa'),('ib','ab'),('ic','ac')]]
        i0=sum(phases)/3; i1=(phases[0]+a*phases[1]+a2*phases[2])/3; i2=(phases[0]+a2*phases[1]+a*phases[2])/3
        restored=[i0+i1+i2,i0+a2*i1+a*i2,i0+a*i1+a2*i2]
        return dict(zero=abs(i0),positive=abs(i1),negative=abs(i2),neutral=3*abs(i0),residual=max(abs(v-w) for v,w in zip(restored,phases)),components=[pair(z) for z in [i0,i1,i2]])
    if model in ('ps_slg','ps_ll','ps_dlg'):
        z1,z2,z0=1j*p['x1'],1j*p['x2'],1j*(p['x0']+3*p['xn']); zg=z0+3*p['rf']; i0=0j
        if model=='ps_slg': i1=p['e']/(z1+z2+zg); i0=i2=i1
        elif model=='ps_ll': i1=p['e']/(z1+z2+p['rf']); i2=-i1
        else: i1=p['e']/(z1+z2*zg/(z2+zg)); i2=-i1*zg/(z2+zg); i0=-i1*z2/(z2+zg)
        currents=[i0+i1+i2,i0+a2*i1+a*i2,i0+a*i1+a2*i2]; v0,v1,v2=-z0*i0,p['e']-z1*i1,-z2*i2
        volts=[v0+v1+v2,v0+a2*v1+a*v2,v0+a*v1+a2*v2]
        return dict(ia=abs(currents[0]),ib=abs(currents[1]),ic=abs(currents[2]),neutral=3*abs(i0),i0=abs(i0),i1=abs(i1),i2=abs(i2),va=abs(volts[0]),vb=abs(volts[1]),vc=abs(volts[2]),currents=[pair(z) for z in currents],volts=[pair(z) for z in volts])
    if model=='ps_decay':
        if p['sub']>p['trans'] or p['trans']>p['sync'] or p['ts']>p['tt']: return dict(current=None,initial=None,final=None,warning='Require Xsub ≤ Xtrans ≤ Xsync and Tsub ≤ Ttrans for this illustrative envelope.')
        return dict(current=p['e']*(1/p['sync']+(1/p['trans']-1/p['sync'])*math.exp(-p['time']/p['tt'])+(1/p['sub']-1/p['trans'])*math.exp(-p['time']/p['ts'])),initial=p['e']/p['sub'],final=p['e']/p['sync'],warning=None)
    if model=='ps_relay':
        secondary=p['primary']*p['secondaryRating']/p['primaryRating']; pickup=p['secondaryRating']*p['plug']; multiple=secondary/pickup; time=.14*p['tms']/(multiple**.02-1) if multiple>1 else None
        return dict(secondary=secondary,pickup=pickup,multiple=multiple,primaryPickup=p['primaryRating']*p['plug'],time=time,clear=None if time is None else time+p['breaker'],backup=None if time is None else time+p['breaker']+p['margin'],burden=secondary*secondary*p['burden'],mode='Above pickup' if multiple>1 else 'Restrained',warning='No inverse-time trip at or below pickup.' if multiple<=1 else None)
    raise ValueError('Unknown power-system model.')
