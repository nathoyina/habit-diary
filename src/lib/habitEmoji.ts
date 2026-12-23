const RULES: Array<[RegExp, string]> = [
  [/family|partner|friend|neighbou?r|dinner with/i, '🍽️'],
  [/cook|meal|kitchen|scratch/i, '🍳'],
  [/walk/i, '🚶'],
  [/strength|lift|gym/i, '🏋️'],
  [/move|exercise|fitness|workout/i, '💪'],
  [/read|book|page/i, '📖'],
  [/write|journal|reflect|sunday/i, '✍️'],
  [/sleep|bedtime/i, '🌙'],
  [/rest|screen-free|quiet/i, '🍵'],
  [/outdoor|park|adventure/i, '🌳'],
  [/music|sing|listen/i, '🎵'],
  [/art|hands|make something/i, '🎨'],
  [/study|skill|learn|work block|focus/i, '📚'],
]

export const HABIT_EMOJI_CHOICES = [
  '🍳',
  '🍽️',
  '💪',
  '🚶',
  '🏋️',
  '📖',
  '✍️',
  '🌙',
  '🍵',
  '🌳',
  '🎵',
  '🎨',
  '📚',
  '🧘',
  '💧',
  '🧹',
  '🛒',
  '💬',
  '❤️',
  '⭐',
] as const

export function habitEmoji(title: string): string {
  const match = RULES.find(([pattern]) => pattern.test(title))
  return match?.[1] ?? '⭐'
}

export function habitEmojiFor(habit: { title: string; emoji?: string }): string {
  return habit.emoji?.trim() || habitEmoji(habit.title)
}

export function firstEmoji(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return [...trimmed][0] ?? ''
}
