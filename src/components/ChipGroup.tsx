interface ChipOption {
  value: string
  label: string
}

interface ChipGroupProps {
  legend: string
  options: readonly ChipOption[] | readonly string[]
  value: string | string[] | undefined
  multiple?: boolean
  onChange: (value: string | string[]) => void
}

function optionValue(option: ChipOption | string): ChipOption {
  return typeof option === 'string' ? { value: option, label: option } : option
}

export function ChipGroup({
  legend,
  options,
  value,
  multiple = false,
  onChange,
}: ChipGroupProps) {
  const selected = new Set(Array.isArray(value) ? value : value ? [value] : [])

  return (
    <fieldset className="chip-group">
      <legend>{legend}</legend>
      <div className="chip-row">
        {options.map((option) => {
          const item = optionValue(option)
          const isOn = selected.has(item.value)
          return (
            <button
              key={item.value}
              type="button"
              className={isOn ? 'chip on' : 'chip'}
              aria-pressed={isOn}
              onClick={() => {
                if (!multiple) {
                  onChange(item.value)
                  return
                }
                const next = new Set(selected)
                if (next.has(item.value)) next.delete(item.value)
                else next.add(item.value)
                onChange([...next])
              }}
            >
              {item.label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
