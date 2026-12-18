function Tip({ text }) {
  return (
    <span
      aria-hidden='true'
      className='pointer-events-none absolute left-1/2 top-full z-30 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-raised px-2 py-1 text-xs text-fg opacity-0 shadow-lg transition-opacity delay-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-disabled:hidden'
    >
      {text}
    </span>
  )
}

export default Tip
