import { useState, useRef } from 'react'
import TemplateCards from './TemplateCards'
import { useDismiss } from '../hooks/useDismiss'
import { TemplatesIcon, ChevronIcon } from './icons'
import Tip from './Tip'
import { iconButton } from './buttonStyles'

function TemplateMenu({ onPick, disabled }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useDismiss(menuRef, open, () => setOpen(false))

  const pick = (template) => {
    setOpen(false)
    onPick(template)
  }

  return (
    <div ref={menuRef} className='relative'>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label='Templates'
        disabled={disabled}
        className={iconButton}
      >
        <TemplatesIcon size={16} />
        <ChevronIcon size={10} />
        {!open && <Tip text='Start from a template' />}
      </button>
      {open && (
        <div className='absolute left-0 top-full mt-2 w-72 z-20 bg-app border border-line rounded-lg shadow-xl p-2'>
          <TemplateCards onPick={pick} vertical />
        </div>
      )}
    </div>
  )
}

export default TemplateMenu
