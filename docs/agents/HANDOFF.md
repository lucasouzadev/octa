# Handoff — observability (Sentry + PostHog), 2026-12-20

Owner approved the five-project spec (`docs/specs/2026-12-20-observability.md`). Branch `claude/observability-sentry-posthog`, PR in draft, no merge (owner merges).

- Implementation: `web/src/lib/observability/` (privacy filters, Sentry init, PostHog, event list, `?obs-test=1`), `web/src/hooks.client.ts`, `vite.config.ts` (Sentry plugin, release/env defines), `api/internal/observe` (sentry-go, redaction, slog → Sentry for warn+), events in `docs/analytics.md`.
- Sentry projects created: `octa-web`, `octa-api` (org `lucasouza`).
- Owner to create: Vercel `VITE_SENTRY_DSN`, `VITE_POSTHOG_KEY`, `SENTRY_AUTH_TOKEN`; Render `SENTRY_DSN` (+ optional `SENTRY_ENVIRONMENT`). PostHog project `octa` with "Discard client IP data".
- Not proven: events from the real Vercel/Render deploys (vars unset), PostHog ingestion (connector not authorized in the session), iPhone.
