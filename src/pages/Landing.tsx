import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRAND, brandAssets } from '../brand'
import { Illustration } from '../components/Illustration'
import { useDiary } from '../context/DiaryContext'
import { needsOnboarding } from '../lib/onboardingGate'
import { formatWeekRange, getWeekId } from '../lib/week'
import './landing.css'

const BENEFITS = [
  {
    id: 'life',
    eyebrow: 'Start here',
    title: 'Start with the life, then the week.',
    body: 'Habits fade when the goal never felt connected to a real life. Write who you want to be, the next five years, and this year, then choose the few weekly habits that serve that picture.',
    visual: 'vision',
  },
  {
    id: 'few',
    eyebrow: 'Keep it small',
    title: 'Three habits is enough.',
    body: 'A diary gets heavy when it asks for twenty promises. Choose up to five. Three is the suggested number. Each one needs a reason, so the week stays tied to the year.',
    visual: 'habits',
  },
  {
    id: 'week',
    eyebrow: 'Close the page',
    title: 'Give the week one quiet page.',
    body: 'Count what you kept. Pick how the week felt. Write what went well, what was hard, and how the week served your goals. Add a photo if an ordinary day is worth keeping.',
    visual: 'week',
  },
  {
    id: 'year',
    eyebrow: 'See it add up',
    title: 'Watch the year in squares.',
    body: 'Each week becomes a square. The colour comes from that week’s goals, so progress stays visible even before a page is closed.',
    visual: 'progress',
  },
  {
    id: 'return',
    eyebrow: 'Come back',
    title: 'When a habit feels pointless, return to the vision.',
    body: 'The Vision page holds the life you named. Come back when a week feels thin. The habits are meant to serve that page.',
    visual: 'vision-return',
  },
  {
    id: 'private',
    eyebrow: 'Yours alone',
    title: 'Nobody else reads this.',
    body: 'There is no account. Your answers, photos, and notes stay in this browser, on this device.',
    visual: 'private',
  },
] as const

const INSIDE = [
  'A reflection on life goals, the next five years, and this year',
  'Up to five weekly habits, each with a reason',
  'Mood, notes, and photos on every week',
  'A year of progress you can see at a glance',
  'An optional weekly reminder to close the page',
  'Installs to your home screen and keeps working in this browser',
  'No account, no sync, and no one else reading along',
]

const QUESTIONS = [
  {
    q: 'I’ve quit every habit app. Why would this stick?',
    a: 'It starts smaller. You name the life first, keep a few weekly habits, and close one page when the week is done. A missed week stays open until you are ready. You pick up from there.',
  },
  {
    q: 'Does it need an account?',
    a: 'No. Open it in the browser and begin. Your diary stays on this device.',
  },
  {
    q: 'Does it work on my phone?',
    a: 'Yes. drift runs in a modern browser and can sit on your home screen like an app. On iPhone, add it to the Home Screen so pages and reminders stay with that icon.',
  },
  {
    q: 'What if I miss a week?',
    a: 'The page stays open. Close it when you are ready. Last week is still there, with the same habits and the same vision.',
  },
  {
    q: 'Who can read my diary?',
    a: 'Only this browser. There is no account and no server holding your notes or photos. Clearing this browser’s data also clears the diary.',
  },
  {
    q: 'Is there AI in it?',
    a: 'No. Help me think offers written prompts you can edit. Nobody trains anything on your diary.',
  },
  {
    q: 'Is this a subscription?',
    a: 'No. Open the diary and keep it. There is nothing to buy.',
  },
]

function weekdayLabel(): string {
  return new Date().toLocaleDateString(undefined, { weekday: 'long' })
}

function BenefitVisual({ kind }: { kind: (typeof BENEFITS)[number]['visual'] }) {
  if (kind === 'vision') {
    return (
      <div className="landing-panel">
        <p className="eyebrow">Vision</p>
        <article className="landing-mini-card">
          <p className="landing-mini-label">A good life</p>
          <p>Unhurried evenings, steady energy, and people I actually sit with.</p>
        </article>
        <article className="landing-mini-card">
          <p className="landing-mini-label">Five years</p>
          <p>Work that leaves room for a body that can keep up.</p>
        </article>
        <article className="landing-mini-card peach">
          <p className="landing-mini-label">This year</p>
          <p>Walk after dinner. Write one honest page. Call home on Sundays.</p>
        </article>
      </div>
    )
  }

  if (kind === 'habits') {
    return (
      <div className="landing-panel">
        <p className="eyebrow">This week’s habits</p>
        <div className="landing-habit-row">
          <article className="landing-habit">
            <span aria-hidden="true">🚶</span>
            <strong>Walk after dinner</strong>
            <small>3 times</small>
          </article>
          <article className="landing-habit">
            <span aria-hidden="true">📝</span>
            <strong>Write one page</strong>
            <small>4 times</small>
          </article>
          <article className="landing-habit">
            <span aria-hidden="true">📞</span>
            <strong>Call someone I love</strong>
            <small>Once</small>
          </article>
        </div>
        <p className="muted">Each habit keeps a short why, so it stays connected.</p>
      </div>
    )
  }

  if (kind === 'week') {
    return (
      <div className="landing-panel">
        <p className="eyebrow">This week’s page</p>
        <div className="landing-moods" aria-hidden="true">
          {['Heavy', 'Low', 'Okay', 'Good', 'Bright'].map((mood) => (
            <span key={mood} className={mood === 'Good' ? 'on' : undefined}>
              {mood}
            </span>
          ))}
        </div>
        <article className="landing-mini-card">
          <p className="landing-mini-label">What went well</p>
          <p>I showed up for one small thing.</p>
        </article>
        <article className="landing-mini-card">
          <p className="landing-mini-label">How this week served your goals</p>
          <p>Ordinary days are how the year gets built.</p>
        </article>
      </div>
    )
  }

  if (kind === 'progress') {
    const tones = [
      'sage',
      'sage',
      'peach',
      'sky',
      'sage',
      'empty',
      'peach',
      'sage',
      'sky',
      'sage',
      'peach',
      'current',
    ]
    return (
      <div className="landing-panel">
        <p className="eyebrow">Progress</p>
        <div className="landing-heat" aria-hidden="true">
          {tones.map((tone, index) => (
            <span key={index} className={`landing-heat-cell ${tone}`} />
          ))}
        </div>
        <p className="muted">Each square is a week. The year stays in view.</p>
      </div>
    )
  }

  if (kind === 'vision-return') {
    return (
      <div className="landing-panel quote">
        <p className="eyebrow">Why this week matters</p>
        <p>
          This year I want ordinary evenings that feel unhurried, and a body
          that can keep up with the life I care about.
        </p>
      </div>
    )
  }

  return (
    <div className="landing-panel">
      <Illustration name="feather" className="small" />
      <p className="eyebrow">On this device</p>
      <p>
        Saved in this browser. No sign-in. No one else’s copy of your pages.
      </p>
    </div>
  )
}

export function Landing() {
  const { ready, meta, vision } = useDiary()
  const started = ready && !needsOnboarding(meta, vision)
  const startTo = started ? '/' : '/onboarding'
  const startLabel = started ? 'Open your diary' : 'Open the diary'
  const [shareNote, setShareNote] = useState('')
  const [showSticky, setShowSticky] = useState(false)
  const heroActionsRef = useRef<HTMLDivElement>(null)
  const weekLabel = formatWeekRange(getWeekId())

  useEffect(() => {
    const previous = document.title
    document.title = 'drift: a habit diary that starts with the life you want'
    return () => {
      document.title = previous
    }
  }, [])

  useEffect(() => {
    const target = heroActionsRef.current
    if (!target) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowSticky(!entry.isIntersecting)
      },
      { threshold: 0.15 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  async function sharePage() {
    const url = `${window.location.origin}/welcome`
    const payload = {
      title: 'drift — Daily Habit Diary',
      text: 'A calm habit diary that starts with the life you want.',
      url,
    }
    try {
      if (navigator.share) {
        await navigator.share(payload)
        return
      }
      await navigator.clipboard.writeText(url)
      setShareNote('Link copied.')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setShareNote('Copy this page’s address to share it.')
    }
  }

  return (
    <div className="landing">
      <header className="landing-nav-wrap">
        <nav className="landing-nav" aria-label="Landing">
          <a className="landing-brand" href="#top">
            <img src={brandAssets.icon} alt="" />
            <span>{BRAND.name}</span>
          </a>
          <div className="landing-nav-links">
            <a href="#benefits">Benefits</a>
            <a href="#questions">Questions</a>
          </div>
          <Link className="landing-nav-cta" to={startTo}>
            {startLabel}
          </Link>
        </nav>
      </header>

      <main id="top">
        <section className="landing-hero">
          <img
            src={brandAssets.clouds}
            alt=""
            className="landing-cloud landing-cloud-left"
          />
          <img
            src={brandAssets.clouds}
            alt=""
            className="landing-cloud landing-cloud-right"
          />
          <p className="eyebrow">Daily Habit Diary</p>
          <h1>
            <span className="landing-hero-line">Finally, a habit diary</span>
            <span>that starts with the life you want.</span>
          </h1>
          <p className="landing-lead">
            Name the life, keep a few weekly habits, and close each week with
            photos and notes. Everything stays in this browser.
          </p>
          <div className="landing-hero-actions" ref={heroActionsRef}>
            <Link className="landing-cta" to={startTo}>
              {startLabel}
            </Link>
            <button type="button" className="secondary" onClick={() => void sharePage()}>
              Share this page
            </button>
          </div>
          {shareNote ? <p className="muted">{shareNote}</p> : null}
          <p className="landing-fine">
            Free. No account. Your pages stay on this device.
          </p>

          <div className="landing-preview" aria-hidden="true">
            <div className="landing-preview-bar">
              <img src={brandAssets.icon} alt="" />
              <div>
                <strong>{BRAND.name}</strong>
                <span>{BRAND.tagline}</span>
              </div>
            </div>
            <p className="eyebrow">Why this week matters</p>
            <p className="landing-preview-quote">
              This year I want ordinary evenings that feel unhurried.
            </p>
            <p className="eyebrow">This week’s page</p>
            <h2>{weekLabel}</h2>
            <div className="landing-habit-row">
              <article className="landing-habit reached">
                <span>🚶</span>
                <strong>Walk after dinner</strong>
                <small>3/3</small>
              </article>
              <article className="landing-habit">
                <span>📝</span>
                <strong>Write one page</strong>
                <small>2/4</small>
              </article>
              <article className="landing-habit reached">
                <span>📞</span>
                <strong>Call someone I love</strong>
                <small>1/1</small>
              </article>
            </div>
          </div>
        </section>

        <section id="benefits" className="landing-benefits">
          {BENEFITS.map((benefit, index) => (
            <article
              key={benefit.id}
              className={
                index % 2 === 1 ? 'landing-benefit reverse' : 'landing-benefit'
              }
            >
              <div className="landing-benefit-copy">
                <p className="eyebrow">{benefit.eyebrow}</p>
                <h2>{benefit.title}</h2>
                <p>{benefit.body}</p>
              </div>
              <BenefitVisual kind={benefit.visual} />
            </article>
          ))}
        </section>

        <section className="landing-inside">
          <p className="eyebrow">What’s inside</p>
          <h2>A small diary for a real year.</h2>
          <p className="landing-lead">
            Open it, answer a few questions, and keep this week’s page. The rest
            can wait.
          </p>
          <ul>
            {INSIDE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Link className="landing-cta" to={startTo}>
            {startLabel}
          </Link>
        </section>

        <section id="questions" className="landing-faq">
          <p className="eyebrow">Fair questions</p>
          <h2>Before you begin.</h2>
          <div className="landing-faq-list">
            {QUESTIONS.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="landing-close">
          <Illustration name="hills" float />
          <h2>It’s {weekdayLabel()}. Good day to start.</h2>
          <p>
            One small vision, then this week’s page. The diary is ready when you
            are.
          </p>
          <Link className="landing-cta" to={startTo}>
            {startLabel}
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <p>
          {BRAND.name} · {BRAND.tagline}
        </p>
        <p className="muted">Pages stay in this browser.</p>
      </footer>

      <div className={showSticky ? 'landing-sticky show' : 'landing-sticky'}>
        <Link className="landing-cta" to={startTo}>
          {startLabel}
        </Link>
      </div>
    </div>
  )
}
