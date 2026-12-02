# Connect the Python Ohmies tutor

The canonical backend is now Python 3.12+ with FastAPI and HTTPX. It calls an existing language model directly; there is no agent framework or model-training pipeline. The browser app and GitHub Pages URL stay the same.

## What is already prepared

- Dedicated Supabase project: **ohmies**, Frankfurt, project reference `ziqrhwdeuoyhgezpdioa`. [Open the project](https://supabase.com/dashboard/project/ziqrhwdeuoyhgezpdioa).
- Learning snapshots table with RLS and four ownership policies. SQL role tests confirmed own-row access and cross-user protection; synthetic records were rolled back. Anonymous table access is revoked.
- An ignored local `.env` connects the Python service to Supabase using its publishable key. It contains a generated local session secret and the user-provided model key. Never commit it.
- A pinned Python requirements file, multistage Docker image, `render.yaml`, startup checks and model-verification command.

## Run locally

Create `.venv` with Python 3.12+ and install `requirements.txt` using that environment’s Python. Run `npm ci`, `npm run build`, then `npm start`. The npm helper selects the local virtual environment. Open http://localhost:4173.

For a different checkout, copy `.env.example` to `.env` and fill your project’s public URL/key. Use `SUPABASE_ANON_KEY` for the new publishable key too; the name is retained for compatibility with the frontend. No service-role key is needed.

## Add the model

Create your own provider account and key. The adapter uses streaming OpenAI-compatible Chat Completions with JSON output, so select a model supporting those features. Put `AI_API_KEY` and `AI_MODEL` only in the local environment or host secret manager. Do not send keys through chat or put them into the browser app. Set a provider spending cap.

`npm run deployment-check` reports configuration without revealing values. When production live AI is requested, startup refuses incomplete authentication, origin, session-secret or persistent-directory settings. Local development can use localhost origins; the production check expects HTTPS origins.

`npm run verify-live` makes **up to five provider requests that count toward the provider’s quota**, one per companion, capped at 1200 output tokens each. It sends synthetic examples and writes a local ignored review artifact under `outputs/`. Review factual accuracy, distinctive teaching, analogy limits, hint restraint and fabricated memories yourself. A valid structured reply is not proof of educational quality. On 2 December 2026 the real Groq key was verified with synthetic questions for all five companions. The selected 120B sample passed the checked arithmetic; model teaching quality still needs review.

## Free hosted pilot

The current budget is **$0**. The prepared [Render deployment review](https://render.com/deploy?repo=https://github.com/Kpents/ohmies) now specifies `plan: free`, no disk and no automatic deployments. Do not upgrade plans, add paid resources or enable paid AI billing. If a service asks for payment, stop and revisit the setup. No hosting service has been created yet.

The selected provider preset is **Groq Free**, base URL `https://api.groq.com/openai/v1`, model `openai/gpt-oss-120b`, with a 1200-output-token cap. The official [free-plan limits](https://console.groq.com/docs/rate-limits) currently list this model. Account-specific availability and limits can change; confirm Free tier in your console before using it. Do not upgrade to Developer tier. Model quality on EE teaching is still unverified.

1. Create a free Groq account and [API key](https://console.groq.com/keys). Keep it out of chat/source/browser storage. In Render’s deployment review, enter it as the server secret `AI_API_KEY`.
2. Keep Render’s service plan **Free** and its workspace on a free plan. The generated blueprint supplies the model, public Supabase URL and safe defaults. Enter the Supabase publishable key under `SUPABASE_ANON_KEY`; it is available from your project’s API settings. No service-role key is used.
3. The service uses `STORE_BACKEND=supabase`, `REQUIRE_AUTH=true` and `AI_DAILY_LIMIT=10`. The deployed SQL fixes chat at ten requests per UTC day and six per minute for each authenticated user. Feedback has a separate ten/day, three/minute limit. Callers cannot choose the user, clock or limits, or reset raw counter rows.
4. After deploying, check `/api/health` and enter the actual HTTPS service URL in **Profile → AI service & account** on GitHub Pages. Keep CORS at `https://kpents.github.io`.

Free Render instances sleep after idle time and can restart with an empty filesystem. Quotas and submitted feedback therefore live in Supabase, not SQLite. Restarted instances consult the same durable counters. Storage failures return 503 before any model request; there is no local or paid fallback. Expect cold-start delays and provider rate-limit errors. Never add keep-alive jobs to evade the host’s free-tier limits.

SQLite remains available for local development or an explicitly selected persistent-disk deployment. The Docker/Render build has not been executed on an actual host in this Windows session. Free-tier suspension, email limits and provider availability can interrupt the pilot; this is not an always-on production service.

## Finish account and production checks

Configure Supabase’s email OTP template/delivery for the app’s code-entry flow; real email delivery and student login have not been tested. Keep `REQUIRE_AUTH=true` for public live AI. Verify signed-out chat returns 401, invalid origins return 403, exhausted quotas return 429, and a signed-in streamed answer uses current lab values.

Full authentication-account deletion, private operator contact, retention/backups, instructor review and physical-device access checks remain in `LAUNCH-READINESS.md`. The public site remains the guest beta until a real backend/model is connected and those gates are satisfied.

References: [FastAPI deployment](https://fastapi.tiangolo.com/deployment/manually/), [HTTPX async streaming](https://www.python-httpx.org/async/), [Render Blueprint spec](https://render.com/docs/blueprint-spec), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Database deployment status — 2 December 2026

Applied `free_tier_runtime` to the dedicated Ohmies project. The privileged, caller-scoped quota helper is in a non-exposed private schema; the public wrapper is SECURITY INVOKER. Anonymous execution and direct counter access are revoked. Feedback uses ownership RLS. Transactional minute/day cap, user-isolation and feedback tests passed and rolled back. The real REST endpoint rejected an anonymous call with 401.

Security advisor has one intentional informational notice: the private counter table enables RLS without direct-access policies. Direct table grants are revoked; updates occur only through the scoped helper. See [advisor explanation](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy). This is a locked-down table, not an open API.

## Hosted service connected — 2 December 2026

Render service `srv-dc7mr3ui0phs73djt34g` is live on its Docker Free plan at https://ohmies-api.onrender.com. Hosted health returned 200 identifying Python/provider configuration; configuration reported live AI and Supabase enabled with required sign-in. Unsigned chat returned 401 and an unapproved origin returned 403. The GitHub Pages app now selects this endpoint by default, preserving explicit overrides and same-origin local development. Configuration waits up to 60 seconds for a cold start. Real student email/sign-in and an authenticated hosted chat remain to verify.
