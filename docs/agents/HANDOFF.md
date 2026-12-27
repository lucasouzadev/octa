# Handoff — iPhone feedback (4 items), 2026-12-27

## Goal (done when)
1. Home with a collection and no video: both actions in one centered row, down to 320px.
2. "Editar" is hidden on empty Todos/Favoritos.
3. With fewer than 2 orderable cards the header button is "Dados" (backup only, no tabs); else "Organizar".
4. Banners close with an X button and a swipe up.

## Approved (owner, 2026-12-27: "Sim")
- The 4 items; test first; commit and push of the branch. No PR, merge or deploy.
- Choices: button becomes "Dados"; banner closes with X and swipe.

## State
- Implementation: done, pushed on `claude/vigilant-lovelace-oxatxr` (`31a4d90`, `d6d7aea`, plus this handoff commit).
- Evidence: `qa8-feedback` failed 5/5 on phone before the code, then 15/15 on all projects; `pnpm check` 0 errors;
  `pnpm test` 381/381; full E2E 828 passed, 2 failed (old "Organizar" label in `large-screens`), 55 skipped;
  after the fix `large-screens` 11 passed, 7 skipped. Full suite not rerun after that one test edit.
- Screenshots (phone 320px, desktop) opened and read.
- Merge: not requested. Production: NOT RUN. QA on real iPhone/iPad: NOT RUN.

## Notes
- "Todos" counts as a card: one collection plus saved videos is 2 cards, so the button is "Organizar".
- The banner now takes taps and covers the header button while visible.
- Previous task merged: PR #50, main `bec4caa`.

## Next step
Owner tests on the iPhone and decides about PR and merge.

## Also open
Observability env vars; physical tests; Render `/healthz` and `CLIENT_IP_HEADER`; app icon;
"Continuar assistindo" card; `VITE_API_BASE` previews; flaky tests; fixed fixture dates; `docs/STATUS.md` stale.
