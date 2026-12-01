# Release QA plan

| Flow | Cases executed | Evidence / remaining cases |
| --- | --- | --- |
| Guest onboarding | Eight answers, all five previews/choice; refresh saved profile | DOM suite; real browser completes Nova choice |
| Labs | Predictions, equations, controls, assessment, reflection, completion; three lessons | DOM and solver suite; phone Ohm experiment/local tutor |
| Persistence | Pause/reload, parameter/reflection checkpoint, restart, note edit | Automated tests; real browser resume |
| Recovery | Valid restore, malformed JSON/types/IDs, prototype injection, size limit, preserved tombstones and connections | Unit and DOM suite; physical file picker not manually exercised |
| Tutor | Five voices, eight prompt instructions, recalculation, source labels, local reply, mocked stream | Real upstream service and prompt-attack evaluation pending |
| Services | Health/config, allowed origin, missing credentials, quotas, required auth, SQLite restart | API/store tests and local HTTP smoke; production auth pending |
| Public pages | Linked assets, language, CSP, metadata, icons, no inherited brand strings, size budget | Launch artifact script; phone/tablet/desktop screenshots |
| Cache | No deletion of unrelated cache | Worker VM regression; cached navigation and lab resume verified with preview server stopped. Physical-device airplane-mode check pending |
| Comfort | Dark mode, source-label readability, focus return | Visual check and code review; assistive-technology audit pending |

No claim of a complete browser/device matrix or formal accessibility certification. Real account, payment and email flows are not exercised or offered by the default public guest beta.
