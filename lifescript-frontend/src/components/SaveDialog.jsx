import { useState } from 'react'
import Modal from './Modal'
import { primaryButton, secondaryButton } from './buttonStyles'

function SaveDialog({ onSave, onCancel }) {
  const [name, setName] = useState('')

  const submit = (e) => {
    e.preventDefault()
    onSave(name.trim())
  }

  return (
    <Modal open onCancel={onCancel}>
      <h2 className='text-lg font-semibold mb-4'>Save plan</h2>
      <form onSubmit={submit} className='flex flex-col gap-4'>
        <label className='flex flex-col gap-1 text-sm'>
          Name
          <input
            required
            autoFocus
            maxLength={200}
            pattern='.*\S.*'
            placeholder='e.g. Exam week'
            value={name}
            onChange={(e) => setName(e.target.value)}
            className='bg-app border border-line rounded-md px-3 py-2 focus:outline-none focus:border-blue-500'
          />
        </label>
        <div className='flex justify-end gap-3'>
          <button
            type='button'
            onClick={onCancel}
            className={`px-4 py-1.5 ${secondaryButton}`}
          >
            Cancel
          </button>
          <button type='submit' className={`px-4 py-1.5 ${primaryButton}`}>
            Save
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default SaveDialog
