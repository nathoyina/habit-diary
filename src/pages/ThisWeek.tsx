import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Illustration } from '../components/Illustration'
import { Rise, RiseItem, Stagger } from '../components/Rise'
import { WeekForm } from '../components/WeekForm'
import { useDiary } from '../context/DiaryContext'
import {
  isReminderDue,
  reminderFromMeta,
  WEEKDAYS,
} from '../lib/reminders'
import { getWeekId, previousWeekId } from '../lib/week'
import type { WeeklyEntry } from '../types'

export function ThisWeek() {
  const { habits, weeks, vision, meta, getOrCreateWeek } = useDiary()
  const [week, setWeek] = useState<WeeklyEntry | null>(null)
  const currentId = getWeekId()
  const lastId = previousWeekId(currentId)
  const lastWeek = weeks.find((entry) => entry.id === lastId)
  const liveWeek = weeks.find((entry) => entry.id === currentId) ?? week
  const reminder = reminderFromMeta(meta.reminder)
  const reminderDay =
    WEEKDAYS.find((day) => day.value === reminder.weekday)?.label ?? 'this week'
  const showReminder =
    liveWeek != null && isReminderDue(reminder, liveWeek.completed)

  useEffect(() => {
    void getOrCreateWeek(currentId).then(setWeek)
  }, [currentId, getOrCreateWeek])

  if (habits.length === 0) {
    return (
      <Rise className="stack">
        <div className="empty-art">
          <Illustration name="wren" className="small" float />
          <div>
            <h2>No habits yet</h2>
            <p>Set your vision and weekly habits to open this page.</p>
          </div>
        </div>
        <Link to="/onboarding">Start the reflection</Link>
      </Rise>
    )
  }

  return (
    <Stagger className="stack">
      {showReminder ? (
        <RiseItem className="banner">
          <p>
            {reminderDay} reflection reminder. Close this week’s page when you
            are ready.
          </p>
        </RiseItem>
      ) : null}

      {lastWeek && !lastWeek.completed ? (
        <RiseItem className="banner">
          <p>Last week is still open. Close it so progress stays visible.</p>
          <Link to={`/diary/${lastWeek.id}`}>Finish last week</Link>
        </RiseItem>
      ) : null}

      {vision ? (
        <RiseItem className="quote-card">
          <p className="eyebrow">Why this week matters</p>
          <p>{vision.yearGoals}</p>
        </RiseItem>
      ) : null}

      {liveWeek ? (
        <WeekForm week={liveWeek} habits={habits} />
      ) : (
        <RiseItem>
          <p className="muted">Opening this week’s page…</p>
        </RiseItem>
      )}
    </Stagger>
  )
}
