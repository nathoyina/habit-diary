import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  appendStarter,
  moodById,
  REFLECTION_PROMPTS,
  reflectionStarters,
  type ReflectionField,
} from '../data/moods'
import { springs } from '../lib/motion'
import type { Habit, Vision, WeekMood, WeeklyEntry } from '../types'
import { MoodPicker } from './MoodPicker'

interface ReflectionWriterProps {
  week: WeeklyEntry
  habits: Habit[]
  vision: Vision | null
  locked: boolean
  onMood: (mood: WeekMood) => void
  onWrite: (field: ReflectionField, value: string) => void
}

export function ReflectionWriter({
  week,
  habits,
  vision,
  locked,
  onMood,
  onWrite,
}: ReflectionWriterProps) {
  const reduce = useReducedMotion()
  const firstOpen =
    REFLECTION_PROMPTS.find((prompt) => !week[prompt.field].trim())?.field ??
    'wentWell'
  const [openField, setOpenField] = useState<ReflectionField>(firstOpen)
  const mood = moodById(week.mood)
  const starters = useMemo(
    () =>
      Object.fromEntries(
        REFLECTION_PROMPTS.map((prompt) => [
          prompt.field,
          reflectionStarters(prompt.field, week.mood, habits, week),
        ]),
      ) as Record<ReflectionField, string[]>,
    [habits, week],
  )

  if (locked) {
    return (
      <section className="stack">
        <h3>Reflection</h3>
        {mood ? (
          <p className="mood-kept">
            This week felt <strong>{mood.label.toLowerCase()}</strong>.
          </p>
        ) : null}
        {REFLECTION_PROMPTS.map((prompt) => (
          <article key={prompt.field} className="diary-paper readonly">
            <p className="eyebrow">{prompt.title}</p>
            <p>{week[prompt.field] || 'Nothing written.'}</p>
          </article>
        ))}
      </section>
    )
  }

  return (
    <section className="stack">
      <h3>How was this week?</h3>
      <p className="muted">Pick a face, then write a line if you feel like it.</p>
      <MoodPicker value={week.mood} onChange={onMood} />
      <AnimatePresence mode="wait">
        {mood ? (
          <motion.p
            key={mood.id}
            className="mood-follow"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={reduce ? { duration: 0 } : springs.flow}
          >
            {mood.followUp}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {week.mood ? (
          <motion.div
            key="prompts"
            className="stack"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={reduce ? { duration: 0 } : springs.flow}
          >
            {REFLECTION_PROMPTS.map((prompt, index) => {
              const open = openField === prompt.field
              const value = week[prompt.field]
              return (
                <motion.article
                  key={prompt.field}
                  className={open ? 'reflect-card open' : 'reflect-card'}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { ...springs.flow, delay: index * 0.06 }
                  }
                  whileHover={reduce ? undefined : { y: -2 }}
                >
                  <button
                    type="button"
                    className="reflect-toggle"
                    aria-expanded={open}
                    onClick={() => setOpenField(prompt.field)}
                  >
                    <span>
                      <strong>{prompt.title}</strong>
                      {!open ? (
                        <span className="muted">
                          {value.trim() || 'Tap to write'}
                        </span>
                      ) : null}
                    </span>
                    <span className="reflect-state">
                      {value.trim() ? 'Kept' : 'Open'}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open ? (
                      <motion.div
                        className="stack"
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={reduce ? { duration: 0 } : springs.flow}
                      >
                        <p className="muted">{prompt.hint}</p>
                        {prompt.field === 'connection' && vision?.yearGoals ? (
                          <div className="quote-card">
                            <p className="eyebrow">This year</p>
                            <p>{vision.yearGoals}</p>
                          </div>
                        ) : null}
                        <label className="diary-paper">
                          <span className="sr-only">{prompt.title}</span>
                          <textarea
                            rows={4}
                            value={value}
                            placeholder="One line is plenty."
                            onChange={(event) =>
                              onWrite(prompt.field, event.target.value)
                            }
                            onBlur={(event) => {
                              onWrite(prompt.field, event.target.value)
                              const next = REFLECTION_PROMPTS.find(
                                (item) =>
                                  item.field !== prompt.field &&
                                  !week[item.field].trim(),
                              )
                              if (event.target.value.trim() && next) {
                                setOpenField(next.field)
                              }
                            }}
                          />
                        </label>
                        <div className="starter-row">
                          {starters[prompt.field].map((starter, starterIndex) => (
                            <motion.button
                              key={starter}
                              type="button"
                              className="starter-chip"
                              initial={reduce ? false : { opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={
                                reduce
                                  ? { duration: 0 }
                                  : {
                                      ...springs.flow,
                                      delay: starterIndex * 0.04,
                                    }
                              }
                              whileHover={reduce ? undefined : { y: -2 }}
                              whileTap={reduce ? undefined : { scale: 0.96 }}
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() =>
                                onWrite(
                                  prompt.field,
                                  appendStarter(week[prompt.field], starter),
                                )
                              }
                            >
                              {starter}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.article>
              )
            })}
          </motion.div>
        ) : (
          <motion.p
            key="wait-mood"
            className="muted"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            The writing prompts open after you pick a face.
          </motion.p>
        )}
      </AnimatePresence>
    </section>
  )
}
