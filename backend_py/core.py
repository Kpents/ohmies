"""Bounded tutoring context, deterministic engineering and private configuration."""
import json
import math
from pathlib import Path
from urllib.parse import urlsplit
from .circuits import solve as solve_circuit
from .power import solve as solve_power

CONTENT = json.loads(Path(__file__).with_name('content.json').read_text(encoding='utf-8'))


def solve(model, p):
    if model.startswith('ps_'):
        return solve_power(model,p)
    if model not in ('ohm','nodal','buck','calculus','linear','capacitor','programming'):
        return solve_circuit(model,p)
    if model == 'programming':
        temperature = p['signal']*20
        return dict(temperature=temperature,alarm=temperature>=p['limit'],margin=temperature-p['limit'],thresholdVoltage=p['limit']/20)
    if model == 'calculus':
        rate, time, interval = (p[k] for k in ('rate','time','interval'))
        return dict(charge=rate*time*time,current=2*rate*time,average=2*rate*time+rate*interval,gap=rate*interval)
    if model == 'linear':
        total, difference = p['sum'], p['difference']
        x, y = (total+difference)/2, (total-difference)/2
        return dict(x=x,y=y,residualSum=x+y-total,residualDifference=x-y-difference,determinant=-2)
    if model == 'capacitor':
        return dict(charge=p['capacitance']*p['voltage'],energy=.5*p['capacitance']*p['voltage']*p['voltage'])
    if model == 'ohm':
        current = p['voltage'] / p['resistance']
        return dict(current=current, power=p['voltage'] * current, conductance=1 / p['resistance'])
    if model == 'nodal':
        v, r1, r2, r3, r4 = (p[k] for k in ('voltage', 'r1', 'r2', 'r3', 'r4'))
        a, b, d, j = 1/r1+1/r2+1/r3, -1/r3, 1/r3+1/r4, v/r1
        det = a*d-b*b
        va, vb = j*d/det, -b*j/det
        i1, i2, i3, i4 = (v-va)/r1, va/r2, (va-vb)/r3, vb/r4
        return dict(va=va, vb=vb, i1=i1, i2=i2, i3=i3, i4=i4, kclA=i1-i2-i3,
                    kclB=i3-i4, kvl=v-i1*r1-i2*r2, powerSource=v*i1,
                    powerResistors=i1*i1*r1+i2*i2*r2+i3*i3*r3+i4*i4*r4,
                    matrix=[[a,b],[b,d]], rhs=[j,0])
    if model != 'buck':
        raise ValueError('Unknown simulation.')
    vin, duty, frequency, inductance, load = (p[k] for k in ('vin','duty','frequency','inductance','load'))
    candidate = vin*duty
    mean = candidate/load
    ripple = (vin-candidate)*duty/(inductance*frequency)
    minimum = mean-ripple/2
    ccm = minimum > 1e-10
    return dict(mode='CCM' if ccm else 'DCM / boundary', ccm=ccm,
                output=candidate if ccm else None, current=mean if ccm else None,
                ripple=ripple if ccm else None, minimum=minimum if ccm else None,
                maximum=mean+ripple/2 if ccm else None,
                criticalInductance=(1-duty)*load/(2*frequency), period=1/frequency,
                candidateVoltage=candidate, warning=None if ccm else
                'The CCM estimate reaches zero current. This model does not solve discontinuous conduction. Increase inductance or switching frequency, or reduce load resistance.')


def bounded(value, length):
    return str(value if value is not None else '')[:length]


def validate_chat(body):
    if not isinstance(body, dict) or not isinstance(body.get('message'), str) or not 1 <= len(body['message'].strip()) <= 4000:
        raise ValueError('A question of 1–4000 characters is required.')
    s = body.get('context') or {}
    if not isinstance(s, dict):
        raise ValueError('Invalid learning context.')
    def texts(key, count, length):
        return [bounded(v, length) for v in (s.get(key) if isinstance(s.get(key), list) else [])[-count:]]
    context = dict(partner=s.get('partner') if s.get('partner') in CONTENT['teachingVoices'] else 'nova',
                   mode=s.get('mode') if s.get('mode') in CONTENT['modeInstructions'] else 'Explain',
                   year=s.get('year') if type(s.get('year')) is int and s['year'] in (1,2,3,4) else 1,
                   pace=bounded(s.get('pace') or 'Steady',40), course=bounded(s.get('course'),180),
                   objectives=bounded(s.get('objectives'),600), memories=texts('memories',6,500),
                   mastery=texts('mastery',3,200), documents=[])
    for d in (s.get('documents') if isinstance(s.get('documents'),list) else [])[:3]:
        if not isinstance(d,dict):
            raise ValueError('Invalid document excerpt.')
        page = d.get('page',1)
        page = page if type(page) is int and 1 <= page <= 100000 else 1
        context['documents'].append(dict(name=bounded(d.get('name') or 'Uploaded text',150),page=page,text=bounded(d.get('text'),1500)))
    item = s.get('lesson')
    if isinstance(item,dict) and isinstance(item.get('id'),str) and item['id'] in CONTENT['lessons'] and type(item.get('step')) is int and 0 <= item['step'] < 7:
        context['lesson'] = {**CONTENT['lessons'][item['id']], 'step':item['step'], 'stage':CONTENT['learningSteps'][item['step']]}
    if s.get('simulation') is not None:
        sim = s['simulation']
        if not isinstance(sim,dict) or not isinstance(sim.get('id'),str) or sim['id'] not in CONTENT['simulations']:
            raise ValueError('Unknown simulation.')
        definition = CONTENT['simulations'][sim['id']]
        params = sim.get('parameters')
        if not isinstance(params,dict):
            raise ValueError('Simulation parameters are required.')
        parameters = {}
        for key, _, _, minimum, maximum, *_ in definition['inputs']:
            value = params.get(key)
            if type(value) not in (int,float) or not math.isfinite(value) or not minimum <= value <= maximum:
                raise ValueError('Simulation parameters are outside supported bounds.')
            parameters[key] = value
        context['simulation'] = dict(id=sim['id'],parameters=parameters,results=solve(sim['id'],parameters),assumptions=definition['assumptions'])
    history = body.get('history') if isinstance(body.get('history'),list) else []
    history = [dict(role=m['role'],content=m['content'][:3000]) for m in history[-8:] if isinstance(m,dict) and m.get('role') in ('user','assistant') and isinstance(m.get('content'),str)]
    return dict(message=body['message'].strip(),context=context,history=history)


def validate_response(value):
    if not isinstance(value,dict) or not isinstance(value.get('dialogue'),str) or not value['dialogue'].strip() or len(value['dialogue']) > 12000:
        raise ValueError('The tutor returned an invalid response. Please retry.')
    result = dict(dialogue=value['dialogue'], explanation=value.get('explanation','')[:18000] if isinstance(value.get('explanation'),str) else '',
                  animation=value.get('animation') if value.get('animation') in CONTENT['animationStates'] else 'speaking')
    for field, limit in [('equation',1500),('followUp',700),('memoryProposal',500)]:
        result[field] = value[field][:limit] if isinstance(value.get(field),str) else None
    diagram = value.get('diagram')
    result['diagram'] = None
    if isinstance(diagram,dict) and diagram.get('type') in ('series','divider'):
        result['diagram'] = dict(type=diagram['type'],labels=[bounded(v,50) for v in (diagram.get('labels') if isinstance(diagram.get('labels'),list) else [])[:5]])
    return result


def secure_url(value):
    try:
        url = urlsplit(value or '')
        return url.scheme == 'https' and bool(url.netloc) and not any((url.username,url.password,url.query,url.fragment))
    except (TypeError,ValueError):
        return False


def deployment_report(env):
    live = bool(env.get('AI_API_KEY') or env.get('AI_MODEL'))
    checks = dict(provider=bool(env.get('AI_API_KEY') and env.get('AI_MODEL')),
                  provider_url=secure_url(env.get('AI_BASE_URL','https://api.openai.com/v1')),
                  session=len(env.get('SESSION_SECRET','')) >= 32 and not any(s in env.get('SESSION_SECRET','').lower() for s in ('replace-with','example','changeme')),
                  authentication=env.get('REQUIRE_AUTH') == 'true' and secure_url(env.get('SUPABASE_URL')) and bool(env.get('SUPABASE_ANON_KEY')),
                  origins=bool(env.get('ALLOWED_ORIGINS')) and all(secure_url(v.strip()) and urlsplit(v.strip()).path == '' for v in env.get('ALLOWED_ORIGINS','').split(',')),
                  storage=(env.get('STORE_BACKEND') == 'supabase' and env.get('REQUIRE_AUTH') == 'true' and secure_url(env.get('SUPABASE_URL')) and bool(env.get('SUPABASE_ANON_KEY')) and env.get('AI_DAILY_LIMIT','10') == '10') or (env.get('STORE_BACKEND','sqlite') == 'sqlite' and (env.get('DATA_DIRECTORY','').startswith('/') or Path(env.get('DATA_DIRECTORY','')).is_absolute())))
    return dict(mode='live-ai-requested' if live else 'local-guide',ready=not live or all(checks.values()),checks=checks)


def assert_production(env):
    report = deployment_report(env)
    if env.get('NODE_ENV') == 'production' and not report['ready']:
        raise ValueError('Production configuration incomplete: '+', '.join(k for k,v in report['checks'].items() if not v)+'. No secret values were printed.')
