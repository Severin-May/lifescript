import { primaryButton, secondaryButton } from './buttonStyles'

const buttonStyle = `px-3 py-0.5 ${secondaryButton}`

function AccountButton({ user, onLoginClick, onRegisterClick, onLogout }) {
  if (!user) {
    return (
      <div className='flex items-center gap-1.5 text-sm'>
        <button onClick={onLoginClick} className={buttonStyle}>
          Log in
        </button>
        <button
          onClick={onRegisterClick}
          className={`px-3.5 py-0.5 ${primaryButton}`}
        >
          Register
        </button>
      </div>
    )
  }

  return (
    <div className='flex items-center gap-3 text-sm'>
      <span className='text-fg-dim'>{user.email}</span>
      <button onClick={onLogout} className={buttonStyle}>
        Log out
      </button>
    </div>
  )
}

export default AccountButton
