import { memo } from 'react';
import { money, time } from '../utils/helpers';
function ActivityCard({
  card,
  dayId,
  days,
  currency,
  onEdit,
  onMove,
  onDelete,
  onDropCard
}) {
  return (
    <article
      className="activity"
      draggable
      onDragStart={e => {
        e.dataTransfer.setData('text/plain', card.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragOver={e => e.preventDefault()}
      onDrop={e => {
        e.preventDefault();
        e.stopPropagation();
        onDropCard(e.dataTransfer.getData('text/plain'), dayId, card.id);
      }}
      aria-label={card.title}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          className="font-bold text-left truncate hover:underline"
          onClick={() => onEdit(card, dayId)}
        >
          {card.title}
        </button>
        <button
          className="text-sm underline"
          onClick={() => onDelete(card.id, card.title)}
          aria-label={`Delete ${card.title}`}
        >Delete</button>
      </div>
      <p className="muted text-sm truncate">
        {card.notes || 'No notes'}
      </p>
      <div className="flex justify-between text-sm font-semibold">
        <span>
          {time(card.duration)}
        </span>
        <span>
          {money(card.cost, currency)}
        </span>
      </div>
      <div className="flex flex-wrap gap-1 overflow-hidden max-h-6">
        {card.tags.map(tag => (
          <span
            className="tag"
            key={tag}
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-1">
        <select
          className="min-w-0 flex-1 text-xs"
          aria-label={`Move ${card.title} to another day`}
          value={dayId}
          onChange={e => onMove(card.id, e.target.value)}
        >
          {days.map(day => (
            <option
              key={day.id}
              value={day.id}
            >
              {day.title}
            </option>
          ))}
        </select>
        <button
          className="btn compact"
          aria-label={`Move ${card.title} up`}
          onClick={() => onMove(card.id, dayId, 'up')}
        >↑</button>
        <button
          className="btn compact"
          aria-label={`Move ${card.title} down`}
          onClick={() => onMove(card.id, dayId, 'down')}
        >↓</button>
      </div>
    </article>
  );
}
export default memo(ActivityCard);
