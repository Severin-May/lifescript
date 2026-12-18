const svgProps = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true
})

export function FilesIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z' />
      <path d='M14 3v5h5' />
    </svg>
  )
}

export function BookIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2' />
      <path d='M4 19.5A2 2 0 0 0 6 21h14' />
      <path d='M9 7h7M9 11h5' />
    </svg>
  )
}

export function NewFileIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z' />
      <path d='M14 3v5h5M12 11v6M9 14h6' />
    </svg>
  )
}

export function SaveIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M5 3h11l3 3v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z' />
      <path d='M8 3v5h7V3M8 21v-7h8v7' />
    </svg>
  )
}

export function UndoIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M9 14 4 9l5-5' />
      <path d='M4 9h10.5a5.5 5.5 0 0 1 0 11H11' />
    </svg>
  )
}

export function RedoIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='m15 14 5-5-5-5' />
      <path d='M20 9H9.5a5.5 5.5 0 0 0 0 11H13' />
    </svg>
  )
}

export function FormatIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M4 6h16M8 10h12M8 14h12M4 18h16' />
    </svg>
  )
}

export function SearchIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <circle cx='11' cy='11' r='7' />
      <path d='m20 20-4-4' />
    </svg>
  )
}

export function DownloadIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M12 4v11M7 10l5 5 5-5M5 20h14' />
    </svg>
  )
}

export function SunIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <circle cx='12' cy='12' r='4' />
      <path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' />
    </svg>
  )
}

export function MoonIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z' />
    </svg>
  )
}

export function CompassIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <circle cx='12' cy='12' r='9' />
      <path d='M15.5 8.5l-2 5-5 2 2-5z' />
    </svg>
  )
}

export function InfoIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <circle cx='12' cy='12' r='9' />
      <path d='M12 11v5' />
      <path d='M12 8h.01' />
    </svg>
  )
}

export function PrintIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <path d='M7 9V3h10v6' />
      <rect x='3' y='9' width='18' height='8' rx='2' />
      <path d='M7 14h10v7H7z' />
    </svg>
  )
}

export function TemplatesIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)}>
      <rect x='4' y='4' width='7' height='7' rx='1' />
      <rect x='13' y='4' width='7' height='7' rx='1' />
      <rect x='4' y='13' width='7' height='7' rx='1' />
      <rect x='13' y='13' width='7' height='7' rx='1' />
    </svg>
  )
}

export function ChevronIcon({ size = 24 }) {
  return (
    <svg {...svgProps(size)} strokeWidth={2.5}>
      <path d='M6 9l6 6 6-6' />
    </svg>
  )
}
