# Smart Trip & Itinerary Planner — SW302 Assignment 3

A React single-page trip planner with a local itinerary, optimistic changes, and a simulated server. The interface uses a rose-pink palette and supports dark mode. Costs are stored in Egyptian pounds; USD and EUR are illustrative fixed conversions, not real-time exchange rates.

## Setup

Install Node.js 20+ and open this folder in VS Code. In its terminal:

```sh
npm install
npm run dev
```

Open the localhost URL printed by Vite. The MSW worker is generated automatically by the installation script. If needed, run `npx msw init public --save` and restart Vite. Use localhost or HTTPS (service workers and UUIDs require a secure context).

```sh
npm test          # reducer/helper tests (no external test framework)
npm run format    # Prettier
npm run lint      # ESLint, React, and JSX accessibility rules
npm run build     # Vite production chunks and offline shell
npm run preview   # test the production build locally
```

## Quick demo

- Add a day, then add an activity. Change the title, duration, cost, and tags. Edit, move, delete, and archive.
- Change the budget and add an activity longer than 720 minutes to see the warnings.
- Use the search and tag filters. Refresh to check the URL and stored data.
- Drag a card onto another card to insert before it, or onto a column to append. Keyboard users can use the day selector and up/down buttons.
- Choose HTTP 500 from **Simulate next sync**, then edit a card. The optimistic change should revert after the simulated response. Select HTTP 409 before an edit to test both conflict choices. Each setting applies to one request.
- Use DevTools offline mode; make changes, then reconnect. Use the production preview for an offline reload test after one successful online visit and service-worker activation.
- Select **Seed 520 activities** and confirm. This replaces the active trip dataset; undo can restore the earlier itinerary. Scroll a column to see custom windowing.

## Architecture & Engineering Trade-offs

The application uses the component-tree model from the lectures. `App` coordinates the interface and passes props and callback functions to `Header`, `Toolbar`, and `ItineraryBoard`. The board creates a `DayColumn` for every active day, and each column renders its `ActivityCard` children. Dialog components handle editing and confirmation without putting temporary input values into global state. This separates the display layer from itinerary logic and makes individual components reusable.

`TripProvider` combines Context with `useReducer`, following the Todo example in Lecture 11. All itinerary mutations are dispatched as descriptive actions. The reducer creates new objects and arrays with the spread operator, `map`, and `filter`, preserving unchanged references wherever possible. This is important because React compares references when determining updates. Undo and redo use bounded history snapshots, which are easy to understand but use additional memory. History is session-local and is cleared after rollback or conflict resolution to avoid restoring invalid snapshots. Editing and moving a card in one form submission is one reducer action so it can be undone or rolled back together.

The local storage module serializes the visible trip, acknowledged server copy, and pending operations into JSON. On hydration, the provider restores these values. Effects synchronize changes with browser storage, read and write URL search parameters, attach keyboard and network listeners, apply the selected theme, and start a thirty-second synchronization timer. Cleanup removes listeners and clears timers. Filters are kept outside trip data so sharing a filtered URL does not alter the itinerary itself.

Optimistic changes update the local reducer immediately and enter a pending queue. The API module sends operations through fetch, and Mock Service Worker intercepts requests with artificial latency. A successful response updates the acknowledged snapshot. A 500 response removes the failed operation and replays remaining operations on the confirmed state. This allows later independent edits to survive a rollback. Version mismatches produce a conflict dialog; choosing the server discards the conflicting operation, while keeping the local version requests an explicit forced retry. Timestamps support last-write-wins when versions match. This is a browser-based simulation, not a real shared backend across different devices.

Performance optimization follows Lecture 11. `useMemo` derives rollups and filtered collections without storing duplicate totals. `useCallback` stabilizes event handler references passed to memoized cards. `React.memo` prevents unnecessary rendering of unchanged columns; custom windowing limits how many cards are mounted in long columns. Lazy loading splits the activity and conflict dialogs into separate chunks. The trade-off is additional bookkeeping for scroll position and stable props, but it avoids rendering every card in the seeded dataset.

One debugging challenge involved the optimistic rollback. Restoring a single earlier snapshot could erase a subsequent independent edit while a request was in progress. The implementation instead keeps an acknowledged base and replays remaining pending actions. A reducer test verifies that rolling back a failed budget update preserves a subsequently added day. This was tested directly in Node; real network interception, browser performance, and accessibility still need interactive verification.

## Verification and limitations

See `docs/verification.md` and `docs/performance-analysis.md`. Do not present the checklist as a completed audit: browser runtime, axe, performance profiling, production build, and lint must be verified on a machine that can install dependencies. The simulated server is local to the browser. Undo/redo uses full-trip snapshots, and rollback/conflict clears history; interdependent queued changes and offline storage limits merit further testing. No screenshots or GitHub history are fabricated.

## Suggested Git commits

Create a repository after testing and commit meaningful stages as you review them: project setup, reducer/context/storage, itinerary UI, sync and conflicts, keyboard and performance, and verified documentation. Commit actual changes, not invented history.
