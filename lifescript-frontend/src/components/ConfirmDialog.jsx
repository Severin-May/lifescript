import Modal from './Modal'
import { secondaryButton, dangerButton } from './buttonStyles'

function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel
}) {
  return (
    <Modal open={open} onCancel={onCancel}>
      <h2 className='text-lg font-semibold mb-2'>{title}</h2>
      <p className='text-sm text-fg-dim mb-6'>{message}</p>
      <div className='flex justify-end gap-3'>
        <button onClick={onCancel} className={`px-4 py-1.5 ${secondaryButton}`}>
          {cancelLabel}
        </button>
        <button onClick={onConfirm} className={`px-4 py-1.5 ${dangerButton}`}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
