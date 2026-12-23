import { HABIT_EMOJI_CHOICES, firstEmoji } from '../lib/habitEmoji'

interface EmojiPickerProps {
  value: string
  onChange: (emoji: string) => void
}

export function EmojiPicker({ value, onChange }: EmojiPickerProps) {
  return (
    <div className="emoji-picker">
      <p className="emoji-picker-label">Emoji</p>
      <div className="emoji-grid" role="listbox" aria-label="Choose an emoji for this habit">
        {HABIT_EMOJI_CHOICES.map((emoji) => {
          const selected = value === emoji
          return (
            <button
              key={emoji}
              type="button"
              role="option"
              aria-selected={selected}
              className={selected ? 'emoji-option on' : 'emoji-option'}
              onClick={() => onChange(emoji)}
            >
              {emoji}
            </button>
          )
        })}
      </div>
      <label>
        Or type one
        <input
          value={value}
          onChange={(event) => {
            const next = firstEmoji(event.target.value)
            if (next) onChange(next)
          }}
          placeholder="⭐"
          maxLength={8}
        />
      </label>
    </div>
  )
}
