import { motion, useReducedMotion } from 'motion/react'
import type { WeekMood } from '../types'
import { WEEK_MOODS } from '../data/moods'
import { springs } from '../lib/motion'

interface MoodPickerProps {
  value?: WeekMood
  disabled?: boolean
  onChange: (mood: WeekMood) => void
}

function MoodFace({ mood }: { mood: WeekMood }) {
  const mouth =
    mood === 'heavy'
      ? 'M8 16.5c1.4-1.6 6.6-1.6 8 0'
      : mood === 'low'
        ? 'M8.2 16.2c1.3-1 6.3-1 7.6 0'
        : mood === 'okay'
          ? 'M8.5 16h7'
          : mood === 'good'
            ? 'M8.2 15.4c1.4 1.5 6.2 1.5 7.6 0'
            : 'M7.8 15c1.8 2.2 6.6 2.2 8.4 0'

  return (
    <svg viewBox="0 0 24 24" className="mood-face" aria-hidden="true">
      <circle cx="12" cy="12" r="9.2" />
      <circle cx="9" cy="10.2" r="0.9" className="mood-eye" />
      <circle cx="15" cy="10.2" r="0.9" className="mood-eye" />
      <path d={mouth} />
    </svg>
  )
}

export function MoodPicker({ value, disabled = false, onChange }: MoodPickerProps) {
  const reduce = useReducedMotion()

  return (
    <div className="mood-picker" role="radiogroup" aria-label="How this week felt">
      {WEEK_MOODS.map((mood, index) => {
        const selected = value === mood.id
        return (
          <motion.button
            key={mood.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={selected ? 'mood-option on' : 'mood-option'}
            disabled={disabled}
            onClick={() => onChange(mood.id)}
            initial={reduce ? false : { opacity: 0, y: 12, scale: 0.92 }}
            animate={
              reduce
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    y: selected ? -3 : 0,
                    scale: selected ? 1.04 : 1,
                  }
            }
            transition={
              reduce
                ? { duration: 0 }
                : { ...springs.land, delay: value ? 0 : index * 0.05 }
            }
            whileTap={reduce || disabled ? undefined : { scale: 0.94 }}
          >
            <MoodFace mood={mood.id} />
            <span>{mood.label}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
