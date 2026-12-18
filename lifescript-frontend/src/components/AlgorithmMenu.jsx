import { useState, useRef } from 'react'
import { schedulers } from '../schedulers'
import { useDismiss } from '../hooks/useDismiss'
import { ChevronIcon } from './icons'

// Picks the scheduling algorithm; each option says in a few words what it's good at.
function AlgorithmMenu({ value, onChange, buttonClassName }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  useDismiss(menuRef, open, () => setOpen(false))
  const selected = schedulers.find((s) => s.id === value)

  return (
    <div ref={menuRef} className='relative flex'>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup='menu'
        aria-label={`Algorithm: ${selected?.label}`}
        data-tour='algorithm'
        className={buttonClassName}
      >
        {selected?.label}
        <ChevronIcon size={11} />
      </button>
      {open && (
        <div
          role='menu'
          aria-label='Algorithm'
          className='absolute right-0 top-full z-30 mt-2 w-72 rounded-lg border border-line bg-app p-1 font-normal text-fg shadow-xl'
        >
          <p className='px-2.5 pt-1.5 pb-1 text-xs font-semibold uppercase tracking-wide text-muted'>
            Algorithm
          </p>
          {schedulers.map(({ id, label, short, description }) => (
            <button
              key={id}
              role='menuitemradio'
              aria-checked={id === value}
              title={description}
              onClick={() => {
                setOpen(false)
                onChange(id)
              }}
              className={`flex w-full items-start gap-2.5 rounded-md px-2.5 py-1.5 text-left hover:bg-panel ${id === value ? 'bg-panel' : ''}`}
            >
              <span
                aria-hidden='true'
                className='w-3.5 text-sm text-blue-400 light:text-blue-600'
              >
                {id === value && '✓'}
              </span>
              <span>
                <span className='block text-sm font-medium text-fg'>
                  {label}
                </span>
                <span className='block text-xs text-muted'>{short}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default AlgorithmMenu
