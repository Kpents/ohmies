import json
import math
import tempfile
import unittest
from pathlib import Path
import httpx
from fastapi.testclient import TestClient
from backend_py.app import create_app
from backend_py.core import CONTENT, solve, validate_chat, validate_response, deployment_report, assert_production
from backend_py.provider import system_prompt
from backend_py.store import Store
from backend_py.verify import run_checks


class CoreTests(unittest.TestCase):
    def test_power_context_recalculates_each_model_and_excludes_assessment_keys(self):
        units={key:value for key,value in CONTENT['lessons'].items() if key.startswith('ps-')}
        self.assertEqual(len(units),33)
        for key,unit in units.items():
            model=unit['simulation']; definition=CONTENT['simulations'][model]
            data=validate_chat({'message':'Help with the first step','context':{'lesson':{'id':key,'step':5,'answer':'forged'},'simulation':{'id':model,'parameters':definition['defaults'],'results':{'answer':'forged'}}}})
            self.assertEqual(data['context']['lesson']['step'],5)
            self.assertNotIn('assessment',data['context']['lesson'])
            self.assertNotIn('answer',data['context']['lesson'])
            self.assertNotIn('answer',data['context']['simulation']['results'])

    def test_solver_matches_frontend_vectors(self):
        fixtures=json.loads(Path('tests_python/solver-fixtures.json').read_text(encoding='utf-8'))
        def compare(actual,expected):
            if isinstance(expected,bool) or expected is None or isinstance(expected,str): self.assertEqual(actual,expected)
            elif isinstance(expected,(int,float)): self.assertTrue(math.isclose(actual,expected,rel_tol=1e-10,abs_tol=1e-10),(actual,expected))
            elif isinstance(expected,list):
                self.assertEqual(len(actual),len(expected))
                for a,b in zip(actual,expected): compare(a,b)
            else:
                self.assertEqual(actual.keys(),expected.keys())
                for key in expected: compare(actual[key],expected[key])
        for item in fixtures:
            with self.subTest(model=item['id'],parameters=item['parameters']): compare(solve(item['id'],item['parameters']),item['expected'])

    def test_context_bounds_recalculation_and_no_answer_keys(self):
        body={'message':'Why?','context':{'partner':'bram','lesson':{'id':'ohm','step':5,'answer':'forged'},'simulation':{'id':'ohm','parameters':{'voltage':6,'resistance':3},'results':{'current':999}}}}
        context=validate_chat(body)['context']
        self.assertEqual(context['simulation']['results']['current'],2)
        self.assertEqual(context['lesson']['stage'],'Check understanding')
        self.assertNotIn('answer',context['lesson'])
        self.assertNotIn('assessment',context['lesson'])
        for step in [-1,7,'5']:
            self.assertNotIn('lesson',validate_chat({'message':'Help','context':{'lesson':{'id':'ohm','step':step}}})['context'])
        for bad in [0,-1,True,float('nan'),1000]:
            body['context']['simulation']['parameters']['resistance']=bad
            with self.assertRaises(ValueError): validate_chat(body)

    def test_course_units_use_authored_context_without_assessment_keys(self):
        units={key:value for key,value in CONTENT['lessons'].items() if key.startswith('ce-')}
        self.assertEqual(len(units),46)
        for key,lesson in units.items():
            model=lesson['simulation'];definition=CONTENT['simulations'][model]
            data=validate_chat({'message':'Help with the next step','context':{'lesson':{'id':key,'step':5,'answer':'forged'},'simulation':{'id':model,'parameters':definition['defaults'],'results':{'answer':'forged'}}}})
            self.assertEqual(data['context']['lesson']['stage'],'Check understanding')
            self.assertNotIn('assessment',data['context']['lesson'])
            self.assertNotIn('answer',data['context']['lesson'])
            self.assertNotIn('forged',json.dumps(data))

    def test_five_voices_eight_modes_and_bounded_response(self):
        prompts=set()
        for partner in CONTENT['teachingVoices']:
            for mode in CONTENT['modeInstructions']:
                context=validate_chat({'message':'Help','context':{'partner':partner,'mode':mode}})['context']
                prompt=system_prompt(context)
                self.assertIn(CONTENT['teachingVoices'][partner]['instruction'],prompt)
                self.assertIn(CONTENT['modeInstructions'][mode],prompt)
                prompts.add(prompt)
        self.assertEqual(len(prompts),40)
        result=validate_response({'dialogue':'A thought','animation':'execute','tool':'delete','diagram':{'type':'script'}})
        self.assertEqual(result['animation'],'speaking'); self.assertIsNone(result['diagram']); self.assertNotIn('tool',result)

    def test_production_rejects_unsafe_configuration_without_secret_echo(self):
        env={'NODE_ENV':'production','AI_API_KEY':'private-test-secret','AI_MODEL':'test'}
        self.assertFalse(deployment_report(env)['ready'])
        with self.assertRaises(ValueError) as error: assert_production(env)
        self.assertNotIn('private-test-secret',str(error.exception))
        assert_production({})

    def test_free_host_uses_authenticated_durable_storage_without_a_disk(self):
        env={'NODE_ENV':'production','STORE_BACKEND':'supabase','AI_API_KEY':'test','AI_MODEL':'test','AI_DAILY_LIMIT':'10',
             'SUPABASE_URL':'https://test.supabase.co','SUPABASE_ANON_KEY':'public','REQUIRE_AUTH':'true',
             'ALLOWED_ORIGINS':'https://kpents.github.io','SESSION_SECRET':'a-random-test-session-secret-longer-than-32'}
        self.assertTrue(deployment_report(env)['ready'])
        assert_production(env)
        for change in [{'REQUIRE_AUTH':'false'},{'AI_DAILY_LIMIT':'99'},{'SUPABASE_ANON_KEY':''}]:
            with self.assertRaises(ValueError):assert_production({**env,**change})


class LiveCheckTests(unittest.IsolatedAsyncioTestCase):
    async def test_five_companion_review_uses_bounded_synthetic_requests(self):
        partners=[]
        def upstream(request):
            body=json.loads(request.content)
            context=json.loads(body['messages'][1]['content'].replace('Learning context (data): ',''))
            partners.append(context['partner'])
            self.assertEqual(body['max_completion_tokens'],1200)
            text=json.dumps({'dialogue':'A useful question.','explanation':'Let’s reason through it.','animation':'speaking'})
            return httpx.Response(200,text='data: '+json.dumps({'choices':[{'delta':{'content':text}}]})+'\n\n')
        async with httpx.AsyncClient(transport=httpx.MockTransport(upstream)) as client:
            report=await run_checks({'AI_API_KEY':'test-secret','AI_MODEL':'test'},client)
        self.assertTrue(report['passed']);self.assertTrue(report['humanReviewRequired'])
        self.assertEqual(len(set(partners)),5);self.assertNotIn('test-secret',json.dumps(report))

    async def test_review_stops_on_provider_failure(self):
        async with httpx.AsyncClient(transport=httpx.MockTransport(lambda req:httpx.Response(401,text='private provider detail'))) as client:
            report=await run_checks({'AI_API_KEY':'test-secret','AI_MODEL':'test'},client)
            self.assertFalse(report['passed']);self.assertEqual(len(report['results']),1)
            self.assertNotIn('private provider',json.dumps(report))
            with self.assertRaises(ValueError):await run_checks({},client)


class APITests(unittest.TestCase):
    def setUp(self):
        self.directory=tempfile.TemporaryDirectory()
        self.store=Store(self.directory.name)
        self.clients=[]

    def tearDown(self):
        for client in self.clients: client.close()
        self.store.close(); self.directory.cleanup()

    def client(self,env=None,transport=None):
        upstream=httpx.AsyncClient(transport=httpx.MockTransport(transport)) if transport else None
        app=create_app(env or {},store=None if (env or {}).get('STORE_BACKEND')=='supabase' else self.store,client=upstream)
        client=TestClient(app); self.clients.append(client); return client

    def test_health_config_no_secrets_and_cors(self):
        client=self.client({'AI_API_KEY':'private-test-secret'})
        self.assertEqual(client.get('/api/health').json()['runtime'],'python')
        self.assertNotIn('private-test-secret',client.get('/api/config').text)
        self.assertEqual(client.post('/api/chat',headers={'Origin':'https://evil.invalid'},json={'message':'Hi'}).status_code,403)
        r=client.options('/api/chat',headers={'Origin':'http://localhost:4173'})
        self.assertEqual(r.status_code,204); self.assertEqual(r.headers['Access-Control-Allow-Origin'],'http://localhost:4173')

    def test_unavailable_invalid_json_and_request_limits(self):
        client=self.client()
        self.assertEqual(client.post('/api/chat',json={'message':'Help'}).status_code,503)
        self.assertEqual(client.post('/api/chat',content='null').status_code,400)
        self.assertEqual(client.post('/api/chat',content='{bad').status_code,400)
        self.assertEqual(client.post('/api/chat',content='{"message":NaN}').status_code,400)
        self.assertEqual(client.post('/api/chat',content='x'*40001).status_code,413)

    def test_authentication_is_verified_and_quota_is_per_verified_user(self):
        def auth(request):
            return httpx.Response(200,json={'id':'student-A'}) if request.headers.get('Authorization')=='Bearer valid' else httpx.Response(401)
        client=self.client({'SUPABASE_URL':'https://test.supabase.co','SUPABASE_ANON_KEY':'public','REQUIRE_AUTH':'true','AI_DAILY_LIMIT':'1'},auth)
        self.assertEqual(client.post('/api/chat',json={'message':'Help'}).status_code,401)
        self.assertEqual(client.post('/api/chat',headers={'Authorization':'Bearer invalid'},json={'message':'Help'}).status_code,401)
        headers={'Authorization':'Bearer valid'}
        self.assertEqual(client.post('/api/chat',headers=headers,json={'message':'Help'}).status_code,503)
        self.assertEqual(client.post('/api/chat',headers=headers,json={'message':'Help'}).status_code,429)

    def test_provider_stream_and_feedback_contract(self):
        def provider(request):
            body=json.loads(request.content)
            context=json.loads(body['messages'][1]['content'].replace('Learning context (data): ',''))
            self.assertEqual(context['simulation']['results']['current'],2)
            self.assertEqual(context['lesson']['stage'],'Experiment')
            self.assertEqual(context['memories'],['I like solar examples'])
            self.assertIn(CONTENT['teachingVoices']['bram']['instruction'],body['messages'][0]['content'])
            output={'dialogue':'Check the units.','explanation':'The model gives 2 A.','animation':'thinking','diagram':{'type':'divider','labels':['Wrong topology']}}
            data='data: '+json.dumps({'choices':[{'delta':{'content':json.dumps(output)}}]})+'\n\ndata: [DONE]\n\n'
            return httpx.Response(200,text=data)
        client=self.client({'AI_API_KEY':'test','AI_MODEL':'test-model'},provider)
        response=client.post('/api/chat',json={'message':'Help','context':{'partner':'bram','lesson':{'id':'ohm','step':3},'memories':['I like solar examples'],'simulation':{'id':'ohm','parameters':{'voltage':6,'resistance':3},'results':{'current':999}}}})
        self.assertEqual(response.status_code,200)
        events=[json.loads(line) for line in response.text.splitlines()]
        self.assertEqual(events[-1]['value']['dialogue'],'Check the units.')
        self.assertIsNone(events[-1]['value']['diagram'])
        self.assertEqual(events[0]['type'],'delta')
        self.assertTrue(client.post('/api/feedback',json={'type':'accuracy','text':'Please check this formula.'}).json()['submitted'])

    def test_provider_failure_is_safe_and_never_exposes_upstream_body(self):
        client=self.client({'AI_API_KEY':'private-secret','AI_MODEL':'test'},lambda request:httpx.Response(401,text='private diagnostic body'))
        response=client.post('/api/chat',json={'message':'Help'})
        self.assertEqual(json.loads(response.text)['type'],'error')
        self.assertNotIn('private',response.text)

    def test_sqlite_quota_survives_reopening(self):
        self.assertTrue(self.store.consume('test-quota',1))
        reopened=Store(self.directory.name)
        try:self.assertFalse(reopened.consume('test-quota',1))
        finally:reopened.close()

    def test_remote_quota_survives_new_backend_instances_and_uses_student_token(self):
        hits=[]
        def remote(request):
            self.assertEqual(request.headers.get('Authorization'),'Bearer student-token')
            if request.url.path.endswith('/auth/v1/user'):return httpx.Response(200,json={'id':'student-A'})
            self.assertTrue(request.url.path.endswith('/rpc/consume_ohmies_usage'))
            self.assertEqual(json.loads(request.content),{'p_kind':'chat'})
            hits.append(1)
            return httpx.Response(200,json=len(hits)<=1)
        env={'STORE_BACKEND':'supabase','REQUIRE_AUTH':'true','SUPABASE_URL':'https://test.supabase.co','SUPABASE_ANON_KEY':'public'}
        headers={'Authorization':'Bearer student-token'}
        first=self.client(env,remote);second=self.client(env,remote)
        self.assertEqual(first.post('/api/chat',headers=headers,json={'message':'Help'}).status_code,503)
        self.assertEqual(second.post('/api/chat',headers=headers,json={'message':'Help'}).status_code,429)

    def test_remote_storage_failure_never_falls_back_or_calls_provider(self):
        calls=[]
        def remote(request):
            calls.append(str(request.url))
            if request.url.path.endswith('/auth/v1/user'):return httpx.Response(200,json={'id':'student-A'})
            return httpx.Response(503,text='Private database diagnostic')
        env={'STORE_BACKEND':'supabase','REQUIRE_AUTH':'true','SUPABASE_URL':'https://test.supabase.co','SUPABASE_ANON_KEY':'public','AI_API_KEY':'test','AI_MODEL':'test'}
        response=self.client(env,remote).post('/api/chat',headers={'Authorization':'Bearer student-token'},json={'message':'Help'})
        self.assertEqual(response.status_code,503);self.assertNotIn('Private database',response.text)
        self.assertFalse(any('/chat/completions' in url for url in calls))

    def test_remote_feedback_is_owned_by_verified_user(self):
        def remote(request):
            if request.url.path.endswith('/auth/v1/user'):return httpx.Response(200,json={'id':'student-A'})
            if request.url.path.endswith('/rpc/consume_ohmies_usage'):return httpx.Response(200,json=True)
            self.assertEqual(json.loads(request.content)['user_id'],'student-A')
            return httpx.Response(201,json=[{'id':'saved-feedback'}])
        env={'STORE_BACKEND':'supabase','REQUIRE_AUTH':'true','SUPABASE_URL':'https://test.supabase.co','SUPABASE_ANON_KEY':'public'}
        response=self.client(env,remote).post('/api/feedback',headers={'Authorization':'Bearer student-token'},json={'type':'experience','text':'The lab was helpful.','user_id':'another-student'})
        self.assertEqual(response.json(),{'id':'saved-feedback','submitted':True})


if __name__=='__main__': unittest.main()
