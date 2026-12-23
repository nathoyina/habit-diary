import type { AppMeta, Vision } from '../types'

export function needsOnboarding(
  meta: AppMeta,
  vision: Vision | null,
): boolean {
  return (
    !meta.onboardingComplete ||
    !vision?.lifeGoals.trim() ||
    !vision?.fiveYearGoals.trim() ||
    !vision?.yearGoals.trim()
  )
}
