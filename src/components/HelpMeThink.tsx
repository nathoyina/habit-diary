import type { TextSuggestion } from '../data/suggestions'
import { Sheet } from './Sheet'

interface HelpMeThinkProps {
  open: boolean
  suggestions: TextSuggestion[]
  onPick: (text: string) => void
  onClose: () => void
}

export function HelpMeThink({
  open,
  suggestions,
  onPick,
  onClose,
}: HelpMeThinkProps) {
  return (
    <Sheet open={open} title="Help me think" onClose={onClose}>
      <p className="muted">
        If the page feels blank, start from one of these and make it yours.
      </p>
      <div className="suggestion-list">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.id}
            type="button"
            className="suggestion-card"
            onClick={() => {
              onPick(suggestion.text)
              onClose()
            }}
          >
            {suggestion.text}
          </button>
        ))}
      </div>
    </Sheet>
  )
}
