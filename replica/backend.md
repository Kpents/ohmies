# Tutor backend status

- [x] Provider secrets remain server environment variables; frontend uses public configuration only.
- [x] Official OpenAI-compatible HTTP API adapter; no private third-party endpoints.
- [x] Server validates bounded context and recomputes supported simulations.
- [x] Lesson metadata is resolved from the authored catalog, with no answer keys attached.
- [x] Five teaching voices and eight session modes have explicit prompt instructions.
- [x] Daily and minute quotas, origin allowlist, optional required Supabase authentication.
- [x] Educational memory inclusion respects the student's toggle; proposals need confirmation.
- [x] SQLite quota and feedback persistence tested.
- [x] Container recipe and host-neutral setup instructions supplied.
- [ ] User-owned provider account, key and model configured.
- [ ] Backend HTTPS hosting and persistent disk provisioned.
- [ ] Supabase configured and authenticated two-user isolation verified in production.
- [ ] Real hosted streamed response and provider failure tested.
- [ ] Production backups and provider spending cap configured.

No billing, email provider, OAuth or other unrelated integration was added in this release. Mocked upstream tests establish request construction and parsing, not live model behavior. The Docker recipe has not been built in this Windows session.

## Python migration and connected Supabase

- Python/FastAPI is canonical; frontend request/response contracts are preserved. Shared metadata is exported from authored JavaScript; assessment keys are omitted.
- Dedicated project `ziqrhwdeuoyhgezpdioa` created in Kpents’s Org, Frankfurt. Healthy at creation; quoted creation cost $0/month.
- Snapshot schema and grants applied. Ownership/RLS test passed transactionally and rolled back; anonymous access denied. Security advisor returned no findings.
- Local ignored environment configured with publishable key and random session secret. No provider key set.
- Prepared Docker/Render configuration is not a deployed or paid service. Full account deletion, email delivery, real model evaluation and production operations remain pending.
