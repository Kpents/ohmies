# Chapter practice checkpoints — 4 December 2026

- Added four-check practice checkpoints to all 19 chapters across Circuits and Electronics and Power System Analysis. Each set draws only from that chapter, mixes distinct lesson/check IDs and reuses authored assessment evidence and XP. Hints and retries remain available; skipped questions cannot clear the checkpoint. Passing saves a separate practice mark without completing the chapter's full lessons or claiming mastery.
- Reused the Spark Sprint renderer and submission flow instead of adding a second quiz engine. Recaps link to full missions and retry the same chapter within its correct course. Saved chapter marks are included in validated learning backup/restore, initialise safely for older data and clear with learning history. No additional XP is minted for a previously solved check.
- Fixed dependent practice questions that referred to an earlier example without displaying the givens. The UI supplies the relevant preceding problem statement or the lesson's reference-scenario header, without exposing an assessment answer key.
- 98 JavaScript and 18 Python tests (116 total), production build and launch-artifact checks pass. Targeted chapter tests were rerun after refining the reference-scenario detection. Coverage includes four unique checks for every chapter (including two-lesson chapters), correct course routing, persistent clear marks, skipped-check refusal, legacy/invalid backups, history reset and a complete UI checkpoint flow. Entry JS/CSS remains 775 KiB raw, within the 800,000-byte budget.
- Local browser checked the Power System Analysis Read the grid checkpoint: four answers, 4/4 recap, +60 XP and the saved-mark confirmation. At a 390-pixel viewport, page width was 375 pixels without horizontal overflow; celebration artwork and text were visually inspected. Viewport override reset. No live model call, sign-in email, backend deployment, database migration or paid resource was required.

# Power System Analysis course — 4 December 2026

- Inspected the three supplied archives locally: 32 distinct PDFs, 496 pages. Extracted lecture/tutorial text and inspected topic coverage; rendered and viewed representative Ybus, double-ground-fault and relay pages. One economic-operation tutorial has almost no text layer. Full visual/source-exam reconciliation remains pending. Original archives, marking schemes and extracted/rendered source content stay private and ignored by Git.
- Authored 33 original missions, 66 independent numerical checks and nine chapters. Added 19 deterministic power calculators in JavaScript and an independent Python implementation; this course also reuses the existing single-phase power-factor correction model. Scope and remaining review are recorded in POWER-COURSE-COVERAGE.md.
- Generalised course journeys so selected-course recommendations, Spark Sprints, chapter collections and completion routing remain within the correct pack. Circuits progress and the 80-course reference catalog remain intact. Two authored packs bring the catalog to 82 entries and the app to 86 lessons. Corrected a course/sprint selector conflict detected by regression tests.
- 93 JavaScript and 18 Python tests (111 total), production build and launch-artifact checks pass. Cross-language fixtures cover 640 default/slider-boundary cases across 62 models. Independent checks cover base invariance, Ybus stamps and inverse products, analytic two-bus power flow, Jacobian finite differences, real-power conservation, constrained dispatch, sequence reconstruction, SLG/LL/DLG physical boundary conditions, fault levels, AC-envelope limits and relay pickup/timing. Tests render every new mission, complete a Newton unit, verify selection persistence and prevent wrong-course sprint routing. Backend context excludes assessment keys for every new unit.
- Local browser checked Home → Power System Analysis (0/33 over nine chapters), expanded power-flow chapter, rendered Newton matrix equation, prediction and lab. The lossless default reported receiving magnitude 0.95248 p.u., angle −6.0266 degrees, slack P=0.5 p.u., zero real loss and convergence after four updates. Reducing the iteration limit to one displays the provisional/mismatch warning. At viewport width 390 pixels, page width was 375 pixels without horizontal overflow. Temporary viewport override was reset.
- Entry JS/CSS is 772 KiB raw, within the existing 800,000-byte launch budget. No live provider question, sign-in email, Supabase change or paid resource was used. Instructor review, complete source reconciliation, physical-device/screen-reader review and new-topic hosted model quality evaluation remain pending.

# Spark Sprint short practice — 2 December 2026

- Added a three-question practice flow on Home and the circuits course. Selection prioritises due reviews, then familiar topics, with early course foundations for new learners; within a topic, incorrect and unanswered checks precede previously correct checks. This is deterministic practice selection from existing records, not a trained recommendation model.
- Reuses authored assessment question IDs and the existing evidence/XP mechanism. A new correct check earns the existing 15 XP; retrying a solved check cannot mint another reward. Sprints never mark a full lesson complete or create a completion session. Practice attempts contribute to streaks and the distinct-correct-check daily quest.
- Includes hints, concept refreshers, companion coaching, unlimited retries, skip, an honest solved/skipped recap and direct links to full missions. Drafts survive in-app rerenders; submitted answers persist, while leaving or reloading starts a fresh sprint. No countdown, lives, new account requirement or paid service.
- Tutor context identifies the active sprint lesson as independent assessment (step 5), sends no assessment keys or fabricated simulation, and retains hints-first behaviour. Prepared-guide regression checks verify it does not reveal the numerical answers.
- 81 JavaScript and 17 Python tests (98 total), production build and launch artifacts pass. Entry JS/CSS is 702 KiB raw. Tests cover review prioritisation, wrong-answer retry, draft retention, skipped items, repeat XP protection, unchanged full-lesson completion and tutor assessment context.
- Browser verified a wrong current answer, unit hint, corrected answer, +15 XP, two skipped checks and recap links. Question and recap layouts at a 390-pixel viewport reported 375-pixel page width without horizontal overflow. No hosted model request or sign-in email was sent. Physical-device and screen-reader review remain pending.

# Circuits adventure gamification — 2 December 2026

- Added an open mission path for all 46 circuits lessons with chapter progress, practice stars, 13 collectible badges, daily quests, study streaks and XP levels. All rewards derive from existing progress, attempts and sessions; no migration or second reward ledger is needed. Existing XP amounts and repeat-reward protection remain unchanged.
- Daily quests count a completed lesson, two distinct correct checks, and a completed review of earlier-day practice. Local calendar days define streaks and reset boundaries; stored history bounds the available history. No artificial leaderboard, lost hearts, paid gate or new model call is introduced.
- Each companion has distinct mission coaching. Completion celebrates actual XP earned during the visit and offers the next unfinished mission. Stars and badges explicitly describe practice/completion rather than claiming mastery.
- 76 JavaScript and 17 Python tests (93 total), production build and launch artifacts pass. Tests cover duplicate-check handling, day boundaries, review evidence, earned chapter badges, existing progress, open mission routing, and offline update requests bypassing stale HTTP cache. Entry JS/CSS remains 695 KiB raw.
- Browser checked guest onboarding, the adventure overview, 46 mission controls, companion mission coaching and dark theme. Course and lesson layouts at a 390-pixel viewport reported 375-pixel page width without horizontal overflow. Physical-device and screen-reader review remain pending.

# Source-aligned Circuits and Electronics course — 2 December 2026

- Inspected the supplied folder and archive inventories: 59 distinct PDFs, 818 pages. Main lecture text was extracted locally; representative Thévenin, op-amp and BJT pages were rendered and viewed. Twenty-two files were image-only or near-empty text extractions. Their detailed reconciliation, including the original exam solutions, remains pending; no claim of page-for-page conversion is made.
- Authored 46 original lessons in ten modules: DC methods, equivalent circuits, op-amps, diodes/supplies, first-order transients, phasors, AC power, balanced three-phase, BJTs, and Laplace/filter/feedback methods. Source PDFs, textbook figures, extracted text and archives remain outside the public repository. COURSE-COVERAGE.md records scope and review gaps.
- Added 36 purpose-built calculators (43 models total with the original foundations), independently implemented in JavaScript and Python. Explicit unsupported states cover singular equations, excessive rectifier ripple, invalid transistor regions and small-signal/rail/slew limits. These are bounded ideal models, not arbitrary SPICE or symbolic simulation.
- A dedicated course page provides ordered, expandable modules, per-module and total completion, and start/resume. Shared calculator IDs are separate from lesson IDs, so notes, checkpoints, assessments and XP stay tied to the actual lesson. Existing progress remains intact. The 80-course reference catalog is preserved, with this pack as a separate 81st entry.
- 71 JavaScript and 17 Python tests (88 total), production build and launch-artifact checks passed. 407 default/boundary cross-language cases cover all 43 models. Additional tests verify conservation/terminal equivalence, diode load lines, damping regimes, complex KCL, AC/three-phase power, full experiment rendering for every course unit, and persisted shared-model lesson completion. Server metadata excludes assessment keys for all 46 course units.
- Local browser checked course overview (0/46 across ten modules), native module expansion, equation/prediction rendering and an inverting-amplifier experiment reporting −2 V/V, −1 V and 6.0206 dB. At viewport width 390 pixels, page width was 375 pixels without horizontal overflow. Physical-device and screen-reader review remain pending.
- Initial entry JS/CSS is about 682 KiB raw, below the existing 800 kB artifact budget. No live model request or email was sent during implementation. Provider teaching quality for these new topics is not established by deterministic/model-contract tests.

# Introduction to Programming starter — 2 December 2026

- Added a complete seventh lesson: a fictional sensor-alarm decision using variables, arithmetic, Boolean comparison and if/else. It includes prediction, adjustable sensor/limit values, a decision diagram, threshold plot, fixed Python source trace, worked example, independent checks and saved completion/reflection.
- The fixed example is traced by a deterministic calculator; no arbitrary Python is executed and no physical device is controlled. The fictional linear calibration, absence of noise/hysteresis and scope limits are explicit. Course reading links to the official Python if-statements tutorial.
- JavaScript and Python independently compute the same temperature, Boolean decision and margin. Boundary tests verify below/equal/above behavior, including zero and full-range thresholds. Cross-language fixtures include all slider bounds.
- 60 JavaScript and 16 Python tests (76 total), production build and launch-artifact checks passed. DOM verification changes the input to exactly the threshold, confirms the if branch and source trace update, and completes the independent assessment.

# First-year course expansion — 2 December 2026

- Added three complete starter units: Calculus I (quadratic charge, derivative and finite-interval current), Linear Algebra (a fixed invertible two-equation system), and Physics II (ideal capacitor charge and energy). These are introductory units, not complete courses.
- Each uses the existing seven-step lesson loop, adjustable numerical models, SVG diagrams/plots, model limits, two independent checks, reflection, notes and resumable state. Existing student progress and the initial Ohm's law route are preserved.
- Course pages link to relevant OpenStax sections. Lesson text and practice examples were authored for Ohmies. Catalog status distinguishes authored starter content from course-level coverage and instructor review.
- Python independently recalculates all three models; exported metadata excludes assessment keys. Generated parity fixtures now include the new models' default and slider-bound cases. Prepared tutor explanations/hints support all six models.
- 58 JavaScript and 16 Python tests (74 total), production build and launch-artifact checks passed. New tests verify derivative finite differences, average-current convergence, simultaneous-equation residuals including negative solutions, capacitor unit/scaling/zero-voltage behavior, and full lesson completion for all three new units.
- Browser inspection verified the new calculus concept/equation, prediction feedback and experiment with 9 mC charge, 6 mA instantaneous current and 7 mA forward average at default parameters. No real AI call was used to validate teaching quality; instructor review is pending.

# Prepared tutoring modes — 2 December 2026

- Fixed the local guide's Guide me and Challenge me behavior: previously these appended a hint/challenge to an already solved explanation. Prepared hints, challenges, teach-back, study goals and checking checklists are now separate responses; Explain and Lab partner retain grounded calculator results outside assessments.
- Independent assessment help takes priority over all selected modes and excludes calculated results. Each companion has a distinct first-step lens. Free-form work is not graded by the local guide; that limit is explicit. Practice prompts are authored exercises, not actual exam papers.
- Mode-specific starter questions update when the mode changes without losing the draft. Source labels remain unchanged and disclose prepared local material.
- 52 JavaScript and 16 Python tests (68 total), production build and launch-artifact checks passed. New checks exercise all five companions and three labs, assessment behavior in every mode, distinct guided first steps, honest checking limits and draft preservation.
- These changes affect prepared local tutoring only. They do not establish that a live model always obeys equivalent prompt instructions. No real model call or sign-in email was sent.

# Tutor panel layout — 2 December 2026

- Changed the fixed-height flex layout to a viewport-sized grid with a shrinking conversation row. The composer and sharing control stay visible; the reply area owns vertical scrolling. Display equations retain horizontal overflow without nested vertical scrollbars.
- Compact fixed-height composer, inset focus outline, accessible microphone icon and simpler tutor header reduce clutter. Updated the existing responsive rules rather than adding another override layer.
- Local browser inspection used a prepared response with rendered math. At 390×844 the reply area measured 518 pixels high; at 390×560 it retained 234 pixels and the composer remained inside the panel. Desktop 1440×900 measured 495 pixels for replies. Light and dark themes were inspected. Physical phone keyboard behavior remains unverified.
- 48 JavaScript and 16 Python tests (64 total), production build and launch-artifact checks passed. No real model request or sign-in email was sent.

# Session renewal — 2 December 2026

- 48 JavaScript and 16 Python tests (64 total), production build and launch-artifact checks passed.
- Email callbacks retain expiry metadata after URL credential removal. Near-expired sessions renew at startup or before chat, account backup/deletion and authenticated feedback. Renewal saves the rotated token pair in per-tab session storage; no new email request or background polling is involved.
- Synthetic tests cover one renewal shared by concurrent actions, no renewal for a fresh session, temporary offline/429/503 failures retaining credentials, permanent token rejection clearing the session, owner mismatch rejection, and sign-out during a pending request preventing session resurrection.
- A DOM integration test starts with an expired synthetic session and confirms that a chat request uses the renewed access token and renders its response. The test harness required the browser-standard TextDecoder to exercise the real streaming parser; that missing harness API was fixed.
- Supabase changelog, session docs and auth-js refresh endpoint implementation were checked. No server auth settings, database policies or real student credentials were changed. Real authenticated hosted chat remains unverified until the user completes a successful sign-in.

# Duplication and efficiency cleanup — 2 December 2026

- Removed the retired Node API/provider/storage, its standalone server, and the obsolete one-time GitHub export script. Python remains the sole backend. Removed tests that exercised only retired code; retained browser response validation and assessment starter checks, and expanded the Python provider test to verify grounded context and personality instructions.
- Tutor modes now come from the existing mode-instruction registry. Removed two redundant immediate lesson saves and a duplicate buck calculation on parameter changes. Workshop activity intervals are not started on unrelated screens.
- Document retrieval lowercases each candidate chunk once instead of once per query term, returns immediately for empty/stop-word-only queries, and creates result objects only for matching chunks. Ranking, stable ties, course filtering and source metadata are covered by a regression.
- Final checks: 44 JavaScript tests and 16 Python tests (60 total), production build and launch artifacts passed. The count is lower because retired-backend tests were removed. No model calls, emails or student data changes were needed.
- Intentional duplication retained: Python independently recomputes browser circuit results; generated backend metadata excludes assessment keys and is derived from the authored frontend source.

# Sign-in feedback and first-session polish — 2 December 2026

- All 51 JavaScript and 16 Python tests passed (67 total), followed by production build and launch artifact checks.
- Sign-in submissions block duplicates while pending, preserve the typed address, show persistent success/failure feedback, and keep a per-tab retry deadline across navigation and reload. Email-limit errors explain the approximate wait without claiming the server reset is known. These controls do not increase Supabase's sending allowance.
- New students see a partner-specific first-discovery invitation in the workshop, with an explicit guest route into the full Ohm's law lesson. The invitation resumes a paused lesson and disappears after completion.
- A synthetic local browser walkthrough verified all eight firefly questions, matching, partner selection and lesson entry. At a 390-pixel viewport the invitation and button fit; measured page width was 375 pixels. No real sign-in email or provider request was sent during this work.
- Supabase Site URL and exact redirect allowlist were saved to https://kpents.github.io/ohmies/. Authenticated hosted chat remains unverified while the email sending limit blocks a fresh sign-in.

# Email-link callback repair — 2 December 2026

- All 48 JavaScript and 16 Python tests passed, followed by the production build and launch artifact checks.
- Account confirmation succeeded, but the app had no email-link callback handler. Added immediate URL credential removal, Supabase user verification before session creation, supported email token-hash verification, and explicit sign-in-link wording. Invalid and recovery callbacks cannot create sessions.
- The outgoing email request now specifies the current app URL. Supabase dashboard redirect configuration and a fresh authenticated hosted conversation remain to be verified.

# Hosted connection — 2 December 2026

- Render dashboard confirmed Docker Free and Live on commit 4062861. Runtime URL https://ohmies-api.onrender.com.
- Public HTTP checks: Python health 200, live AI/auth configuration enabled, required auth true, unsigned chat 401, unapproved origin 403. No private configuration printed.
- Frontend defaults to the hosted endpoint only for the published Ohmies path; custom settings and local same-origin operation are preserved. New tests cover route selection and unsigned question retention with a Profile sign-in route.
- Real email OTP delivery and authenticated hosted chat have not yet been exercised. Local real-model samples do not prove that complete hosted user flow.

# First real-model verification — 2 December 2026

- Final regression/build/artifact checks: 44 JavaScript tests plus 16 Python tests, all 60 passing.

- Provider key was detected without printing it. Three bounded rounds of five synthetic questions were sent to Groq; all returned valid structured responses. No student records were submitted.
- The 20B model produced an incorrect power-scaling claim in one round (quarter rather than half at fixed voltage). It is not the selected preset now. The 120B free-tier sample correctly gave 1 A and 6 W after changing 3 ohms to 6 ohms at 6 V, corrected 6/3 to 2 A, and posed a series-resistance challenge with the existing resistor accounted for.
- This is a small qualitative sample, not a benchmark or instructor sign-off. Some analogy wording and restraint still need improvement. Do not treat structural success as teaching approval.
- Active-simulation tutor diagrams are now suppressed server-side to prevent invented topology; the authoritative lab circuit remains visible. Prompt guidance strengthens assumptions, hint restraint and memory evidence.
- Rendering supports both common math delimiters and narrowly repairs JSON control-character escapes for text/fraction commands inside equations. Model dialogue uses sanitized Markdown, so unexpected math is rendered safely. A regression covers formatting plus HTML-action stripping.
- Local review transcript: outputs/tutor-review.json (ignored). Public web AI remains unconnected until the Python service is hosted.

# Free-hosting persistence — 2 December 2026

- 43 JavaScript checks plus 16 Python tests (59 total). New tests cover shared quotas across backend instances, caller JWT forwarding, fail-closed storage and verified feedback ownership.
- Hosted SQL role tests: six/minute and ten/day chat caps, second-user independence, direct counter access denial, unknown-kind denial, feedback ownership, and anonymous RPC denial passed; synthetic records were rolled back.
- Actual anonymous REST call to consume_ohmies_usage returned 401.
- Security advisor: one intentional INFO notice for policy-less private counter table; all direct grants revoked and RLS enabled. No higher-severity findings returned.
- No free provider account/key or Render service is connected yet. Model output and actual free-host cold-start behavior remain unverified.

# Python backend migration — 1 December 2026

- 43 JavaScript checks and 12 Python tests pass. Python API tests cover body limits, malformed JSON, origin rejection, auth verification, user quotas, provider NDJSON streaming/errors, feedback and SQLite persistence. Core tests cover all 40 voice/mode combinations and cross-language solver vectors at defaults and input boundaries.
- Production build/artifact checks pass; the frontend contract is unchanged.
- Live local Python HTTP smoke serves the app/assets/pages, health/config and returns 401 for unsigned chat when auth is required.
- Pinned Python dependency audit: no known vulnerabilities found; pip check passes.
- Dedicated Supabase project created healthy in Frankfurt at the quoted $0/month creation cost. Schema applied; RLS enabled, four policies, anon SELECT denied, authenticated CRUD granted, stored snapshots zero. Synthetic two-user role tests pass and roll back. Security advisor: no findings.
- No real model key, model-quality review, deployed Python host, real student OTP flow or Docker build is verified. Private credentials remain absent from committed source.

# Guest beta launch checks — 1 December 2026

- `npm run launch-check`: syntax checks, 43 tests, production build and artifact checks passed. Six public HTML pages, local links, CSP, install icons, brand identity and offline-page inclusion verified. Initial entry JS/CSS: 545 KiB raw (not total transfer).
- `npm audit --omit=dev --audit-level=moderate`: 0 known production vulnerabilities reported.
- Local HTTP smoke: app, CSS/JS, service worker, manifest, four information pages, install icon, API health/config all returned 200. Unconfigured live chat correctly returned 503.
- Real in-app browser: completed all eight onboarding answers, accepted Nova, opened workshop and Ohm lab, resumed after reload, typed resistance 6 ohms at 6 V and verified 1 A / 6 W in both calculator and local tutor. Profile restore controls are present. No captured console errors during the inspected flow.
- Visual checks: phone 390×844 lab/tutor/privacy, tablet 768×1024 Help and desktop 1440×1000 About. No horizontal overflow observed. A dark-mode information-page contrast defect and numerical-input update defect were found and fixed before this final pass.
- Restore tests cover valid records, invalid JSON/types, size limits, injected IDs/prototypes, deleted memories, preserving current connection/documents/conversations, and UI submission. Service-worker regression protects other projects’ caches.
- Cache outage check: stopped the isolated preview server, independently confirmed it was unavailable, then navigated back to the cached app and resumed Ohm’s law at the saved 6 Ω / 6 V settings. This is a server-outage check, not a physical phone airplane-mode test.
- Limits: no physical-device/screen-reader certification, physical phone offline walkthrough, live AI, real Supabase two-user test, complete account deletion, instructor content review, production backend or monitoring configured. See LAUNCH-READINESS.md.

# Tutor personality update — 1 December 2026

- `npm test`: 36 passed, 0 failed.
- Syntax checks and production build passed.
- Added coverage for all five teaching voices, all eight mode instructions, server-resolved lesson stages, omitted answer keys, recalculated provider context, and conversation-starter submission with honest local-source labels.
- Live provider quality and hosted AI connectivity remain unverified: no provider account/key or backend host is configured. Docker build was not executed. The small starter-button UI change was checked through DOM interactions, not a new real-browser visual pass.

# Ohmies verification — 30 November 2026

## Executed successfully

- `npm test`: **32 tests passed, 0 failed**. Final recorded run: approximately 12.1 seconds.
- `npm run build`: production frontend generated successfully with 80 unique course records and three showcase lessons.
- `node --check src/app.js` and `node --check backend/api.js`: syntax checks passed.
- `node scripts/smoke.mjs`: HTTP 200 for the app, JavaScript, CSS, service worker, manifest and API configuration. Missing AI credentials correctly returned a labelled HTTP 503 for live tutoring.
- All five optimized character WebP files returned HTTP 200 with `image/webp`; the PDF worker returned HTTP 200 with `text/javascript`.
- Production dependency audit: **0 known vulnerabilities reported**. KaTeX and PDF.js were updated after the initial install identified advisories.

## Tested behavior

Math tests verify Ohm’s law, power, series/parallel resistance, loaded dividers, the two-node matrix solution, KCL/KVL residuals, power conservation, buck CCM relationships, ripple and minimum current, DCM refusal, and invalid inputs.

DOM interaction tests exercise all onboarding questions, all five companion previews, persistent selection, 80-course search, all three complete lesson flows, parameter updates, independent assessments, reflections, notes, theme persistence, memory correction/deletion, sanitized Markdown, local tutoring with real simulation values, project-stage decisions and a targeted foundation diagnostic.

Backend tests verify bounded context, recalculation of client simulation results, animation/diagram allowlists, secret-free public config, origin rejection, explicit missing-provider behavior, feedback persistence, usage quotas, required-auth behavior, and mocked provider streaming/structured-output validation. The SQLite test verifies quota persistence across reopening.

## Browser observations and limitations

The real local app was opened successfully in the in-app browser. Welcome/onboarding rendering and a 1440-pixel desktop layout were inspected. This revealed an atlas-fragment issue and narrow-screen welcome overflow; individual optimized character assets and layout fixes were implemented afterward.

The refined welcome screen was subsequently inspected in the real browser at 390×844, 768×1024 and 1440×1000. All three companions were fully visible, with no horizontal page overflow at these sizes. Complete animation and assistive-technology walkthroughs remain unverified.

Additional tests verify validated lesson checkpoints, unfinished-lesson ordering, restoring the experiment step and parameters after reload, restarting a lesson, and editing a notebook entry without duplicating it. Reflection drafts are included in checkpoint round-trip tests.

No live provider credentials or Supabase project were configured. The real AI adapter was tested with a mocked upstream response; actual model quality, billing, email OTP delivery, authenticated cross-device backup and deployed RLS isolation remain integration checks for the configured environment. PDF worker delivery was checked, but full PDF extraction across browser types was not visually verified. Browser speech recognition and audio output were not exercised.

Static hosting runs guest mode and the prepared local guide. The Node API and database migration are supplied for a configured full-stack deployment. The catalog is complete as metadata, not as an entire degree’s teaching material.
