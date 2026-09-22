import { Bus, Plane, Car, ArrowRightLeft, TrainFront } from 'lucide-react'

const ICONS = {
  bus: Bus,
  air: Plane,
  road: Car,
  train: TrainFront,
  transfer: ArrowRightLeft,
}

const COLORS = {
  bus: 'bg-brand-500/20 text-brand-400',
  air: 'bg-teal-500/20 text-teal-400',
  road: 'bg-alert-500/20 text-alert-500',
  train: 'bg-pink-500/20 text-pink-400',
  transfer: 'bg-violet-500/20 text-violet-400',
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
