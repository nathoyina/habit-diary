import type {
  AgeRange,
  Career,
  FamilyStatus,
  Habit,
  HabitDraft,
  Profile,
} from '../types'
import { SUGGESTED_HABITS } from '../types'
import { habitEmoji } from '../lib/habitEmoji'
import { createId } from '../lib/ids'

export interface TextSuggestion {
  id: string
  text: string
  tags: string[]
}

export interface HabitSuggestion {
  id: string
  title: string
  weeklyTarget: number
  why: string
  measurementLabel?: string
  measurementUnit?: string
  measurementTarget?: string
  tags: string[]
}

const LIFE_SUGGESTIONS: TextSuggestion[] = [
  {
    id: 'life-health',
    text: 'I want a body and mind that can keep up with the life I care about: steady energy, sleep, and room to move.',
    tags: ['Health', 'Fitness', 'Calm'],
  },
  {
    id: 'life-family',
    text: 'I want to be present with the people I love, with ordinary evenings that feel unhurried and kind.',
    tags: ['Family time', 'parent', 'partnered', 'caregiver', 'Connection'],
  },
  {
    id: 'life-growth',
    text: 'I want work that stretches me without swallowing the rest of my life, and skills I am proud to keep building.',
    tags: ['Growth', 'early-career', 'mid-career', 'student', 'Purpose'],
  },
  {
    id: 'life-calm',
    text: 'I want a quieter inner life: fewer rushed days, more rest, and a home that feels like a place I can land.',
    tags: ['Calm', 'Rest', 'Stability'],
  },
  {
    id: 'life-create',
    text: 'I want to make things with my hands or my words, and keep curiosity alive even when the week is busy.',
    tags: ['Creativity', 'Art', 'Writing', 'Music', 'Fun'],
  },
  {
    id: 'life-community',
    text: 'I want to belong somewhere beyond work: friends, neighbors, or a community I show up for.',
    tags: ['Community', 'Connection', 'Purpose'],
  },
  {
    id: 'life-adventure',
    text: 'I want a life with some wildness in it: new places, time outdoors, and memories that are not only screens.',
    tags: ['Adventure', 'Outdoors', 'Travel', 'Fun'],
  },
  {
    id: 'life-retire',
    text: 'I want this chapter to feel spacious: health I can enjoy, people I love nearby, and days with a gentle rhythm.',
    tags: ['retired', '55-plus', 'Health', 'Calm'],
  },
]

const FIVE_YEAR_SUGGESTIONS: TextSuggestion[] = [
  {
    id: 'five-health',
    text: 'In five years I want movement to be a normal part of my week, and I want to feel stronger than I do now.',
    tags: ['Health', 'Fitness'],
  },
  {
    id: 'five-family',
    text: 'In five years I want my family to remember that I was there: meals, weekends, and the small conversations.',
    tags: ['parent', 'Family time', 'partnered'],
  },
  {
    id: 'five-career',
    text: 'In five years I want a career I chose on purpose, with skills that give me options and work I can respect.',
    tags: ['early-career', 'mid-career', 'student', 'Growth', 'between-roles'],
  },
  {
    id: 'five-lead',
    text: 'In five years I want to lead in a way that leaves people better, and still have a life outside the calendar.',
    tags: ['leadership', 'Purpose', 'Stability'],
  },
  {
    id: 'five-money',
    text: 'In five years I want more breathing room: savings, fewer money worries, and choices that are not only about getting by.',
    tags: ['Stability', 'freelance', 'between-roles'],
  },
  {
    id: 'five-create',
    text: 'In five years I want a body of work, even a small one: pages, songs, meals, gardens, or projects that prove I kept going.',
    tags: ['Creativity', 'Writing', 'Art', 'Music', 'Cooking'],
  },
  {
    id: 'five-place',
    text: 'In five years I want to know my neighborhood, have a few close friends, and feel at home where I live.',
    tags: ['Community', 'Connection', 'single'],
  },
  {
    id: 'five-rest',
    text: 'In five years I want rest to be a practice, not a collapse: sleep, quiet mornings, and time that is mine.',
    tags: ['Calm', 'Rest', 'caregiver'],
  },
]

const YEAR_SUGGESTIONS: TextSuggestion[] = [
  {
    id: 'year-health',
    text: 'This year I will treat health as a weekly rhythm, not a January burst: move, sleep, and notice how I feel.',
    tags: ['Health', 'Fitness'],
  },
  {
    id: 'year-family',
    text: 'This year I will protect a few repeating family moments, so presence is a habit rather than a leftover.',
    tags: ['parent', 'Family time', 'partnered', 'caregiver'],
  },
  {
    id: 'year-skill',
    text: 'This year I will practice one useful skill in small weekly sessions, so five-year growth starts as a calendar habit.',
    tags: ['Growth', 'Learning', 'student', 'early-career', 'mid-career'],
  },
  {
    id: 'year-calm',
    text: 'This year I will make rest visible: a weekly pause, a walk, or a quiet hour that I do not have to earn.',
    tags: ['Calm', 'Rest'],
  },
  {
    id: 'year-create',
    text: 'This year I will make something regularly, even if it is small, so creativity stays part of who I am.',
    tags: ['Creativity', 'Art', 'Writing', 'Music', 'Cooking'],
  },
  {
    id: 'year-people',
    text: 'This year I will reach toward people on purpose: a call, a meal, or a standing plan that keeps connection alive.',
    tags: ['Connection', 'Community', 'single'],
  },
  {
    id: 'year-outdoors',
    text: 'This year I will get outside every week, so adventure and health share the same simple habit.',
    tags: ['Outdoors', 'Adventure', 'Travel'],
  },
  {
    id: 'year-steady',
    text: 'This year I will keep three promises to myself, and let those weekly habits carry the bigger goals.',
    tags: [],
  },
]

const HABIT_SUGGESTIONS: HabitSuggestion[] = [
  {
    id: 'habit-move',
    title: 'Move for 20 minutes, twice a week',
    weeklyTarget: 2,
    why: 'A small weekly movement habit keeps health tied to ordinary life, not a perfect streak.',
    measurementLabel: 'How a session felt, or a lift you care about',
    measurementUnit: 'note or kg',
    tags: ['Fitness', 'Health', 'under-25', '25-34', '35-44'],
  },
  {
    id: 'habit-walk',
    title: 'Take a 20-minute walk, three times a week',
    weeklyTarget: 3,
    why: 'Walking is a gentle way to keep energy, mood, and outdoor time in the week.',
    tags: ['Outdoors', 'Health', 'Calm', '45-54', '55-plus', 'retired'],
  },
  {
    id: 'habit-strength',
    title: 'Do a short strength session, twice a week',
    weeklyTarget: 2,
    why: 'Showing up twice a week builds strength over time. The number on the bar can be a side note.',
    measurementLabel: 'Main lift',
    measurementUnit: 'kg',
    measurementTarget: 'optional',
    tags: ['Fitness', 'Health'],
  },
  {
    id: 'habit-family-dinner',
    title: 'Share a device-free meal with family, four nights a week',
    weeklyTarget: 4,
    why: 'Repeating meals make presence a habit, which is what family life is made of.',
    tags: ['parent', 'Family time', 'partnered', 'caregiver'],
  },
  {
    id: 'habit-partner',
    title: 'Have one unhurried hour with my partner each week',
    weeklyTarget: 1,
    why: 'A weekly hour protects connection when the rest of life is loud.',
    tags: ['partnered', 'Connection', 'Family time'],
  },
  {
    id: 'habit-skill',
    title: 'Practice a useful skill for 25 minutes, twice a week',
    weeklyTarget: 2,
    why: 'Career growth compounds from small sessions that actually happen.',
    tags: ['Growth', 'Learning', 'student', 'early-career', 'mid-career', 'between-roles'],
  },
  {
    id: 'habit-deep-work',
    title: 'Protect two focused work blocks each week',
    weeklyTarget: 2,
    why: 'Leadership and craft both need quiet hours that do not get eaten by messages.',
    tags: ['leadership', 'freelance', 'Purpose', 'Growth'],
  },
  {
    id: 'habit-read',
    title: 'Read for 20 minutes, three times a week',
    weeklyTarget: 3,
    why: 'Reading keeps curiosity and calm in the week, a few pages at a time.',
    tags: ['Reading', 'Learning', 'Calm', 'Growth'],
  },
  {
    id: 'habit-write',
    title: 'Write for 15 minutes, twice a week',
    weeklyTarget: 2,
    why: 'A short writing habit turns reflection into something you can look back on.',
    tags: ['Writing', 'Creativity', 'Purpose'],
  },
  {
    id: 'habit-cook',
    title: 'Cook a meal from scratch, twice a week',
    weeklyTarget: 2,
    why: 'Cooking is care you can taste, and it ties health, home, and creativity together.',
    tags: ['Cooking', 'Health', 'Family time', 'Creativity'],
  },
  {
    id: 'habit-rest',
    title: 'Keep one screen-free rest hour each week',
    weeklyTarget: 1,
    why: 'Rest that is scheduled is more likely to happen, especially in caregiving or busy seasons.',
    tags: ['Calm', 'Rest', 'caregiver', 'Stability'],
  },
  {
    id: 'habit-friend',
    title: 'Reach out to a friend or neighbor once a week',
    weeklyTarget: 1,
    why: 'Connection fades without a small repeating gesture.',
    tags: ['Connection', 'Community', 'single', 'Fun'],
  },
  {
    id: 'habit-outdoors',
    title: 'Spend time outdoors once a week',
    weeklyTarget: 1,
    why: 'A weekly outdoor hour keeps adventure and health close to home.',
    tags: ['Outdoors', 'Adventure', 'Travel', 'Health'],
  },
  {
    id: 'habit-music',
    title: 'Play, sing, or listen with full attention, twice a week',
    weeklyTarget: 2,
    why: 'Music is a weekly way to feel like yourself, not only a background track.',
    tags: ['Music', 'Creativity', 'Fun', 'Calm'],
  },
  {
    id: 'habit-art',
    title: 'Make something with my hands for 30 minutes, once a week',
    weeklyTarget: 1,
    why: 'A weekly making habit keeps creativity alive without waiting for a free weekend.',
    tags: ['Art', 'Creativity', 'Fun'],
  },
  {
    id: 'habit-reflect',
    title: 'Write a few lines about the week every Sunday',
    weeklyTarget: 1,
    why: 'A weekly reflection is how progress becomes visible, which is what keeps habits alive.',
    tags: ['Purpose', 'Calm', 'Growth'],
  },
  {
    id: 'habit-sleep',
    title: 'Keep a regular bedtime five nights a week',
    weeklyTarget: 5,
    why: 'Sleep is the quiet habit underneath health, mood, and patience.',
    tags: ['Health', 'Calm', 'Rest', 'Stability'],
  },
  {
    id: 'habit-student',
    title: 'Study or review notes for 30 minutes, three times a week',
    weeklyTarget: 3,
    why: 'Learning sticks when it is a weekly rhythm, not a night-before scramble.',
    tags: ['student', 'Learning', 'Growth'],
  },
]

function profileTags(profile: Profile | null): string[] {
  if (!profile || profile.skipped) return []
  const tags: string[] = []
  if (profile.ageRange) tags.push(profile.ageRange)
  if (profile.gender && profile.gender !== 'prefer-not') tags.push(profile.gender)
  if (profile.familyStatus && profile.familyStatus !== 'prefer-not') {
    tags.push(profile.familyStatus)
  }
  if (profile.career && profile.career !== 'prefer-not') tags.push(profile.career)
  tags.push(...profile.interests, ...profile.motivations)
  return tags
}

function scoreTags(itemTags: string[], tags: string[]): number {
  if (itemTags.length === 0) return 0.1
  return itemTags.reduce((score, tag) => score + (tags.includes(tag) ? 2 : 0), 0)
}

function pickText(
  items: TextSuggestion[],
  profile: Profile | null,
  count: number,
): TextSuggestion[] {
  const tags = profileTags(profile)
  return [...items]
    .map((item) => ({ item, score: scoreTags(item.tags, tags) }))
    .sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id))
    .slice(0, count)
    .map((entry) => entry.item)
}

export function lifeGoalSuggestions(profile: Profile | null): TextSuggestion[] {
  return pickText(LIFE_SUGGESTIONS, profile, 3)
}

export function fiveYearSuggestions(profile: Profile | null): TextSuggestion[] {
  return pickText(FIVE_YEAR_SUGGESTIONS, profile, 3)
}

export function yearGoalSuggestions(profile: Profile | null): TextSuggestion[] {
  return pickText(YEAR_SUGGESTIONS, profile, 3)
}

export function habitSuggestions(profile: Profile | null): HabitSuggestion[] {
  const tags = profileTags(profile)
  const ranked = [...HABIT_SUGGESTIONS]
    .map((item) => ({ item, score: scoreTags(item.tags, tags) }))
    .sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id))
    .map((entry) => entry.item)

  const picked: HabitSuggestion[] = []
  for (const item of ranked) {
    if (picked.length >= SUGGESTED_HABITS) break
    picked.push(item)
  }

  if (picked.length < SUGGESTED_HABITS) {
    for (const item of HABIT_SUGGESTIONS) {
      if (picked.length >= SUGGESTED_HABITS) break
      if (!picked.some((existing) => existing.id === item.id)) picked.push(item)
    }
  }

  return picked
}

export function suggestionToDraft(suggestion: HabitSuggestion): HabitDraft {
  return {
    id: createId(),
    title: suggestion.title,
    weeklyTarget: suggestion.weeklyTarget,
    why: suggestion.why,
    emoji: habitEmoji(suggestion.title),
    measurementLabel: suggestion.measurementLabel ?? '',
    measurementUnit: suggestion.measurementUnit ?? '',
    measurementTarget: suggestion.measurementTarget ?? '',
  }
}

export function emptyDraft(): HabitDraft {
  return {
    id: createId(),
    title: '',
    weeklyTarget: 2,
    why: '',
    emoji: '⭐',
    measurementLabel: '',
    measurementUnit: '',
    measurementTarget: '',
  }
}

export function habitToDraft(habit: Habit): HabitDraft {
  return {
    id: habit.id,
    title: habit.title,
    weeklyTarget: habit.weeklyTarget,
    why: habit.why,
    emoji: habit.emoji?.trim() || habitEmoji(habit.title),
    measurementLabel: habit.measurement?.label ?? '',
    measurementUnit: habit.measurement?.unit ?? '',
    measurementTarget: habit.measurement?.target ?? '',
  }
}

export const AGE_OPTIONS: { value: AgeRange; label: string }[] = [
  { value: 'under-25', label: 'Under 25' },
  { value: '25-34', label: '25–34' },
  { value: '35-44', label: '35–44' },
  { value: '45-54', label: '45–54' },
  { value: '55-plus', label: '55+' },
]

export const GENDER_OPTIONS: { value: Profile['gender']; label: string }[] = [
  { value: 'woman', label: 'Woman' },
  { value: 'man', label: 'Man' },
  { value: 'nonbinary', label: 'Non-binary' },
  { value: 'prefer-not', label: 'Prefer not to say' },
]

export const FAMILY_OPTIONS: { value: FamilyStatus; label: string }[] = [
  { value: 'single', label: 'Single' },
  { value: 'partnered', label: 'Partnered' },
  { value: 'parent', label: 'Parent' },
  { value: 'caregiver', label: 'Caregiver' },
  { value: 'prefer-not', label: 'Prefer not to say' },
]

export const CAREER_OPTIONS: { value: Career; label: string }[] = [
  { value: 'student', label: 'Student' },
  { value: 'early-career', label: 'Early career' },
  { value: 'mid-career', label: 'Mid-career' },
  { value: 'leadership', label: 'Leadership' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'between-roles', label: 'Between roles' },
  { value: 'retired', label: 'Retired' },
  { value: 'prefer-not', label: 'Prefer not to say' },
]
