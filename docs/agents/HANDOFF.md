# Handoff — empty states and Organize on an empty library, 2026-12-23

## Goal
Done when: empty screens are centered, action buttons sit side by side without overflow at 320px,
the library shows a stacked-cards drawing and the empty collection a single card, and Organize on an
empty library shows only Data (import/export).

## Approved (owner, 2026-12-23)
- Direction "A, leque" (stacked cards, filled shapes). Search and trash drawings unchanged.
- Empty library: the Organize button stays (only way to restore a backup); the sheet shows only Data.
- Edits, tests, commit and push of the branch. No PR, merge or deploy.

## State
- Implementation: done on `claude/vigilant-lovelace-oxatxr`. Files: `lib/ui/Illustration.svelte`,
  `lib/ui/OrganizeSheet.svelte` (`dataOnly`), `routes/+page.svelte`, `routes/c/[id]/+page.svelte`,
  `routes/backup.e2e.ts`, `routes/empty-states.e2e.ts`, `docs/design/DESIGN.md`.
- Merge: no PR. Production: not deployed. Branch CI: N/A (runs only on main/PR).
- PASS: `pnpm check` (0 errors), `pnpm test` (380/380).
- PASS: E2E empty-states, organize, organize-pages, backup, qa4, qa5, tilt, first-visit, search
  (232 passed, 14 skipped), run before the 320px margin fix below.
- Full E2E suite, with the margin fix: IN PROGRESS at commit time; not a PASS until its result is recorded.
- Real iPhone/iPad: NOT RUN.

## Fix round
- Empty collection at 320px: buttons were 7px from the edge (found in a screenshot; the spec only checked
  overflow). Tighter pills below 360px; the spec now requires 16px margins.

## Next step
- Read the full E2E result; heal or report. Then the owner checks on a real iPhone/iPad and decides on a PR.

## Also open
Observability env vars; physical tests; Render `/healthz` and `CLIENT_IP_HEADER`; app icon;
"Continuar assistindo" card; `VITE_API_BASE` previews; flaky tests; fixed fixture dates; `docs/STATUS.md` stale.
