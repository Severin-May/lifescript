import { useState } from 'react'
import Modal from './Modal'
import { primaryButton, secondaryButton } from './buttonStyles'

const modes = {
  login: {
    tab: 'Log in',
    submit: 'Log in',
    passwordAutocomplete: 'current-password'
  },
  register: {
    tab: 'Register',
    submit: 'Create account',
    passwordAutocomplete: 'new-password'
  }
}

function AuthDialog({ initialMode = 'login', onLogin, onRegister, onClose }) {
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const switchTo = (next) => {
    setMode(next)
    setError(null)
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await (mode === 'login' ? onLogin : onRegister)(email, password)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onCancel={onClose}>
      <div className='flex gap-4 mb-5 border-b border-line' role='tablist'>
        {Object.entries(modes).map(([key, { tab }]) => (
          <button
            key={key}
            role='tab'
            aria-selected={mode === key}
            onClick={() => switchTo(key)}
            className={`pb-2 -mb-px border-b-2 ${mode === key ? 'border-blue-500 text-fg' : 'border-transparent text-muted hover:text-fg-soft'}`}
          >
            {tab}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className='flex flex-col gap-4'>
        <label className='flex flex-col gap-1 text-sm'>
          Email
          <input
            type='email'
            required
            autoFocus
            autoComplete='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className='bg-app border border-line rounded-md px-3 py-2 focus:outline-none focus:border-blue-500'
          />
        </label>
        <label className='flex flex-col gap-1 text-sm'>
          Password
          <input
            type='password'
            required
            minLength={mode === 'register' ? 8 : undefined}
            maxLength={128}
            autoComplete={modes[mode].passwordAutocomplete}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className='bg-app border border-line rounded-md px-3 py-2 focus:outline-none focus:border-blue-500'
          />
          {mode === 'register' && (
            <span className='text-xs text-muted'>At least 8 characters</span>
          )}
        </label>
        {error && (
          <p role='alert' className='text-sm text-red-400 light:text-red-600'>
            {error}
          </p>
        )}
        <div className='flex justify-end gap-3 mt-2'>
          <button
            type='button'
            onClick={onClose}
            className={`px-4 py-1.5 ${secondaryButton}`}
          >
            Cancel
          </button>
          <button
            type='submit'
            disabled={busy}
            className={`px-4 py-1.5 ${primaryButton}`}
          >
            {modes[mode].submit}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default AuthDialog
