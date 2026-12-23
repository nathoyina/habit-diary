import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  goalsReached,
  WEEK_TONE_LABEL,
  weekTone,
  type WeekTone,
} from '../lib/progress'
import {
  addDays,
  formatWeekRange,
  getWeekId,
  parseISODate,
  startOfWeekMonday,
  toISODate,
} from '../lib/week'
import type { Habit, WeeklyEntry } from '../types'

const WEEK_COUNT = 53

interface WeekHeatmapProps {
  habits: Habit[]
  weeks: WeeklyEntry[]
}

interface HeatWeek {
  weekId: string
  current: boolean
  tone: WeekTone
  monthKey: string
  monthLabel: string
}

interface HeatMonth {
  key: string
  label: string
  weeks: HeatWeek[]
}

export function WeekHeatmap({ habits, weeks }: WeekHeatmapProps) {
  const currentWeekId = getWeekId()
  const weeksById = useMemo(
    () => new Map(weeks.map((week) => [week.id, week])),
    [weeks],
  )
  const heatWeeks = useMemo(
    () => buildWeeks(weeksById, habits, currentWeekId),
    [currentWeekId, habits, weeksById],
  )
  const months = useMemo(() => groupByMonth(heatWeeks), [heatWeeks])
  const [activeWeekId, setActiveWeekId] = useState(currentWeekId)
  const active = heatWeeks.find((week) => week.weekId === activeWeekId) ?? heatWeeks.at(-1)
  const activeEntry = active ? weeksById.get(active.weekId) : undefined
  const reached = goalsReached(activeEntry, habits)

  return (
    <section className="card stack heat-card">
      <div>
        <p className="eyebrow">Year in weeks</p>
        <h3>Goal colours</h3>
        <p className="muted">Each square is a week. The colour comes from that week’s goals.</p>
      </div>

      <div className="heat-months-list" role="grid" aria-label="Weekly goal colours for the past year">
        {months.map((month) => (
          <div key={month.key} className="heat-month-row">
            <span className="heat-month-label">{month.label}</span>
            <div className="heat-week-row">
              {month.weeks.map((week) => (
                <button
                  key={week.weekId}
                  type="button"
                  role="gridcell"
                  className={[
                    'heat-cell',
                    week.tone,
                    week.current ? 'today' : '',
                    week.weekId === active?.weekId ? 'active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-label={`${formatWeekRange(week.weekId)}. ${WEEK_TONE_LABEL[week.tone]}`}
                  aria-pressed={week.weekId === active?.weekId}
                  onClick={() => setActiveWeekId(week.weekId)}
                  onFocus={() => setActiveWeekId(week.weekId)}
                  onMouseEnter={() => setActiveWeekId(week.weekId)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <ul className="heat-legend">
        <li>
          <span className="heat-cell complete" aria-hidden="true" />
          Green · all goals completed
        </li>
        <li>
          <span className="heat-cell partial" aria-hidden="true" />
          Yellow · some goals missed
        </li>
        <li>
          <span className="heat-cell none" aria-hidden="true" />
          White · no goals done
        </li>
      </ul>

      {active ? (
        <div className="heat-detail">
          <p>
            <strong>{formatWeekRange(active.weekId)}</strong>
          </p>
          <p className="muted">
            {WEEK_TONE_LABEL[active.tone]}
            {habits.length > 0
              ? ` · ${reached} of ${habits.length} goals`
              : ''}
          </p>
          <Link to={active.weekId === currentWeekId ? '/' : `/diary/${active.weekId}`}>
            Open this week’s page
          </Link>
        </div>
      ) : null}
    </section>
  )
}

function buildWeeks(
  weeksById: Map<string, WeeklyEntry>,
  habits: Habit[],
  currentWeekId: string,
): HeatWeek[] {
  const currentMonday = startOfWeekMonday(parseISODate(currentWeekId))
  const heatWeeks: HeatWeek[] = []

  for (let index = WEEK_COUNT - 1; index >= 0; index -= 1) {
    const start = addDays(currentMonday, -7 * index)
    const weekId = toISODate(start)
    heatWeeks.push({
      weekId,
      current: weekId === currentWeekId,
      tone: weekTone(weeksById.get(weekId), habits),
      monthKey: `${start.getFullYear()}-${start.getMonth()}`,
      monthLabel: start.toLocaleDateString(undefined, { month: 'short' }),
    })
  }

  return heatWeeks
}

function groupByMonth(heatWeeks: HeatWeek[]): HeatMonth[] {
  const months: HeatMonth[] = []

  for (const week of heatWeeks) {
    const last = months.at(-1)
    if (!last || last.key !== week.monthKey) {
      months.push({
        key: week.monthKey,
        label: week.monthLabel,
        weeks: [week],
      })
    } else {
      last.weeks.push(week)
    }
  }

  return months
}
