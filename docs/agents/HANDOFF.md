# Handoff — empty states and Organize on an empty library, 2026-12-23

## Goal
Done when: empty screens are centered, action buttons sit side by side without overflow at 320px,
the library shows a stacked-cards drawing and the empty collection a single card, and Organize on an
empty library shows only Data (import/export).

## Approved (owner, 2026-12-23)
- Direction "A, leque" (stacked cards, filled shapes).
- Empty library: the Organize button stays; the sheet shows only Data.
- Plan "Sim": failing E2E first; edit Illustration.svelte, both screens, OrganizeSheet, DESIGN.md;
  run tests; push the branch. Search and trash drawings unchanged. No PR, merge or deploy.

## State
- Branch `claude/vigilant-lovelace-oxatxr`; no PR; CI N/A (runs only on main/PR).

## Also open
Observability env vars; physical tests; Render `/healthz` and `CLIENT_IP_HEADER`; app icon;
"Continuar assistindo" card; `VITE_API_BASE` previews; flaky tests; fixed fixture dates; `docs/STATUS.md` stale.

## Next step (2026-12-23)
- `web/src/routes/empty-states.e2e.ts` written; before implementation: 15/15 FAIL (expected). Not re-run since.
- Fix first, in that test: line 10 assertion label uses `innerText()` (may throw on SVG; use `String(item)`);
  line 42 "exemplo" is a link, not a button.
- No production code edited yet. Then: `lib/ui/Illustration.svelte`, `routes/+page.svelte`, `routes/c/[id]/+page.svelte`,
  `lib/ui/OrganizeSheet.svelte` (prop `dataOnly`), `docs/design/DESIGN.md` (lines 83, 99),
  `routes/backup.e2e.ts` helper (click the Dados tab only if present).
- Verify: E2E empty-states, organize, organize-pages, backup, qa4, qa5, tilt, first-visit, search; `pnpm check`;
  `pnpm test`; full E2E; screenshots to the owner.
