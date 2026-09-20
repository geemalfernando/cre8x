import { AlertTriangle, CheckCircle2 } from 'lucide-react'

// Never rely on color alone: every status pairs an icon + a plain word with the color.
export default function StatusPill({ status, children }) {
  const isDelayed = status === 'delayed'
  const styles = isDelayed
    ? 'bg-alert-500/15 text-alert-500 border-alert-500/40'
    : 'bg-signal-500/15 text-signal-500 border-signal-500/40'
  const Icon = isDelayed ? AlertTriangle : CheckCircle2

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-base font-semibold ${styles}`}
    >
      <Icon size={20} aria-hidden="true" />
      {children}
    </span>
  )
}
