import { useState } from 'react'
import ConfirmDialog from '../ConfirmDialog'
import { primaryButton } from '../buttonStyles'

function ExplorerPanel({
  user,
  plans,
  error,
  activeId,
  onOpen,
  onNew,
  onDelete,
  onLoginClick
}) {
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleteError, setDeleteError] = useState(null)

  if (!user) {
    return (
      <div className='p-4 text-sm text-muted flex flex-col gap-3'>
        <p>Log in to save your plans and open them later.</p>
        <button
          onClick={onLoginClick}
          className={`self-start px-3.5 py-1 ${primaryButton}`}
        >
          Log in
        </button>
      </div>
    )
  }

  const confirmDelete = async () => {
    const plan = pendingDelete
    setPendingDelete(null)
    try {
      await onDelete(plan.id)
      setDeleteError(null)
    } catch (err) {
      setDeleteError(`Couldn't delete '${plan.name}': ${err.message}`)
    }
  }

  return (
    <div className='flex flex-col min-h-0'>
      <div className='flex items-center justify-end px-4 py-2'>
        <button
          onClick={onNew}
          className='text-sm text-fg-dim hover:text-fg'
          title='New plan'
        >
          + New
        </button>
      </div>
      {(error || deleteError) && (
        <p
          role='alert'
          className='px-4 py-1 text-sm text-red-400 light:text-red-600'
        >
          {error ?? deleteError}
        </p>
      )}
      {plans.length === 0 && !error && (
        <p className='px-4 py-1 text-sm text-subtle'>No saved plans yet.</p>
      )}
      <ul className='overflow-y-auto'>
        {plans.map((plan) => (
          <li
            key={plan.id}
            className={`group flex items-center ${plan.id === activeId ? 'bg-raised' : 'hover:bg-raised/50'}`}
          >
            <button
              onClick={() => onOpen(plan.id)}
              className='flex-1 min-w-0 text-left px-4 py-1.5'
            >
              <span className='flex items-center gap-2'>
                <span className='truncate text-sm'>{plan.name}</span>
                {!plan.valid && (
                  <span
                    className='w-1.5 h-1.5 rounded-full bg-red-400 shrink-0'
                    title='Has errors'
                  />
                )}
              </span>
              <span className='block text-xs text-subtle'>
                {new Date(plan.updatedAt).toLocaleString()}
              </span>
            </button>
            <button
              onClick={() => setPendingDelete(plan)}
              aria-label={`Delete ${plan.name}`}
              className='px-3 text-subtle hover:text-red-400 light:hover:text-red-600 opacity-0 group-hover:opacity-100 focus:opacity-100'
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={pendingDelete !== null}
        title='Delete this plan?'
        message={`'${pendingDelete?.name}' and its saved history will be deleted. This can't be undone.`}
        confirmLabel='Delete'
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}

export default ExplorerPanel
