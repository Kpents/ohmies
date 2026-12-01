# Connect live Ohmies tutoring

The GitHub Pages app continues to work without a provider. Live tutoring needs a separate Node backend; private provider keys must never be added to GitHub Pages or entered into the app.

## Local connection first

1. Create your own provider account and API key. This adapter uses a streaming OpenAI-compatible Chat Completions endpoint with JSON output. Choose a model your account can access that supports these features.
2. Copy `.env.example` to `.env` in this checkout. Set `AI_API_KEY`, `AI_MODEL`, and a random `SESSION_SECRET`. Keep `.env` private and untracked. Configure a spending limit with the provider.
3. Run `npm ci`, `npm test`, `npm run build`, then `npm start` using Node 24. Open `http://localhost:4173`.
4. Profile should show **LIVE AI AVAILABLE**. Ask the same question with two different Ohmies. Test Guide me, then open a lab and ask about its current results. Confirm the reply uses the displayed numbers and assumptions.

## Host the backend

Use a service supporting a long-running Node 24 process, HTTPS, streamed HTTP responses, environment secrets and a persistent disk. This repository includes a Dockerfile, or use build command `npm ci && npm run build` and start command `npm start`.

- Put the provider key and other `.env.example` settings in the host's secret manager, not in source files.
- Set `ALLOWED_ORIGINS=https://kpents.github.io` (origins have no `/ohmies/` path).
- Mount a writable persistent directory and set `DATA_DIRECTORY` to it. SQLite stores quota counters and submitted feedback. A single instance with persistent disk is the current supported topology.
- Set a stable random `SESSION_SECRET`, `AI_DAILY_LIMIT` and `AI_MAX_OUTPUT_TOKENS`. The provider's account spending cap remains essential; CORS alone does not prevent external callers.
- Before a public AI launch, configure Supabase using the existing migration and set `REQUIRE_AUTH=true`. With authentication disabled, guest usage is limited by the connection address; reverse proxies can group guests under one address. Never trust arbitrary forwarded-IP headers.
- The host should pass its assigned `PORT` and allow response streaming. Do not enable proxy buffering for `/api/chat`.

In the GitHub Pages app, open **Profile → AI service & account**, enter the backend's HTTPS base URL, and choose **Check connection**. The frontend fetches public configuration and sends tutoring requests there. It never receives the provider key. Backend URL selection is per browser.

## Verify before inviting students

Check that `/api/config` reveals no private key, an unapproved Origin receives 403, signed-out live chat receives 401 when authentication is required, and an exhausted quota receives 429. Try a provider failure and confirm the question and local lessons remain available. Test a real streamed answer on the hosted service; mocked tests do not establish model quality or production connectivity.

The five personalities share engineering accuracy requirements. Lesson IDs and stages resolve to authored material on the server, simulation outputs are recalculated, memory is shared only when enabled, and proposed memories require confirmation. Uploaded excerpts remain optional untrusted data.
