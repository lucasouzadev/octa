# Handoff — delete screens, keyboard, large-screen menus, 2026-12-23

## Goal
Spec: `docs/specs/2026-12-23-delete-keyboard-large-screens.md` (its "done when" list is the acceptance).

## Approved (owner, 2026-12-23: "Sim, tudo")
- Delete screens, keyboard on small screens, menus and panels on large screens, project rules, tests,
  commit and push of the branch. No PR, merge or deploy.
- Large screens: More and Move are menus beside the button; Organize and Edit video are centered panels.
  Phones (landscape included) keep the sheet. Delete stays full-screen orange everywhere.
- Drawings: trash = card falling into a filled bin; search = magnifier over two cards.
  This replaces "search and trash drawings unchanged".
- Earlier task (empty states, `3600fa5`): done; library fan and Organize on the empty library stay.

## State
- Slice 1 (delete screens, drawings): done; `delete-screens` + `empty-states` PASS (22, 14 skipped by project), check PASS, test 380/380.
- Slices 2 (keyboard), 3 (large screens), 4 (rules): not started.
- Merge: no PR. Production: not deployed. Branch CI: N/A (runs only on main/PR).
- Last full E2E, on `74085f3`: FAIL, 8 failures in `qa2`, fixed in `3600fa5` (`qa2` 63/63). Full suite not repeated since.
- Real iPhone/iPad: NOT RUN.

## Also open
Observability env vars; physical tests; Render `/healthz` and `CLIENT_IP_HEADER`; app icon;
"Continuar assistindo" card; `VITE_API_BASE` previews; flaky tests; fixed fixture dates; `docs/STATUS.md` stale.
