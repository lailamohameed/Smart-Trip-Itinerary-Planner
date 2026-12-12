import { useState } from 'react';
import { tags, money } from '../utils/helpers';
import { setNextFailure } from '../services/api';
export default function Toolbar({
  query,
  setQuery,
  tag,
  setTag,
  currency,
  setCurrency,
  theme,
  setTheme,
  budget,
  summary,
  onBudget,
  onAddDay,
  onAdd,
  undo,
  redo,
  canUndo,
  canRedo,
  onSeed,
  onArchiveView
}) {
  const [draft, setDraft] = useState('');
  return (
    <section
      className="panel p-4 space-y-4"
      aria-label="Planner controls"
    >
      <div className="flex flex-wrap gap-2">
        <button
          className="primary"
          onClick={onAdd}
        >+ Activity</button>
        <button
          className="btn"
          onClick={onAddDay}
        >+ Day</button>
        <button
          className="btn"
          disabled={!canUndo}
          onClick={undo}
        >Undo</button>
        <button
          className="btn"
          disabled={!canRedo}
          onClick={redo}
        >Redo</button>
        <button
          className="btn"
          onClick={onArchiveView}
        >Archived days</button>
      </div>
      <p className="muted text-sm">
        {money(summary.cost, currency)} / {money(budget, currency)} · {summary.count} activities
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="field">Search<input
          type="search"
          placeholder="Search activities…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        /></label>
        <label className="field">Category<select
          value={tag}
          onChange={e => setTag(e.target.value)}
        >
          <option value="">All tags</option>
          {tags.map(t => (
            <option key={t}>
              {t}
            </option>
          ))}
        </select></label>
        <label className="field">Display currency<select
          value={currency}
          onChange={e => setCurrency(e.target.value)}
        >
          {['L.E.', 'USD', 'EUR'].map(c => (
            <option key={c}>
              {c}
            </option>
          ))}
        </select></label>
        <label className="field">Theme<select
          value={theme}
          onChange={e => setTheme(e.target.value)}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select></label>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <form
          className="flex items-end gap-1"
          onSubmit={e => {
            e.preventDefault();
            if (draft !== '' && Number(draft) >= 0) {
              onBudget(Number(draft));
              setDraft('');
            }
          }}
        >
          <label className="field">Budget (L.E.)<input
            type="number"
            min="0"
            step="0.01"
            placeholder={String(budget)}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            required
          /></label>
          <button className="btn">Update</button>
        </form>
        <label className="field">Simulate next sync<select
          defaultValue=""
          onChange={e => {
            setNextFailure(e.target.value);
            e.target.value = "";
          }}
        >
          <option value="">Choose next response</option>
          <option value="500">HTTP 500</option>
          <option value="409">HTTP 409</option>
        </select></label>
        <button
          className="btn"
          onClick={onSeed}
        >Seed 520 activities</button>
      </div>
      <p className="muted text-xs">Keyboard: Ctrl/Cmd + Z (undo), Y (redo), N (add). Currency conversions use fixed demo rates, not live exchange rates.</p>
    </section>
  );
}
