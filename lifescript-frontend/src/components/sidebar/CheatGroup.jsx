import { tokenType } from '../../language/syntax'
import CodeExample from '../CodeExample'

const tokenColor = (type) =>
  type ? { color: `var(--token-${type})` } : undefined
const colorOf = (text) => tokenColor(tokenType(text)) ?? {}

// Everything but the plan itself waits until the plan exists.
function InsertButton({ label, onInsert, hasPlan }) {
  const allowed = hasPlan || label === 'plan'
  return (
    <button
      onClick={() => onInsert(label)}
      disabled={!allowed}
      title={
        allowed ? `Insert ${label}` : 'Add the plan first: ⊕ on Plan outline'
      }
      aria-label={`Insert ${label}`}
      className='px-1 text-subtle hover:text-fg disabled:text-faint disabled:cursor-not-allowed'
    >
      ⊕
    </button>
  )
}

function Words({ items }) {
  return items.map((item) => (
    <span key={item} style={colorOf(item)}>
      {item}
    </span>
  ))
}

function Note({ text }) {
  return (
    <p
      role='status'
      className='basis-full mt-1 px-2 py-1 rounded-md bg-raised font-sans text-xs text-fg-soft'
    >
      {text}
    </p>
  )
}

function Properties({ label, items }) {
  return (
    <span className='basis-full flex flex-wrap gap-x-2'>
      <span className='font-sans text-muted'>{label}</span>
      <Words items={items} />
    </span>
  )
}

function Toggle({ open, onToggle, children }) {
  return (
    <button
      onClick={onToggle}
      aria-expanded={open}
      className='flex items-center gap-2 text-left'
    >
      <span aria-hidden='true' className='w-3 font-sans text-subtle'>
        {open ? '▾' : '▸'}
      </span>
      {children}
    </button>
  )
}

// A list section's entry inside it: expands to what the entry needs and can have, with its own ⊕.
function Entry({ entry, open, onToggle, onInsert, hasPlan }) {
  return (
    <div className='basis-full pl-3 flex flex-col gap-0.5'>
      <div className='flex items-center justify-between'>
        <Toggle open={open} onToggle={onToggle}>
          <span style={colorOf(entry.label)}>{entry.label}</span>
        </Toggle>
        {onInsert && (
          <InsertButton
            label={entry.label}
            onInsert={onInsert}
            hasPlan={hasPlan}
          />
        )}
      </div>
      {open && (
        <div className='pl-5 flex flex-col gap-0.5'>
          <Properties label='needs' items={entry.needs} />
          {entry.optional.length > 0 && (
            <Properties label='also possible' items={entry.optional} />
          )}
        </div>
      )}
    </div>
  )
}

const entryId = (entry) => `entry:${entry.label}`

function Rows({ rows, isOpen, onToggle, onInsert, hasPlan, note }) {
  return (
    <dl className='font-mono text-xs'>
      {rows.map((row) => (
        <div key={row.term} className='flex flex-wrap gap-x-2 py-0.5'>
          <dt
            className='w-24 shrink-0 text-muted font-sans'
            style={colorOf(row.term)}
          >
            {row.term}
          </dt>
          <dd className='flex-1 flex flex-wrap gap-x-2 text-fg-dim'>
            <Words items={row.items} />
          </dd>
          {row.snippet && onInsert && (
            <InsertButton
              label={row.snippet}
              onInsert={onInsert}
              hasPlan={hasPlan}
            />
          )}
          {note && row.snippet === note.label && <Note text={note.text} />}
          {row.entry && (
            <Entry
              entry={row.entry}
              open={isOpen(entryId(row.entry))}
              onToggle={() => onToggle(entryId(row.entry))}
              onInsert={onInsert}
              hasPlan={hasPlan}
            />
          )}
        </div>
      ))}
    </dl>
  )
}

// One topic of the Help panel as a card: what it is in a sentence, an example, then the words it allows.
function CheatGroup({
  group,
  open,
  onToggle,
  isOpen,
  onToggleId,
  onInsert,
  hasPlan,
  note
}) {
  return (
    <section className='mx-3 rounded-lg border border-line-soft bg-app'>
      <div className='flex items-center pr-2'>
        <button
          onClick={onToggle}
          aria-expanded={open}
          className='flex-1 flex items-center gap-2 pl-3 py-2 text-left text-sm font-medium text-fg-soft'
        >
          <span aria-hidden='true' className='w-3 text-subtle'>
            {open ? '▾' : '▸'}
          </span>
          {group.title}
        </button>
        {group.snippet && onInsert && (
          <InsertButton
            label={group.snippet}
            onInsert={onInsert}
            hasPlan={hasPlan}
          />
        )}
      </div>
      {open && (
        <div className='px-3 pb-3 flex flex-col gap-2'>
          {note && group.snippet === note.label && <Note text={note.text} />}
          {group.sentence && (
            <p className='text-sm text-fg-dim leading-snug'>{group.sentence}</p>
          )}
          {group.example && <CodeExample text={group.example} />}
          <Rows
            rows={group.rows}
            isOpen={isOpen}
            onToggle={onToggleId}
            onInsert={onInsert}
            hasPlan={hasPlan}
            note={note}
          />
        </div>
      )}
    </section>
  )
}

export default CheatGroup
