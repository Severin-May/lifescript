import { useState, useRef } from 'react'
import { useDismiss } from '../hooks/useDismiss'
import { PrintIcon, ChevronIcon } from './icons'
import Tip from './Tip'
import { iconButton } from './buttonStyles'

const choices = [
  { id: 'calendar', label: 'Calendar' },
  { id: 'table', label: 'Table' }
]

// Saving as PDF goes through the browser's print dialog ("Save as PDF" as the printer).
function PdfMenu({ onPick, disabled }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  useDismiss(menuRef, open, () => setOpen(false))

  return (
    <div ref={menuRef} className='relative'>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label='PDF'
        disabled={disabled}
        className={iconButton}
      >
        <PrintIcon size={16} />
        <ChevronIcon size={10} />
        {!open && <Tip text='Save as PDF or print' />}
      </button>
      {open && (
        <ul className='absolute right-0 top-full mt-2 w-40 z-20 bg-app border border-line rounded-lg shadow-xl p-1'>
          {choices.map(({ id, label }) => (
            <li key={id}>
              <button
                onClick={() => {
                  setOpen(false)
                  onPick(id)
                }}
                className='w-full text-left rounded-md px-3 py-1.5 text-sm text-fg-soft hover:bg-panel'
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default PdfMenu
