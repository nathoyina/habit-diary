import type { ReminderSettings, Weekday } from '../types'
import { getWeekId } from './week'

export const WEEKDAYS: { value: Weekday; label: string; short: string }[] = [
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
  { value: 0, label: 'Sunday', short: 'Sun' },
]

export const DEFAULT_REMINDER: ReminderSettings = {
  enabled: false,
  weekday: 0,
  time: '19:00',
}

const TITLE = 'drift'
const BODY = 'Time to reflect on this week’s page.'

export function reminderFromMeta(
  reminder: ReminderSettings | undefined,
): ReminderSettings {
  return reminder ?? DEFAULT_REMINDER
}

export function parseTime(time: string): { hours: number; minutes: number } {
  const [hours, minutes] = time.split(':').map(Number)
  return {
    hours: Number.isFinite(hours) ? hours : 19,
    minutes: Number.isFinite(minutes) ? minutes : 0,
  }
}

export function nextReminderAt(
  settings: ReminderSettings,
  from = new Date(),
): Date {
  const { hours, minutes } = parseTime(settings.time)
  const next = new Date(from)
  next.setSeconds(0, 0)
  next.setHours(hours, minutes, 0, 0)
  const delta = (settings.weekday - from.getDay() + 7) % 7
  next.setDate(from.getDate() + delta)
  if (next.getTime() <= from.getTime()) {
    next.setDate(next.getDate() + 7)
  }
  return next
}

export function latestReminderAt(
  settings: ReminderSettings,
  from = new Date(),
): Date {
  const next = nextReminderAt(settings, from)
  const latest = new Date(next)
  latest.setDate(latest.getDate() - 7)
  return latest
}

export function reminderKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isReminderDue(
  settings: ReminderSettings,
  weekCompleted: boolean,
  now = new Date(),
): boolean {
  if (!settings.enabled || weekCompleted) return false
  const latest = latestReminderAt(settings, now)
  if (latest.getTime() > now.getTime()) return false
  if (getWeekId(latest) !== getWeekId(now)) return false
  return settings.lastFiredKey !== reminderKey(latest)
}

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function isAppleMobile(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/.test(ua)) return true
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
}

const SAFARI_CONTINUE_KEY = 'drift-continue-in-safari'

export function needsHomeScreenSetup(): boolean {
  return isAppleMobile() && !isHomeScreenApp()
}

export function continuedInSafari(): boolean {
  try {
    return localStorage.getItem(SAFARI_CONTINUE_KEY) === '1'
  } catch {
    return false
  }
}

export function rememberSafariContinue() {
  try {
    localStorage.setItem(SAFARI_CONTINUE_KEY, '1')
  } catch {
    // Ignore private-mode storage failures; the current visit can still continue.
  }
}

export function isHomeScreenApp(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false
  }
  const standalone = window.matchMedia('(display-mode: standalone)').matches
  const iosStandalone =
    'standalone' in navigator &&
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  return standalone || iosStandalone
}

export type NotificationAccess =
  | 'available'
  | 'needs-home-screen'
  | 'ios-too-old'
  | 'unsupported'

export function notificationAccess(): NotificationAccess {
  if (notificationsSupported()) return 'available'
  if (isAppleMobile()) {
    return isHomeScreenApp() ? 'ios-too-old' : 'needs-home-screen'
  }
  return 'unsupported'
}

export function notificationAccessMessage(
  access: NotificationAccess = notificationAccess(),
): string {
  if (access === 'needs-home-screen') {
    return 'Open drift from the Home Screen icon to allow notifications.'
  }
  if (access === 'ios-too-old') {
    return 'This Home Screen app needs iOS 16.4 or later for notifications. Use the calendar file if you still want an alert.'
  }
  if (access === 'unsupported') {
    return 'This browser cannot show notifications. Use the calendar file if you still want an alert.'
  }
  return 'Notifications are blocked in this browser.'
}

export async function registerReminderWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null
  try {
    return await navigator.serviceWorker.register('/sw.js')
  } catch {
    return null
  }
}

export async function requestReminderPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return 'denied'
  if (Notification.permission === 'granted') return 'granted'
  return Notification.requestPermission()
}

export async function showReflectionNotification(): Promise<boolean> {
  if (!notificationsSupported() || Notification.permission !== 'granted') {
    return false
  }

  const options: NotificationOptions = {
    body: BODY,
    icon: '/apple-touch-icon.png',
    badge: '/favicon-32.png',
    tag: 'drift-reflection',
    data: { url: '/' },
  }

  const registration = await navigator.serviceWorker?.getRegistration()
  if (registration) {
    await registration.showNotification(TITLE, options)
    return true
  }

  const notice = new Notification(TITLE, options)
  notice.onclick = () => {
    window.focus()
    window.location.assign('/')
    notice.close()
  }
  return true
}

export async function persistReminder(
  draft: ReminderSettings,
  saveReminder: (reminder: ReminderSettings) => Promise<void>,
): Promise<NotificationPermission | 'unsupported'> {
  await registerReminderWorker()
  if (!draft.enabled) {
    await saveReminder(draft)
    return notificationsSupported() ? Notification.permission : 'unsupported'
  }

  if (!notificationsSupported()) {
    await saveReminder({ ...draft, enabled: true })
    return 'unsupported'
  }

  const permission = await requestReminderPermission()
  await saveReminder({ ...draft, enabled: true })
  if (permission === 'granted') await scheduleBrowserReminder(draft)
  return permission
}

export async function scheduleBrowserReminder(
  settings: ReminderSettings,
): Promise<void> {
  if (!settings.enabled || !notificationsSupported()) return
  if (Notification.permission !== 'granted') return

  const registration = await navigator.serviceWorker?.getRegistration()
  if (!registration) return

  const at = nextReminderAt(settings).getTime()
  const TimestampTriggerCtor = (
    window as Window & {
      TimestampTrigger?: new (timestamp: number) => unknown
    }
  ).TimestampTrigger

  if (!TimestampTriggerCtor) return

  const existing = await registration.getNotifications({
    tag: 'drift-reflection-scheduled',
  })
  for (const notice of existing) notice.close()

  await registration.showNotification(TITLE, {
    body: BODY,
    icon: '/apple-touch-icon.png',
    tag: 'drift-reflection-scheduled',
    data: { url: '/' },
    showTrigger: new TimestampTriggerCtor(at),
  } as NotificationOptions)
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function calendarStamp(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`
}

const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const

export function downloadCalendarReminder(settings: ReminderSettings): void {
  const start = nextReminderAt(settings)
  const end = new Date(start)
  end.setMinutes(end.getMinutes() + 15)
  const stamp = calendarStamp(new Date())
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//drift//Daily Habit Diary//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:drift-reflection-${getWeekId()}@local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${calendarStamp(start)}`,
    `DTEND:${calendarStamp(end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${ICS_DAYS[settings.weekday]}`,
    'SUMMARY:drift reflection',
    'DESCRIPTION:Time to reflect on this week’s page.',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Time to reflect on this week’s page.',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'drift-reflection-reminder.ics'
  link.click()
  URL.revokeObjectURL(url)
}
