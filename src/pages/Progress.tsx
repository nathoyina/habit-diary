import { motion, useReducedMotion } from 'motion/react'
import { BrandIcon } from '../components/BrandIcons'
import { RiseItem, Stagger } from '../components/Rise'
import { WeekHeatmap } from '../components/WeekHeatmap'
import { useDiary } from '../context/DiaryContext'
import { habitEmojiFor } from '../lib/habitEmoji'
import { springs } from '../lib/motion'
import { getWeekId } from '../lib/week'

export function Progress() {
  const { habits, weeks } = useDiary()
  const reduce = useReducedMotion()
  const closed = weeks.filter((week) => week.completed)
  const open = weeks.filter((week) => !week.completed)
  const currentWeek = weeks.find((week) => week.id === getWeekId())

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
          <p className="muted">Weeks you closed and saved.</p>
        </article>
        <article className="card">
          <p className="eyebrow">Open pages</p>
          <p className="stat">{open.length}</p>
          <p className="muted">Weeks still waiting to be closed.</p>
        </article>
      </RiseItem>

      <RiseItem className="habit-boxes">
        {habits.map((habit) => {
          const count = currentWeek?.habitProgress[habit.id]?.count ?? 0
          const fill = Math.min(1, Math.max(0, count / habit.weeklyTarget))
          return (
            <article
              key={habit.id}
              className="goal-water"
              aria-label={`${habit.title}. ${count} of ${habit.weeklyTarget} this week`}
            >
              {fill > 0 ? (
                <motion.span
                  className="goal-water-fill"
                  aria-hidden="true"
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${fill * 100}%` }}
                  transition={reduce ? { duration: 0 } : springs.flow}
                />
              ) : null}
              <span className="habit-emoji" aria-hidden="true">
                {habitEmojiFor(habit)}
              </span>
              <h3 className="habit-box-title">{habit.title}</h3>
            </article>
          )
        })}
      </RiseItem>
    </Stagger>
  )
}
