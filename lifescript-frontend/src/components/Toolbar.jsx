import TemplateMenu from './TemplateMenu'
import PdfMenu from './PdfMenu'
import Tip from './Tip'
import {
  NewFileIcon,
  SaveIcon,
  UndoIcon,
  RedoIcon,
  FormatIcon,
  SearchIcon,
  DownloadIcon
} from './icons'
import { iconButton } from './buttonStyles'

const groups = [
  [
    { id: 'new', label: 'New plan', Icon: NewFileIcon },
    { id: 'save', label: 'Save (Ctrl+S)', Icon: SaveIcon },
    { id: 'templates' }
  ],
  [
    { id: 'undo', label: 'Undo (Ctrl+Z)', Icon: UndoIcon },
    { id: 'redo', label: 'Redo (Ctrl+Y)', Icon: RedoIcon }
  ],
  [
    {
      id: 'editor.action.formatDocument',
      label: 'Tidy up (Shift+Alt+F)',
      Icon: FormatIcon
    },
    {
      id: 'actions.find',
      label: 'Find (Ctrl+F)',
      Icon: SearchIcon
    }
  ],
  [
    {
      id: 'export',
      label: 'Add to my calendar (.ics file)',
      Icon: DownloadIcon
    },
    { id: 'pdf' }
  ]
]

function Toolbar({
  planOpen,
  scheduleOpen,
  canUndo,
  canRedo,
  canExport,
  onAction,
  onPickTemplate,
  onPrint
}) {
  const isEnabled = ({ id }) => {
    if (id === 'export') return scheduleOpen && canExport
    if (id === 'undo') return planOpen && canUndo
    if (id === 'redo') return planOpen && canRedo
    return planOpen
  }

  return (
    <div
      role='toolbar'
      aria-label='Editor'
      className='flex flex-wrap items-center gap-0.5 px-3 py-0.5 border-b border-line-soft'
    >
      {groups.map((group, i) => (
        <div key={i} className='flex items-center gap-1'>
          {i > 0 && (
            <span className='w-px h-4 bg-raised mx-1' aria-hidden='true' />
          )}
          {group.map((button) =>
            button.id === 'templates' ? (
              <TemplateMenu
                key='templates'
                onPick={onPickTemplate}
                disabled={!planOpen}
              />
            ) : button.id === 'pdf' ? (
              <PdfMenu
                key='pdf'
                onPick={onPrint}
                disabled={!(scheduleOpen && canExport)}
              />
            ) : (
              <button
                key={button.id}
                onClick={() => onAction(button.id)}
                disabled={!isEnabled(button)}
                aria-label={button.label}
                data-tour={button.id}
                className={iconButton}
              >
                <button.Icon size={16} />
                <Tip text={button.label} />
              </button>
            )
          )}
        </div>
      ))}
    </div>
  )
}

export default Toolbar
