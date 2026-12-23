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
- Slices 1-4 done (delete screens and drawings, keyboard, large-screen menus and panels, rules).
- Check PASS, unit 381/381, full E2E 815 passed / 55 skipped by project (2026-12-23, `cedb480`).
- `qa1` R1.3 and `qa3` R3.9 now run at phone size: they test the bottom sheet and its crown, which the large-screen menu does not use.
- Owner chose (2026-12-23): the large-screen Move menu shows the video preview inside it. Done.
- Merge: no PR. Production: not deployed. Branch CI: N/A (runs only on main/PR).
- Real iPhone/iPad keyboard: NOT RUN.

## Also open
Observability env vars; physical tests; Render `/healthz` and `CLIENT_IP_HEADER`; app icon;
"Continuar assistindo" card; `VITE_API_BASE` previews; flaky tests; fixed fixture dates; `docs/STATUS.md` stale.
