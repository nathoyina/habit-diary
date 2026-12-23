import { useEffect } from 'react'
import { useDiary } from '../context/DiaryContext'
import {
  isReminderDue,
  latestReminderAt,
  nextReminderAt,
  registerReminderWorker,
  reminderFromMeta,
  reminderKey,
  scheduleBrowserReminder,
  showReflectionNotification,
} from '../lib/reminders'
import { getWeekId } from '../lib/week'

export function ReminderWatcher() {
  const { ready, meta, weeks, saveReminder } = useDiary()
  const settings = reminderFromMeta(meta.reminder)
  const currentWeek = weeks.find((week) => week.id === getWeekId())
  const weekCompleted = Boolean(currentWeek?.completed)

  useEffect(() => {
    void registerReminderWorker()
  }, [])

  useEffect(() => {
    if (!ready || !settings.enabled) return

    let timer = 0

    async function fireIfDue() {
      if (!isReminderDue(settings, weekCompleted)) return
      const shown = await showReflectionNotification()
      if (!shown) return
      await saveReminder({
        ...settings,
        lastFiredKey: reminderKey(latestReminderAt(settings)),
      })
    }

    function arm() {
      window.clearTimeout(timer)
      const delay = Math.max(1000, nextReminderAt(settings).getTime() - Date.now())
      timer = window.setTimeout(() => {
        void fireIfDue().finally(arm)
      }, Math.min(delay, 2_147_000_000))
    }

    void fireIfDue()
    void scheduleBrowserReminder(settings)
    arm()

    function onVisible() {
      if (document.visibilityState === 'visible') void fireIfDue()
    }

    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [ready, saveReminder, settings, weekCompleted])

  return null
}
