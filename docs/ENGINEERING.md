# Engineering tour

Octa explores a constrained problem: keep a useful personal video library without storing media or building an account service. The UI is a static SvelteKit PWA; the Go service resolves metadata and link health. The person's library belongs to their browser.

## Data flow

```mermaid
flowchart TD
    UI["Svelte PWA"] -->|"links, order, progress"| DB["IndexedDB"]
    UI -->|"resolve and health requests"| API["Stateless Go API"]
    API -->|"metadata requests"| Sources["Video providers"]
    UI -->|"official player or direct video"| Sources
```

The `/demo` route uses the same `Cinema` component as playback but supplies an in-memory sample and no progress callback. It does not call the library, save example rows or write play progress. `/help` explains where data lives and how to export it.

## Decisions to inspect

| Decision | Benefit and tradeoff | Implementation and proof |
|---|---|---|
| [Local-first PWA and stateless API](adr/0001-stack-go-svelte-local-first.md) | No account required; backup/restore and browser eviction must be explicit. | [Library](../web/src/lib/db/library.ts), [migration/collection tests](../web/src/lib/db/collections.spec.ts), [backup rules](../web/src/lib/backup.ts), [round-trip tests](../web/src/routes/backup.e2e.ts). |
| [Links, never media](adr/0002-links-only-no-media.md) | Avoids a media upload/encoding pipeline; a provider may remove or restrict a link. | [Provider policy](architecture/PROVIDERS.md), [resolver](../api/internal/resolve/resolve.go), [official player](../web/src/lib/ui/Cinema.svelte). |
| [3D is progressive enhancement](adr/0003-spot-3d.md) | Visual identity without requiring a capable GPU for the core library. | [Capability gate](../web/src/lib/capability.ts), [CSS/WebGL fan](../web/src/lib/ui/FanStack.svelte), [WebGL tests](../web/src/routes/webgl.e2e.ts). |
| [Official cinema controls](adr/0004-cinema-player.md) | Keeps one player control surface; provider chrome and fullscreen support remain provider/browser decisions. | [Cinema](../web/src/lib/ui/Cinema.svelte), [listen-only adapters](../web/src/lib/player/adapters.ts), [cinema E2E](../web/src/routes/cinema.e2e.ts). |

## Boundaries worth reviewing

- **Outbound URL fetch:** [fetch.go](../api/internal/fetch/fetch.go) restricts protocols and public addresses, including redirects. See its [tests](../api/internal/fetch/fetch_test.go) and the [architecture](architecture/ARCHITECTURE.md) for limits. Request-rate proxy trust is an operational setting, not decided by this UI change.
- **Shared parsing:** [testdata/urls.json](../testdata/urls.json) supplies shared provider vectors to Go and TypeScript. The browser derives supported canonical/embed URLs instead of trusting arbitrary embed HTML.
- **Backup input:** [backup.ts](../web/src/lib/backup.ts) validates the envelope and every item, rebuilds embeds, rejects invalid versions and over-capacity files, and plans merges. [backup-io.ts](../web/src/lib/backup-io.ts) checks file bytes before reading; [Library.importBackup](../web/src/lib/db/library.ts) writes the merge in one transaction.
- **Storage recovery:** [db/index.ts](../web/src/lib/db/index.ts) shares a pending open, then allows another attempt after a rejection. The home page reports failure without deleting a database.
- **Offline shell:** [service-worker.ts](../web/src/service-worker.ts) caches the app's own assets, excludes `/api`, external origins and ranges, and removes only obsolete `octa-shell-*` caches. IndexedDB has a separate additive schema upgrade.

## Verification layers and limits

| Layer | Command/source | What it does not prove |
|---|---|---|
| Rules and persistence | `cd web && pnpm test` | Visual appearance or Safari behavior. |
| Types and static app | `cd web && pnpm check && pnpm build` | Real provider availability or installation. |
| API | `cd api && go vet ./... && go test ./...` | Production proxy/hosting configuration. |
| Browser flows | `cd web && pnpm test:e2e` | Live YouTube/TikTok/Instagram: network and players are controlled stand-ins. |
| Physical | [MVP status](MVP_STATUS.md) | A passing headless run is not a physical iPhone/Android test. |

The focused MVP coverage exercises byte/schema limits, failure/retry, isolated demo, offline shell/cache upgrade, persisted watched/favorite state, and backup restore into a separate browser profile. Exact executed commands, results and remaining checks live in [MVP_STATUS.md](MVP_STATUS.md), not in badges or unqualified latency claims.

## Extend a feature

Start with the [product spec](product/SPEC.md) and the relevant ADR. Provider changes affect the shared URL vectors, the API provider/resolver and the browser player; a client-only URL check is not a server-side fetch guard. UI changes must preserve keyboard/touch operation and the CSS fallback. Use [CONTRIBUTING](../CONTRIBUTING.md) for setup and review expectations.
