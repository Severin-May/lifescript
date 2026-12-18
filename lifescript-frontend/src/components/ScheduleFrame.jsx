const buttonStyle =
  'bg-panel hover:bg-raised border border-line rounded-md px-3 py-1.5 text-fg-soft'

function Message({ children }) {
  return (
    <div className='p-8 text-sm text-muted flex flex-col items-start gap-3'>
      {children}
    </div>
  )
}

function ScheduleFrame({
  empty,
  schedule,
  stale,
  diagnostics,
  planOpen,
  onShowPlan,
  onRetry,
  children
}) {
  if (empty)
    return (
      <Message>
        Your plan is empty. Write it in the Plan view, or pick a template there,
        to see your week.
      </Message>
    )

  const failure = diagnostics.find((d) => d.stage === 'CLIENT')
  const errorCount = failure ? 0 : diagnostics.length
  const blocked = failure || errorCount > 0

  let notice = null
  if (failure) {
    notice = (
      <>
        <p role='alert' className='text-red-400 light:text-red-600'>
          {failure.message}
        </p>
        <button onClick={onRetry} className={buttonStyle}>
          Try again
        </button>
      </>
    )
  } else if (errorCount > 0) {
    notice = (
      <>
        <p>
          {errorCount === 1
            ? 'The plan has 1 error'
            : `The plan has ${errorCount} errors`}
          .
          {` Fix ${errorCount === 1 ? 'it' : 'them'} to ${schedule ? 'update the week' : 'see your week'}.`}
        </p>
        {!planOpen && (
          <button onClick={onShowPlan} className={buttonStyle}>
            Fix in Plan view
          </button>
        )}
      </>
    )
  } else if (stale && schedule) {
    notice = <p>Updating…</p>
  }

  if (!schedule) return <Message>{notice ?? 'Scheduling…'}</Message>

  return (
    <div className='h-full flex flex-col'>
      {notice && (
        <div className='px-6 py-2 text-sm text-muted border-b border-line-soft flex items-center gap-3'>
          {notice}
        </div>
      )}
      <div className={`flex-1 min-h-0 ${blocked ? 'opacity-50' : ''}`}>
        {children(schedule)}
      </div>
    </div>
  )
}

export default ScheduleFrame
