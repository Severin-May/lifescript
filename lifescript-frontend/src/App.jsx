import { useState, useRef, Fragment } from 'react'
import Editor from './components/Editor'
import Sidebar from './components/sidebar/Sidebar'
import ViewTabs from './components/ViewTabs'
import ScheduleButton from './components/ScheduleButton'
import OutputPanel from './components/OutputPanel'
import ScheduleFrame from './components/ScheduleFrame'
import WeekGrid from './components/WeekGrid'
import ScheduleTable from './components/ScheduleTable'
import TemplatePicker from './components/TemplatePicker'
import Toolbar from './components/Toolbar'
import ConfirmDialog from './components/ConfirmDialog'
import AccountButton from './components/AccountButton'
import ThemeToggle from './components/ThemeToggle'
import AuthDialog from './components/AuthDialog'
import SaveDialog from './components/SaveDialog'
import LandingPage from './components/LandingPage'
import Logo from './components/Logo'
import Greeting from './components/Greeting'
import { useHashPage } from './hooks/useHashPage'
import { insertSnippet } from './language/insertSnippet'
import { runEditorCommand } from './language/editorCommands'
import { findEntry } from './language/findEntry'
import { hasPlan } from './language/placement'
import { startTour } from './tour'
import { useFirstVisitTour } from './hooks/useFirstVisitTour'
import { useCelebration } from './hooks/useCelebration'
import { usePrint } from './hooks/usePrint'
import PrintView from './components/PrintView'
import { toIcs, icsFileName } from './ics'
import { downloadFile } from './download'
import PlanTitle from './components/PlanTitle'
import { useAuth } from './hooks/useAuth'
import { usePlanList } from './hooks/usePlanList'
import { useSavedPlan } from './hooks/useSavedPlan'
import { useSaveShortcut } from './hooks/useSaveShortcut'
import { useLeaveWarning } from './hooks/useLeaveWarning'
import { useAccountSwitch } from './hooks/useAccountSwitch'
import { useLiveValidation } from './hooks/useLiveValidation'
import { useCompile } from './hooks/useCompile'
import { useScheduler } from './hooks/useScheduler'
import { useTheme } from './hooks/useTheme'
import { useAutoSchedule } from './hooks/useAutoSchedule'
import { useResizableWidth } from './hooks/useResizableWidth'
import ResizeHandle from './components/ResizeHandle'
import {
  views,
  scheduleViews,
  defaultViews,
  toggleView,
  showView,
  visibleViews,
  inTabOrder
} from './views'
import { screenSize, maxOpenViews } from './screen'
import { useWindowWidth } from './hooks/useWindowWidth'

function App() {
  const [content, setContent] = useState('')
  const [page, goTo] = useHashPage()
  useFirstVisitTour(page === 'app')
  const [pendingTemplate, setPendingTemplate] = useState(null)
  const [authMode, setAuthMode] = useState(null)
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [pendingDiscard, setPendingDiscard] = useState(null)
  const [openViews, setOpenViews] = useState(defaultViews)
  const [history, setHistory] = useState({ canUndo: false, canRedo: false })
  const [theme, toggleTheme] = useTheme()
  const [printTarget, print] = usePrint(theme)
  const auth = useAuth()
  const planList = usePlanList(auth.user)
  const editorRef = useRef(null)

  const validation = useLiveValidation(content)
  const [algorithm, setAlgorithm] = useScheduler()
  const compiler = useCompile(content, algorithm)
  const output = !content ? null : (compiler.output ?? validation)

  const currentSchedule =
    compiler.scheduleOutdated || compiler.running ? null : compiler.schedule
  useCelebration(compiler.schedule)

  const windowWidth = useWindowWidth()
  const size = screenSize(windowWidth)
  const oneView = maxOpenViews(size) === 1
  const shownViews = visibleViews(openViews, maxOpenViews(size))
  const planOpen = shownViews.includes('plan')
  const scheduleOpen = scheduleViews.some((id) => shownViews.includes(id))
  const [, rightView] = inTabOrder(shownViews)
  const open = (id) => setOpenViews((current) => showView(current, id))
  // With room for one view, a tab switches to its view instead of opening or closing it.
  const clickTab = (id) =>
    setOpenViews((current) =>
      oneView ? showView(current, id) : toggleView(current, id)
    )
  useAutoSchedule({
    compiler,
    content,
    active: scheduleOpen,
    whileTyping: planOpen
  })
  const rightWidth = useResizableWidth({
    storageKey: 'lifescript.calendarWidth',
    defaultWidth: 480,
    min: 300,
    max: Math.round(windowWidth * 0.6),
    edge: 'left'
  })

  const savedPlan = useSavedPlan(content, setContent, planList.refresh)
  useLeaveWarning(savedPlan.dirty)
  // Clears the editor so the next account can't read the previous account's plan.
  const forgetAccount = useAccountSwitch(auth.user, savedPlan.newPlan)

  const requestSave = () => {
    if (!auth.user) setAuthMode('login')
    else if (savedPlan.name) savedPlan.save()
    else setSaveDialogOpen(true)
  }
  useSaveShortcut(requestSave)

  const unlessUnsaved = (action) => {
    if (savedPlan.dirty) setPendingDiscard(() => action)
    else action()
  }

  const deletePlan = async (id) => {
    await planList.remove(id)
    if (id === savedPlan.plan?.id) savedPlan.detach()
  }

  const logout = () =>
    unlessUnsaved(async () => {
      await auth.logout()
      forgetAccount()
      savedPlan.newPlan()
    })

  const applyTemplate = (template) => {
    setContent(template.build(new Date()))
    setPendingTemplate(null)
    open('plan')
    editorRef.current?.focus()
  }

  const pickTemplate = (template) => {
    if (content.trim()) setPendingTemplate(template)
    else applyTemplate(template)
  }

  const runToolbarAction = (id) => {
    if (id === 'new') unlessUnsaved(savedPlan.newPlan)
    else if (id === 'save') requestSave()
    else if (id === 'export')
      downloadFile(
        toIcs(currentSchedule),
        icsFileName(savedPlan.name),
        'text/calendar'
      )
    else if (editorRef.current) runEditorCommand(editorRef.current, id)
  }

  const showInPlan = (entry) => {
    open('plan')
    const place = findEntry(content, entry.type, entry.name)
    requestAnimationFrame(() => {
      const editor = editorRef.current
      if (!editor) return
      editor.layout()
      if (place) {
        editor.setSelection({
          startLineNumber: place.lineNumber,
          startColumn: place.startColumn,
          endLineNumber: place.lineNumber,
          endColumn: place.endColumn
        })
        editor.revealLineInCenter(place.lineNumber)
      }
      editor.focus()
    })
  }

  const jumpTo = (d) => {
    const editor = editorRef.current
    if (!editor) return
    editor.setPosition({ lineNumber: d.startLineNumber, column: d.startColumn })
    editor.revealLineInCenter(d.startLineNumber)
    editor.focus()
  }

  return (
    <>
      <div className='flex flex-col h-screen bg-app text-fg overflow-hidden print:hidden'>
        <header className='flex items-center gap-6 px-4 py-1.5 border-b border-line-soft'>
          <h1 className='text-xl font-bold shrink-0'>
            <button onClick={() => goTo('about')} title='About LifeScript'>
              <Logo />
            </button>
          </h1>
          <div className='hidden md:block min-w-0'>
            <Greeting />
          </div>
          <div className='ml-auto flex items-center gap-3 shrink-0'>
            {auth.checked && (
              <AccountButton
                user={auth.user}
                onLoginClick={() => setAuthMode('login')}
                onRegisterClick={() => setAuthMode('register')}
                onLogout={logout}
              />
            )}
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </header>
        {/* The landing page only hides the app, so the plan and editor are as they were on return. */}
        <div className={page === 'about' ? 'hidden' : 'contents'}>
          {/* Below md the tabs get a row of their own under the plan name and Schedule. */}
          <div className='grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-x-6 gap-y-1 px-4 py-1 border-b border-line-soft'>
            <div className='flex items-center gap-6 min-w-0'>
              <PlanTitle
                name={savedPlan.name}
                dirty={savedPlan.dirty}
                error={savedPlan.error}
                onRename={savedPlan.rename}
              />
            </div>
            <div className='col-span-2 row-start-2 justify-self-center md:col-span-1 md:row-start-auto'>
              <ViewTabs openIds={shownViews} onToggle={clickTab} />
            </div>
            <div className='justify-self-end'>
              <ScheduleButton
                onSchedule={() => {
                  if (!scheduleOpen) open('calendar')
                }}
                running={compiler.running}
                algorithm={algorithm}
                onAlgorithmChange={setAlgorithm}
              />
            </div>
          </div>
          <Toolbar
            planOpen={planOpen}
            scheduleOpen={scheduleOpen}
            canUndo={history.canUndo}
            canRedo={history.canRedo}
            canExport={currentSchedule !== null}
            onAction={runToolbarAction}
            onPickTemplate={pickTemplate}
            onPrint={print}
          />
          <div className='flex flex-1 overflow-hidden'>
            <Sidebar
              wide={size === 'wide'}
              drawer={size === 'phone'}
              actions={{ tour: startTour, about: () => goTo('about') }}
              explorer={{
                user: auth.user,
                plans: planList.plans,
                error: planList.error,
                activeId: savedPlan.plan?.id,
                onOpen: (id) => unlessUnsaved(() => savedPlan.open(id)),
                onNew: () => unlessUnsaved(savedPlan.newPlan),
                onDelete: deletePlan,
                onLoginClick: () => setAuthMode('login')
              }}
              cheatSheet={{
                hasPlan: hasPlan(content.split('\n')),
                onInsert: (label) => {
                  open('plan')
                  return editorRef.current
                    ? insertSnippet(editorRef.current, label)
                    : null
                }
              }}
            />
            {/* The editor stays mounted while hidden, so its undo history and cursor survive. */}
            <div
              className={`flex flex-col flex-1 min-w-[300px] overflow-hidden ${planOpen ? '' : 'hidden'}`}
            >
              <div className='flex-1 min-h-0 relative' data-tour='editor'>
                <Editor
                  content={content}
                  onContentChange={setContent}
                  output={output}
                  editorRef={editorRef}
                  onHistoryChange={setHistory}
                  theme={theme}
                />
                {!content && (
                  <TemplatePicker onPick={pickTemplate} onTour={startTour} />
                )}
              </div>
              {output && <OutputPanel data={output} onSelect={jumpTo} />}
            </div>
            {scheduleViews
              .filter((id) => shownViews.includes(id))
              .map((id) => {
                const label = views.find((v) => v.id === id).label
                const right = id === rightView
                return (
                  <Fragment key={id}>
                    {right && (
                      <ResizeHandle
                        label={`Resize ${label}`}
                        handleProps={rightWidth.handleProps}
                      />
                    )}
                    <section
                      aria-label={label}
                      style={right ? { width: rightWidth.width } : undefined}
                      className={
                        right ? 'shrink min-w-[300px]' : 'flex-1 min-w-[300px]'
                      }
                    >
                      <ScheduleFrame
                        empty={!content.trim()}
                        schedule={compiler.schedule}
                        stale={compiler.scheduleOutdated}
                        diagnostics={compiler.output?.diagnostics ?? []}
                        planOpen={planOpen}
                        onShowPlan={() => open('plan')}
                        onRetry={() => compiler.compile(true)}
                      >
                        {(schedule) =>
                          id === 'calendar' ? (
                            <WeekGrid
                              schedule={schedule}
                              onShowInPlan={showInPlan}
                            />
                          ) : (
                            <ScheduleTable schedule={schedule} />
                          )
                        }
                      </ScheduleFrame>
                    </section>
                  </Fragment>
                )
              })}
          </div>
        </div>
        {page === 'about' && <LandingPage onOpenEditor={() => goTo('app')} />}
        <ConfirmDialog
          open={pendingTemplate !== null}
          title='Replace your plan?'
          message={`Your current plan will be replaced with the ${pendingTemplate?.title} template. You can undo this with Ctrl+Z.`}
          confirmLabel='Replace'
          onConfirm={() => applyTemplate(pendingTemplate)}
          onCancel={() => setPendingTemplate(null)}
        />
        <ConfirmDialog
          open={pendingDiscard !== null}
          title='Discard unsaved changes?'
          message="Your changes to this plan haven't been saved and will be lost."
          confirmLabel='Discard'
          onConfirm={() => {
            pendingDiscard()
            setPendingDiscard(null)
          }}
          onCancel={() => setPendingDiscard(null)}
        />
        <ConfirmDialog
          open={savedPlan.conflict}
          title='Changed elsewhere'
          message={`'${savedPlan.plan?.name}' was saved somewhere else (another tab or device) after you opened it. Reload the saved version? Your changes here will be lost, so copy them first if you need them.`}
          confirmLabel='Reload'
          cancelLabel='Keep my text'
          onConfirm={savedPlan.reload}
          onCancel={savedPlan.dismissConflict}
        />
        {saveDialogOpen && (
          <SaveDialog
            onSave={(name) => {
              setSaveDialogOpen(false)
              savedPlan.save(name)
            }}
            onCancel={() => setSaveDialogOpen(false)}
          />
        )}
        {authMode && (
          <AuthDialog
            initialMode={authMode}
            onLogin={auth.login}
            onRegister={auth.register}
            onClose={() => setAuthMode(null)}
          />
        )}
      </div>
      <PrintView
        target={printTarget}
        schedule={currentSchedule}
        planName={savedPlan.name}
      />
    </>
  )
}

export default App
