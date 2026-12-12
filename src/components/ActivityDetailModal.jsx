import { useState } from 'react';
import ModalFrame from './ModalFrame';
import { tags } from '../utils/helpers';
import { validateActivity } from '../utils/validators';
export default function ActivityDetailModal({ card, dayId, days, onSave, onClose }) {
  const [form, setForm] = useState(card || {
    title: '',
    notes: '',
    duration: 60,
    cost: 0,
    tags: []
  });
  const [selectedDay, setSelectedDay] = useState(dayId);
  const [error, setError] = useState('');
  function update(key, value) {
    setForm(old => ({ ...old, [key]: value }));
  }
  function submit(event) {
    event.preventDefault();
    const message = validateActivity(form);
    if (message) {
      setError(message);
      return;
    }
    onSave(
      {
        title: form.title.trim(),
        notes: form.notes.trim(),
        duration: Number(form.duration),
        cost: Number(form.cost),
        tags: form.tags
      },
      selectedDay
    );
  }
  return (
    <ModalFrame
      title={card ? 'Activity details / Edit' : 'Add activity'}
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={submit}
      >
        <label className="field">Title<input
          required
          value={form.title}
          onChange={e => update('title', e.target.value)}
        /></label>
        <label className="field">Notes / Description<textarea
          rows="3"
          value={form.notes}
          onChange={e => update('notes', e.target.value)}
        /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="field">Duration (minutes)<input
            required
            type="number"
            min="1"
            step="1"
            value={form.duration}
            onChange={e => update('duration', e.target.value)}
          /></label>
          <label className="field">Cost (L.E.)<input
            required
            type="number"
            min="0"
            step="0.01"
            value={form.cost}
            onChange={e => update('cost', e.target.value)}
          /></label>
        </div>
        <label className="field">Day<select
          value={selectedDay}
          onChange={e => setSelectedDay(e.target.value)}
        >
          {days.map(day => (
            <option
              key={day.id}
              value={day.id}
            >
              {day.title}
            </option>
          ))}
        </select></label>
        <fieldset>
          <legend className="font-semibold mb-2">Category tags</legend>
          <div className="flex flex-wrap gap-3">
            {tags.map(tag => (
              <label
                key={tag}
                className="flex items-center gap-1"
              >
                <input
                  type="checkbox"
                  checked={form.tags.includes(tag)}
                  onChange={() => update('tags', form.tags.includes(tag) ? form.tags.filter(t => t !== tag) : [...form.tags, tag])}
                />
                {tag}
              </label>
            ))}
          </div>
        </fieldset>
        {error && (
          <p
            role="alert"
            className="warning"
          >
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            className="btn"
            type="button"
            onClick={onClose}
          >Cancel</button>
          <button
            className="primary"
            type="submit"
          >Save activity</button>
        </div>
      </form>
    </ModalFrame>
  );
}
