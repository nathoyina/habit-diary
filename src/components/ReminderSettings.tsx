import { useMemo, useState } from 'react'
import { ChipGroup } from './ChipGroup'
import { useDiary } from '../context/DiaryContext'
import {
  downloadCalendarReminder,
  nextReminderAt,
  notificationsSupported,
  registerReminderWorker,
  reminderFromMeta,
  requestReminderPermission,
  scheduleBrowserReminder,
  showReflectionNotification,
  WEEKDAYS,
} from '../lib/reminders'
import type { ReminderSettings as ReminderSettingsType, Weekday } from '../types'

export function ReminderSettings() {
  const { meta, saveReminder } = useDiary()
  const saved = reminderFromMeta(meta.reminder)
  const [enabled, setEnabled] = useState(saved.enabled)
  const [weekday, setWeekday] = useState<Weekday>(saved.weekday)
  const [time, setTime] = useState(saved.time)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  const draft: ReminderSettingsType = useMemo(
    () => ({
      enabled,
      weekday,
      time,
      lastFiredKey: saved.lastFiredKey,
    }),
    [enabled, weekday, time, saved.lastFiredKey],
  )

  const nextLabel = enabled
    ? nextReminderAt(draft).toLocaleString(undefined, {
        weekday: 'long',
        hour: 'numeric',
        minute: '2-digit',
      })
    : ''

  async function onSave() {
    setSaving(true)
    setStatus('')
    try {
      await registerReminderWorker()
      if (enabled) {
        const permission = await requestReminderPermission()
        if (permission !== 'granted') {
          await saveReminder({ ...draft, enabled: true })
          setStatus(
            'Reminder saved. This browser blocked notifications, so use the calendar file if you still want an alert.',
          )
          return
        }
      }
      await saveReminder(draft)
      if (enabled) await scheduleBrowserReminder(draft)
      setStatus(enabled ? 'Reminder saved on this device.' : 'Reminder turned off.')
    } finally {
      setSaving(false)
    }
  }

  async function onTest() {
    await registerReminderWorker()
    const permission = await requestReminderPermission()
    if (permission !== 'granted') {
      setStatus('Notifications are blocked in this browser.')
      return
    }
    const shown = await showReflectionNotification()
    setStatus(shown ? 'Test reminder sent.' : 'Could not show a notification.')
  }

  return (
    <section className="card stack reminder-card">
      <div>
        <p className="eyebrow">Reflection reminder</p>
        <h3>Choose a day and time</h3>
      </div>
      <p className="muted">
        A web app can notify you at that time while drift is open, or installed
        on some phones. If the app is fully closed, the browser cannot reliably
        wake it. A calendar reminder still works in that case.
      </p>

      <label className="toggle-row">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
        />
        Remind me to reflect
      </label>

      <ChipGroup
        legend="Day of the week"
        options={WEEKDAYS.map((day) => ({
          value: String(day.value),
          label: day.short,
        }))}
        value={String(weekday)}
        onChange={(value) =>
          setWeekday(Number(Array.isArray(value) ? value[0] : value) as Weekday)
        }
      />

      <label>
        Time
        <input
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
        />
      </label>

      {enabled && nextLabel ? (
        <p className="muted">Next reminder: {nextLabel}</p>
      ) : null}

      {!notificationsSupported() ? (
        <p className="muted">This browser does not support notifications.</p>
      ) : null}

      <div className="row-actions wrap">
        <button type="button" disabled={saving} onClick={() => void onSave()}>
          {saving ? 'Saving…' : 'Save reminder'}
        </button>
        <button type="button" className="secondary" onClick={() => void onTest()}>
          Send a test
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => downloadCalendarReminder(draft)}
        >
          Add to calendar
        </button>
      </div>
      {status ? <p className="muted">{status}</p> : null}
    </section>
  )
}
