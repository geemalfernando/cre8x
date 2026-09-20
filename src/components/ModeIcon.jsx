import { Bus, Plane, Car, ArrowRightLeft } from 'lucide-react'

const ICONS = {
  bus: Bus,
  air: Plane,
  road: Car,
  transfer: ArrowRightLeft,
}

const COLORS = {
  bus: 'bg-brand-500/20 text-brand-400',
  air: 'bg-signal-500/20 text-signal-500',
  road: 'bg-alert-500/20 text-alert-500',
  transfer: 'bg-mist-300/15 text-mist-200',
}

export default function ModeIcon({ mode, size = 22 }) {
  const Icon = ICONS[mode] ?? Car
  const color = COLORS[mode] ?? COLORS.road
  return (
    <span
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${color}`}
      aria-hidden="true"
    >
      <Icon size={size} />
    </span>
  )
}
