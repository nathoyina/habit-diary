import { brandAssets } from '../brand'
import type { LineIconName } from '../brand'

export interface Sticker {
  id: string
  label: string
  emoji?: string
  image?: string
  icon?: LineIconName
}

export const STICKERS: Sticker[] = [
  { id: 'wren', label: 'Perched', image: brandAssets.wren },
  { id: 'clouds', label: 'Drifting', image: brandAssets.clouds },
  { id: 'hills', label: 'Dawn', image: brandAssets.hills },
  { id: 'feather', label: 'Dew', image: brandAssets.feather },
  { id: 'sunrise', label: 'Sunrise', icon: 'sunrise' },
  { id: 'streak', label: 'Streak', icon: 'streak' },
  { id: 'reflect', label: 'Reflect', icon: 'reflect' },
  { id: 'breeze', label: 'Breeze', icon: 'breeze' },
]

const LEGACY_STICKERS: Sticker[] = [
  { id: 'sprout', emoji: '🌱', label: 'Growing' },
  { id: 'sun', emoji: '☀️', label: 'Bright day' },
  { id: 'strong', emoji: '💪', label: 'Showed up' },
  { id: 'book', emoji: '📖', label: 'Learned' },
  { id: 'heart', emoji: '💛', label: 'Grateful' },
  { id: 'home', emoji: '🏡', label: 'Home' },
  { id: 'spark', emoji: '✨', label: 'Proud' },
  { id: 'tea', emoji: '🍵', label: 'Rested' },
  { id: 'walk', emoji: '🚶', label: 'Moved' },
  { id: 'target', emoji: '🎯', label: 'On track' },
  { id: 'moon', emoji: '🌙', label: 'Quiet' },
  { id: 'hug', emoji: '🫶', label: 'Connected' },
]

export function stickerById(id: string): Sticker | undefined {
  return STICKERS.find((sticker) => sticker.id === id) ??
    LEGACY_STICKERS.find((sticker) => sticker.id === id)
}
