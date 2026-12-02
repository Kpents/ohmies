# Ohmies architecture

The app keeps the original browser-native stack, split into focused ES modules and built with esbuild. This avoids a framework migration that would not improve the core learning loop. `src/types.d.ts` defines the integration contracts; this is JavaScript with runtime validation, not a fully TypeScript-checked app.

`src/data`: the supplied 80-course reference curriculum, five companion identities, and seven authored starter lessons. Course → prerequisite edges are suggestions, never locks. Detailed material is explicitly pending for catalog-only entries.

`src/lib/engineering.js`: pure deterministic calculations in SI units. The two-node solver is a 2×2 conductance-matrix solve. The ideal buck model verifies CCM and refuses DCM output and waveform predictions. The simulator registry is the extension point for the remaining roadmap categories.

`src/lib/world.js`: an allowed-state animation controller, bounded queues, cooldowns and a deterministic weighted activity schedule. Activities are simulated and timestamped locally; there is no AI loop when the app is closed. The scheduler considers companion, prior activity, time slot, completed sessions, optional equipment and course topic. Fictional projects use separate state from learner memories.

`src/lib/state.js`: guest migration, local persistence, explicit educational memories, correction/deletion tombstones, assessment attempts, deduplicated XP and spaced review. One lesson cannot establish mastery. Multiple days of correct assessment evidence are required. Current quiz items are fixed, so the mastery estimate remains narrow.

`src/lib/documents.js`: local file validation, PDF text extraction adapter, text chunking and lexical retrieval. Source names and page numbers remain attached. This is not semantic embedding search. Scanned PDFs and image OCR are not implemented. The student explicitly enables excerpt sharing with the configured AI service.

`backend_py/app.py` is the canonical FastAPI backend. It preserves the browser’s existing HTTP contract. The Python service provides: input bounds, origin allowlist, per-principal minute/day quotas, verified optional Supabase session, recomputed simulation context and NDJSON streaming. `backend_py/provider.py` uses an environment-configured OpenAI-compatible chat-completions provider, token caps, one bounded retry for transient HTTP failures and request timeout. The provider must support streamed JSON responses. No model-issued code or tool actions execute.

`backend_py/store.py`: persistent SQLite usage counters and feedback, intended for a single Python service on a persistent volume. Horizontal deployments need a shared transactional quota store. Unauthenticated users behind the same IP share guest limits. Use `REQUIRE_AUTH=true` for a paid public AI deployment. No untrusted forwarded IP headers are used; the Python adapter derives the address from the ASGI connection. Configure an authenticated reverse-proxy adapter deliberately before changing this.

Supabase auth supports email links or OTP and explicit guest backup/restore. Sessions stay in per-tab session storage. Before account actions, the browser renews near-expired credentials through one shared request; temporary network failures preserve credentials, while rejected refresh tokens clear the session. The backend continues to verify access tokens independently. RLS restricts snapshots to `auth.uid()`. Uploads and conversations are deliberately excluded from cloud snapshots. The app never contains a service-role key. Account deletion is managed in the Supabase deployment; browser-side deletion only clears device data.

The frontend sanitizes Markdown using DOMPurify, disables HTML images in tutor output, and uses KaTeX with `trust:false`. Retrieved documents are untrusted context, not instructions. This is a defense-in-depth prompt boundary, not a guarantee against all model prompt injection.

Static hosting deploys `dist/`. A separate Python service provides AI, account config and feedback endpoints; configure its URL in Profile. The same Python service can serve both the frontend and backend. GitHub Pages and the current static Sites preview cannot run Python server processes.

Shared tutoring metadata is generated from the frontend’s authored source by `scripts/export-tutor-data.mjs`; assessment answer keys are excluded. Python independently recalculates the seven mathematical/engineering models. Cross-language fixtures exercise defaults and minimum/maximum supported parameters. The runtime calls an existing language model directly; there is no agent framework and no model-training pipeline.

Free hosting uses `backend_py/remote_store.py`: usage consumption is atomic in Supabase and scoped to the verified student JWT. No service-role key is required. The SQL helper owns fixed ten/day and per-minute limits and is kept in a private schema; the public wrapper is SECURITY INVOKER. Feedback has ownership RLS. Remote storage failure blocks model calls; it never falls back to local counters. The old SQLite store remains a local option.

`src/data/catalog.js` adds the custom circuits pack to the 80-course reference catalog. `circuits-course.js` defines the original 46 units and module order. A lesson can select a shared `simulation` and optional default parameters; progress/checkpoints remain keyed by lesson. `src/lib/circuits.js` and `backend_py/circuits.py` independently implement the new bounded models. Generated server metadata includes concepts and model IDs, excluding assessments and worked answer keys. Course calculators report explicit unsupported states rather than substituting arbitrary values.
