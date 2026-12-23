export const springs = {
  move: { type: 'spring' as const, bounce: 0.16, visualDuration: 0.55 },
  press: { type: 'spring' as const, bounce: 0.1, visualDuration: 0.22 },
  sheet: { type: 'spring' as const, bounce: 0.16, visualDuration: 0.38 },
  settle: { type: 'spring' as const, bounce: 0.08, visualDuration: 0.4 },
  flow: { type: 'spring' as const, bounce: 0.2, visualDuration: 0.7 },
  land: { type: 'spring' as const, bounce: 0.34, visualDuration: 0.5 },
}

export const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
}

export const fade = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
}

export function project(position: number, velocity: number) {
  const deceleration = 0.998
  return position + (velocity / 1000) * (deceleration / (1 - deceleration))
}

export function shouldDismiss(offset: number, velocity: number, threshold = 120) {
  return project(offset, velocity) > threshold || velocity > 700
}
