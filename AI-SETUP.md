# Connect the Python Ohmies tutor

The canonical backend is now Python 3.12+ with FastAPI and HTTPX. It calls an existing language model directly; there is no agent framework or model-training pipeline. The browser app and GitHub Pages URL stay the same.

## What is already prepared

- Dedicated Supabase project: **ohmies**, Frankfurt, project reference `ziqrhwdeuoyhgezpdioa`. [Open the project](https://supabase.com/dashboard/project/ziqrhwdeuoyhgezpdioa).
- Learning snapshots table with RLS and four ownership policies. SQL role tests confirmed own-row access and cross-user protection; synthetic records were rolled back. Anonymous table access is revoked.
- An ignored local `.env` connects the Python service to Supabase using its publishable key. It contains a generated local session secret, and **no model key**. Never commit it.
- A pinned Python requirements file, multistage Docker image, `render.yaml`, startup checks and model-verification command.

## Run locally

Create `.venv` with Python 3.12+ and install `requirements.txt` using that environment’s Python. Run `npm ci`, `npm run build`, then `npm start`. The npm helper selects the local virtual environment. Open http://localhost:4173.

For a different checkout, copy `.env.example` to `.env` and fill your project’s public URL/key. Use `SUPABASE_ANON_KEY` for the new publishable key too; the name is retained for compatibility with the frontend. No service-role key is needed.

## Add the model

Create your own provider account and key. The adapter uses streaming OpenAI-compatible Chat Completions with JSON output, so select a model supporting those features. Put `AI_API_KEY` and `AI_MODEL` only in the local environment or host secret manager. Do not send keys through chat or put them into the browser app. Set a provider spending cap.

`npm run deployment-check` reports configuration without revealing values. When production live AI is requested, startup refuses incomplete authentication, origin, session-secret or persistent-directory settings. Local development can use localhost origins; the production check expects HTTPS origins.

`npm run verify-live` makes **up to five billable provider requests**, one per companion, capped at 1200 output tokens each. It sends synthetic examples and writes a local ignored review artifact under `outputs/`. Review factual accuracy, distinctive teaching, analogy limits, hint restraint and fabricated memories yourself. A valid structured reply is not proof of educational quality. This command was tested with mocked providers, not a real model key.

## Host on Render

[Review the prepared deployment](https://render.com/deploy?repo=https://github.com/Kpents/ohmies). This link opens a deployment review; it does not mean a service has been created. The blueprint specifies a paid compute instance and 1 GB persistent disk. Review current [Render pricing](https://render.com/pricing) before approving any charges.

The blueprint builds frontend assets with Node and runs only the Python service. It uses a generated session secret, Frankfurt region, `/var/data`, required sign-in, ten daily AI requests per verified user and a 1200-token output cap. Enter the provider key/model and Supabase URL/publishable key in Render’s environment setup. Keep the provider key secret. Automatic deployments are off.

The supported topology is one Python instance with one persistent SQLite disk. Confirm disk write permissions, restart persistence and backups on the actual host. Docker and live Render validation have not been executed in this Windows session.

After deployment, check `/api/health` (it should identify runtime `python`) and enter the actual HTTPS backend base URL in **Profile → AI service & account → Check connection** on GitHub Pages. CORS must allow `https://kpents.github.io`, without a path.

## Finish account and production checks

Configure Supabase’s email OTP template/delivery for the app’s code-entry flow; real email delivery and student login have not been tested. Keep `REQUIRE_AUTH=true` for public live AI. Verify signed-out chat returns 401, invalid origins return 403, exhausted quotas return 429, and a signed-in streamed answer uses current lab values.

Full authentication-account deletion, private operator contact, retention/backups, instructor review and physical-device access checks remain in `LAUNCH-READINESS.md`. The public site remains the guest beta until a real backend/model is connected and those gates are satisfied.

References: [FastAPI deployment](https://fastapi.tiangolo.com/deployment/manually/), [HTTPX async streaming](https://www.python-httpx.org/async/), [Render Blueprint spec](https://render.com/docs/blueprint-spec), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
