import Dexie, { type EntityTable } from 'dexie'
import type {
  AppMeta,
  Habit,
  PhotoRecord,
  Profile,
  Vision,
  WeeklyEntry,
} from '../types'

class HabitDiaryDB extends Dexie {
  meta!: EntityTable<AppMeta, 'id'>
  profile!: EntityTable<Profile, 'id'>
  vision!: EntityTable<Vision, 'id'>
  habits!: EntityTable<Habit, 'id'>
  weeks!: EntityTable<WeeklyEntry, 'id'>
  photos!: EntityTable<PhotoRecord, 'id'>

  constructor() {
    super('habit-diary')
    this.version(1).stores({
      meta: 'id',
      profile: 'id',
      vision: 'id',
      habits: 'id, createdAt',
      weeks: 'id, weekStart',
      photos: 'id, weekId, createdAt',
    })
  }
}

export const db = new HabitDiaryDB()

export async function loadSnapshot() {
  const [meta, profile, vision, habits, weeks, photos] = await Promise.all([
    db.meta.get('meta'),
    db.profile.get('me'),
    db.vision.get('current'),
    db.habits.orderBy('createdAt').toArray(),
    db.weeks.orderBy('weekStart').reverse().toArray(),
    db.photos.toArray(),
  ])

  return {
    meta: meta ?? { id: 'meta' as const, onboardingComplete: false },
    profile: profile ?? null,
    vision: vision ?? null,
    habits,
    weeks,
    photos,
  }
}
