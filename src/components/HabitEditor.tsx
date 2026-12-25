import { useState } from 'react'
import { EmojiPicker } from './EmojiPicker'
import { habitEmoji } from '../lib/habitEmoji'
import { looksLikeOutcome, outcomeNudge } from '../lib/outcome'
import type { HabitDraft } from '../types'
import { MAX_HABITS } from '../types'

interface HabitEditorProps {
  habits: HabitDraft[]
  onChange: (habits: HabitDraft[]) => void
}

function clampWeeklyTarget(value: number): number {
  if (!Number.isFinite(value)) return 1
  return Math.max(1, Math.min(7, Math.round(value)))
}

function WeeklyTargetField({
  value,
  onChange,
}: {
  value: number
  onChange: (value: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? String(value)

  return (
    <input
      type="number"
      min={1}
      max={7}
      inputMode="numeric"
      value={text}
      onChange={(event) => {
        const nextText = event.target.value
        setDraft(nextText)
        if (nextText === '') return
        const parsed = Number(nextText)
        if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 7) {
          onChange(parsed)
        }
      }}
      onBlur={() => {
        const next = text.trim() === '' ? 1 : clampWeeklyTarget(Number(text))
        setDraft(null)
        onChange(next)
      }}
    />
  )
}

export function HabitEditor({ habits, onChange }: HabitEditorProps) {
  function update(id: string, patch: Partial<HabitDraft>) {
    onChange(habits.map((habit) => (habit.id === id ? { ...habit, ...patch } : habit)))
  }

  function moveOutcomeToMeasurement(habit: HabitDraft) {
    update(habit.id, {
      title: '',
      measurementLabel: habit.measurementLabel || habit.title.trim(),
      measurementTarget: habit.measurementTarget || habit.title.trim(),
    })
  }

  return (
    <div className="habit-editor">
      {habits.map((habit, index) => {
        const outcome = looksLikeOutcome(habit.title)
        return (
          <article key={habit.id} className="card habit-card">
            <div className="card-head">
              <h3>Habit {index + 1}</h3>
              {habits.length > 1 ? (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => onChange(habits.filter((item) => item.id !== habit.id))}
                >
                  Remove
                </button>
              ) : null}
            </div>
            <label>
              Weekly habit
              <input
                value={habit.title}
                onChange={(event) => {
                  const title = event.target.value
                  const suggested = habitEmoji(habit.title)
                  update(habit.id, {
                    title,
                    emoji:
                      !habit.emoji || habit.emoji === suggested
                        ? habitEmoji(title)
                        : habit.emoji,
                  })
                }}
                placeholder="Exercise twice a week"
              />
            </label>
            <EmojiPicker
              value={habit.emoji || habitEmoji(habit.title)}
              onChange={(emoji) => update(habit.id, { emoji })}
            />
            {outcome ? (
              <div className="nudge" role="status">
                <p>{outcomeNudge(habit.title)}</p>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => moveOutcomeToMeasurement(habit)}
                >
                  Keep this as a side measurement
                </button>
              </div>
            ) : null}
            <label>
              Times per week
              <WeeklyTargetField
                value={habit.weeklyTarget}
                onChange={(weeklyTarget) => update(habit.id, { weeklyTarget })}
              />
            </label>
            <label>
              Why this matters
              <textarea
                rows={3}
                value={habit.why}
                onChange={(event) => update(habit.id, { why: event.target.value })}
                placeholder="How this habit serves your life goals, five-year picture, or this year."
              />
            </label>
            <details className="measurement">
              <summary>Optional side measurement</summary>
              <p className="muted">
                Use this for a result you want to watch, like a lift, a page count, or savings.
                The habit itself stays the weekly action.
              </p>
              <label>
                What you will measure
                <input
                  value={habit.measurementLabel}
                  onChange={(event) =>
                    update(habit.id, { measurementLabel: event.target.value })
                  }
                  placeholder="Barbell lift"
                />
              </label>
              <label>
                Unit
                <input
                  value={habit.measurementUnit}
                  onChange={(event) =>
                    update(habit.id, { measurementUnit: event.target.value })
                  }
                  placeholder="kg"
                />
              </label>
              <label>
                Optional target
                <input
                  value={habit.measurementTarget}
                  onChange={(event) =>
                    update(habit.id, { measurementTarget: event.target.value })
                  }
                  placeholder="20"
                />
              </label>
            </details>
          </article>
        )
      })}
      <p className="muted">
        {habits.length} of {MAX_HABITS} habits. Three is a good number to keep.
      </p>
    </div>
  )
}
