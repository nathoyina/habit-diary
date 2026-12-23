import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { rise, springs } from '../lib/motion'

interface RiseProps {
  children: ReactNode
  className?: string
  delay?: number
}

interface StaggerProps {
  children: ReactNode
  className?: string
}

export function Stagger({ children, className }: StaggerProps) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduce ? false : 'hidden'}
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduce ? 0 : 0.08,
            delayChildren: reduce ? 0 : 0.04,
          },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

export function Rise({ children, className, delay = 0 }: RiseProps) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className={className}
      variants={rise}
      initial={reduce ? false : 'hidden'}
      animate="show"
      transition={
        reduce
          ? { duration: 0 }
          : { ...springs.flow, delay }
      }
    >
      {children}
    </motion.div>
  )
}

export function RiseItem({ children, className }: Omit<RiseProps, 'delay'>) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className={className}
      variants={rise}
      transition={reduce ? { duration: 0 } : springs.flow}
    >
      {children}
    </motion.div>
  )
}
