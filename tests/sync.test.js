import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialTrip } from '../src/utils/helpers.js';
import { applyLatest } from '../src/mocks/syncLogic.js';
test(
  'last-write-wins ignores an older timestamp',
  () => {
    const trip = initialTrip();
    const card = trip.days[1].cards[0];
    const action = { type: 'EDIT_CARD', at: '2000-01-01T00:00:00Z', payload: { cardId: card.id, data: { title: 'Stale' } } };
    assert.equal(applyLatest(trip, action), trip);
    assert.equal(applyLatest(trip, { ...action, at: '2099-01-01T00:00:00Z' }).days[1].cards[0].title, 'Stale');
  }
);
