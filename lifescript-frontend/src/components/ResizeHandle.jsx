function ResizeHandle({ label, handleProps }) {
  return (
    <div
      {...handleProps}
      aria-label={label}
      title='Drag to resize, double-click to reset'
      // 1px line with a wider invisible grab area around it
      className="relative z-10 w-px shrink-0 cursor-col-resize bg-line hover:bg-blue-500 active:bg-blue-500 focus-visible:bg-blue-500 outline-none touch-none before:absolute before:inset-y-0 before:-left-1 before:-right-1 before:content-['']"
    />
  )
}

export default ResizeHandle
