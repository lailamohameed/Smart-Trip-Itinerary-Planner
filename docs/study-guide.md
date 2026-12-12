# Study guide — simplified code

The project follows the lecture examples wherever possible. It is not restricted to those examples because Assignment 3 explicitly requires additional browser APIs and MSW. Read the following files in order and practice explaining them without memorizing the wording.

| File | Lecture concept | What to explain |
| --- | --- | --- |
| `utils/helpers.js` | JS strings, arrays, loops | How totals and filters work |
| `components/ActivityCard.jsx` | JSX, props, events, React.memo | Why callbacks travel through props |
| `components/ActivityDetailModal.jsx` | useState, forms | How controlled inputs change |
| `context/tripReducer.js` | Lecture 11 slides 21–29 | Why state updates return new arrays/objects |
| `context/TripProvider.jsx` | Lecture 11 slides 32–34, 36–43 | How dispatch and context share state |
| `services/storage.js` | localStorage, JSON | Why data is converted to a string |
| `App.jsx` | Lecture 10 slides 31–36, Lecture 11 memoization | How effects run and clean up; how callbacks remain stable |
| `components/DayColumn.jsx` | useMemo, filter, slice | How totals, filtering and the eight-card window work |
| `services/api.js` | Lecture 9 slides 4–11 | How fetch, promises and await work |
| `mocks/handlers.js` | assignment-specific MSW | How fake 500 and 409 responses are produced |
| `components/ModalFrame.jsx` | refs and effects; assignment-specific dialog | Why showModal traps focus and Escape closes it |

## Additional requirements to learn separately

- `crypto.randomUUID()`, URLSearchParams, drag-and-drop dataTransfer, browser online/offline events, service worker cache, MSW, React.lazy and Suspense, ErrorBoundary, ARIA, and virtualization.
- The sync model keeps a confirmed trip and a pending queue. A failed operation is removed; the remaining queue is applied again. A 409 pauses syncing until a version is chosen.
- The mock server is local; fixed currency rates are demonstrations. History is session-local and resets after conflict or rollback.

## Before submission

Run the real browser and evidence checks in `verification.md`. Do not claim zero axe issues, measured performance, or a successful production build until these are verified. The rubric includes discussion marks, so explain the actual code and changes in your own words.
