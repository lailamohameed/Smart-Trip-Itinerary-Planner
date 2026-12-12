import { useEffect } from 'react';
export default function Toast({ message, onClose }) {
  useEffect(
    () => {
      if (!message) return;
      const timer = setTimeout(onClose, 6000);
      return () => clearTimeout(timer);
    },
    [message, onClose]
  );
  if (!message) return null;
  return (
    <div
      role="status"
      className="toast panel"
    >
      <span>
        {message}
      </span>
      <button
        className="btn compact"
        onClick={onClose}
        aria-label="Dismiss notification"
      >✕</button>
    </div>
  );
}
