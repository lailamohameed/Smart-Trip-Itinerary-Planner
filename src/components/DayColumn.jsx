import { memo, useMemo, useRef, useState } from 'react';
import ActivityCard from './ActivityCard';
import InlineEditor from './InlineEditor';
import { matches, money, time, totals } from '../utils/helpers';

const CARD_HEIGHT = 182;
const LIST_HEIGHT = 546;
const WINDOW_SIZE = 8;

function DayColumn({
  day,
  days,
  query,
  tag,
  currency,
  onEdit,
  onMove,
  onDelete,
  onDropCard,
  onAdd,
  onRename,
  onArchive
}) {
  const [highlight, setHighlight] = useState(false);
  const [scroll, setScroll] = useState(0);
  const listRef = useRef(null);

  const sum = useMemo(() => totals(day.cards), [day.cards]);
  const visible = useMemo(() => {
    return day.cards.filter(card => matches(card, query, tag));
  }, [day.cards, query, tag]);

  const virtual = day.cards.length > 30 && visible.length > WINDOW_SIZE;
  let start = 0;
  let end = visible.length;

  if (virtual) {
    const first = Math.floor(scroll / CARD_HEIGHT);
    start = Math.max(0, first - 2);
    start = Math.min(start, visible.length - WINDOW_SIZE);
    end = start + WINDOW_SIZE;
  }

  const displayedCards = visible.slice(start, end);
  const topSpace = start * CARD_HEIGHT;
  const bottomSpace = (visible.length - end) * CARD_HEIGHT;

  function dragOver(event) {
    event.preventDefault();
    setHighlight(true);
  }

  function dragLeave(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setHighlight(false);
    }
  }

  function drop(event) {
    event.preventDefault();
    setHighlight(false);
    const cardId = event.dataTransfer.getData('text/plain');
    onDropCard(cardId, day.id);
  }

  function jumpToCard(event) {
    const index = Number(event.target.value);
    listRef.current.scrollTop = index * CARD_HEIGHT;
    setScroll(listRef.current.scrollTop);
  }

  return (
    <section
      aria-label={day.title}
      className={`day panel ${highlight ? 'drop-active' : ''}`}
      onDragOver={dragOver}
      onDragLeave={dragLeave}
      onDropCapture={() => setHighlight(false)}
      onDrop={drop}
    >
      <div className="flex justify-between items-center gap-2">
        <InlineEditor
          value={day.title}
          onSave={title => onRename(day.id, title)}
        />
        <button
          className="btn compact"
          onClick={() => onArchive(day.id, day.title)}
          aria-label={`Archive ${day.title}`}
        >
          Archive
        </button>
      </div>

      <div className="flex justify-between text-sm my-3">
        <span>{time(sum.duration)}</span>
        <strong>{money(sum.cost, currency)}</strong>
      </div>

      {sum.duration > 720 && (
        <p className="warning mb-2" role="status">
           Overpacked Day
        </p>
      )}

      <button
        className="btn w-full mb-3"
        onClick={() => onAdd(day.id)}
      >
        + Add activity
      </button>

      {visible.length === 0 ? (
        <p className="empty">
          {day.cards.length ? 'No activities match your filters.' : 'No activities yet. Add one to get started.'}
        </p>
      ) : (
        <div>
          <div
            ref={listRef}
            className="card-list"
            style={{ maxHeight: LIST_HEIGHT }}
            onScroll={event => setScroll(event.currentTarget.scrollTop)}
          >
            {virtual && <div style={{ height: topSpace }} aria-hidden="true" />}

            {displayedCards.map(card => (
              <div key={card.id} className="card-row">
                <ActivityCard
                  card={card}
                  dayId={day.id}
                  days={days}
                  currency={currency}
                  onEdit={onEdit}
                  onMove={onMove}
                  onDelete={onDelete}
                  onDropCard={onDropCard}
                />
              </div>
            ))}

            {virtual && <div style={{ height: bottomSpace }} aria-hidden="true" />}
          </div>

          {virtual && (
            <label className="field text-xs mt-2">
              Jump to activity number (keyboard)
              <input
                type="range"
                min="0"
                max={visible.length - 3}
                value={Math.min(Math.floor(scroll / CARD_HEIGHT), visible.length - 3)}
                onChange={jumpToCard}
              />
            </label>
          )}
        </div>
      )}
    </section>
  );
}

function sameColumn(previous, next) {
  const { query: oldQuery, tag: oldTag, ...oldProps } = previous;
  const { query: newQuery, tag: newTag, ...newProps } = next;

  for (const key of Object.keys(oldProps)) {
    if (oldProps[key] !== newProps[key]) return false;
  }

  if (oldQuery === newQuery && oldTag === newTag) return true;

  const oldCards = previous.day.cards.filter(card => matches(card, oldQuery, oldTag));
  const newCards = next.day.cards.filter(card => matches(card, newQuery, newTag));

  return oldCards.length === newCards.length &&
    oldCards.every((card, index) => card === newCards[index]);
}

export default memo(DayColumn, sameColumn);
