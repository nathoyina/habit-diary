import { useMemo, useState } from 'react'
import { ChipGroup } from './ChipGroup'
import { NotificationAccessNote } from './NotificationAccessNote'
import { useDiary } from '../context/DiaryContext'
import {
  downloadCalendarReminder,
  nextReminderAt,
  needsHomeScreenSetup,
  notificationAccess,
  notificationAccessMessage,
  notificationsSupported,
  persistReminder,
  registerReminderWorker,
  reminderFromMeta,
  requestReminderPermission,
  showReflectionNotification,
  WEEKDAYS,
} from '../lib/reminders'
import type { ReminderSettings as ReminderSettingsType, Weekday } from '../types'

interface ReminderSettingsProps {
  value?: ReminderSettingsType
  onChange?: (next: ReminderSettingsType) => void
  hideSave?: boolean
}

export function ReminderSettings({
  value,
  onChange,
  hideSave = false,
}: ReminderSettingsProps) {
  const { meta, saveReminder } = useDiary()
  const saved = reminderFromMeta(meta.reminder)
  const [enabledState, setEnabledState] = useState(saved.enabled)
  const [weekdayState, setWeekdayState] = useState<Weekday>(saved.weekday)
  const [timeState, setTimeState] = useState(saved.time)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  const enabled = value?.enabled ?? enabledState
  const weekday = value?.weekday ?? weekdayState
  const time = value?.time ?? timeState

  const draft: ReminderSettingsType = useMemo(
    () => ({
      enabled,
      weekday,
      time,
      lastFiredKey: value?.lastFiredKey ?? saved.lastFiredKey,
    }),
    [enabled, weekday, time, saved.lastFiredKey, value?.lastFiredKey],
  )

  function update(patch: Partial<ReminderSettingsType>) {
    const next = { ...draft, ...patch }
    if (onChange) onChange(next)
    if (patch.enabled != null) setEnabledState(patch.enabled)
    if (patch.weekday != null) setWeekdayState(patch.weekday)
    if (patch.time != null) setTimeState(patch.time)
  }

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
      const permission = await persistReminder(draft, saveReminder)
      if (draft.enabled && permission !== 'granted') {
        const access = notificationAccess()
        setStatus(
          access === 'available'
            ? 'Reminder saved. This browser blocked notifications, so use the calendar file if you still want an alert.'
            : `Reminder saved. ${notificationAccessMessage(access)}`,
        )
        return
      }
      setStatus(draft.enabled ? 'Reminder saved on this device.' : 'Reminder turned off.')
    } finally {
      setSaving(false)
    }
  }

  async function onTest() {
    await registerReminderWorker()
    if (!notificationsSupported()) {
      setStatus(notificationAccessMessage())
      return
    }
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
        {needsHomeScreenSetup()
          ? 'Safari cannot send this reminder. Add it to your calendar if you want an alert.'
          : 'A notification can arrive while drift is open. If the app is closed, a calendar reminder is more reliable.'}
      </p>

      <label className="toggle-row">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => update({ enabled: event.target.checked })}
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
        onChange={(next) =>
          update({
            weekday: Number(Array.isArray(next) ? next[0] : next) as Weekday,
          })
        }
      />

      <label>
        Time
        <input
          type="time"
          value={time}
          onChange={(event) => update({ time: event.target.value })}
        />
      </label>

      {enabled && nextLabel ? (
        <p className="muted">Next reminder: {nextLabel}</p>
      ) : null}

      <NotificationAccessNote />

      <div className="row-actions wrap">
        {hideSave ? null : (
          <button type="button" disabled={saving} onClick={() => void onSave()}>
            {saving ? 'Saving…' : 'Save reminder'}
          </button>
        )}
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
