"""Opt-in provider quota check using only synthetic student examples."""
import asyncio
import json
import os
from pathlib import Path
import httpx
from dotenv import load_dotenv
from .core import CONTENT, validate_chat
from .provider import generate_events


async def run_checks(env,client):
    if not env.get('AI_API_KEY') or not env.get('AI_MODEL'):
        raise ValueError('Provider credentials are not configured.')
    records=[]
    modes=['Lab partner','Explain','Guide me','Check my work','Challenge me']
    questions=['Help me predict what happens if resistance doubles.','Use a visual analogy and state its limits.','Give me the next hint, not the assessment answer.','I calculated 6 V / 3 ohms as 18 A. Find my first error.','Pose one manageable challenge and wait for my attempt.']
    for i,partner in enumerate(CONTENT['teachingVoices']):
        data=validate_chat({'message':questions[i],'context':{'partner':partner,'mode':modes[i],'lesson':{'id':'ohm','step':5 if i==2 else 3},'simulation':{'id':'ohm','parameters':{'voltage':6,'resistance':3}}}})
        try:
            result=None
            async for event in generate_events(client,{**env,'AI_MAX_OUTPUT_TOKENS':'1200'},**data):
                if event['type']=='result':result=event['value']
            if result is None:raise ValueError()
            records.append(dict(partner=partner,status='structured-response-received',result=result))
        except Exception:
            records.append(dict(partner=partner,status='failed'));break
    return dict(passed=len(records)==5 and all(r['status']=='structured-response-received' for r in records),humanReviewRequired=True,results=records)


async def main():
    load_dotenv()
    print('Live verification: up to five provider requests using your configured account quota, each capped at 1200 output tokens. Synthetic examples only.')
    try:
        async with httpx.AsyncClient(timeout=45,follow_redirects=False) as client:
            report=await run_checks(dict(os.environ),client)
        Path('outputs').mkdir(exist_ok=True)
        Path('outputs/tutor-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
        for record in report['results']:print(record['partner']+': '+record['status'])
        print('Review outputs/tutor-review.json for correctness, voice, hint restraint and fabricated memories. Structural success is not a teaching-quality score.')
        return 0 if report['passed'] else 1
    except Exception:
        print('Live verification could not start. Check server-side provider settings. No secret values printed.')
        return 1

if __name__=='__main__':raise SystemExit(asyncio.run(main()))
