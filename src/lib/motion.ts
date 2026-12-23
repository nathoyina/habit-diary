export const springs = {
  move: { type: 'spring' as const, bounce: 0, visualDuration: 0.4 },
  press: { type: 'spring' as const, bounce: 0, visualDuration: 0.18 },
  sheet: { type: 'spring' as const, bounce: 0.12, visualDuration: 0.3 },
  settle: { type: 'spring' as const, bounce: 0, visualDuration: 0.3 },
}

export function project(position: number, velocity: number) {
  const deceleration = 0.998
  return position + (velocity / 1000) * (deceleration / (1 - deceleration))
}

export function shouldDismiss(offset: number, velocity: number, threshold = 120) {
  return project(offset, velocity) > threshold || velocity > 700
}
