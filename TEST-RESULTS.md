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
