// Create a new object whenever a day or activity changes (Lecture 11).
function touch(record, at) {
  return {
    ...record,
    version: record.version + 1,
    lastModifiedAt: at
  };
}

function updateDay(days, id, update, at) {
  return days.map(day => {
    if (day.id !== id) return day;
    return touch(update(day), at);
  });
}

function moveCard(days, payload, at) {
  const { cardId, dayId, beforeId } = payload;
  const from = days.find(day => day.cards.some(card => card.id === cardId));
  const to = days.find(day => day.id === dayId && !day.archived);

  if (!from || !to || cardId === beforeId) return days;

  const oldCard = from.cards.find(item => item.id === cardId);
  const card = touch({ ...oldCard, ...payload.data }, at);

  return days.map(day => {
    if (day.id !== from.id && day.id !== to.id) return day;

    const cards = day.cards.filter(item => item.id !== cardId);

    if (day.id === to.id) {
      const index = cards.findIndex(item => item.id === beforeId);
      if (index === -1) cards.push(card);
      else cards.splice(index, 0, card);
    }

    return touch({ ...day, cards }, at);
  });
}

// Undo and redo restore content, but never turn version numbers backwards.
function restoreDays(oldDays, newDays, at) {
  const oldCards = oldDays.flatMap(day => day.cards);

  return newDays.map(day => {
    const oldDay = oldDays.find(item => item.id === day.id);
    const cards = day.cards.map(card => {
      const old = oldCards.find(item => item.id === card.id);
      if (old && JSON.stringify(old) === JSON.stringify(card)) return old;

      return touch({
        ...card,
        version: Math.max(old?.version || 0, card.version)
      }, at);
    });

    if (oldDay && oldDay.title === day.title &&
        oldDay.archived === day.archived &&
        cards.length === oldDay.cards.length &&
        cards.every((card, i) => card === oldDay.cards[i])) {
      return oldDay;
    }

    return touch({
      ...day,
      cards,
      version: Math.max(oldDay?.version || 0, day.version)
    }, at);
  });
}

// The same pure function is used for the local state and mock server.
export function apply(trip, action) {
  const { type, payload, at } = action;
  let days = trip.days;

  switch (type) {
    case 'ADD_DAY':
      days = [...days, payload.day];
      break;

    case 'RENAME_DAY':
      days = updateDay(days, payload.dayId, day => ({
        ...day,
        title: payload.title
      }), at);
      break;

    case 'ARCHIVE_DAY':
      days = updateDay(days, payload.dayId, day => ({
        ...day,
        archived: !day.archived
      }), at);
      break;

    case 'ADD_CARD':
      days = updateDay(days, payload.dayId, day => ({
        ...day,
        cards: [...day.cards, payload.card]
      }), at);
      break;

    case 'EDIT_CARD':
    case 'DELETE_CARD': {
      const owner = days.find(day => day.cards.some(card => card.id === payload.cardId));
      if (!owner) return trip;

      // Editing and changing the day is one action, so undo and rollback are atomic.
      if (type === 'EDIT_CARD' && payload.dayId && payload.dayId !== owner.id) {
        days = moveCard(days, payload, at);
        if (days === trip.days) return trip;
        break;
      }

      let cards;
      if (type === 'EDIT_CARD') {
        cards = owner.cards.map(card => {
          if (card.id !== payload.cardId) return card;
          return touch({ ...card, ...payload.data }, at);
        });
      } else {
        cards = owner.cards.filter(card => card.id !== payload.cardId);
      }

      days = updateDay(days, owner.id, day => ({ ...day, cards }), at);
      break;
    }

    case 'MOVE_CARD':
      days = moveCard(days, payload, at);
      if (days === trip.days) return trip;
      break;

    case 'SET_BUDGET':
      return { ...trip, budget: payload.budget, version: trip.version + 1 };

    case 'REPLACE_TRIP':
      days = restoreDays(days, payload.trip.days, at);
      return { ...payload.trip, days, version: trip.version + 1 };

    default:
      return trip;
  }

  return { ...trip, days, version: trip.version + 1 };
}

export function initialState(trip) {
  return {
    trip,
    confirmed: trip,
    pending: [],
    past: [],
    future: [],
    conflict: null,
    notice: null,
    hydrated: false
  };
}

// Re-apply queued changes after a server response.
function replay(base, pending) {
  let trip = base;
  for (const action of pending) {
    trip = apply(trip, action);
  }
  return trip;
}

// Keep unchanged object references so React.memo can skip them.
function reuse(previous, next) {
  const days = next.days.map(day => {
    const old = previous.days.find(item => item.id === day.id);
    if (!old) return day;
    if (JSON.stringify(old) === JSON.stringify(day)) return old;

    const cards = day.cards.map(card => {
      const before = old.cards.find(item => item.id === card.id);
      if (before && JSON.stringify(before) === JSON.stringify(card)) return before;
      return card;
    });
    return { ...day, cards };
  });
  return { ...next, days };
}

function changeTrip(state, change) {
  const trip = apply(state.trip, change);
  if (trip === state.trip) return state;

  return {
    ...state,
    trip,
    pending: [...state.pending, change],
    past: [...state.past, { trip: state.trip, id: change.id }].slice(-50),
    future: []
  };
}

function restoreHistory(state, action, undo) {
  const stack = undo ? state.past : state.future;
  if (stack.length === 0) return state;

  const previous = stack[stack.length - 1].trip;
  const change = {
    ...action.change,
    type: 'REPLACE_TRIP',
    payload: { trip: previous }
  };
  const current = { trip: state.trip, id: change.id };

  return {
    ...state,
    trip: apply(state.trip, change),
    pending: [...state.pending, change],
    past: undo ? state.past.slice(0, -1) : [...state.past, current],
    future: undo ? [...state.future, current] : state.future.slice(0, -1)
  };
}

export default function tripReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.saved, hydrated: true, notice: action.message || null };

    case 'CHANGE':
      return changeTrip(state, action.change);

    case 'UNDO':
      return restoreHistory(state, action, true);

    case 'REDO':
      return restoreHistory(state, action, false);

    case 'ACK': {
      if (state.pending[0]?.id !== action.id) return state;
      const pending = state.pending.slice(1);
      return {
        ...state,
        confirmed: action.trip,
        pending,
        trip: reuse(state.trip, replay(action.trip, pending)),
        conflict: null
      };
    }

    case 'ROLLBACK': {
      if (state.pending[0]?.id !== action.id) return state;
      const pending = state.pending.slice(1);
      return {
        ...state,
        pending,
        trip: reuse(state.trip, replay(state.confirmed, pending)),
        past: [],
        future: [],
        conflict: null,
        notice: 'Sync failed (500). The failed change was reverted.'
      };
    }

    case 'CONFLICT':
      return { ...state, conflict: action.conflict };

    case 'RESOLVE': {
      if (!state.conflict) return state;
      let confirmed = state.confirmed;
      let pending = state.pending.slice(1);
      let notice = 'Server version selected.';

      if (action.keep) {
        pending = [{ ...state.pending[0], force: true }, ...pending];
        notice = 'Retrying your version.';
      } else {
        confirmed = state.conflict.server;
      }

      return {
        ...state,
        confirmed,
        pending,
        trip: reuse(state.trip, replay(confirmed, pending)),
        conflict: null,
        past: [],
        future: [],
        notice
      };
    }

    case 'NOTICE':
      return { ...state, notice: action.message };

    default:
      return state;
  }
}
