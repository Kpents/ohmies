# Ohmies

**Stay curious. Stay connected.**

For live tutoring, follow [AI-SETUP.md](AI-SETUP.md). The GitHub Pages frontend connects to a separately hosted backend; provider keys stay on that server. A Docker recipe is included.

An African-inspired engineering learning companion for university students. Five distinct Ohmies inhabit a small simulated workshop, accompany students through experiments, and remember educational preferences under the student's control.

## Run locally

Use Python 3.12+, Node.js 24 LTS and npm. Create a Python virtual environment and install the pinned backend requirements, then build the browser app:

```sh
python -m venv .venv
# Windows: .venv\Scripts\python -m pip install -r requirements.txt
# macOS/Linux: .venv/bin/python -m pip install -r requirements.txt
npm ci
npm run build
npm start
```

Open `http://localhost:4173`. The frontend and Python FastAPI service are served together. `npm run dev` starts the same server; run the build after source changes. `Start Ohmies.cmd` builds and launches on Windows. No API key is needed for guest learning.

```sh
npm test
npm run build
node scripts/smoke.mjs
```

Tests include deterministic circuit mathematics, invalid-input boundaries, model conservation laws, curriculum graph integrity, persistent progress, memory correction/deletion, onboarding, lesson interactions, safe rendering, API validation, quotas, and mocked provider streaming. The smoke script requires a running local server. A mocked provider test does not prove a configured live model works.

## Implemented

- Firefly-led conversational onboarding: name, year, courses, difficulties, goals, teaching preferences, interests and pace. Transparent recommendation; all five companions can be previewed and chosen freely.
- Home, searchable 80-course curriculum, eight specialization pathways, suggested prerequisite graph, living Workshop, Notebook and Profile. All courses are browsable, regardless of year.
- A 46-lesson Circuits and Electronics course pack with ten ordered modules, original practice, shared model-aware checkpoints and 36 additional bounded calculators. The supplied source PDFs and extracted text remain local and are not distributed. Instructor and image-only supplement review remain pending.
- A 33-mission Power System Analysis adventure across nine chapters, with 66 checks and 19 new bounded calculators for bases, matrices, iterative power flow, controls, dispatch, sequences, faults and protection. See [POWER-COURSE-COVERAGE.md](POWER-COURSE-COVERAGE.md) for source alignment and model/review limits. Both course packs have independent mission paths, chapter rewards and Spark Sprints.
- Chapter practice checkpoints mix four authored checks, save a cleared mark, offer hints/retries and link back to full missions. They reuse the Sprint engine and assessment XP identities; backup/restore includes the marks.
- Seven end-to-end starter lessons: Ohm’s law, nodal analysis, ideal CCM buck conversion, charge derivatives (Calculus I), simultaneous equations (Linear Algebra), capacitor charge/energy (Physics II), and a fixed sensor-alarm program trace (Introduction to Programming). Each has a concept, prediction, parameter controls, diagram, calculated results, worked example, independent assessment, reflection and saved progress.
- Ohm’s law current/power and I–V plot; nodal voltages, branch currents, generated KCL equations, intermediate calculation and conservation residuals; ideal buck inductor-current and switch-node waveforms. DCM and boundary operation are detected and explicitly not solved.
- Character state controller with 16 allowed states, animated sprite transforms and props, transitions, queues, cooldowns and reduced motion. Workshop activities vary by companion and stored simulated schedule. No AI calls occur while closed.
- Clickable workbench equipment with equivalent accessible controls, character projects advanced by engineering decisions, a study-together timer, and time-of-day room lighting.
- Guest progress migration from EE Friend, local persistence, assessment evidence, deduplicated XP, spaced review, optional foundation diagnostic, notes, formula shelf and configurable companion behavior. Validated learning-backup restore is available in Profile; current materials, conversations and connection settings are preserved.
- Automatic lesson resume preserves the current step, experiment settings and reflection draft. Notebook entries can be edited in place.
- Inspectable, editable, deletable memories; AI-proposed memories require confirmation. Fictional project state is separate from learner memories.
- Context-aware tutor drawer in every learning destination. Eight tutoring modes. Sanitized Markdown, KaTeX equations, code blocks, tables, controlled diagram specifications, source metadata and save-to-notebook.
- Real server-side AI provider adapter, streamed structured output, timeout/retry, validation, bounds, token caps, persistent quotas and explicit unavailable/error handling. A clearly labelled prepared local guide is available without credentials.
- Local PDF text extraction, TXT/Markdown ingestion, course association, page-aware chunk retrieval and opt-in excerpt sharing. Image preview is available; image understanding is not implemented.
- Browser text-to-speech and optional browser speech recognition when supported. Text remains the primary accessible interface.
- Feedback submission to a configured backend with persistent SQLite storage. Static/offline fallback saves reports locally and offers a download; it does not claim submission succeeded.
- Responsive day/night themes, reduced motion and offline caching for visited core app assets. Voice, live AI, first-time lazy PDF loading and account actions need connectivity.

## Configure live AI

Copy `.env.example` to `.env` **on the backend host**. Choose your provider's supported model and set `AI_API_KEY`, `AI_MODEL`, and optionally `AI_BASE_URL`. The adapter uses the OpenAI-compatible Chat Completions protocol with streaming and JSON-object output. The provider must support these features. See the [official API reference](https://developers.openai.com/api/reference/resources/chat).

Never put private credentials in `src/`, `public/`, `dist/`, browser storage, or a public repository. The Profile backend-URL setting contains only a public endpoint, never an API key. `/api/config` returns capability flags and the public Supabase key, not provider secrets. No live AI key is currently supplied with this repository.

Set `AI_DAILY_LIMIT`, `AI_MAX_OUTPUT_TOKENS`, `AI_TIMEOUT_MS` and `ALLOWED_ORIGINS` to your budget and deployment. Origin checks are not authentication. For public paid AI, configure Supabase and `REQUIRE_AUTH=true`. Guest limits are shared by socket IP; configure your reverse proxy deliberately. Local development uses SQLite. The free-hosting preset uses a shared Supabase quota RPC and ownership-protected feedback so restarts do not reset limits; it requires verified sign-in. Persistent SQLite is an alternative for an explicitly selected disk-backed host.

## Optional accounts and persistence

1. Create a Supabase project and apply `database/migrations/001_student_data.sql`.
2. Configure email OTP delivery and an email template that exposes the sign-in token. Set allowed URLs in Supabase.
3. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in backend environment variables. Use the **public anon key**, never a service-role key.
4. Students may sign in from Profile and explicitly save guest learning data to their own account or restore an account backup. RLS uses `auth.uid()` for all snapshot operations. Documents and conversation text stay local.

The guest experience remains useful without accounts. Account configuration and cross-account RLS must be verified in the actual Supabase project before a public beta. Tokens are session-only; expired sessions require signing in again. See [Supabase RLS documentation](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Deploy

**Static frontend:** `npm run build` creates `dist/`, compatible with GitHub Pages subpaths and the existing private Sites project. `.github/workflows/pages.yml` provides a manual Pages build/deploy workflow when this app directory is the repository root. A repository nested in another project needs its workflow working directory adjusted. The static frontend runs guest lessons and local guide mode.

**Full stack:** deploy the Python FastAPI service on a host with Python 3.12+ and a persistent data volume, or use the supplied multistage Dockerfile. Node is used only to build frontend assets. Set backend environment variables through the host's secret manager. Use TLS and exact allowed frontend origins. Set the public backend URL in Profile when hosting frontend and API separately. GitHub Pages and the current static Sites deployment cannot execute the Python backend. A prepared `render.yaml` provides a reviewed deployment starting point; it has not created a paid service.

The public guest beta is hosted at https://kpents.github.io/ohmies/ from https://github.com/Kpents/ohmies. Live AI and public account access are not connected. A separate Ohmies Supabase project has been provisioned; the Python backend is configured locally, with provider credentials still empty. See LAUNCH-READINESS.md for the release checks and remaining full-launch gates.

## Extend the product

- **Curriculum:** edit `src/data/curriculum.json`. Add suggested prerequisites by valid course ID; never invent institutional codes or credits. The import script documents how the supplied brief became the 80 records. Catalog-only courses must keep their pending-content label.
- **Lessons:** add a record in `src/data/lessons.js`, connect its course, include worked examples and independent assessments, and add mathematics and DOM tests before marking it available.
- **Simulations:** register SI-unit defaults, bounded inputs, a pure calculation and assumptions in `src/lib/engineering.js`; add diagrams/plots in `src/ui/visuals.js`. Test boundary regimes and conservation laws. Do not substitute model guesses for solver output.
- **Characters:** edit `src/data/characters.js`, the allowed state controller and CSS motion profiles. The current system animates sprite transforms and props, not articulated facial/lip or skeletal rigs. Replace the sprite layer with Rive/Lottie/sprite frames without changing tutor output contracts.
- **Workshop activities:** add a data record in `src/lib/world.js` with compatible companion, required object, topic, duration, weight, cooldown, state, interaction and dialogue. Keep simulated continuity labelled.
- **Educational documents:** local extraction and lexical retrieval live in `src/lib/documents.js`. Add a server ingestion service, private object storage and embedding retrieval before offering cross-device searchable document libraries. Preserve page references and prompt/data separation.

## Limits and readiness

The 80-course **catalog** is complete; the whole degree's lesson content is not. Seven starter lessons are authored and calculation-tested; they are introductory units, not complete course coverage. The models are idealized, not SPICE or real-hardware safety validation. Course content has not received independent instructor sign-off. Workshop construction is fictional, not a claim that physical devices were built.

Live AI, email delivery and cloud backup need external configuration; this release does not pretend they are running. Image OCR, image-based reasoning, scanned-PDF extraction, semantic embeddings, server-side document storage, fully articulated animation, external reminders, analytics and the rest of the simulation roadmap remain future work. Optional browser voice support varies and recognition may be provided by the browser vendor.

Local notes use browser storage and can fill its quota; export data from Profile. Clearing device data does not delete an already uploaded Supabase account backup. Remove the account snapshot in Profile while signed in or manage the account in the configured backend. AI explanations are model-generated and require verification, especially outside the tested showcase material.

Run `npm run launch-check` before a release. It runs syntax checks, all tests, the production build and launch-artifact checks.

See `README-architecture.md` for module boundaries, data flow and security tradeoffs. `TEST-RESULTS.md` records the actual checks performed for this release.

