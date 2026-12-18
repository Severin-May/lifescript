import { brandText } from './brand'

// A calendar page with a spark, next to the name.
function Logo() {
  return (
    <span className='flex items-center gap-2'>
      <svg width='24' height='24' viewBox='0 0 28 28' aria-hidden='true'>
        <defs>
          <linearGradient id='logo-gradient' x1='0' y1='0' x2='1' y2='1'>
            <stop offset='0' stopColor='var(--color-blue-500)' />
            <stop offset='1' stopColor='var(--color-purple-500)' />
          </linearGradient>
        </defs>
        <rect
          x='2'
          y='4'
          width='22'
          height='21'
          rx='5'
          fill='url(#logo-gradient)'
        />
        <path
          d='M2 10h22'
          stroke='white'
          strokeOpacity='0.5'
          strokeWidth='1.5'
        />
        <path
          d='M8 2.5v4M18 2.5v4'
          stroke='white'
          strokeWidth='2'
          strokeLinecap='round'
        />
        <path
          d='M8 15.5h7M8 19.5h4'
          stroke='white'
          strokeWidth='2'
          strokeLinecap='round'
        />
        <path
          d='M23 13l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z'
          fill='var(--color-amber-300)'
        />
      </svg>
      <span className={brandText}>LifeScript</span>
    </span>
  )
}

export default Logo
