import { useState, useEffect } from 'react'
import ActivityBar from './ActivityBar'
import ExplorerPanel from './ExplorerPanel'
import CheatSheetPanel from './CheatSheetPanel'
import ResizeHandle from '../ResizeHandle'
import { useResizableWidth } from '../../hooks/useResizableWidth'
import { FilesIcon, BookIcon, CompassIcon, InfoIcon } from '../icons'

const drawerStyle =
  'absolute left-12 inset-y-0 z-30 w-[min(18rem,calc(100vw-4rem))] border-r border-line shadow-2xl'

const views = [
  { id: 'explorer', label: 'My plans', Icon: FilesIcon },
  { id: 'cheatsheet', label: 'Help', Icon: BookIcon }
]

const actionButtons = [
  { id: 'tour', label: 'Take the tour', Icon: CompassIcon },
  { id: 'about', label: 'About LifeScript', Icon: InfoIcon }
]

function Sidebar({ wide, drawer, explorer, cheatSheet, actions = {} }) {
  const [activeId, setActiveId] = useState(wide ? 'explorer' : null)
  const [wasWide, setWasWide] = useState(wide)
  if (wide !== wasWide) {
    setWasWide(wide)
    if (!wide) setActiveId(null)
  }
  const { width, handleProps } = useResizableWidth({
    storageKey: 'lifescript.sidebarWidth',
    defaultWidth: 240,
    min: 180,
    max: 480,
    edge: 'right'
  })
  const toggle = (id) => setActiveId((current) => (current === id ? null : id))
  const close = () => setActiveId(null)
  const thenClose = (action) =>
    drawer
      ? (...args) => {
          const result = action(...args)
          close()
          return result
        }
      : action

  const panels = {
    explorer: () => (
      <ExplorerPanel
        {...explorer}
        onOpen={thenClose(explorer.onOpen)}
        onNew={thenClose(explorer.onNew)}
      />
    ),
    cheatsheet: () => (
      <CheatSheetPanel
        {...cheatSheet}
        onInsert={thenClose(cheatSheet.onInsert)}
      />
    )
  }
  const active = views.find((view) => view.id === activeId)

  const drawerOpen = drawer && active !== undefined
  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  const panel = active && (
    <aside
      style={drawer ? undefined : { width }}
      className={`flex flex-col bg-panel overflow-hidden ${drawer ? drawerStyle : ''}`}
      aria-label={active.label}
    >
      <h2 className='px-4 pt-3 pb-1 text-xs uppercase tracking-wide text-muted'>
        {active.label}
      </h2>
      {panels[active.id]()}
    </aside>
  )

  return (
    <div className='relative flex'>
      <ActivityBar
        views={views}
        activeId={activeId}
        onToggle={toggle}
        actions={actionButtons
          .filter(({ id }) => actions[id])
          .map((button) => ({
            ...button,
            onClick: () => {
              if (drawer) close()
              actions[button.id]()
            }
          }))}
      />
      {panel && drawer && (
        <>
          <div
            className='fixed inset-0 z-20 bg-black/50'
            onClick={close}
            aria-hidden='true'
          />
          {panel}
        </>
      )}
      {panel && !drawer && (
        <>
          {panel}
          <ResizeHandle label='Resize side panel' handleProps={handleProps} />
        </>
      )}
    </div>
  )
}

export default Sidebar
