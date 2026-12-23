import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { EmojiPicker } from '../components/EmojiPicker'
import { Illustration } from '../components/Illustration'
import { ReminderSettings } from '../components/ReminderSettings'
import { RiseItem, Stagger } from '../components/Rise'
import { useDiary } from '../context/DiaryContext'
import { habitToDraft } from '../data/suggestions'
import { habitEmojiFor } from '../lib/habitEmoji'

export function Vision() {
  const { vision, habits, saveVision, saveHabits } = useDiary()
  const reduce = useReducedMotion()
  const [lifeGoals, setLifeGoals] = useState(vision?.lifeGoals ?? '')
  const [fiveYearGoals, setFiveYearGoals] = useState(vision?.fiveYearGoals ?? '')
  const [yearGoals, setYearGoals] = useState(vision?.yearGoals ?? '')
  const [saved, setSaved] = useState(false)

  async function onSave() {
    await saveVision({
      id: 'current',
      lifeGoals: lifeGoals.trim(),
      fiveYearGoals: fiveYearGoals.trim(),
      yearGoals: yearGoals.trim(),
      year: vision?.year ?? new Date().getFullYear(),
    })
    setSaved(true)
  }

  return (
    <Stagger className="stack">
      <RiseItem className="page-hero">
        <h2>Vision</h2>
        <Illustration name="hills" className="small" float />
      </RiseItem>
      <RiseItem>
        <p className="muted">
          Come back here when a habit feels pointless. The week is meant to serve
          this page.
        </p>
      </RiseItem>

      <RiseItem>
        <label>
          Life goals
          <textarea
            rows={5}
            value={lifeGoals}
            onChange={(event) => {
              setSaved(false)
              setLifeGoals(event.target.value)
            }}
          />
        </label>
      </RiseItem>
      <RiseItem>
        <label>
          Next five years
          <textarea
            rows={5}
            value={fiveYearGoals}
            onChange={(event) => {
              setSaved(false)
              setFiveYearGoals(event.target.value)
            }}
          />
        </label>
      </RiseItem>
      <RiseItem>
        <label>
          This year
          <textarea
            rows={5}
            value={yearGoals}
            onChange={(event) => {
              setSaved(false)
              setYearGoals(event.target.value)
            }}
          />
        </label>
      </RiseItem>
      <RiseItem>
        <button type="button" onClick={() => void onSave()}>
          Save vision
        </button>
        {saved ? <p className="muted">Saved on this device.</p> : null}
      </RiseItem>

      <RiseItem>
        <ReminderSettings />
      </RiseItem>

      <RiseItem className="stack">
        <h3>Habits carrying this year</h3>
        {habits.map((habit) => (
          <motion.article
            key={habit.id}
            className="card stack"
            whileHover={reduce ? undefined : { y: -3 }}
          >
            <h3>
              <span aria-hidden="true">{habitEmojiFor(habit)} </span>
              {habit.title}
            </h3>
            <p className="muted">
              {habit.weeklyTarget} times a week
              {habit.measurement
                ? ` · watching ${habit.measurement.label}${
                    habit.measurement.target ? ` (${habit.measurement.target})` : ''
                  }`
                : ''}
            </p>
            <p>{habit.why}</p>
            <EmojiPicker
              value={habitEmojiFor(habit)}
              onChange={(emoji) => {
                void saveHabits(
                  habits.map((item) =>
                    habitToDraft(item.id === habit.id ? { ...item, emoji } : item),
                  ),
                )
              }}
            />
          </motion.article>
        ))}
      </RiseItem>
    </Stagger>
  )
}
