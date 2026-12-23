import type { Habit, WeeklyEntry } from '../types'

export type WeekTone = 'complete' | 'partial' | 'none'

export const WEEK_TONE_LABEL: Record<WeekTone, string> = {
  complete: 'All goals completed',
  partial: 'Some goals missed',
  none: 'No goals done',
}

export function goalsReached(week: WeeklyEntry | undefined, habits: Habit[]): number {
  if (!week || habits.length === 0) return 0
  return habits.filter((habit) => {
    const count = week.habitProgress[habit.id]?.count ?? 0
    return count >= habit.weeklyTarget
  }).length
}

export function weekTone(
  week: WeeklyEntry | undefined,
  habits: Habit[],
): WeekTone {
  const reached = goalsReached(week, habits)
  if (habits.length > 0 && reached === habits.length) return 'complete'
  if (reached > 0) return 'partial'
  return 'none'
}
