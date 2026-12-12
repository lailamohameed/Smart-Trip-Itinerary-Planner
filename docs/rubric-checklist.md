# Assignment 3 rubric checklist

Source: Assignment 3.pdf, sections I–V and grading rubric, pages 1–6.

| Area | Code / evidence | Status |
| --- | --- | --- |
| Setup, required structure, Vite/Tailwind, ESLint/Prettier | package.json, src, config files | Code/config present; install, lint and build unverified |
| Day and activity CRUD, rollups, overpacked warning | reducer, DayColumn, Header, Toolbar | Node tests passed; browser verification needed |
| URL filters and resilient UI | App, ErrorBoundary, Toast, ConfirmDialog | Implemented; browser verification needed |
| Custom drag/drop and shortcuts | ActivityCard, DayColumn, App | Implemented; browser verification needed |
| Reducer/context and persistence | TripProvider, storage, reducer | Node reducer tests passed; actual offline reload unverified |
| Local state, effects and history | App, TripProvider, reducer, modal components | Undo/redo tests passed; browser verification needed |
| Optimistic updates, rollback, conflict, sync | TripProvider, mocks, api, ConflictModal | Logic tests passed; MSW network/409 and timers need browser verification |
| Performance, memoization, virtualization and lazy chunks | App, DayColumn, ActivityCard | Implemented; real profiler and build screenshots missing |
| Accessibility | Native dialog, labels, keyboard move controls and ARIA status | Implemented; axe/WCAG audit not yet run |
| Artifacts and Git | README and docs | Actual audit, profiler export, build screenshot and Git history still required |

The project aims to implement the rubric, not to guarantee a score. The 50 understanding marks depend on the student's own discussion. See verification.md for remaining tests and limitations.
