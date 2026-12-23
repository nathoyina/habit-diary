import { motion, useReducedMotion } from 'motion/react'
import { BrandIcon } from '../components/BrandIcons'
import { useDiary } from '../context/DiaryContext'
import { springs } from '../lib/motion'
import { formatWeekRange } from '../lib/week'

export function Progress() {
  const { habits, weeks } = useDiary()
  const reduce = useReducedMotion()
  const closed = weeks.filter((week) => week.completed)
  const open = weeks.filter((week) => !week.completed)

  return (
    <div className="stack">
      <div className="page-hero">
        <h2>Progress</h2>
        <BrandIcon name="streak" className="nav-icon" />
      </div>
      <p className="muted">
        Motivation lasts longer when the week is visible. These numbers come from
        closed diary pages.
      </p>

      <div className="stat-grid">
        <article className="card">
          <p className="eyebrow">Weeks kept</p>
          <p className="stat">{closed.length}</p>
        </article>
        <article className="card">
          <p className="eyebrow">Open pages</p>
          <p className="stat">{open.length}</p>
        </article>
      </div>

      {habits.map((habit) => {
        const logged = closed.filter(
          (week) => week.habitProgress[habit.id]?.count != null,
        )
        const reached = logged.filter(
          (week) => (week.habitProgress[habit.id]?.count ?? 0) >= habit.weeklyTarget,
        )
        const rate =
          logged.length === 0 ? 0 : Math.round((reached.length / logged.length) * 100)
        const measurements = [...closed]
          .reverse()
          .map((week) => ({
            weekId: week.id,
            value: week.habitProgress[habit.id]?.measurementValue?.trim(),
          }))
          .filter((entry) => entry.value)

        return (
          <article key={habit.id} className="card stack">
            <h3>{habit.title}</h3>
            <p className="muted">{habit.why}</p>
            <p>
              Reached the weekly target in {reached.length} of {logged.length} closed
              weeks ({rate}%).
            </p>
            <div className="bar" aria-hidden="true">
              <motion.span
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: rate / 100 }}
                transition={reduce ? { duration: 0 } : springs.move}
                style={{ transformOrigin: 'left center', width: '100%' }}
              />
            </div>
            {habit.measurement ? (
              <div>
                <p>
                  <strong>{habit.measurement.label}</strong>
                  {habit.measurement.target
                    ? ` · watching ${habit.measurement.target}${habit.measurement.unit ? ` ${habit.measurement.unit}` : ''}`
                    : ''}
                </p>
                {measurements.length === 0 ? (
                  <p className="muted">No side measurements logged yet.</p>
                ) : (
                  <ul className="plain-list">
                    {measurements.map((entry) => (
                      <li key={entry.weekId}>
                        {formatWeekRange(entry.weekId)}: {entry.value}
                        {habit.measurement?.unit ? ` ${habit.measurement.unit}` : ''}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}
