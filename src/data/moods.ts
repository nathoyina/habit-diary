import type { Habit, WeekMood, WeeklyEntry } from '../types'

export interface MoodOption {
  id: WeekMood
  label: string
  followUp: string
}

export const WEEK_MOODS: MoodOption[] = [
  {
    id: 'heavy',
    label: 'Heavy',
    followUp: 'What made this week feel heavy?',
  },
  {
    id: 'low',
    label: 'Low',
    followUp: 'What would have made the week kinder?',
  },
  {
    id: 'okay',
    label: 'Okay',
    followUp: 'What was ordinary, and what stood out?',
  },
  {
    id: 'good',
    label: 'Good',
    followUp: 'What made this week feel good?',
  },
  {
    id: 'bright',
    label: 'Bright',
    followUp: 'What do you want to keep from this week?',
  },
]

export function moodById(id: WeekMood | undefined): MoodOption | undefined {
  return WEEK_MOODS.find((mood) => mood.id === id)
}

export type ReflectionField = 'wentWell' | 'wasHard' | 'connection'

export interface ReflectionPrompt {
  field: ReflectionField
  title: string
  hint: string
}

export const REFLECTION_PROMPTS: ReflectionPrompt[] = [
  {
    field: 'wentWell',
    title: 'What went well',
    hint: 'One line is plenty. Tap a starter if the page feels blank.',
  },
  {
    field: 'wasHard',
    title: 'What was hard',
    hint: 'Name the friction without turning it into a verdict.',
  },
  {
    field: 'connection',
    title: 'How this week served your goals',
    hint: 'Tie one ordinary moment back to the life you named.',
  },
]

const STARTERS: Record<ReflectionField, Record<WeekMood | 'any', string[]>> = {
  wentWell: {
    any: [
      'I showed up for one small thing.',
      'A quiet moment stayed with me.',
      'I kept a promise to myself.',
    ],
    heavy: [
      'Even so, I got through the week.',
      'One small kindness still happened.',
    ],
    low: [
      'I rested when I needed to.',
      'I asked for a little help.',
    ],
    okay: [
      'The week was steady enough.',
      'I noticed one good ordinary thing.',
    ],
    good: [
      'I felt more like myself.',
      'Something I practiced actually happened.',
    ],
    bright: [
      'I want to remember how this felt.',
      'The week had room to breathe.',
    ],
  },
  wasHard: {
    any: [
      'The week asked more than I had.',
      'I lost the thread midweek.',
      'I felt stretched thin.',
    ],
    heavy: [
      'It was hard to begin anything.',
      'I carried more than I could say.',
    ],
    low: [
      'Motivation stayed out of reach.',
      'Small tasks felt larger than they were.',
    ],
    okay: [
      'Nothing broke, but nothing felt easy.',
      'I kept postponing the harder thing.',
    ],
    good: [
      'One part of the week still snagged.',
      'I did well, and I was still tired.',
    ],
    bright: [
      'Even a bright week had a rough edge.',
      'I noticed what I still want to change.',
    ],
  },
  connection: {
    any: [
      'This week moved me a little toward the life I named.',
      'I practiced the person I want to be.',
      'One habit kept the bigger picture in view.',
    ],
    heavy: [
      'The goals still matter, even in a hard week.',
      'Rest was part of the life I am building.',
    ],
    low: [
      'Showing up gently still counts.',
      'I kept the vision close, even if progress was small.',
    ],
    okay: [
      'Ordinary days are how the year gets built.',
      'I stayed close enough to the plan.',
    ],
    good: [
      'The week matched the life I described.',
      'I could feel the habits serving the year.',
    ],
    bright: [
      'This is the kind of week I hoped this year would hold.',
      'I saw the bigger picture in ordinary hours.',
    ],
  },
}

export function reflectionStarters(
  field: ReflectionField,
  mood: WeekMood | undefined,
  habits: Habit[],
  week: WeeklyEntry,
): string[] {
  const moodKey = mood ?? 'any'
  const lines = [...STARTERS[field][moodKey], ...STARTERS[field].any]
  if (field === 'wentWell') {
    for (const habit of habits) {
      const count = week.habitProgress[habit.id]?.count ?? 0
      if (count >= habit.weeklyTarget) {
        lines.unshift(`I kept “${habit.title}”.`)
      }
    }
  }
  if (field === 'wasHard') {
    for (const habit of habits) {
      const count = week.habitProgress[habit.id]?.count
      if (count != null && count < habit.weeklyTarget) {
        lines.unshift(`“${habit.title}” slipped this week.`)
      }
    }
  }
  return [...new Set(lines)].slice(0, 5)
}

export function appendStarter(current: string, starter: string): string {
  const trimmed = current.trim()
  if (!trimmed) return starter
  if (trimmed.includes(starter)) return current
  return `${trimmed}\n${starter}`
}
