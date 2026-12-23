# OWNER_DECISIONS — octa

Dated log of the owner's standing instructions (format and rules: `docs/agents/standard/OWNER-DECISIONS-TEMPLATE.md`).
Newest first. Never delete: mark `SUPERSEDED by <date>`. The current one-line rule lives in `AGENTS.md`.

## 2026-11-19 — QA round 3 (iPhone, 13 items)
Approved plan 2026-11-20: one branch `fix/qa-round-3`, one PR, one commit per item. Decisions: the docked input system is dropped and the paste/new-collection screens return to a plain field (supersedes the QA round 1 docked-input rule); Favoritos is a new matte green `#2F6B4F` (not the success green); full screen = center and enlarge the picture. Details: `docs/design/DESIGN.md` § QA round 3.

## 2026-11-19 — Name and repository
Project name **octa**, repository `lucasouzadev/octa`. Prototype PDF added at `docs/design/prototype.pdf`.

## 2026-11-19 — Visual prototype approved
Owner approved the 6-screen prototype "extremely" (paste link, library, collection stack, player, dead link, desktop player). It is the visual source of truth until a later dated entry changes it. Canvas and PDF: `docs/design/README.md`.

## 2026-11-19 — Interface direction
Lots of empty space, content first. Same layout on mobile, tablet and desktop. Black and white by default; screens of a single solid color for action moments. 3D elements, used sparingly ("pontual"). Few buttons, objective; focus on content and the user's action. References: quote card (3 pill actions), "My things" fanned collections, single-color onboarding, iPad player with thumbnail timeline, stacked newspapers.

## 2026-11-19 — Stack
Go for the backend (owner wants to learn Go; least-used language in the owner's GitHub). Svelte 5 + SvelteKit PWA for the front (also new to the owner). Advanced front-end tech for UI/UX: Threlte (Three.js) for spot 3D, View Transitions API, container queries, fluid type, oklch colors.

## 2026-11-19 — Data on the device
v1 keeps the library only on the device (IndexedDB) with JSON export/import. No login, no sync.

## 2026-11-19 — Product
A video platform with no uploads: everything through links (Reels, Shorts, long YouTube videos, direct videos). The app builds a viewer the user watches whenever they want, while the link lives. The Pocket Feeds screen recording is a visual reference only — never copy its name, icon, copy or code.

## 2026-11-19 — Working style
The project follows agent-kit (https://github.com/lucasouzadev/agent-kit-skill): mandatory track, approval gate, decisions through AskUserQuestion, replies in pt-BR.

## 2026-12-23 — Delete screens, keyboard, large screens
Delete screens must not overlap on any size; they stay full-screen orange. Trash = card falling into a filled black bin; search = filled magnifier over two cards. On small screens the keyboard never hides the field or the main button. On large screens (both sides >= 600px) Mais and Mover are menus beside the button and Organizar and Editar vídeo are centered panels; phones keep the bottom sheet. Added the same day: the large-screen Mover menu shows the video preview inside it, above the title.
