import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useDiary } from '../context/DiaryContext'
import { habitEmoji } from '../lib/habitEmoji'
import { springs } from '../lib/motion'
import { formatWeekRange } from '../lib/week'
import type { Habit, WeekMood, WeeklyEntry } from '../types'
import { PhotoLightbox } from './PhotoLightbox'
import { ReflectionWriter } from './ReflectionWriter'
import { RiseItem, Stagger } from './Rise'

interface WeekFormProps {
  week: WeeklyEntry
  habits: Habit[]
  readOnly?: boolean
}

function mergeWeekDraft(current: WeeklyEntry, week: WeeklyEntry): WeeklyEntry {
  if (current.id !== week.id || week.completed) return week
  const habitProgress: WeeklyEntry['habitProgress'] = { ...week.habitProgress }
  for (const [habitId, log] of Object.entries(current.habitProgress)) {
    const saved = week.habitProgress[habitId]
    habitProgress[habitId] = {
      count: saved?.count ?? log.count,
      measurementValue: log.measurementValue ?? saved?.measurementValue,
    }
  }
  return {
    ...week,
    mood: current.mood ?? week.mood,
    wentWell: current.wentWell,
    wasHard: current.wasHard,
    connection: current.connection,
    habitProgress,
  }
}

function missingFields(week: WeeklyEntry): string[] {
  if (!week.mood) return ['Pick how this week felt']
  return []
}

export function WeekForm({ week, habits, readOnly = false }: WeekFormProps) {
  const { photoUrls, vision, saveWeek, addPhoto, removePhoto } = useDiary()
  const reduce = useReducedMotion()
  const [draft, setDraft] = useState(week)
  const draftRef = useRef(draft)
  const [photoError, setPhotoError] = useState('')
  const [saving, setSaving] = useState(false)
  const [lightbox, setLightbox] = useState<string | null>(null)
  draftRef.current = draft

  useEffect(() => {
    setDraft((current) => mergeWeekDraft(current, week))
  }, [week])

  const missing = useMemo(() => missingFields(draft), [draft])
  const locked = readOnly || draft.completed

  async function persist(next: WeeklyEntry) {
    draftRef.current = next
    setDraft(next)
    if (locked) return
    await saveWeek(next)
  }

  function updateReflection(
    field: 'wentWell' | 'wasHard' | 'connection',
    value: string,
  ) {
    void persist({ ...draftRef.current, [field]: value })
  }

  function updateMood(mood: WeekMood) {
    void persist({ ...draftRef.current, mood })
  }

  function setCount(habitId: string, count: number) {
    const current = draft.habitProgress[habitId] ?? { count: null }
    void persist({
      ...draft,
      habitProgress: {
        ...draft.habitProgress,
        [habitId]: { ...current, count },
      },
    })
  }

  function tapHabit(habit: Habit) {
    const current = draftRef.current.habitProgress[habit.id]?.count ?? 0
    const next = current >= habit.weeklyTarget ? 0 : current + 1
    setCount(habit.id, next)
  }

  async function onPhoto(fileList: FileList | null) {
    const file = fileList?.[0]
    if (!file) return
    setPhotoError('')
    try {
      await addPhoto(draft.id, file)
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'Could not add that photo.')
    }
  }

  async function completeWeek() {
    if (missing.length > 0) return
    setSaving(true)
    try {
      await saveWeek({
        ...draft,
        completed: true,
        completedAt: Date.now(),
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stagger className="stack">
      <RiseItem>
        <p className="eyebrow">{draft.completed ? 'Week kept' : 'This week’s page'}</p>
        <h2>{formatWeekRange(draft.id)}</h2>
      </RiseItem>

      <RiseItem className="stack">
        <h3>Habits</h3>
        <Stagger className="habit-boxes">
          {habits.map((habit) => {
            const log = draft.habitProgress[habit.id] ?? { count: null }
            const count = log.count ?? 0
            const reached = log.count != null && log.count >= habit.weeklyTarget
            const emoji = habitEmoji(habit.title)
            return (
              <motion.button
                key={habit.id}
                type="button"
                className={reached ? 'habit-box reached' : 'habit-box'}
                disabled={locked}
                aria-pressed={reached}
                aria-label={`${habit.title}. ${count} of ${habit.weeklyTarget}`}
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  show: { opacity: 1, y: 0 },
                }}
                transition={reduce ? { duration: 0 } : springs.flow}
                whileHover={reduce || locked ? undefined : { y: -3 }}
                whileTap={reduce || locked ? undefined : { scale: 0.96 }}
                onClick={() => tapHabit(habit)}
              >
                <span className="habit-emoji" aria-hidden="true">
                  {emoji}
                </span>
                <span className="habit-box-title">{habit.title}</span>
                <span className="habit-box-count">
                  {log.count ?? 0}/{habit.weeklyTarget}
                </span>
              </motion.button>
            )
          })}
        </Stagger>
      </RiseItem>

      <RiseItem className="stack">
        <h3>Photos</h3>
        <div className="photo-grid">
          {draft.photoIds.map((photoId) => (
            <motion.figure
              key={photoId}
              className="photo-tile"
              initial={reduce ? false : { opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : springs.flow}
            >
              {photoUrls[photoId] ? (
                <button
                  type="button"
                  className="photo-open"
                  onClick={() => setLightbox(photoUrls[photoId])}
                >
                  <img src={photoUrls[photoId]} alt="Weekly diary" />
                </button>
              ) : (
                <div className="photo-missing">Photo</div>
              )}
              {!locked ? (
                <button
                  type="button"
                  className="photo-remove"
                  onClick={() => void removePhoto(photoId)}
                >
                  Remove
                </button>
              ) : null}
            </motion.figure>
          ))}
        </div>
        {!locked ? (
          <label className="file-label">
            Add a photo
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                void onPhoto(event.target.files)
                event.target.value = ''
              }}
            />
          </label>
        ) : null}
        {photoError ? <p className="error">{photoError}</p> : null}
      </RiseItem>

      <RiseItem>
        <ReflectionWriter
          week={draft}
          habits={habits}
          vision={vision}
          locked={locked}
          onMood={updateMood}
          onWrite={updateReflection}
        />
      </RiseItem>

      <RiseItem className="card">
        {!locked && missing.length > 0 ? (
          <p>Pick how this week felt before closing it.</p>
        ) : !locked ? (
          <p>Tick the box to save this week to your diary.</p>
        ) : (
          <p className="muted">This week is closed and saved in your diary.</p>
        )}
        <label
          className={
            locked || missing.length > 0 || saving ? 'close-week off' : 'close-week'
          }
        >
          <input
            type="checkbox"
            checked={draft.completed}
            disabled={locked || missing.length > 0 || saving}
            onChange={(event) => {
              if (event.target.checked) void completeWeek()
            }}
          />
          {saving ? 'Saving…' : 'Close this week'}
        </label>
      </RiseItem>
      <PhotoLightbox src={lightbox} onClose={() => setLightbox(null)} />
    </Stagger>
  )
}
