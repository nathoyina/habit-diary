import { Link, useParams } from 'react-router-dom'
import { Rise, RiseItem, Stagger } from '../components/Rise'
import { WeekForm } from '../components/WeekForm'
import { useDiary } from '../context/DiaryContext'
import { getWeekId } from '../lib/week'
import { useEffect, useState } from 'react'
import type { WeeklyEntry } from '../types'

export function WeekDetail() {
  const { weekId } = useParams()
  const { weeks, habits, getOrCreateWeek } = useDiary()
  const [created, setCreated] = useState<WeeklyEntry | null>(null)
  const week = weeks.find((entry) => entry.id === weekId) ?? created

  useEffect(() => {
    if (!weekId) return
    if (weeks.some((entry) => entry.id === weekId)) return
    if (weekId === getWeekId()) {
      void getOrCreateWeek(weekId).then(setCreated)
    }
  }, [getOrCreateWeek, weekId, weeks])

  if (!weekId) {
    return <p>That week is missing.</p>
  }

  if (!week) {
    return (
      <Rise className="stack">
        <h2>Week not found</h2>
        <Link to="/diary">Back to diary</Link>
      </Rise>
    )
  }

  return (
    <Stagger className="stack">
      <RiseItem>
        <Link to="/diary">Back to diary</Link>
      </RiseItem>
      <WeekForm week={week} habits={habits} />
    </Stagger>
  )
}
