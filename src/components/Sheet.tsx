import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { shouldDismiss, springs } from '../lib/motion'

interface SheetProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export function Sheet({ open, title, onClose, children }: SheetProps) {
  const reduce = useReducedMotion()
  const [releaseVelocity, setReleaseVelocity] = useState(0)

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="sheet-root">
          <motion.button
            type="button"
            className="scrim"
            aria-label="Close suggestions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0.15 } : springs.settle}
            onClick={onClose}
          />
          <motion.div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            drag={reduce ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.14, bottom: 0.72 }}
            dragMomentum={false}
            initial={reduce ? { opacity: 0 } : { y: '100%' }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={
              reduce
                ? { opacity: 0 }
                : { y: '110%', transition: { ...springs.sheet, velocity: releaseVelocity } }
            }
            transition={reduce ? { duration: 0.15 } : springs.sheet}
            onDragEnd={(_, info) => {
              if (shouldDismiss(info.offset.y, info.velocity.y)) {
                setReleaseVelocity(info.velocity.y)
                onClose()
              }
            }}
          >
            <div className="sheet-handle" aria-hidden="true" />
            <div className="sheet-head">
              <h2 id="sheet-title">{title}</h2>
              <button type="button" className="text-button" onClick={onClose}>
                Done
              </button>
            </div>
            <div className="sheet-body">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
