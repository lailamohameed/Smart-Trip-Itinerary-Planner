import { useEffect, useRef } from 'react';
export default function ModalFrame({ title, onClose, children, wide = false }) {
  const ref = useRef(null);
  useEffect(
    () => {
      const dialog = ref.current;
      dialog.showModal();
      return () => dialog.close();
    },
    []
  );
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      className={`panel modal ${wide ? 'wide' : ''}`}
    >
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="text-xl font-bold">
          {title}
        </h2>
        <button
          className="btn"
          onClick={onClose}
          aria-label="Close dialog"
        >✕</button>
      </div>
      {children}
    </dialog>
  );
}
