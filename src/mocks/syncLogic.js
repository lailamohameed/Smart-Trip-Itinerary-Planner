import { apply } from '../context/tripReducer.js';
// Last-write-wins for competing writes with a matching base version.
// A mismatched base version is handled separately by the 409 handler.
export function applyLatest(server, change) {
  const p = change.payload || {};
  let record = null;
  if (p.cardId) {
    record = server.days.flatMap(day => day.cards).find(card => card.id === p.cardId);
  } else if (['RENAME_DAY', 'ARCHIVE_DAY'].includes(change.type)) {
    record = server.days.find(day => day.id === p.dayId);
  }
  if (record && Date.parse(change.at) < Date.parse(record.lastModifiedAt)) return server;
  return apply(server, change);
}
