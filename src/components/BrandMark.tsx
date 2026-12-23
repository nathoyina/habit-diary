import { BRAND, brandAssets } from '../brand'

interface BrandMarkProps {
  compact?: boolean
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <div className={compact ? 'brand-lockup compact' : 'brand-lockup'}>
      <img src={brandAssets.icon} alt="" className="brand-icon" />
      <div>
        <p className="brand">{BRAND.name}</p>
        <p className="brand-sub">{BRAND.tagline}</p>
      </div>
    </div>
  )
}
