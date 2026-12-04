# Ohmies release readiness

Reviewed 2 December 2026. Scope: the free beta at https://kpents.github.io/ohmies/.

**The guest beta is prepared for a small supervised student pilot. The full public AI companion launch is not ready.** The product must continue to describe seven foundation labs, the original Circuits and Electronics course pack, and an 80-course reference catalog, with a labelled local guide.

## Completed in this release

- 88 automated tests, syntax checks, production build and launch-artifact checks.
- Browser guest onboarding, companion selection, workshop, resumed experiment and grounded local reply.
- Phone lab/tutor/privacy, tablet Help and desktop About layout checks.
- Learning backup restore with input validation, preview/confirmation, no connection changes and preserved memory deletions. Materials and conversation imports are intentionally excluded and disclosed.
- About, Help, Privacy, beta use terms and a useful missing-page screen.
- Original favicon, 192/512 install icons, social preview and share metadata.
- Scoped offline-cache cleanup; unrelated projects’ caches are protected.
- CSP, basic server response headers, backend health probe, CI launch-artifact gate.
- Production dependency audit: no known vulnerabilities reported on the review date.

## Required before a full AI launch

| Gate | Owner / action | Current state |
| --- | --- | --- |
| Provider and budget | Create provider account, select supported model, set key only in host secrets and set spending cap | Groq free preset configured and synthetic samples checked; no paid budget authorized |
| Backend operations | Maintain HTTPS Python host, shared persistence, backups, health monitoring and an operator alert destination | Render Free is live; Supabase persists quotas/feedback; monitoring and operator contact remain pending |
| Authentication | Configure OTP delivery and validate live sessions | Dedicated project/RLS and email delivery verified; public redirect configured; email-limit recovery and token renewal tested with mocks; real authenticated hosted chat pending |
| Deletion and retention | Implement full authentication-account deletion; define and enforce retention for production feedback/logs/backups | Snapshot deletion only |
| Operator and privacy | Confirm operator identity, private support/privacy contact and actual processors; review applicable Ghana data-protection requirements | Contact requested; review pending |
| Educational quality | Independent EE instructor reviews the three labs and their assessment explanations | Not performed |
| Device/access testing | Test on real Android/iOS phones, slower connections, offline reload, keyboard and screen readers | Browser viewport checks only |
| Real AI quality | Exercise each voice/mode, arithmetic grounding, provider errors, quotas, memory consent and hostile uploaded text with the real model | Five real-model synthetic samples per round; 120B selected after a smaller-model arithmetic error; instructor review and hosted authenticated flow pending |

Ghana’s Data Protection Commission publishes [guidance for organisations](https://dpc.gov.gh/for-organisations/) and a [registration portal](https://app.dpc.gov.gh/). Confirm the requirements applicable to the actual operator before collecting student data through a production backend. This checklist does not establish legal compliance.

## Release and rollback

1. Run `npm ci` and `npm run launch-check`. Review `git diff --check` and the exact release diff. Run the production dependency audit.
2. Run the server and `node scripts/smoke.mjs` (use `SMOKE_URL` for another port). The health endpoint reports configuration, not provider reachability.
3. Push the reviewed commit to `main`; GitHub Actions runs tests/build/artifact checks and deploys Pages. Check the run’s conclusion and the live page/assets.
4. A guest-beta bugfix release does not configure or advertise live AI, collect a mailing list or send launch announcements.
5. Roll back source through a normal revert commit and push; do not rewrite `main`. Preserve version-2 learning records. If reverting cache behavior, use a new unique cache version so clients receive the repair. Ask pilot students to export before any storage migration.

## First student pilot

Recruit a small group directly, with their agreement. Ask each to choose a partner, finish Ohm’s law, explain why current changes, save a note and restore a test backup. Observe confusion, recovery and phone access. Use the interview script in `replica/launch/launch-plan.md`; do not collect private learning backups in public issues.

No paid plan, store release, institution endorsement, full-degree teaching coverage or live AI service is promised by this release.

## Python backend update — 1 December 2026

The canonical backend is now Python/FastAPI, with the same frontend contract and recalculated circuit models. A dedicated free-tier Supabase project is healthy. Its snapshot schema has RLS, four ownership policies and explicit authenticated grants; anonymous access is denied. Transactional SQL ownership checks passed with no test users/data retained, and the security advisor reported no findings. This is database-policy evidence, not an end-to-end email/login test.

55 checks pass (43 existing JavaScript checks plus 12 Python tests). Pinned Python requirements pass the dependency audit. Backend hosting and model credentials remain unconfigured; no paid service was created. See AI-SETUP.md for the prepared deployment.

## Zero-cost pilot update — 2 December 2026

The user selected a $0 budget. The Render template now uses its free plan without a disk, and the model preset is Groq Free (`openai/gpt-oss-120b`). Supabase stores durable authenticated counters and feedback. SQL cap/isolation checks and anonymous REST denial passed. Hosting and an AI provider key remain absent; no paid service or real AI request was created. Follow AI-SETUP.md without enabling paid billing. Cold starts and free-tier quota limits apply.

## Real model key verified — 2 December 2026

All five companions returned structured replies to synthetic questions using the user-provided Groq key. The smaller 20B model failed one arithmetic explanation, so the selected free preset is 120B. Its checked sample gave the correct current and power; prompt adherence and educational quality remain under review. The private key stays only in the ignored local environment. 60 regression checks pass. The public Python service and real student sign-in are still not deployed/verified.

## Hosted service connected — 2 December 2026

Render service `srv-dc7mr3ui0phs73djt34g` is live on its Docker Free plan at https://ohmies-api.onrender.com. Hosted health returned 200 identifying Python/provider configuration; configuration reported live AI and Supabase enabled with required sign-in. Unsigned chat returned 401 and an unapproved origin returned 403. The GitHub Pages app now selects this endpoint by default, preserving explicit overrides and same-origin local development. Configuration waits up to 60 seconds for a cold start. Real student email/sign-in and an authenticated hosted chat remain to verify.


## Power System Analysis pack (4 December 2026)

33 authored missions and 19 new calculators are available alongside the circuits pack. The new scope is documented in POWER-COURSE-COVERAGE.md. Instructor review, detailed source-figure/exam reconciliation and hosted model quality review remain pending; calculations are educational bounded scenarios, not operational grid studies.
