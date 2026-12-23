import type { LineIconName } from '../brand'

interface BrandIconProps {
  name: LineIconName
  className?: string
}

export function BrandIcon({ name, className }: BrandIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 48"
      fill="none"
      aria-hidden="true"
    >
      {name === 'sunrise' ? <SunriseIcon /> : null}
      {name === 'streak' ? <StreakIcon /> : null}
      {name === 'reflect' ? <ReflectIcon /> : null}
      {name === 'breeze' ? <BreezeIcon /> : null}
    </svg>
  )
}

function SunriseIcon() {
  return (
    <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <path d="M32 7.5v-4" />
      <path d="M20.2 12.2 17.4 9.4" />
      <path d="M43.8 12.2 46.6 9.4" />
      <path d="M14.5 22.5h-4.2" />
      <path d="M53.7 22.5H49.5" />
      <path d="M18 28.5a14 14 0 0 1 28 0" />
      <path d="M10 28.5h44" />
      <path d="M16 34.5h32" />
    </g>
  )
}

function StreakIcon() {
  return (
    <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 30c6.5-1 8.5-10 14.5-10 5.2 0 6.2 8 11.2 8 5.4 0 6.6-9.5 13.3-9.5 4.2 0 6.2 3.4 9 6.2" />
      <path d="M22.5 16.2 24 12.8 25.5 16.2 28.8 17.6 25.5 19 24 22.4 22.5 19 19.2 17.6Z" />
      <path d="M46.2 14.4 47.4 11.6 48.6 14.4 51.4 15.6 48.6 16.8 47.4 19.6 46.2 16.8 43.4 15.6Z" />
    </g>
  )
}

function ReflectIcon() {
  return (
    <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 14.5c6.2-2.4 12.4-2.4 20 1.6 7.6-4 13.8-4 20-1.6v22c-6.2-2.2-12.4-2.2-20 1.8-7.6-4-13.8-4-20-1.8Z" />
      <path d="M32 16.1v22.2" />
      <path d="M20.8 24.2a4.4 4.4 0 1 0 3.8 6.6 5.4 5.4 0 1 1-3.8-6.6Z" />
      <path d="M42.2 20.4v4.4M40 22.6h4.4" />
      <path d="M45.8 27.6v3.2M44.2 29.2h3.2" />
    </g>
  )
}

function BreezeIcon() {
  return (
    <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <path d="M10 18.5c8-6.5 16.5-6.5 24.5 0 4.2 3.4 8.4 3.4 13.2 0" />
      <path d="M12 26c7.2-5.2 14.6-5.2 22 0 4 2.8 8.2 2.8 13.4 0" />
      <path d="M16 33.2c5.6-3.6 11.4-3.6 17.2 0" />
      <path d="M46.5 30.5c2.4-2.8 5.6-3.2 7.8-1.2-2.2.4-4.2 1.8-5.2 4.2-1.2-1.2-2-2.2-2.6-3Z" />
      <path d="M50.8 36.8c1.8-2 4.2-2.2 5.8-.6-1.6.2-3 1.2-3.8 3-.8-.8-1.4-1.6-2-2.4Z" />
    </g>
  )
}
