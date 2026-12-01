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
