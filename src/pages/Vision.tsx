import { useState } from 'react'
import { Illustration } from '../components/Illustration'
import { ReminderSettings } from '../components/ReminderSettings'
import { useDiary } from '../context/DiaryContext'

export function Vision() {
  const { vision, habits, saveVision } = useDiary()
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
    <div className="stack">
      <div className="page-hero">
        <h2>Vision</h2>
        <Illustration name="hills" className="small" />
      </div>
      <p className="muted">
        Come back here when a habit feels pointless. The week is meant to serve
        this page.
      </p>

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
      <button type="button" onClick={() => void onSave()}>
        Save vision
      </button>
      {saved ? <p className="muted">Saved on this device.</p> : null}

      <ReminderSettings />

      <section className="stack">
        <h3>Habits carrying this year</h3>
        {habits.map((habit) => (
          <article key={habit.id} className="card">
            <h3>{habit.title}</h3>
            <p className="muted">
              {habit.weeklyTarget} times a week
              {habit.measurement
                ? ` · watching ${habit.measurement.label}${
                    habit.measurement.target ? ` (${habit.measurement.target})` : ''
                  }`
                : ''}
            </p>
            <p>{habit.why}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
