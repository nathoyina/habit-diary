export type AgeRange = 'under-25' | '25-34' | '35-44' | '45-54' | '55-plus'
export type Gender = 'woman' | 'man' | 'nonbinary' | 'prefer-not'
export type FamilyStatus =
  | 'single'
  | 'partnered'
  | 'parent'
  | 'caregiver'
  | 'prefer-not'
export type Career =
  | 'student'
  | 'early-career'
  | 'mid-career'
  | 'leadership'
  | 'freelance'
  | 'between-roles'
  | 'retired'
  | 'prefer-not'

export interface Profile {
  id: 'me'
  skipped: boolean
  ageRange?: AgeRange
  gender?: Gender
  familyStatus?: FamilyStatus
  career?: Career
  interests: string[]
  motivations: string[]
}

export interface Vision {
  id: 'current'
  lifeGoals: string
  fiveYearGoals: string
  yearGoals: string
  year: number
}

export interface SideMeasurement {
  label: string
  unit: string
  target?: string
}

export interface Habit {
  id: string
  title: string
  weeklyTarget: number
  why: string
  emoji?: string
  measurement?: SideMeasurement
  createdAt: number
}

export interface PhotoRecord {
  id: string
  weekId: string
  blob: Blob
  createdAt: number
}

export interface HabitLog {
  count: number | null
  measurementValue?: string
}

export type WeekMood = 'heavy' | 'low' | 'okay' | 'good' | 'bright'

export interface WeeklyEntry {
  id: string
  weekStart: string
  habitProgress: Record<string, HabitLog>
  stickers: string[]
  photoIds: string[]
  mood?: WeekMood
  wentWell: string
  wasHard: string
  connection: string
  completed: boolean
  completedAt?: number
}

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface ReminderSettings {
  enabled: boolean
  weekday: Weekday
  time: string
  lastFiredKey?: string
}

export interface AppMeta {
  id: 'meta'
  onboardingComplete: boolean
  reminder?: ReminderSettings
}

export interface HabitDraft {
  id: string
  title: string
  weeklyTarget: number
  why: string
  emoji: string
  measurementLabel: string
  measurementUnit: string
  measurementTarget: string
}

export const INTERESTS = [
  'Fitness',
  'Reading',
  'Cooking',
  'Music',
  'Outdoors',
  'Learning',
  'Art',
  'Spirituality',
  'Community',
  'Travel',
  'Writing',
  'Rest',
] as const

export const MOTIVATIONS = [
  'Family time',
  'Health',
  'Calm',
  'Growth',
  'Creativity',
  'Adventure',
  'Connection',
  'Stability',
  'Purpose',
  'Fun',
] as const

export const MAX_HABITS = 5
export const SUGGESTED_HABITS = 3
