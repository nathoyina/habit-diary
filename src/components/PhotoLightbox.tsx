import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { shouldDismiss, springs } from '../lib/motion'

interface PhotoLightboxProps {
  src: string | null
  onClose: () => void
}

export function PhotoLightbox({ src, onClose }: PhotoLightboxProps) {
  const reduce = useReducedMotion()
  const [releaseVelocity, setReleaseVelocity] = useState(0)

  useEffect(() => {
    if (!src) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [src, onClose])

  return createPortal(
    <AnimatePresence>
      {src ? (
        <div className="lightbox-root">
          <motion.button
            type="button"
            className="scrim scrim-strong"
            aria-label="Close photo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0.15 } : springs.settle}
            onClick={onClose}
          />
          <motion.img
            src={src}
            alt="Weekly diary"
            className="lightbox-photo"
            drag={reduce ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.18, bottom: 0.18 }}
            dragMomentum={false}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={
              reduce
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.96,
                    y: 80,
                    transition: { ...springs.move, velocity: releaseVelocity },
                  }
            }
            transition={reduce ? { duration: 0.15 } : springs.move}
            onDragEnd={(_, info) => {
              if (
                shouldDismiss(Math.abs(info.offset.y), Math.abs(info.velocity.y), 90)
              ) {
                setReleaseVelocity(info.velocity.y)
                onClose()
              }
            }}
          />
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
