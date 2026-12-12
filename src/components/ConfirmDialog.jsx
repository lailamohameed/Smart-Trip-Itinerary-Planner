import ModalFrame from './ModalFrame';
export default function ConfirmDialog({ message, onConfirm, onClose }) {
  return (
    <ModalFrame
      title="Confirm action"
      onClose={onClose}
    >
      <p>
        {message}
      </p>
      <div className="flex justify-end gap-2 mt-5">
        <button
          className="btn"
          onClick={onClose}
        >Cancel</button>
        <button
          className="danger"
          onClick={onConfirm}
        >Confirm</button>
      </div>
    </ModalFrame>
  );
}
