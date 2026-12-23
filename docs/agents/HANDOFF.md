# Handoff — first-visit E2E and 3-action rule, 2026-12-23

## Goal
First-visit E2E passes — owner approved "Só a biblioteca": hide search on an empty library; the viewer keeps its four buttons (recorded exception in DESIGN.md).

## State
- Branch `claude/vigilant-lovelace-oxatxr`; no PR (not requested); CI N/A (runs only on main/PR).
- Observability merged (PR #49). Real events not confirmed: Sentry/PostHog only had test events on 2026-12-23.
- QA: see the last commit message; physical devices NOT RUN.

## Next step
Owner picks: observability env vars (Vercel `VITE_SENTRY_DSN`, `VITE_POSTHOG_KEY`, `SENTRY_AUTH_TOKEN`; Render `SENTRY_DSN`; PostHog project) or physical tests.

## Also open
Render health check `/healthz` and `CLIENT_IP_HEADER`; app icon; "Continuar assistindo" card; `VITE_API_BASE` previews; flaky tests (qa2, enrich, transitions, monitors); fixed fixture dates; `docs/STATUS.md` stale.
