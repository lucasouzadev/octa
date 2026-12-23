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
- Full E2E on `74085f3`: FAIL, 784 passed, 24 skipped, 8 failed, all in `qa2.e2e.ts` (see Fix round).
- After the test fixes: `qa2` PASS (63/63). App code is unchanged since the full run; the full suite was not repeated.
- Real iPhone/iPad: NOT RUN.

## Fix round
- Empty collection at 320px: buttons were 7px from the edge (found in a screenshot; the spec only checked
  overflow). Tighter pills below 360px; the spec now requires 16px margins.
- `qa2` illustrations: the test still required the old line art; it now checks 3 cards (library) and 1 (collection).
- `qa2` fields on `/c/new`: the test read the input before hydration; it now waits for it.

## Next task (investigated, NOT approved: spec and owner "yes" first)
Owner asked on 2026-12-23: review the delete illustrations, the keyboard on small screens, and no bottom
sheets on large screens (panels and components adapted to each screen type).
- `DangerScreen.svelte`: picture overlaps the title at 320x568 and title, text and buttons at 844x390;
  on desktop the picture floats far from the text. Trash and search are still line art.
- Keyboard (simulated by a shorter viewport): the main button is cut in `/add` and `/c/new` at 390px,
  in Edit video at 320px, and in all three in landscape. Real iOS keyboard: NOT RUN.
- `Sheet.svelte`: all four sheets are bottom-anchored at 834px and 1440px. `CreateMenu` is already a popover.
- Conflict to record once approved: "same layout everywhere" (AGENTS.md section 4, DESIGN.md, OWNER_DECISIONS 2026-11-19).

## Also open
Observability env vars; physical tests; Render `/healthz` and `CLIENT_IP_HEADER`; app icon;
"Continuar assistindo" card; `VITE_API_BASE` previews; flaky tests; fixed fixture dates; `docs/STATUS.md` stale.
