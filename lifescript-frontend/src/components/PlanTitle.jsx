import EditableName from './EditableName'

function PlanTitle({ name, dirty, error, onRename }) {
  return (
    <div className='flex items-center gap-3 text-sm min-w-0'>
      <span className='flex items-center min-w-0'>
        <EditableName name={name} placeholder='Untitled' onRename={onRename} />
        {dirty && (
          <span
            className='text-muted'
            title='Unsaved changes'
            aria-label='unsaved changes'
          >
            ●
          </span>
        )}
      </span>
      {error && (
        <span role='alert' className='text-red-400 light:text-red-600 truncate'>
          {error}
        </span>
      )}
    </div>
  )
}

export default PlanTitle
