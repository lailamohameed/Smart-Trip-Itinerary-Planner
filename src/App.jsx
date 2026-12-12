import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTrip } from './context/TripProvider';
import Header from './components/Header';
import Toolbar from './components/Toolbar';
import ItineraryBoard from './components/ItineraryBoard';
import ConfirmDialog from './components/ConfirmDialog';
import ModalFrame from './components/ModalFrame';
import Toast from './components/Toast';
import { matches, newCard, newDay, seededTrip, totals } from './utils/helpers';
const ActivityDetailModal = lazy(() => import('./components/ActivityDetailModal'));
const ConflictModal = lazy(() => import('./components/ConflictModal'));
function readFilters() {
  const p = new URLSearchParams(window.location.search);
  return { query: p.get('q') || '', tag: p.get('tag') || '' };
}
function DayNameModal({ onSave, onClose }) {
  const [title, setTitle] = useState('');
  return (
    <ModalFrame
      title="Add a day"
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={e => {
          e.preventDefault();
          if (title.trim()) onSave(title.trim());
        }}
      >
        <label className="field">Day name<input
          required
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Day 3: Adventure"
        /></label>
        <button
          type="submit"
          className="primary"
        >Add day</button>
      </form>
    </ModalFrame>
  );
}
export default function App() {
  const {
    state,
    change,
    undo,
    redo,
    resolve,
    notify
  } = useTrip();
  const { trip, pending, conflict, notice } = state;
  const [filters, setFilters] = useState(readFilters);
  const [theme, setTheme] = useState('light');
  const [currency, setCurrency] = useState('L.E.');
  const [modal, setModal] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [conflictHidden, setConflictHidden] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const tripRef = useRef(trip);
  useEffect(() => {
    tripRef.current = trip;
  }, [trip]);
  const { query, tag } = filters;
  const days = useMemo(() => trip.days.filter(day => !day.archived), [trip.days]);
  const options = days.map(day => ({ id: day.id, title: day.title }));
  const optionsKey = JSON.stringify(options);
  const dayOptions = useMemo(() => JSON.parse(optionsKey), [optionsKey]);
  const summary = useMemo(() => totals(days.flatMap(day => day.cards)), [days]);
  const matched = useMemo(
    () => days.flatMap(day => day.cards).filter(card => matches(card, query, tag)).length,
    [days, query, tag]
  );
  useEffect(
    () => {
      const url = new URL(window.location.href);
      if (query) url.searchParams.set('q', query);
      else url.searchParams.delete('q');

      if (tag) url.searchParams.set('tag', tag);
      else url.searchParams.delete('tag');
      window.history.replaceState(null, '', url);
    },
    [query, tag]
  );
  useEffect(
    () => {
      const read = () => setFilters(readFilters());
      window.addEventListener('popstate', read);
      return () => window.removeEventListener('popstate', read);
    },
    []
  );
  useEffect(
    () => {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      return () => document.documentElement.classList.remove('dark');
    },
    [theme]
  );
  useEffect(
    () => {
      const update = () => setOnline(navigator.onLine);
      window.addEventListener('online', update);
      window.addEventListener('offline', update);
      return () => {
        window.removeEventListener('online', update);
        window.removeEventListener('offline', update);
      };
    },
    []
  );
  useEffect(() => {
    if (!conflict) setConflictHidden(false);
  }, [conflict]);
  const openAdd = useCallback(
    dayId => {
      const id = dayId || tripRef.current.days.find(day => !day.archived)?.id;
      setModal(id ? { kind: 'activity', dayId: id } : { kind: 'day' });
    },
    []
  );
  const onEdit = useCallback((card, dayId) => setModal({ kind: 'activity', card, dayId }), []);
  const onDelete = useCallback(
    (cardId, title) => setConfirmation({ message: `Delete “${title}”?`, action: () => change('DELETE_CARD', { cardId }) }),
    [change]
  );
  const onRename = useCallback((dayId, title) => change('RENAME_DAY', { dayId, title }), [change]);
  const onArchive = useCallback(
    (dayId, title) => setConfirmation({ message: `Archive “${title}” and hide its activities?`, action: () => change('ARCHIVE_DAY', { dayId }) }),
    [change]
  );
  const onDropCard = useCallback(
    (cardId, dayId, beforeId) => {
      if (!cardId || cardId === beforeId) return;
      if (!tripRef.current.days.some(day => day.cards.some(card => card.id === cardId))) return;
      change('MOVE_CARD', { cardId, dayId, beforeId });
      notify('Activity moved. Daily totals updated.');
    },
    [change, notify]
  );
  const onMove = useCallback(
    (cardId, dayId, direction) => {
      const cards = tripRef.current.days.find(day => day.id === dayId)?.cards || [];
      const index = cards.findIndex(card => card.id === cardId);
      if (direction === 'up') {
        if (index > 0) onDropCard(cardId, dayId, cards[index - 1].id);
      }
      else if (direction === 'down') {
        if (index >= 0 && index < cards.length - 1) onDropCard(cardId, dayId, cards[index + 2]?.id);
      }
      else onDropCard(cardId, dayId);
    },
    [onDropCard]
  );
  const closeModal = useCallback(() => setModal(null), []);
  const closeToast = useCallback(() => notify(null), [notify]);
  useEffect(
    () => {
      function shortcut(e) {
        if (!(e.ctrlKey || e.metaKey) || e.altKey || e.target.matches('input, textarea, select, [contenteditable]') || modal || confirmation || conflict) return;
        const key = e.key.toLowerCase();
        if (key === 'z') {
          e.preventDefault();
          e.shiftKey ? redo() : undo();
        }
        if (key === 'y') {
          e.preventDefault();
          redo();
        }
        if (key === 'n') {
          e.preventDefault();
          openAdd();
        }
      }
      window.addEventListener('keydown', shortcut);
      return () => window.removeEventListener('keydown', shortcut);
    },
    [undo, redo, openAdd, modal, confirmation, conflict]
  );
  function saveActivity(data, dayId) {
    if (modal.card) {
      change('EDIT_CARD', { cardId: modal.card.id, data, dayId });
    } else {
      change('ADD_CARD', { dayId, card: newCard(data) });
    }
    closeModal();
  }
  if (!state.hydrated) return (
    <main
      className="shell"
      aria-busy="true"
    >
      <p role="status">Loading saved trip…</p>
      <div className="grid grid-cols-3 gap-3 mt-4">
        {[1, 2, 3].map(n => (
          <div
            key={n}
            className="skeleton"
          />
        ))}
      </div>
    </main>
  );
  return (
    <main className="shell space-y-5">
      <Header
        trip={trip}
        summary={summary}
        currency={currency}
        pending={pending.length}
        online={online}
      />
      <Toolbar
        query={query}
        setQuery={query => setFilters(old => ({ ...old, query }))}
        tag={tag}
        setTag={tag => setFilters(old => ({ ...old, tag }))}
        currency={currency}
        setCurrency={setCurrency}
        theme={theme}
        setTheme={setTheme}
        budget={trip.budget}
        summary={summary}
        onBudget={budget => change('SET_BUDGET', { budget })}
        onAddDay={() => setModal({ kind: 'day' })}
        onAdd={() => openAdd()}
        undo={undo}
        redo={redo}
        canUndo={!!state.past.length}
        canRedo={!!state.future.length}
        onSeed={() => setConfirmation({ message: 'Replace this trip’s days with 520 demo activities? You can undo this.', action: () => change('REPLACE_TRIP', { trip: seededTrip(trip) }) })}
        onArchiveView={() => setModal({ kind: 'archive' })}
      />
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-xl font-bold">Your itinerary</h2>
        <p
          role="status"
          className="muted text-sm"
        >{matched} of {summary.count} activities · {days.length} active days</p>
        {conflict && conflictHidden && (
          <button
            className="danger"
            onClick={() => setConflictHidden(false)}
          >Resolve pending conflict</button>
        )}
      </div>
      <ItineraryBoard
        days={days}
        dayOptions={dayOptions}
        query={query}
        tag={tag}
        currency={currency}
        onEdit={onEdit}
        onMove={onMove}
        onDelete={onDelete}
        onDropCard={onDropCard}
        onAdd={openAdd}
        onRename={onRename}
        onArchive={onArchive}
      />
      <Suspense fallback={<p
        role="status"
        className="panel p-4"
      >Loading dialog…</p>}>
        {modal?.kind === 'activity' && (
          <ActivityDetailModal
            card={modal.card}
            dayId={modal.dayId}
            days={dayOptions}
            onSave={saveActivity}
            onClose={closeModal}
          />
        )}
        {conflict && !conflictHidden && !modal && !confirmation && (
          <ConflictModal
            conflict={conflict}
            onResolve={resolve}
            onClose={() => setConflictHidden(true)}
          />
        )}
      </Suspense>
      {modal?.kind === 'day' && (
        <DayNameModal
          onSave={title => {
            change('ADD_DAY', { day: newDay(title) });
            closeModal();
          }}
          onClose={closeModal}
        />
      )}
      {modal?.kind === 'archive' && (
        <ModalFrame
          title="Archived days"
          onClose={closeModal}
        >
          {trip.days.filter(day => day.archived).length
            ? trip.days.filter(day => day.archived).map(day => (
              <div
                className="flex justify-between items-center py-2"
                key={day.id}
              >
                <span>
                  {day.title}
                </span>
                <button
                  className="btn"
                  onClick={() => change('ARCHIVE_DAY', { dayId: day.id })}
                >Restore</button>
              </div>
            ))
            : (
              <p>No archived days.</p>
            )}
        </ModalFrame>
      )}
      {confirmation && (
        <ConfirmDialog
          message={confirmation.message}
          onClose={() => setConfirmation(null)}
          onConfirm={() => {
            confirmation.action();
            setConfirmation(null);
          }}
        />
      )}
      <Toast
        message={notice}
        onClose={closeToast}
      />
    </main>
  );
}
