# Verification checklist and required evidence

## Verified in this environment

- All 17 pure reducer and helper tests passed using Node's built-in test runner, including atomic edit-and-move undo and rollback. See `npm test`.
- All 30 JS/JSX files had zero syntax diagnostics using the installed TypeScript parser, without converting the project to TypeScript.
- npm registry DNS resolution failed (`EAI_AGAIN`), so dependency installation and browser-based verification could not be completed.

## Required before submission — not yet verified

| Check | Evidence to save |
| --- | --- |
| `npm run lint` | Terminal result showing zero errors; resolve any issues first |
| `npm run build` | Screenshot of output showing lazy chunks for ActivityDetailModal and ConflictModal |
| Browser workflows | CRUD, archive/restore, rollups, both conflict choices, offline queue/reconnect and reload, URL filters, keyboard shortcuts, drag/drop |
| Accessibility | Run axe DevTools or axe-core on main screen and each modal; save the real report after resolving serious/critical issues |
| Performance | Seed 520 activities and record React Profiler or Chrome Performance trace; export actual trace/screenshot and add measurements to analysis |
| Git | Upload the reviewed repository to your own GitHub; keep descriptive commits |

Do not substitute this file for the actual audit report or profiler export. The provided performance discussion is a rationale, not measured evidence. For fully offline reload, verify the production preview with the service worker already active. For the 500/409 controls, select the response before making the next change and allow the queue to settle between demos. Undo/redo history resets after rollback/conflict or reload. Costs use fixed demo conversion rates. The mock server uses localStorage, not a remote collaborative service.
