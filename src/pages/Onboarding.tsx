import { useLayoutEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Navigate, useNavigate } from 'react-router-dom'
import { springs } from '../lib/motion'
import { BrandMark } from '../components/BrandMark'
import { ChipGroup } from '../components/ChipGroup'
import { HabitEditor } from '../components/HabitEditor'
import { HelpMeThink } from '../components/HelpMeThink'
import { Illustration } from '../components/Illustration'
import { ReminderSettings } from '../components/ReminderSettings'
import { useDiary } from '../context/DiaryContext'
import {
  continuedInSafari,
  needsHomeScreenSetup,
  persistReminder,
  reminderFromMeta,
  rememberSafariContinue,
} from '../lib/reminders'
import { scrollPageToTop } from '../lib/scroll'
import type { ReminderSettings as ReminderSettingsType } from '../types'
import {
  AGE_OPTIONS,
  CAREER_OPTIONS,
  emptyDraft,
  FAMILY_OPTIONS,
  fiveYearSuggestions,
  GENDER_OPTIONS,
  habitSuggestions,
  lifeGoalSuggestions,
  suggestionToDraft,
  yearGoalSuggestions,
} from '../data/suggestions'
import { looksLikeOutcome } from '../lib/outcome'
import type {
  AgeRange,
  Career,
  FamilyStatus,
  Gender,
  HabitDraft,
  Profile,
} from '../types'
import { INTERESTS, MAX_HABITS, MOTIVATIONS, SUGGESTED_HABITS } from '../types'

type Step =
  | 'welcome'
  | 'profile'
  | 'life'
  | 'five'
  | 'year'
  | 'habits'
  | 'reminder'
  | 'close'

const STEPS: Step[] = [
  'welcome',
  'profile',
  'life',
  'five',
  'year',
  'habits',
  'reminder',
  'close',
]

export function Onboarding() {
  const navigate = useNavigate()
  const {
    meta,
    profile,
    vision,
    saveProfile,
    saveVision,
    saveReminder,
    completeOnboarding,
  } = useDiary()
  const [step, setStep] = useState<Step>('welcome')
  const [skippedProfile, setSkippedProfile] = useState(profile?.skipped ?? false)
  const [ageRange, setAgeRange] = useState<AgeRange | undefined>(profile?.ageRange)
  const [gender, setGender] = useState<Gender | undefined>(profile?.gender)
  const [familyStatus, setFamilyStatus] = useState<FamilyStatus | undefined>(
    profile?.familyStatus,
  )
  const [career, setCareer] = useState<Career | undefined>(profile?.career)
  const [interests, setInterests] = useState<string[]>(profile?.interests ?? [])
  const [motivations, setMotivations] = useState<string[]>(
    profile?.motivations ?? [],
  )
  const [lifeGoals, setLifeGoals] = useState(vision?.lifeGoals ?? '')
  const [fiveYearGoals, setFiveYearGoals] = useState(vision?.fiveYearGoals ?? '')
  const [yearGoals, setYearGoals] = useState(vision?.yearGoals ?? '')
  const [showHelp, setShowHelp] = useState(false)
  const [habits, setHabits] = useState<HabitDraft[]>([])
  const [reminder, setReminder] = useState<ReminderSettingsType>(() =>
    reminderFromMeta(meta.reminder),
  )
  const [error, setError] = useState('')
  const [suggestionNote, setSuggestionNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [direction, setDirection] = useState(1)
  const [continueInSafari, setContinueInSafari] = useState(continuedInSafari)
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    scrollPageToTop()
  }, [step])

  const currentProfile: Profile = useMemo(
    () => ({
      id: 'me',
      skipped: skippedProfile,
      ageRange: skippedProfile ? undefined : ageRange,
      gender: skippedProfile ? undefined : gender,
      familyStatus: skippedProfile ? undefined : familyStatus,
      career: skippedProfile ? undefined : career,
      interests: skippedProfile ? [] : interests,
      motivations: skippedProfile ? [] : motivations,
    }),
    [
      skippedProfile,
      ageRange,
      gender,
      familyStatus,
      career,
      interests,
      motivations,
    ],
  )

  const visionComplete = Boolean(
    vision?.lifeGoals.trim() &&
      vision?.fiveYearGoals.trim() &&
      vision?.yearGoals.trim(),
  )

  if (meta.onboardingComplete && visionComplete) {
    return <Navigate to="/" replace />
  }

  if (needsHomeScreenSetup() && !continueInSafari) {
    return (
      <div className="onboarding">
        <header className="onboarding-top">
          <BrandMark compact />
        </header>
        <section className="stack">
          <h1>Add to Home Screen</h1>
          <p className="muted">
            On iPhone and iPad, pages and reminders stay with the Home Screen
            app.
          </p>
          <div className="home-screen-guide">
            <p className="muted">
              If this opened in another app, open it in Safari first.
            </p>
            <ol className="plain-list">
              <li>Tap the 3 lines at the left of the search bar.</li>
              <li>Tap Share.</li>
              <li>Tap Add to Home Screen, then Add.</li>
              <li>Open drift from the new icon.</li>
            </ol>
          </div>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              rememberSafariContinue()
              setContinueInSafari(true)
            }}
          >
            Skip
          </button>
        </section>
      </div>
    )
  }

  const stepIndex = STEPS.indexOf(step)

  async function persistProfile(nextSkipped = skippedProfile) {
    await saveProfile({
      id: 'me',
      skipped: nextSkipped,
      ageRange: nextSkipped ? undefined : ageRange,
      gender: nextSkipped ? undefined : gender,
      familyStatus: nextSkipped ? undefined : familyStatus,
      career: nextSkipped ? undefined : career,
      interests: nextSkipped ? [] : interests,
      motivations: nextSkipped ? [] : motivations,
    })
  }

  async function persistVision() {
    await saveVision({
      id: 'current',
      lifeGoals: lifeGoals.trim(),
      fiveYearGoals: fiveYearGoals.trim(),
      yearGoals: yearGoals.trim(),
      year: new Date().getFullYear(),
    })
  }

  function go(next: Step) {
    setError('')
    setSuggestionNote('')
    setShowHelp(false)
    setDirection(STEPS.indexOf(next) >= STEPS.indexOf(step) ? 1 : -1)
    setStep(next)
  }

  async function nextFromProfile(skip: boolean) {
    setSkippedProfile(skip)
    await persistProfile(skip)
    go('life')
  }

  async function nextFromLife() {
    if (!lifeGoals.trim()) {
      setError('Write a few lines about the life you want, or use Help me think.')
      return
    }
    await persistVision()
    go('five')
  }

  async function nextFromFive() {
    if (!fiveYearGoals.trim()) {
      setError('Describe what you want to be true in five years.')
      return
    }
    await persistVision()
    go('year')
  }

  async function nextFromYear() {
    if (!yearGoals.trim()) {
      setError('Write how this year connects to the bigger picture.')
      return
    }
    await persistVision()
    if (habits.length === 0) {
      setHabits(Array.from({ length: SUGGESTED_HABITS }, () => emptyDraft()))
    }
    go('habits')
  }

  function applyHabitSuggestions() {
    setError('')
    setSuggestionNote('Filled in 3 suggested habits.')
    setHabits(habitSuggestions(currentProfile).map(suggestionToDraft))
  }

  function cleanedHabits() {
    return habits
      .map((habit) => ({
        ...habit,
        title: habit.title.trim(),
        weeklyTarget: Math.max(1, Math.min(7, Math.round(habit.weeklyTarget) || 1)),
      }))
      .filter((habit) => habit.title)
  }

  function validateHabits() {
    const cleaned = cleanedHabits()
    if (cleaned.length === 0) {
      setError('Choose at least one weekly habit.')
      return false
    }
    if (cleaned.length > MAX_HABITS) {
      setError('Keep this to five habits at most.')
      return false
    }
    if (cleaned.some((habit) => looksLikeOutcome(habit.title))) {
      setError(
        'Rewrite outcome-style goals as weekly habits. You can keep the result as a side measurement.',
      )
      return false
    }
    if (cleaned.some((habit) => !habit.why.trim())) {
      setError('Add a short reason for each habit so it stays connected to your life.')
      return false
    }
    return true
  }

  function nextFromHabits() {
    if (!validateHabits()) return
    go('reminder')
  }

  async function nextFromReminder() {
    setSaving(true)
    try {
      await persistReminder(reminder, saveReminder)
      go('close')
    } finally {
      setSaving(false)
    }
  }

  async function finish() {
    if (!validateHabits()) {
      setShowHelp(false)
      setDirection(-1)
      setStep('habits')
      return
    }
    const cleaned = cleanedHabits()
    setSaving(true)
    try {
      await persistProfile()
      await persistVision()
      await persistReminder(reminder, saveReminder)
      await completeOnboarding(cleaned)
      navigate('/', { replace: true })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="onboarding">
      <header className="onboarding-top">
        <BrandMark compact />
        <div className="progress-dots" aria-hidden="true">
          {STEPS.map((item, index) => (
            <span key={item} className={index <= stepIndex ? 'dot on' : 'dot'} />
          ))}
        </div>
      </header>

      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={step}
          className="stack onboarding-step"
          custom={direction}
          initial={
            reduce
              ? { opacity: 0 }
              : { opacity: 0, x: direction * 28 }
          }
          animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0 }}
          exit={
            reduce
              ? { opacity: 0 }
              : { opacity: 0, x: direction * -20 }
          }
          transition={reduce ? { duration: 0.15 } : springs.flow}
        >
      {step === 'welcome' ? (
        <section className="stack">
          <div className="welcome-art">
            <Illustration name="hills" float />
            <div className="stack">
              <h1>Start with the life, then the week.</h1>
              <p className="muted">A calm daily habit diary.</p>
            </div>
          </div>
          <p>
            Habits fade when progress is invisible, or when the goal never felt
            connected to a real life. This diary begins with a few questions
            about you, then a vision questionnaire, then a few weekly habits.
          </p>
          <ul className="plain-list">
            <li>Answer a few questions so later suggestions can fit you.</li>
            <li>Fill in your life goals, five-year picture, and this year.</li>
            <li>Choose up to five habits. Three is the suggested number.</li>
            <li>Pick a weekly reminder if you want a nudge to reflect.</li>
            <li>Each week, track progress with photos and notes.</li>
          </ul>
          <button type="button" onClick={() => go('profile')}>
            Begin the questionnaire
          </button>
        </section>
      ) : null}

      {step === 'profile' ? (
        <section className="stack">
          <h1>A little about you</h1>
          <p className="muted">
            These answers stay on this device. They help curate suggestions for
            the open-ended questions that follow.
          </p>
          <ChipGroup
            legend="Age"
            options={AGE_OPTIONS}
            value={ageRange}
            onChange={(value) => setAgeRange(value as AgeRange)}
          />
          <ChipGroup
            legend="Gender"
            options={GENDER_OPTIONS.filter(
              (option): option is { value: Gender; label: string } =>
                Boolean(option.value),
            )}
            value={gender}
            onChange={(value) => setGender(value as Gender)}
          />
          <ChipGroup
            legend="Family"
            options={FAMILY_OPTIONS}
            value={familyStatus}
            onChange={(value) => setFamilyStatus(value as FamilyStatus)}
          />
          <ChipGroup
            legend="Work"
            options={CAREER_OPTIONS}
            value={career}
            onChange={(value) => setCareer(value as Career)}
          />
          <ChipGroup
            legend="Interests"
            options={INTERESTS}
            value={interests}
            multiple
            onChange={(value) => setInterests(value as string[])}
          />
          <ChipGroup
            legend="What makes you happy"
            options={MOTIVATIONS}
            value={motivations}
            multiple
            onChange={(value) => setMotivations(value as string[])}
          />
          <div className="row-actions">
            <button type="button" className="secondary" onClick={() => go('welcome')}>
              Back
            </button>
            <button type="button" className="secondary" onClick={() => void nextFromProfile(true)}>
              Skip for now
            </button>
            <button type="button" onClick={() => void nextFromProfile(false)}>
              Continue
            </button>
          </div>
        </section>
      ) : null}

      {step === 'life' ? (
        <section className="stack">
          <h1>What does a good life look like?</h1>
          <p className="muted">
            Write past the slogans. Who are you with, how do your days feel, and
            what would make this life yours?
          </p>
          <textarea
            rows={7}
            value={lifeGoals}
            onChange={(event) => {
              setError('')
              setLifeGoals(event.target.value)
            }}
            placeholder="A good life for me looks like..."
          />
          <button
            type="button"
            className="secondary"
            onClick={() => setShowHelp(true)}
          >
            Help me think
          </button>
          <HelpMeThink
            open={showHelp}
            suggestions={lifeGoalSuggestions(currentProfile)}
            onPick={(text) => {
              setError('')
              setLifeGoals((current) => (current.trim() ? `${current.trim()}\n\n${text}` : text))
            }}
            onClose={() => setShowHelp(false)}
          />
          {error ? <p className="error">{error}</p> : null}
          <div className="row-actions">
            <button type="button" className="secondary" onClick={() => go('profile')}>
              Back
            </button>
            <button type="button" onClick={() => void nextFromLife()}>
              Continue
            </button>
          </div>
        </section>
      ) : null}

      {step === 'five' ? (
        <section className="stack">
          <h1>What do you want in the next five years?</h1>
          <p className="muted">
            Five years is close enough to picture and far enough to matter. What
            should be true then that is not fully true yet?
          </p>
          <textarea
            rows={7}
            value={fiveYearGoals}
            onChange={(event) => {
              setError('')
              setFiveYearGoals(event.target.value)
            }}
            placeholder="In five years, I want..."
          />
          <button
            type="button"
            className="secondary"
            onClick={() => setShowHelp(true)}
          >
            Help me think
          </button>
          <HelpMeThink
            open={showHelp}
            suggestions={fiveYearSuggestions(currentProfile)}
            onPick={(text) => {
              setError('')
              setFiveYearGoals((current) =>
                current.trim() ? `${current.trim()}\n\n${text}` : text,
              )
            }}
            onClose={() => setShowHelp(false)}
          />
          {error ? <p className="error">{error}</p> : null}
          <div className="row-actions">
            <button type="button" className="secondary" onClick={() => go('life')}>
              Back
            </button>
            <button type="button" onClick={() => void nextFromFive()}>
              Continue
            </button>
          </div>
        </section>
      ) : null}

      {step === 'year' ? (
        <section className="stack">
          <h1>How does this year serve those goals?</h1>
          <p className="muted">
            This year is a bridge. Connect it to the life you named and the
            five-year picture, so January still makes sense in June.
          </p>
          <div className="quote-card">
            <p>
              <strong>Life:</strong> {lifeGoals}
            </p>
            <p>
              <strong>Five years:</strong> {fiveYearGoals}
            </p>
          </div>
          <textarea
            rows={7}
            value={yearGoals}
            onChange={(event) => {
              setError('')
              setYearGoals(event.target.value)
            }}
            placeholder="This year, I will move toward that by..."
          />
          <button
            type="button"
            className="secondary"
            onClick={() => setShowHelp(true)}
          >
            Help me think
          </button>
          <HelpMeThink
            open={showHelp}
            suggestions={yearGoalSuggestions(currentProfile)}
            onPick={(text) => {
              setError('')
              setYearGoals((current) =>
                current.trim() ? `${current.trim()}\n\n${text}` : text,
              )
            }}
            onClose={() => setShowHelp(false)}
          />
          {error ? <p className="error">{error}</p> : null}
          <div className="row-actions">
            <button type="button" className="secondary" onClick={() => go('five')}>
              Back
            </button>
            <button type="button" onClick={() => void nextFromYear()}>
              Continue
            </button>
          </div>
        </section>
      ) : null}

      {step === 'habits' ? (
        <section className="stack">
          <h1>Pick habits, not finish lines.</h1>
          <p className="muted">
            A good goal is something you can do this week, like exercise twice a
            week. A result like lifting 20kg can sit beside the habit as a
            measurement. Three habits are suggested. Five is the most you can
            keep here.
          </p>
          <div className="quote-card">
            <p>
              <strong>This year:</strong> {yearGoals}
            </p>
          </div>
          <button type="button" onClick={applyHabitSuggestions}>
            Use 3 suggestions
          </button>
          {suggestionNote ? <p className="muted">{suggestionNote}</p> : null}
          <HabitEditor
            habits={habits}
            onChange={(next) => {
              setSuggestionNote('')
              setHabits(next)
            }}
          />
          <div className="row-actions wrap">
            {habits.length < MAX_HABITS ? (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setSuggestionNote('')
                  setHabits((current) => [...current, emptyDraft()])
                }}
              >
                Add a habit
              </button>
            ) : (
              <p className="muted">You already have five habits.</p>
            )}
          </div>
          {error ? <p className="error">{error}</p> : null}
          <div className="row-actions">
            <button type="button" className="secondary" onClick={() => go('year')}>
              Back
            </button>
            <button type="button" onClick={nextFromHabits}>
              Continue
            </button>
          </div>
        </section>
      ) : null}

      {step === 'reminder' ? (
        <section className="stack">
          <h1>Want a weekly nudge?</h1>
          <p className="muted">
            Choose a day and time to reflect. You can change this later on the
            Vision page.
          </p>
          <ReminderSettings
            value={reminder}
            onChange={setReminder}
            hideSave
          />
          <div className="row-actions">
            <button type="button" className="secondary" onClick={() => go('habits')}>
              Back
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void nextFromReminder()}
            >
              {saving ? 'Saving…' : 'Continue'}
            </button>
          </div>
        </section>
      ) : null}

      {step === 'close' ? (
        <section className="stack">
          <h1>One last thing</h1>
          <div className="quote-card">
            <p className="eyebrow">A tip</p>
            <p>
              Share this with one friend or family member to keep you
              accountable for your goals.
            </p>
          </div>
          <div className="welcome-art">
            <Illustration name="wren" float />
            <div className="stack">
              <h2>Happy new year!</h2>
              <p className="muted">
                May you stick with your goals till the end of the year this time.
              </p>
            </div>
          </div>
          <div className="row-actions">
            <button type="button" className="secondary" onClick={() => go('reminder')}>
              Back
            </button>
            <button type="button" disabled={saving} onClick={() => void finish()}>
              {saving ? 'Saving…' : 'Start the diary'}
            </button>
          </div>
        </section>
      ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
