import { useRef, useEffect } from 'react'

function Modal({ open, onCancel, children }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      className='m-auto w-96 max-w-[calc(100%-2rem)] bg-panel text-fg border border-line rounded-lg shadow-2xl p-6 backdrop:bg-black/60'
    >
      {children}
    </dialog>
  )
}

export default Modal
