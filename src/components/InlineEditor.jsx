import { useState } from 'react';
export default function InlineEditor({ value, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  if (!editing) return (
    <button
      className="font-bold text-left hover:underline break-words"
      title="Rename day"
      aria-label={`Rename ${value}`}
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
    >{value} <span aria-hidden="true">✎</span></button>
  );
  return (
    <form
      className="flex gap-1"
      onSubmit={e => {
        e.preventDefault();
        if (draft.trim()) {
          onSave(draft.trim());
          setEditing(false);
        }
      }}
    >
      <input
        aria-label="Day title"
        className="min-w-0 w-full"
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Escape') setEditing(false);
        }}
        required
      />
      <button
        className="btn"
        type="submit"
      >Save</button>
      <button
        type="button"
        className="btn"
        onClick={() => setEditing(false)}
      >Cancel</button>
    </form>
  );
}
