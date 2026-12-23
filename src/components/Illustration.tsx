import { brandAssets, type IllustrationName } from '../brand'

const LABELS: Record<IllustrationName, string> = {
  wren: 'Perched wren',
  clouds: 'Drifting clouds',
  hills: 'Dawn hills and rainbow',
  feather: 'Morning dew feather',
}

interface IllustrationProps {
  name: IllustrationName
  className?: string
  float?: boolean
}

export function Illustration({ name, className, float = false }: IllustrationProps) {
  const classes = [
    'illustration',
    float ? (name === 'clouds' ? 'float drift' : 'float') : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <img
      src={brandAssets[name]}
      alt={LABELS[name]}
      className={classes}
    />
  )
}
