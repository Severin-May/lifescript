import { useState, useRef, useEffect } from 'react'
import { cheatSheet, alreadyThereNote } from '../../language/cheatSheet'
import { useOpenGroups } from '../../hooks/useOpenGroups'
import CheatGroup from './CheatGroup'

const NOTE_MS = 5000

function CheatSheetPanel({ onInsert, hasPlan }) {
  const [open, toggle] = useOpenGroups(cheatSheet)
  const [note, setNote] = useState(null)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const insert =
    onInsert &&
    ((label) => {
      const result = onInsert(label)
      clearTimeout(timer.current)
      setNote(result?.exists ? { label, text: alreadyThereNote } : null)
      if (result?.exists)
        timer.current = setTimeout(() => setNote(null), NOTE_MS)
    })

  return (
    <div className='min-h-0 overflow-y-auto pt-1 pb-4 flex flex-col gap-2'>
      {cheatSheet.map((group) => (
        <CheatGroup
          key={group.id}
          group={group}
          open={open[group.id]}
          onToggle={() => toggle(group.id)}
          isOpen={(id) => !!open[id]}
          onToggleId={toggle}
          onInsert={insert}
          hasPlan={hasPlan}
          note={note}
        />
      ))}
    </div>
  )
}

export default CheatSheetPanel
