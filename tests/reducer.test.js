import { test } from 'node:test';
import assert from 'node:assert/strict';
import reducer, { initialState, apply } from '../src/context/tripReducer.js';
import { initialTrip, newDay, newCard, totals, seededTrip, matches } from '../src/utils/helpers.js';
const action = (type, payload) => ({
  type,
  payload,
  id: crypto.randomUUID(),
  at: new Date().toISOString()
});
const setup = () => initialState(initialTrip());
const change = (state, type, payload) => reducer(state, { type: 'CHANGE', change: action(type, payload) });
const card = () => newCard({
  title: 'Test',
  notes: '',
  duration: 800,
  cost: 500,
  tags: ['Food']
});
const ack = state => reducer(
  state,
  { type: 'ACK', id: state.pending[0].id, trip: JSON.parse(JSON.stringify(apply(state.confirmed, state.pending[0]))) }
);
test(
  'day add and rename',
  () => {
    let s = setup();
    const day = newDay('New day');
    s = change(s, 'ADD_DAY', { day });
    s = change(s, 'RENAME_DAY', { dayId: day.id, title: 'Renamed' });
    assert.equal(s.trip.days.at(-1).title, 'Renamed');
  }
);
test(
  'archive and restore',
  () => {
    let s = setup();
    const id = s.trip.days[0].id;
    s = change(s, 'ARCHIVE_DAY', { dayId: id });
    assert.equal(s.trip.days[0].archived, true);
    s = change(s, 'ARCHIVE_DAY', { dayId: id });
    assert.equal(s.trip.days[0].archived, false);
  }
);
test(
  'add, edit and delete card without mutating originals',
  () => {
    let s = setup();
    const old = s.trip;
    const c = card();
    s = change(s, 'ADD_CARD', { dayId: old.days[0].id, card: c });
    s = change(s, 'EDIT_CARD', { cardId: c.id, data: { title: 'Changed' } });
    assert.equal(s.trip.days[0].cards[0].title, 'Changed');
    assert.equal(old.days[0].cards.length, 0);
    s = change(s, 'DELETE_CARD', { cardId: c.id });
    assert.equal(s.trip.days[0].cards.length, 0);
  }
);
test(
  'daily rollup and overpacked calculation',
  () => {
    let s = setup();
    s = change(s, 'ADD_CARD', { dayId: s.trip.days[0].id, card: card() });
    assert.deepEqual(totals(s.trip.days[0].cards), { cost: 500, duration: 800, count: 1 });
    assert.ok(totals(s.trip.days[0].cards).duration > 720);
  }
);
test(
  'move across days',
  () => {
    let s = setup();
    const id = s.trip.days[1].cards[0].id;
    s = change(s, 'MOVE_CARD', { cardId: id, dayId: s.trip.days[2].id });
    assert.equal(s.trip.days[2].cards[0].id, id);
    assert.equal(s.trip.days[1].cards.length, 1);
  }
);
test(
  'reorder within day',
  () => {
    let s = setup();
    const day = s.trip.days[1];
    s = change(s, 'MOVE_CARD', { cardId: day.cards[1].id, dayId: day.id, beforeId: day.cards[0].id });
    assert.equal(s.trip.days[1].cards[0].id, day.cards[1].id);
  }
);
test(
  'budget update',
  () => {
    const s = change(setup(), 'SET_BUDGET', { budget: 100 });
    assert.equal(s.trip.budget, 100);
  }
);
test(
  'multi-level undo redo',
  () => {
    let s = setup();
    s = change(s, 'SET_BUDGET', { budget: 100 });
    s = change(s, 'SET_BUDGET', { budget: 200 });
    s = reducer(s, { type: 'UNDO', change: action() });
    assert.equal(s.trip.budget, 100);
    s = reducer(s, { type: 'UNDO', change: action() });
    assert.equal(s.trip.budget, 5000);
    s = reducer(s, { type: 'REDO', change: action() });
    s = reducer(s, { type: 'REDO', change: action() });
    assert.equal(s.trip.budget, 200);
  }
);
test(
  'optimistic rollback keeps a later independent change',
  () => {
    let s = setup();
    s = change(s, 'SET_BUDGET', { budget: 100 });
    s = change(s, 'ADD_DAY', { day: newDay('Later') });
    s = reducer(s, { type: 'ROLLBACK', id: s.pending[0].id });
    assert.equal(s.trip.budget, 5000);
    assert.equal(s.trip.days.at(-1).title, 'Later');
    assert.equal(s.pending.length, 1);
  }
);
test(
  'ack preserves unaffected day reference',
  () => {
    let s = setup();
    const old = s.trip.days[1];
    s = change(s, 'ADD_CARD', { dayId: s.trip.days[0].id, card: card() });
    s = ack(s);
    assert.equal(s.pending.length, 0);
    assert.equal(s.trip.days[1], old);
  }
);
test(
  'conflict choose server',
  () => {
    let s = setup();
    s = change(s, 'SET_BUDGET', { budget: 100 });
    s = reducer(
      s,
      { type: 'CONFLICT', conflict: { local: s.trip, server: { ...s.confirmed, budget: 6000, version: 1 } } }
    );
    s = reducer(s, { type: 'RESOLVE', keep: false });
    assert.equal(s.trip.budget, 6000);
    assert.equal(s.pending.length, 0);
  }
);
test(
  'conflict keep local queues forced retry',
  () => {
    let s = setup();
    s = change(s, 'SET_BUDGET', { budget: 100 });
    s = reducer(
      s,
      { type: 'CONFLICT', conflict: { local: s.trip, server: { ...s.confirmed, budget: 6000, version: 1 } } }
    );
    s = reducer(s, { type: 'RESOLVE', keep: true });
    assert.equal(s.trip.budget, 100);
    assert.equal(s.pending[0].force, true);
  }
);
test(
  'seed 520 cards and filter',
  () => {
    const t = seededTrip(initialTrip());
    assert.equal(totals(t.days.flatMap(d => d.cards)).count, 520);
    assert.equal(matches({ title: 'Museum', notes: '', tags: ['Sightseeing'] }, 'MUSEUM', 'Sightseeing'), true);
  }
);
test(
  'metadata increases after edit',
  () => {
    let s = setup();
    const c = s.trip.days[1].cards[0];
    s = change(s, 'EDIT_CARD', { cardId: c.id, data: { cost: 42 } });
    assert.equal(s.trip.days[1].cards[0].version, c.version + 1);
    assert.ok(s.trip.days[1].cards[0].lastModifiedAt);
  }
);

test('editing and moving a card is one undoable change', () => {
  let state = setup();
  const source = state.trip.days[1];
  const destination = state.trip.days[2];
  const original = source.cards[0];
  state = change(state, 'EDIT_CARD', {
    cardId: original.id,
    dayId: destination.id,
    data: { title: 'Moved and edited', cost: 99 }
  });
  assert.equal(state.pending.length, 1);
  assert.equal(state.trip.days[2].cards[0].title, 'Moved and edited');
  assert.equal(state.trip.days[2].cards[0].cost, 99);
  state = reducer(state, { type: 'UNDO', change: action() });
  assert.equal(state.trip.days[1].cards[0].title, original.title);
  assert.equal(state.trip.days[2].cards.length, 0);
});

test('failed edit and move restores the original card and totals', () => {
  let state = setup();
  const original = state.trip;
  state = change(state, 'EDIT_CARD', {
    cardId: original.days[1].cards[0].id,
    dayId: original.days[2].id,
    data: { cost: 999 }
  });
  state = reducer(state, { type: 'ROLLBACK', id: state.pending[0].id });
  assert.deepEqual(state.trip, original);
});
