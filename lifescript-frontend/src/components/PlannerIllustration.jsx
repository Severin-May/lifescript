// A calendar with a pencil.
function PlannerIllustration() {
  return (
    <span
      aria-hidden='true'
      className='size-12 rounded-xl grid place-items-center bg-blue-500/15 text-blue-400 light:text-blue-600'
    >
      <svg
        width='26'
        height='26'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        <path d='M13 20H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4' />
        <path d='M3 10h16' />
        <path d='M7 3v4M15 3v4' />
        <path d='M19.5 13.5l1.5 1.5-5 5H14.5V18.5z' />
      </svg>
    </span>
  )
}

export default PlannerIllustration
