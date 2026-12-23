import type { Sticker } from '../data/stickers'
import { BrandIcon } from './BrandIcons'

interface StickerMarkProps {
  sticker: Sticker
}

export function StickerMark({ sticker }: StickerMarkProps) {
  if (sticker.image) {
    return <img src={sticker.image} alt="" className="sticker-art" />
  }
  if (sticker.icon) {
    return <BrandIcon name={sticker.icon} className="sticker-icon" />
  }
  return <span>{sticker.emoji}</span>
}
