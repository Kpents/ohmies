# Deployment preflight — guest beta hardening

Date: 1 December 2026. User authorization: continued updates to the existing public GitHub Pages project. This is a beta improvement, not approval to incur hosting costs or start a production AI service.

| Check | Result |
| --- | --- |
| Automated suite | 43 passing; includes three complete lesson flows and restore/input regressions |
| Production build | Pass |
| Launch artifacts | Six HTML pages, local links, CSP, install icons, offline pages, entry size budget pass |
| Brand references | Source/public/backend scan for Tolan, Duolingo and stale Sites domain returned no matches; built public pages checked in CI |
| Dependency audit | No known production vulnerabilities reported |
| Local HTTP smoke | App/assets/info pages/health/config pass; missing AI returns explicit 503 |
| Browser walkthrough | Local guest onboarding → Nova → workshop → Ohm experiment → local tutor; typed R=6 Ω at V=6 V gives 1 A / 6 W |
| Responsive check | 390×844 lab/privacy; 768×1024 Help; 1440×1000 About; no horizontal overflow observed |
| Known beta issues fixed | Information-page dark contrast, numeric-input commit, no learning import, cache deletion outside own namespace |
| Privacy and terms | Guest-beta pages prepared; full production operator/privacy review pending |
| Full account deletion | Not available; full account launch blocked |
| Real AI / two-user RLS / device accessibility | Pending external configuration and review |

Full AI production preflight does not pass. Do not enable paid/public live AI until the gates in `LAUNCH-READINESS.md` are satisfied. Store listing, Stripe, custom DNS and email-domain setup are outside this web guest-beta release.

Host: existing GitHub Pages repository `Kpents/ohmies`, URL https://kpents.github.io/ohmies/. No domain, account or paid service purchased. GitHub Actions is the deployment log; no external monitoring or analytics was activated.
