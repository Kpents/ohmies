"""FastAPI endpoint contract compatible with the existing Ohmies frontend."""
import hashlib
import hmac
import json
import os
import secrets
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles

from .core import assert_production, validate_chat
from .provider import generate_events
from .store import Store
from .remote_store import SupabaseStore


def create_app(env=None, store=None, client=None):
    env = dict(os.environ if env is None else env)
    assert_production(env)
    owned_store = store is None
    owned_client = client is None
    client = client or httpx.AsyncClient(timeout=45,follow_redirects=False)
    remote = env.get('STORE_BACKEND') == 'supabase'
    store = store or (SupabaseStore(client,env) if remote else Store(env.get('DATA_DIRECTORY','data')))
    secret = env.get('SESSION_SECRET') or secrets.token_hex(32)

    @asynccontextmanager
    async def lifespan(app):
        yield
        if owned_client:
            await client.aclose()
        if owned_store:
            store.close()

    app = FastAPI(lifespan=lifespan,docs_url=None,redoc_url=None,openapi_url=None)

    @app.exception_handler(ValueError)
    async def storage_value_error(request,error):
        return JSONResponse({'error':'Usage or feedback storage is temporarily unavailable. Your local work is safe.'},503)

    @app.exception_handler(httpx.HTTPError)
    async def storage_network_error(request,error):
        return JSONResponse({'error':'Usage or feedback storage is temporarily unavailable. Your local work is safe.'},503)

    @app.middleware('http')
    async def headers_and_origins(request, call_next):
        origin = request.headers.get('origin')
        allowed = [s.strip() for s in env.get('ALLOWED_ORIGINS','http://localhost:4173').split(',')]
        same = str(request.base_url).rstrip('/')
        if request.url.path.startswith('/api/') and origin and origin not in allowed and origin != same:
            response = JSONResponse({'error':'This origin is not allowed.'},403)
        elif request.method == 'OPTIONS' and request.url.path.startswith('/api/'):
            response = Response(status_code=204)
            response.headers.update({'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Authorization'})
        else:
            response = await call_next(request)
        if origin and (origin in allowed or origin == same):
            response.headers.update({'Access-Control-Allow-Origin':origin,'Vary':'Origin'})
        response.headers.update({'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), geolocation=()','Cache-Control':'no-store'})
        return response

    @app.get('/api/health')
    async def health():
        return dict(status='ok',service='ohmies',runtime='python',mode='provider-configured' if env.get('AI_API_KEY') and env.get('AI_MODEL') else 'local-guide')

    @app.get('/api/config')
    async def config():
        return dict(aiConfigured=bool(env.get('AI_API_KEY') and env.get('AI_MODEL')),provider=env.get('AI_PROVIDER','OpenAI-compatible'),
                    model=env.get('AI_MODEL') or None,authConfigured=bool(env.get('SUPABASE_URL') and env.get('SUPABASE_ANON_KEY')),
                    supabaseUrl=env.get('SUPABASE_URL') or None,supabaseAnonKey=env.get('SUPABASE_ANON_KEY') or None,
                    requireAuth=env.get('REQUIRE_AUTH') == 'true',dailyLimit=int(env.get('AI_DAILY_LIMIT','30')))

    async def body_and_principal(request):
        raw = bytearray()
        async for chunk in request.stream():
            raw.extend(chunk)
            if len(raw) > 40000:
                return None,None,JSONResponse({'error':'Request too large.'},413)
        try:
            body = json.loads(raw,parse_constant=lambda value:(_ for _ in ()).throw(ValueError('Non-finite JSON')))
            if not isinstance(body,dict):
                raise ValueError()
        except (ValueError,UnicodeError):
            return None,None,JSONResponse({'error':'Invalid JSON.'},400)
        user = None
        auth = request.headers.get('authorization')
        if auth and env.get('SUPABASE_URL'):
            try:
                response = await client.get(env['SUPABASE_URL'].rstrip('/')+'/auth/v1/user',headers={
                    'apikey':env.get('SUPABASE_ANON_KEY',''),'Authorization':auth},timeout=10)
                data = response.json() if response.is_success else {}
                if not isinstance(data.get('id'),str) or not data['id']:
                    return None,None,JSONResponse({'error':'Your session expired. Sign in again.'},401)
                user = data['id']
            except (httpx.HTTPError,ValueError,TypeError,AttributeError):
                return None,None,JSONResponse({'error':'Account verification is unavailable.'},503)
        if env.get('REQUIRE_AUTH') == 'true' and not user:
            return None,None,JSONResponse({'error':'Sign in for live AI. Guest lessons still work.'},401)
        # Ignore all forwarded-IP headers. Authenticated usage is keyed by user.
        address = request.client.host if request.client else 'local'
        principal = user or hmac.new(secret.encode(),address.encode(),hashlib.sha256).hexdigest()
        return body,principal,None

    async def quota(request,principal,kind):
        if remote:
            return await store.consume(request.headers.get('authorization'),kind)
        day = datetime.now(timezone.utc).strftime('%Y-%m-%d')
        limit = int(env.get('AI_DAILY_LIMIT','30')) if kind == 'chat' else 10
        return store.consume(f'{principal}:{kind}:{day}',max(1,limit)) and store.consume(f'{principal}:{kind}:minute:{int(time.time()//60)}',6 if kind == 'chat' else 3)

    @app.post('/api/feedback')
    async def feedback(request:Request):
        body,principal,error = await body_and_principal(request)
        if error is not None:
            return error
        if not await quota(request,principal,'feedback'):
            return JSONResponse({'error':'Usage limit reached. Please try later.'},429)
        if body.get('type') not in ('bug','accuracy','experience') or not isinstance(body.get('text'),str) or not 5 <= len(body['text'].strip()) <= 4000:
            return JSONResponse({'error':'Choose a report type and write 5–4000 characters.'},400)
        if remote:
            record = await store.feedback(request.headers.get('authorization'),principal,body['type'],body['text'].strip(),str(body.get('course',''))[:150])
        else:
            record = store.feedback(body['type'],body['text'].strip(),str(body.get('course',''))[:150],int(time.time()*1000))
        return dict(id=record,submitted=True)

    @app.post('/api/chat')
    async def chat(request:Request):
        body,principal,error = await body_and_principal(request)
        if error is not None:
            return error
        try:
            input_data = validate_chat(body)
        except (ValueError,TypeError):
            return JSONResponse({'error':'Invalid question or learning context. Check the question and supported experiment bounds.'},400)
        if not await quota(request,principal,'chat'):
            return JSONResponse({'error':'Usage limit reached. Please try later; the labs and notebook remain available.'},429)
        if not env.get('AI_API_KEY') or not env.get('AI_MODEL'):
            return JSONResponse({'error':'Live AI is not configured. Use the labelled local guide.'},503)

        async def stream():
            try:
                async for event in generate_events(client,env,**input_data):
                    yield json.dumps(event,ensure_ascii=False)+'\n'
            except TimeoutError:
                yield json.dumps({'type':'error','error':'The tutor timed out. Try a shorter question.'})+'\n'
            except Exception:
                # No provider bodies, raw exceptions or request headers reach clients.
                yield json.dumps({'type':'error','error':'The tutor could not finish this answer. Your work is safe. Please retry.'})+'\n'
        return StreamingResponse(stream(),media_type='application/x-ndjson',headers={'X-Accel-Buffering':'no'})

    @app.api_route('/api/{remaining:path}',methods=['GET','POST','PUT','DELETE','PATCH','HEAD'])
    async def missing(remaining):
        return JSONResponse({'error':'Not found'},404)

    dist = Path(__file__).resolve().parents[1]/'dist'
    if dist.exists():
        app.mount('/',StaticFiles(directory=str(dist),html=True),name='frontend')
    return app
