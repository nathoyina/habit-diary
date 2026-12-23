import clouds from './assets/brand/clouds.png'
import feather from './assets/brand/feather.png'
import hills from './assets/brand/hills.png'
import icon from './assets/brand/icon.png'
import wren from './assets/brand/wren.png'

export const BRAND = {
  name: 'drift',
  tagline: 'Daily Habit Diary',
  colors: {
    sky: '#7BA7BC',
    peach: '#E8B4A2',
    sage: '#9AB89A',
    paper: '#FAF7F2',
  },
} as const

export const brandAssets = {
  icon,
  wren,
  clouds,
  hills,
  feather,
} as const

export type IllustrationName = 'wren' | 'clouds' | 'hills' | 'feather'
export type LineIconName = 'sunrise' | 'streak' | 'reflect' | 'breeze'
