import { motion, useReducedMotion } from 'motion/react'
import { BrandIcon } from '../components/BrandIcons'
import { RiseItem, Stagger } from '../components/Rise'
import { WeekHeatmap } from '../components/WeekHeatmap'
import { useDiary } from '../context/DiaryContext'
import { springs } from '../lib/motion'
import { formatWeekRange } from '../lib/week'

export function Progress() {
  const { habits, weeks } = useDiary()
  const reduce = useReducedMotion()
  const closed = weeks.filter((week) => week.completed)
  const open = weeks.filter((week) => !week.completed)

  return (
    <Stagger className="stack">
      <RiseItem className="page-hero">
        <h2>Progress</h2>
        <BrandIcon name="streak" className="nav-icon" />
      </RiseItem>
      <RiseItem>
        <p className="muted">
          Each square is a week. The colour comes from that week’s goals, so
          the year stays visible even before a page is closed.
        </p>
      </RiseItem>

      <RiseItem>
        <WeekHeatmap habits={habits} weeks={weeks} />
      </RiseItem>

      <RiseItem className="stat-grid">
        <article className="card">
          <p className="eyebrow">Weeks kept</p>
          <p className="stat">{closed.length}</p>
        </article>
        <article className="card">
          <p className="eyebrow">Open pages</p>
          <p className="stat">{open.length}</p>
        </article>
      </RiseItem>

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
          <RiseItem key={habit.id}>
            <motion.article
              className="card stack"
              whileHover={reduce ? undefined : { y: -3 }}
            >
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
                  transition={reduce ? { duration: 0 } : springs.land}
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
            </motion.article>
          </RiseItem>
        )
      })}
    </Stagger>
  )
}
