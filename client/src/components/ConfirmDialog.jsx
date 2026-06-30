import Modal from './Modal.jsx';

const ConfirmDialog = ({
  open,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  onConfirm,
  onClose,
  loading = false,
}) => (
  <Modal open={open} title={title} onClose={onClose} size="sm">
    <p className="text-sm text-slate-600">{message}</p>
    <div className="mt-6 flex justify-end gap-2">
      <button className="btn-secondary" onClick={onClose} disabled={loading}>
        Cancel
      </button>
      <button className="btn-danger" onClick={onConfirm} disabled={loading}>
        {loading ? 'Working...' : confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
