import { SunIcon, MoonIcon } from './icons'
import { secondaryButton } from './buttonStyles'

function ThemeToggle({ theme, onToggle }) {
  const label =
    theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  const Icon = theme === 'dark' ? SunIcon : MoonIcon

  return (
    <button
      onClick={onToggle}
      title={label}
      aria-label={label}
      className={`p-1 ${secondaryButton}`}
    >
      <Icon size={18} />
    </button>
  )
}

export default ThemeToggle
