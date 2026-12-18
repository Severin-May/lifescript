import CodeExample from './CodeExample'
import WeekGrid from './WeekGrid'
import {
  FormatIcon,
  SunIcon,
  InfoIcon,
  SaveIcon,
  NewFileIcon,
  DownloadIcon
} from './icons'
import {
  landingExample,
  landingSteps,
  landingFeatures,
  author
} from '../landing'
import { brandText } from './brand'

const featureIcons = {
  'Plain text': FormatIcon,
  'Fits your energy': SunIcon,
  'Explains problems': InfoIcon,
  'Saved plans': SaveIcon
}

function PlayIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox='0 0 24 24' aria-hidden='true'>
      <path d='M8 5.5v13l10.5-6.5z' fill='currentColor' />
    </svg>
  )
}

const stepLooks = [
  {
    Icon: NewFileIcon,
    accent: 'bg-blue-500/15 text-blue-400 light:text-blue-600'
  },
  {
    Icon: PlayIcon,
    accent: 'bg-purple-500/15 text-purple-400 light:text-purple-600'
  },
  {
    Icon: DownloadIcon,
    accent: 'bg-amber-500/15 text-amber-400 light:text-amber-600'
  }
]

function Emphasized({ text }) {
  return text.split('**').map((part, i) =>
    i % 2 ? (
      <strong key={i} className='font-semibold text-fg'>
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function OpenEditor({ onClick }) {
  return (
    <button
      onClick={onClick}
      className='group inline-flex items-center gap-2 rounded-full px-7 py-3 text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-purple-600/30 hover:shadow-purple-500/40 transition-all'
    >
      Open the editor
      <span
        aria-hidden='true'
        className='transition-transform group-hover:translate-x-1'
      >
        →
      </span>
    </button>
  )
}

// A framed panel with a title bar, like a small app window.
function Window({ title, children }) {
  return (
    <figure className='h-[44rem] flex flex-col rounded-xl border border-line bg-app shadow-2xl overflow-hidden'>
      <figcaption className='flex items-center gap-2 px-4 py-2.5 border-b border-line-soft bg-panel text-xs text-muted'>
        <span className='flex gap-1.5' aria-hidden='true'>
          <span className='size-2.5 rounded-full bg-red-400/70' />
          <span className='size-2.5 rounded-full bg-amber-400/70' />
          <span className='size-2.5 rounded-full bg-green-400/70' />
        </span>
        <span className='ml-2'>{title}</span>
      </figcaption>
      <div className='flex-1 min-h-0 flex flex-col'>{children}</div>
    </figure>
  )
}

// The example plan next to the week LifeScript makes of it.
function FromTextToWeek() {
  const { plan, schedule } = landingExample()
  return (
    <div className='relative'>
      <div
        aria-hidden='true'
        className='absolute -inset-x-10 -inset-y-6 -z-10 rounded-[3rem] bg-gradient-to-r from-blue-500/15 via-purple-500/10 to-amber-500/10 blur-3xl'
      />
      <div className='grid gap-4 md:grid-cols-[minmax(0,20rem)_auto_minmax(0,1fr)] items-center'>
        <Window title='You write · my_week'>
          <CodeExample
            text={plan}
            className='flex-1 rounded-none bg-transparent px-4 py-3'
          />
        </Window>
        <span
          aria-hidden='true'
          className='justify-self-center grid place-items-center size-10 rounded-full bg-panel border border-line text-fg-dim rotate-90 md:rotate-0'
        >
          →
        </span>
        <div className='min-w-0'>
          <Window title='LifeScript schedules · Calendar'>
            <WeekGrid schedule={schedule} />
          </Window>
        </div>
      </div>
    </div>
  )
}

function Steps() {
  return (
    <ol className='grid gap-4 md:grid-cols-3'>
      {landingSteps.map(({ title, text }, i) => {
        const { Icon, accent } = stepLooks[i]
        return (
          <li
            key={title}
            className='relative rounded-xl border border-line-soft bg-panel p-5'
          >
            <span className='absolute top-4 right-5 text-4xl font-bold text-faint/40 select-none'>
              {i + 1}
            </span>
            <span
              className={`size-10 rounded-lg grid place-items-center mb-4 ${accent}`}
            >
              <Icon size={22} />
            </span>
            <h3 className='font-semibold text-fg mb-1'>{title}</h3>
            <p className='text-sm text-fg-dim leading-relaxed'>
              <Emphasized text={text} />
            </p>
          </li>
        )
      })}
    </ol>
  )
}

function Features() {
  return (
    <ul className='grid gap-4 sm:grid-cols-2'>
      {landingFeatures.map(({ title, text }) => {
        const Icon = featureIcons[title]
        return (
          <li
            key={title}
            className='flex gap-4 rounded-xl border border-line-soft bg-panel/60 p-5'
          >
            <span className='shrink-0 size-10 rounded-lg grid place-items-center bg-blue-500/15 text-blue-400 light:text-blue-600'>
              <Icon size={22} />
            </span>
            <div>
              <h3 className='font-semibold text-fg'>{title}</h3>
              <p className='mt-1 text-sm text-fg-dim leading-relaxed'>
                <Emphasized text={text} />
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Section({ title, children }) {
  return (
    <section className='mt-24'>
      <h2 className='text-2xl font-semibold text-fg mb-8 text-center'>
        {title}
      </h2>
      {children}
    </section>
  )
}

// What LifeScript is, shown from the logo; the editor stays loaded underneath.
function LandingPage({ onOpenEditor }) {
  return (
    <div className='flex-1 overflow-y-auto overflow-x-hidden'>
      <div className='relative isolate'>
        <div
          aria-hidden='true'
          className='absolute inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(ellipse_at_top,var(--color-blue-500)_0%,transparent_65%)] opacity-20'
        />
        <main className='max-w-5xl mx-auto px-6 pt-20 pb-16'>
          <section className='text-center'>
            <p className='inline-block mb-5 rounded-full border border-line bg-panel/70 px-3 py-1 text-xs text-fg-dim'>
              A planning language for your week
            </p>
            <h2 className='text-4xl sm:text-5xl font-bold tracking-tight text-fg'>
              Plan your week <span className={brandText}>in plain text.</span>
            </h2>
            <p className='mt-4 text-lg text-fg-dim'>
              LifeScript turns it into a schedule.
            </p>
            <div className='mt-8'>
              <OpenEditor onClick={onOpenEditor} />
            </div>
          </section>

          <Section title='From text to your week'>
            <FromTextToWeek />
          </Section>

          <Section title='How it works'>
            <Steps />
          </Section>

          <Section title='What you get'>
            <Features />
          </Section>

          <section className='mt-24 rounded-2xl border border-line bg-gradient-to-br from-blue-500/15 via-panel to-purple-500/15 px-6 py-12 text-center'>
            <h2 className='text-2xl font-semibold text-fg'>
              Ready to plan your week?
            </h2>
            <p className='mt-2 text-fg-dim'>
              Start from a template or just start typing.
            </p>
            <div className='mt-6'>
              <OpenEditor onClick={onOpenEditor} />
            </div>
          </section>
        </main>
      </div>
      <footer className='border-t border-line-soft py-8 text-center text-sm text-muted'>
        Contact: {author.name} ·{' '}
        <a
          href={`mailto:${author.email}`}
          className='text-blue-400 light:text-blue-600 hover:underline'
        >
          {author.email}
        </a>
      </footer>
    </div>
  )
}

export default LandingPage
