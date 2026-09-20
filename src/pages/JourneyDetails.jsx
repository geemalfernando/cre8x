import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Sparkles } from 'lucide-react'
import { routes } from '../data/mockData'
import ModeIcon from '../components/ModeIcon'
import StatusPill from '../components/StatusPill'

const IDLE_HINT_MS = 8000

export default function JourneyDetails() {
  const { routeId } = useParams()
  const navigate = useNavigate()
  const route = routes[routeId] ?? routes['route-fast']

  const [simplify, setSimplify] = useState(false)
  const [showIdleHint, setShowIdleHint] = useState(false)

  // Innovation: adaptive interface. If the rider hesitates on a screen
  // instead of acting, offer to switch into plain-language Simplify mode
  // rather than waiting for them to find the toggle themselves.
  useEffect(() => {
    if (simplify) return
    const timer = setTimeout(() => setShowIdleHint(true), IDLE_HINT_MS)
    return () => clearTimeout(timer)
  }, [simplify])

  const firstStep = route.steps[0]

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-28 pt-6">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-4 flex h-11 w-11 items-center justify-center rounded-full text-mist-200 active:scale-95"
        aria-label="Back to home"
      >
        <ChevronLeft size={26} />
      </button>

      <section
        aria-live="polite"
        className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink-800 px-5 py-4"
      >
        <div>
          <p className="text-sm text-mist-300">To {route.destination}</p>
          <p className="text-2xl font-bold text-mist-100">
            {route.totalTime} min <span className="text-mist-300 font-medium text-lg">· ${route.cost.toFixed(2)}</span>
          </p>
        </div>
        <StatusPill status={route.delayStatus}>
          {route.delayStatus === 'delayed' ? 'Delayed' : 'On time'}
        </StatusPill>
      </section>

      <div
        className="mb-4 rounded-xl border border-alert-500/40 bg-alert-500/10 px-4 py-3 text-base text-alert-500"
        role="status"
      >
        {route.delayMessage}
      </div>

      <div className="mb-6 flex items-center justify-between rounded-2xl border border-ink-700 bg-ink-800/60 px-4 py-3">
        <span className="flex items-center gap-2 text-base font-medium text-mist-100">
          <Sparkles size={20} className="text-brand-400" aria-hidden="true" />
          Simplify view
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={simplify}
          onClick={() => {
            setSimplify((v) => !v)
            setShowIdleHint(false)
          }}
          className={`relative h-8 w-14 rounded-full transition-colors ${
            simplify ? 'bg-brand-500' : 'bg-ink-600'
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-transform ${
              simplify ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {showIdleHint && !simplify && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-brand-400/40 bg-brand-500/10 px-4 py-3">
          <p className="text-sm text-mist-100">Taking a moment? Try the plain, one-step view.</p>
          <button
            type="button"
            onClick={() => {
              setSimplify(true)
              setShowIdleHint(false)
            }}
            className="shrink-0 rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white"
          >
            Switch
          </button>
        </div>
      )}

      {simplify ? (
        <section className="mb-6 rounded-2xl border border-ink-700 bg-ink-800/60 p-5">
          <div className="mb-4 flex items-center gap-3">
            <ModeIcon mode={firstStep.mode} />
            <p className="text-xl font-semibold text-mist-100">{firstStep.plain}</p>
          </div>
          <p className="text-base text-mist-300">
            Then Nomi will tell you the next step, one at a time.
          </p>
        </section>
      ) : (
        <ol className="mb-6 flex flex-col gap-4">
          {route.steps.map((step, i) => (
            <li key={step.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <ModeIcon mode={step.mode} />
                {i < route.steps.length - 1 && <span className="mt-1 h-full w-0.5 flex-1 bg-ink-700" />}
              </div>
              <div className="pb-2">
                <p className="text-lg font-semibold text-mist-100">{step.label}</p>
                <p className="text-base text-mist-300">{step.detail}</p>
                <p className="mt-1 text-sm font-medium text-mist-300">{step.duration} min</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="fixed inset-x-0 bottom-0 mx-auto max-w-md border-t border-ink-700 bg-ink-950/95 px-5 py-4 backdrop-blur">
        <button
          type="button"
          onClick={() => navigate(`/tracking/${route.id}`)}
          className="min-h-[56px] w-full rounded-2xl bg-brand-500 text-lg font-semibold text-white active:scale-[0.98]"
        >
          Start Journey
        </button>
      </div>
    </main>
  )
}
