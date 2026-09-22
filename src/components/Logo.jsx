import { useId } from 'react'

// Brand mark: a route across waypoints, growing toward the destination —
// Nomi's core idea (multi-modal journey guidance) rendered as a glyph.
export default function Logo({ size = 36, className = '' }) {
  const gradientId = useId()

  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Nomi"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="40" x2="40" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4d7dff" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${gradientId})`} />
      <path
        d="M10 28 C14 21 18 24 21 18 C24 12 27 15 30 10"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.95"
      />
      <circle cx="10" cy="28" r="3" fill="white" />
      <circle cx="21" cy="18" r="2" fill="white" opacity="0.85" />
      <circle cx="30" cy="10" r="3.2" fill="white" />
    </svg>
  )
}
