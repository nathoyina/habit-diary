import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { stickerById, STICKERS } from '../data/stickers'
import { useDiary } from '../context/DiaryContext'
import { springs } from '../lib/motion'
import { formatWeekRange } from '../lib/week'
import type { Habit, WeekMood, WeeklyEntry } from '../types'
import { PhotoLightbox } from './PhotoLightbox'
import { ReflectionWriter } from './ReflectionWriter'
import { RiseItem, Stagger } from './Rise'
import { StickerMark } from './StickerMark'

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

function missingFields(week: WeeklyEntry, habits: Habit[]): string[] {
  const missing: string[] = []
  for (const habit of habits) {
    if (week.habitProgress[habit.id]?.count == null) {
      missing.push(`Log progress for “${habit.title}”`)
    }
  }
  if (week.photoIds.length === 0 && week.stickers.length === 0) {
    missing.push('Add at least one photo or sticker')
  }
  if (!week.mood) missing.push('Pick how this week felt')
  if (!week.wentWell.trim()) missing.push('Write what went well')
  if (!week.wasHard.trim()) missing.push('Write what was hard')
  if (!week.connection.trim()) missing.push('Write how this week connected to your goals')
  return missing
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

  const missing = useMemo(() => missingFields(draft, habits), [draft, habits])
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

  function setMeasurement(habitId: string, measurementValue: string, save: boolean) {
    const current = draft.habitProgress[habitId] ?? { count: null }
    const next = {
      ...draft,
      habitProgress: {
        ...draft.habitProgress,
        [habitId]: { ...current, measurementValue },
      },
    }
    setDraft(next)
    if (save) void persist(next)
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
        <h3>Habit progress</h3>
        <Stagger className="stack">
          {habits.map((habit) => {
            const log = draft.habitProgress[habit.id] ?? { count: null }
            const reached =
              log.count != null && log.count >= habit.weeklyTarget
            return (
              <motion.article
                key={habit.id}
                className={reached ? 'card habit-log reached' : 'card habit-log'}
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  show: { opacity: 1, y: 0 },
                }}
                transition={reduce ? { duration: 0 } : springs.flow}
                whileHover={reduce || locked ? undefined : { y: -3 }}
              >
                <div className="card-head">
                  <h3>{habit.title}</h3>
                  <span className="muted">
                    {log.count ?? '–'} / {habit.weeklyTarget}
                  </span>
                </div>
                <p className="muted">{habit.why}</p>
                <div className="stepper">
                  <button
                    type="button"
                    className="secondary"
                    disabled={locked || (log.count ?? 0) <= 0}
                    onClick={() => setCount(habit.id, Math.max(0, (log.count ?? 0) - 1))}
                  >
                    –
                  </button>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.strong
                      key={log.count ?? 'none'}
                      initial={reduce ? false : { opacity: 0, y: 8, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.92 }}
                      transition={reduce ? { duration: 0 } : springs.land}
                    >
                      {log.count ?? 'Not logged'}
                    </motion.strong>
                  </AnimatePresence>
                  <button
                    type="button"
                    className="secondary"
                    disabled={locked}
                    onClick={() => setCount(habit.id, (log.count ?? 0) + 1)}
                  >
                    +
                  </button>
                  {!locked && log.count == null ? (
                    <button type="button" className="text-button" onClick={() => setCount(habit.id, 0)}>
                      Log zero
                    </button>
                  ) : null}
                </div>
                {habit.measurement ? (
                  <label>
                    {habit.measurement.label}
                    {habit.measurement.unit ? ` (${habit.measurement.unit})` : ''}
                    <input
                      value={log.measurementValue ?? ''}
                      disabled={locked}
                      onChange={(event) =>
                        setMeasurement(habit.id, event.target.value, false)
                      }
                      onBlur={(event) =>
                        setMeasurement(habit.id, event.target.value, true)
                      }
                      placeholder={habit.measurement.target || 'Optional note'}
                    />
                  </label>
                ) : null}
              </motion.article>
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

      <RiseItem className="stack">
        <h3>Stickers</h3>
        <div className="sticker-tray">
          {STICKERS.map((sticker, index) => {
            const on = draft.stickers.includes(sticker.id)
            return (
              <motion.button
                key={sticker.id}
                type="button"
                className={on ? 'sticker on' : 'sticker'}
                disabled={locked}
                aria-pressed={on}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: on ? 1.04 : 1,
                }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { ...springs.land, delay: index * 0.03 }
                }
                whileTap={reduce || locked ? undefined : { scale: 0.94 }}
                onClick={() => {
                  const stickers = on
                    ? draft.stickers.filter((id) => id !== sticker.id)
                    : [...draft.stickers, sticker.id]
                  void persist({ ...draft, stickers })
                }}
              >
                <StickerMark sticker={sticker} />
                {sticker.label}
              </motion.button>
            )
          })}
        </div>
        {locked && draft.stickers.length > 0 ? (
          <p className="sticker-line">
            {draft.stickers.map((id) => {
              const sticker = stickerById(id)
              return sticker ? <StickerMark key={id} sticker={sticker} /> : null
            })}
          </p>
        ) : null}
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

      {!locked ? (
        <RiseItem className="card">
          {missing.length > 0 ? (
            <>
              <p>Finish these before closing the week:</p>
              <ul className="plain-list">
                {missing.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>This page is ready. Closing the week saves it to your diary.</p>
          )}
          <button
            type="button"
            disabled={missing.length > 0 || saving}
            onClick={() => void completeWeek()}
          >
            {saving ? 'Saving…' : 'Close this week'}
          </button>
        </RiseItem>
      ) : (
        <RiseItem>
          <p className="muted">This week is closed and saved in your diary.</p>
        </RiseItem>
      )}
      <PhotoLightbox src={lightbox} onClose={() => setLightbox(null)} />
    </Stagger>
  )
}
