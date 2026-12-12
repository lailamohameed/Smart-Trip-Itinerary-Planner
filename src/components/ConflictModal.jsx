import ModalFrame from './ModalFrame';
function rows(local, server) {
  const flatten = trip => trip.days.flatMap(day => day.cards.map(card => ({ ...card, day: day.title })));
  const l = flatten(local), s = flatten(server);
  const ids = [...new Set([...l.map(card => card.id), ...s.map(card => card.id)])];
  const result = [];
  if (local.budget !== server.budget) result.push(['Trip budget', local.budget, server.budget]);
  for (const id of new Set([...local.days.map(day => day.id), ...server.days.map(day => day.id)])) {
    const a = local.days.find(day => day.id === id), b = server.days.find(day => day.id === id);
    if (!a || !b) result.push(['Day column', a?.title || '(absent)', b?.title || '(absent)']);
    else for (const key of ['title', 'archived']) if (a[key] !== b[key]) result.push([`Day ${key}`, String(a[key]), String(b[key])]);
  }
  for (const id of ids) {
    const a = l.find(card => card.id === id), b = s.find(card => card.id === id);
    if (!a || !b) {
      result.push(['Activity', a?.title || '(absent)', b?.title || '(absent)']);
      continue;
    }
    for (const key of ['title', 'notes', 'cost', 'duration', 'day', 'tags']) {
      if (String(a[key]) !== String(b[key])) result.push([`${a.title}: ${key}`, String(a[key]), String(b[key])]);
    }
  }
  if (!result.length) result.push(['Trip version', local.version, server.version]);
  return result;
}
export default function ConflictModal({ conflict, onResolve, onClose }) {
  return (
    <ModalFrame
      title="Sync conflict"
      onClose={onClose}
      wide
    >
      <p className="muted mb-4">Both copies have changes. Select the version to keep.</p>
      <div className="overflow-auto max-h-80">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Changed field</th>
              <th>My version</th>
              <th>Server version</th>
            </tr>
          </thead>
          <tbody>
            {rows(conflict.local, conflict.server).map((row, index) => (
              <tr key={index}>
                {row.map((cell, i) => (
                  <td
                    key={i}
                    className={i ? 'conflict-cell' : ''}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end flex-wrap gap-2 mt-5">
        <button
          className="btn"
          onClick={() => onResolve(false)}
        >Use Server Version</button>
        <button
          className="primary"
          onClick={() => onResolve(true)}
        >Keep My Version</button>
      </div>
    </ModalFrame>
  );
}
