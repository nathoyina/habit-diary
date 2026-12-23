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
}

export function Illustration({ name, className }: IllustrationProps) {
  return (
    <img
      src={brandAssets[name]}
      alt={LABELS[name]}
      className={className ? `illustration ${className}` : 'illustration'}
    />
  )
}
