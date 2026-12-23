import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { db, loadSnapshot } from '../lib/db'
import { habitEmojiFor } from '../lib/habitEmoji'
import { createId } from '../lib/ids'
import { fileToDiaryBlob } from '../lib/images'
import { getWeekId } from '../lib/week'
import type {
  AppMeta,
  Habit,
  HabitDraft,
  PhotoRecord,
  Profile,
  ReminderSettings,
  Vision,
  WeeklyEntry,
} from '../types'

interface DiaryState {
  ready: boolean
  meta: AppMeta
  profile: Profile | null
  vision: Vision | null
  habits: Habit[]
  weeks: WeeklyEntry[]
  photos: PhotoRecord[]
  photoUrls: Record<string, string>
  saveProfile: (profile: Profile) => Promise<void>
  saveVision: (vision: Vision) => Promise<void>
  saveReminder: (reminder: ReminderSettings) => Promise<void>
  completeOnboarding: (habits: HabitDraft[]) => Promise<void>
  saveHabits: (habits: HabitDraft[]) => Promise<void>
  getOrCreateWeek: (weekId?: string) => Promise<WeeklyEntry>
  saveWeek: (week: WeeklyEntry) => Promise<void>
  addPhoto: (weekId: string, file: File) => Promise<void>
  removePhoto: (photoId: string) => Promise<void>
}

const DiaryContext = createContext<DiaryState | null>(null)

function draftsToHabits(drafts: HabitDraft[], existing: Habit[] = []): Habit[] {
  const now = Date.now()
  const previous = new Map(existing.map((habit) => [habit.id, habit]))
  return drafts.map((draft, index) => {
    const measurementLabel = draft.measurementLabel.trim()
    const measurementUnit = draft.measurementUnit.trim()
    const measurementTarget = draft.measurementTarget.trim()
    const title = draft.title.trim()
    return {
      id: draft.id,
      title,
      weeklyTarget: Math.max(1, Math.min(7, draft.weeklyTarget || 1)),
      why: draft.why.trim(),
      emoji: habitEmojiFor({ title, emoji: draft.emoji }),
      measurement:
        measurementLabel || measurementUnit
          ? {
              label: measurementLabel || 'Side measurement',
              unit: measurementUnit,
              target: measurementTarget || undefined,
            }
          : undefined,
      createdAt: previous.get(draft.id)?.createdAt ?? now + index,
    }
  })
}

function emptyWeek(weekId: string, habits: Habit[]): WeeklyEntry {
  return {
    id: weekId,
    weekStart: weekId,
    habitProgress: Object.fromEntries(
      habits.map((habit) => [habit.id, { count: null }]),
    ),
    stickers: [],
    photoIds: [],
    mood: undefined,
    wentWell: '',
    wasHard: '',
    connection: '',
    completed: false,
  }
}

export function DiaryProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [meta, setMeta] = useState<AppMeta>({
    id: 'meta',
    onboardingComplete: false,
  })
  const [profile, setProfile] = useState<Profile | null>(null)
  const [vision, setVision] = useState<Vision | null>(null)
  const [habits, setHabits] = useState<Habit[]>([])
  const [weeks, setWeeks] = useState<WeeklyEntry[]>([])
  const [photos, setPhotos] = useState<PhotoRecord[]>([])
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({})

  const refresh = useCallback(async () => {
    const snapshot = await loadSnapshot()
    setMeta(snapshot.meta)
    setProfile(snapshot.profile)
    setVision(snapshot.vision)
    setHabits(snapshot.habits)
    setWeeks(snapshot.weeks)
    setPhotos(snapshot.photos)
  }, [])

  useEffect(() => {
    void refresh().finally(() => setReady(true))
  }, [refresh])

  useEffect(() => {
    const urls: Record<string, string> = {}
    for (const photo of photos) {
      urls[photo.id] = URL.createObjectURL(photo.blob)
    }
    setPhotoUrls(urls)
    return () => {
      for (const url of Object.values(urls)) URL.revokeObjectURL(url)
    }
  }, [photos])

  const saveProfile = useCallback(
    async (next: Profile) => {
      await db.profile.put(next)
      await refresh()
    },
    [refresh],
  )

  const saveVision = useCallback(
    async (next: Vision) => {
      await db.vision.put(next)
      await refresh()
    },
    [refresh],
  )

  const saveReminder = useCallback(
    async (reminder: ReminderSettings) => {
      const updated = await db.meta.update('meta', { reminder })
      if (!updated) {
        const vision = await db.vision.get('current')
        const visionComplete = Boolean(
          vision?.lifeGoals.trim() &&
            vision?.fiveYearGoals.trim() &&
            vision?.yearGoals.trim(),
        )
        await db.meta.put({
          id: 'meta',
          onboardingComplete: visionComplete,
          reminder,
        })
      }
      await refresh()
    },
    [refresh],
  )

  const saveHabits = useCallback(
    async (drafts: HabitDraft[]) => {
      const existing = await db.habits.toArray()
      const next = draftsToHabits(drafts, existing)
      await db.transaction('rw', db.habits, async () => {
        await db.habits.clear()
        await db.habits.bulkAdd(next)
      })
      await refresh()
    },
    [refresh],
  )

  const completeOnboarding = useCallback(
    async (drafts: HabitDraft[]) => {
      const nextHabits = draftsToHabits(drafts)
      await db.transaction('rw', db.habits, db.meta, db.weeks, async () => {
        await db.habits.clear()
        await db.habits.bulkAdd(nextHabits)
        const current = (await db.meta.get('meta')) ?? {
          id: 'meta' as const,
          onboardingComplete: false,
        }
        await db.meta.put({ ...current, id: 'meta', onboardingComplete: true })
        const weekId = getWeekId()
        const existing = await db.weeks.get(weekId)
        if (!existing) {
          await db.weeks.put(emptyWeek(weekId, nextHabits))
        }
      })
      await refresh()
    },
    [refresh],
  )

  const getOrCreateWeek = useCallback(
    async (weekId = getWeekId()) => {
      const existing = await db.weeks.get(weekId)
      if (existing) {
        const missing = habits.filter((habit) => !existing.habitProgress[habit.id])
        if (missing.length === 0) return existing
        const patched: WeeklyEntry = {
          ...existing,
          habitProgress: {
            ...existing.habitProgress,
            ...Object.fromEntries(
              missing.map((habit) => [habit.id, { count: null }]),
            ),
          },
        }
        await db.weeks.put(patched)
        await refresh()
        return patched
      }
      const created = emptyWeek(weekId, habits)
      await db.weeks.put(created)
      await refresh()
      return created
    },
    [habits, refresh],
  )

  const saveWeek = useCallback(
    async (week: WeeklyEntry) => {
      await db.weeks.put(week)
      await refresh()
    },
    [refresh],
  )

  const addPhoto = useCallback(
    async (weekId: string, file: File) => {
      const blob = await fileToDiaryBlob(file)
      const photo: PhotoRecord = {
        id: createId(),
        weekId,
        blob,
        createdAt: Date.now(),
      }
      await db.transaction('rw', db.photos, db.weeks, async () => {
        await db.photos.add(photo)
        const week = (await db.weeks.get(weekId)) ?? emptyWeek(weekId, habits)
        await db.weeks.put({
          ...week,
          photoIds: [...week.photoIds, photo.id],
        })
      })
      await refresh()
    },
    [habits, refresh],
  )

  const removePhoto = useCallback(
    async (photoId: string) => {
      const photo = await db.photos.get(photoId)
      if (!photo) return
      await db.transaction('rw', db.photos, db.weeks, async () => {
        await db.photos.delete(photoId)
        const week = await db.weeks.get(photo.weekId)
        if (week) {
          await db.weeks.put({
            ...week,
            photoIds: week.photoIds.filter((id) => id !== photoId),
          })
        }
      })
      await refresh()
    },
    [refresh],
  )

  const value = useMemo<DiaryState>(
    () => ({
      ready,
      meta,
      profile,
      vision,
      habits,
      weeks,
      photos,
      photoUrls,
      saveProfile,
      saveVision,
      saveReminder,
      completeOnboarding,
      saveHabits,
      getOrCreateWeek,
      saveWeek,
      addPhoto,
      removePhoto,
    }),
    [
      ready,
      meta,
      profile,
      vision,
      habits,
      weeks,
      photos,
      photoUrls,
      saveProfile,
      saveVision,
      saveReminder,
      completeOnboarding,
      saveHabits,
      getOrCreateWeek,
      saveWeek,
      addPhoto,
      removePhoto,
    ],
  )

  return <DiaryContext.Provider value={value}>{children}</DiaryContext.Provider>
}

export function useDiary() {
  const value = useContext(DiaryContext)
  if (!value) {
    throw new Error('useDiary must be used within DiaryProvider')
  }
  return value
}
