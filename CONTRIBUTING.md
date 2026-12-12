# Contributing to octa

This is a personal project by Lucas Souza. Small, focused bug fixes and suggestions are welcome. The product is a local-first video library using links and official players. Read the [engineering tour](docs/ENGINEERING.md) and [product spec](docs/product/SPEC.md) before changing the core flow.

## Run locally

Use Node 22+, pnpm, and the Go toolchain declared in [api/go.mod](api/go.mod). The lockfile is committed; do not upgrade dependencies to fix an unrelated issue.

```bash
# Terminal 1, from the repository root
cd api
go run ./cmd/api
```

```bash
# Terminal 2, from the repository root
cd web
pnpm install --frozen-lockfile
pnpm dev --host
```

Vite forwards `/api` to the local Go server on port 8080. The library uses this browser's IndexedDB. Use a separate browser profile and example links for testing; do not upload your personal library or credentials to an issue.

## Validate a change

```bash
cd api
go vet ./...
go test ./...
```

```bash
cd web
pnpm check
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

To use an installed Chromium, set `CHROME_PATH=/absolute/path/to/chromium`. A focused browser run looks like `pnpm test:e2e src/routes/backup.e2e.ts --project=phone --workers=1`. Keep web security/CSP enabled. Tests mock external APIs and players; a live-provider or physical-device claim needs its own evidence.

## Report or propose

Use the bug form for reproducible failures. Include browser/OS, app/PWA mode, expected versus observed behavior and minimal reproduction steps. Remove private links, exported libraries and tokens from screenshots/logs. Use the suggestion form for a concrete use case. Scope changes are discussed before large implementation work.

For a suspected security vulnerability, use the repository's private reporting option if it is enabled. Do not publish credentials or exploitation details in a public issue. No response-time or support guarantee is implied.

## Pull requests

- One problem per PR; explain the resulting user behavior and why it changed.
- Add a regression test for a defect; keep existing assertions meaningful.
- Use the existing PR template, recording what actually passed, failed or was not run.
- UI changes include mobile/tablet/desktop evidence; physical checks are recorded separately.
- Preserve links-only behavior, local data, accessibility and reduced-motion fallback. No video proxy/download, account backend or provider-restriction bypass.

Code, commits and engineering docs are in English; the app's user-facing copy is pt-BR. AI-assisted contributions are allowed, but contributors remain responsible for reviewing code, tests and claims. The maintainer reviews and merges; a PR is not a release or production verification.
