import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, List, Map as MapIcon, Navigation } from 'lucide-react'
import { trackingByRoute, routes } from '../data/mockData'
import StatusPill from '../components/StatusPill'

const ROUTE_PATH = 'M 40 360 C 40 260, 140 260, 140 200 S 260 100, 260 40'

export default function LiveTracking() {
  const { routeId } = useParams()
  const navigate = useNavigate()
  const tracking = trackingByRoute[routeId] ?? trackingByRoute['route-fast']
  const route = routes[routeId] ?? routes['route-fast']
  const [view, setView] = useState('map') // 'map' | 'list'

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-10 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-11 w-11 items-center justify-center rounded-full text-mist-200 active:scale-95"
          aria-label="Back"
        >
          <ChevronLeft size={26} />
        </button>

        <div
          className="flex rounded-full border border-ink-700 bg-ink-800 p-1"
          role="group"
          aria-label="Tracking view"
        >
          <button
            type="button"
            onClick={() => setView('map')}
            aria-pressed={view === 'map'}
            className={`flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-semibold ${
              view === 'map' ? 'bg-brand-500 text-white' : 'text-mist-300'
            }`}
          >
            <MapIcon size={16} aria-hidden="true" /> Map
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            aria-pressed={view === 'list'}
            className={`flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-semibold ${
              view === 'list' ? 'bg-brand-500 text-white' : 'text-mist-300'
            }`}
          >
            <List size={16} aria-hidden="true" /> List
          </button>
        </div>
      </div>

      {/* Persistent status card — always visible, in both views, never just a map pin */}
      <section
        aria-live="polite"
        className="mb-4 rounded-2xl border border-ink-700 bg-ink-800 px-5 py-4"
      >
        <div className="mb-2 flex items-center justify-between">
          <p className="text-lg font-semibold text-mist-100">{tracking.vehicleLabel}</p>
          <StatusPill status={tracking.status}>
            {tracking.status === 'delayed' ? 'Delayed' : 'On time'}
          </StatusPill>
        </div>
        <p className="text-2xl font-bold text-mist-100">{tracking.statusMessage}</p>
        <p className="mt-2 flex items-center gap-2 text-base text-mist-300">
          <Navigation size={18} aria-hidden="true" />
          Next: {tracking.nextStep}
        </p>
      </section>

      {view === 'map' ? (
        <div className="mb-6 overflow-hidden rounded-2xl border border-ink-700 bg-ink-900">
          <svg viewBox="0 0 300 400" className="h-96 w-full" role="img" aria-label={`Map showing route to ${route.destination} with vehicle position`}>
            <path d={ROUTE_PATH} fill="none" stroke="#1e2740" strokeWidth="10" strokeLinecap="round" />
            <path d={ROUTE_PATH} fill="none" stroke="#4d7dff" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 14" />
            <circle cx="40" cy="360" r="7" fill="#dbe4f0" />
            <circle cx="260" cy="40" r="9" fill="#3ddc97" />
            <circle r="10" fill="#4d7dff" stroke="#0a0e17" strokeWidth="3">
              <animateMotion dur="9s" repeatCount="indefinite" path={ROUTE_PATH} rotate="auto" />
            </circle>
          </svg>
        </div>
      ) : (
        <ol className="mb-6 flex flex-col gap-3" aria-label="Text version of your route progress">
          {tracking.stops.map((stop, i) => (
            <li
              key={stop}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                i === 1
                  ? 'border-brand-400/50 bg-brand-500/10'
                  : 'border-ink-700 bg-ink-800/60'
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-700 text-sm font-semibold text-mist-200">
                {i + 1}
              </span>
              <span className="text-base font-medium text-mist-100">{stop}</span>
            </li>
          ))}
        </ol>
      )}

      <button
        type="button"
        onClick={() => navigate('/')}
        className="min-h-[56px] w-full rounded-2xl border-2 border-signal-500/50 bg-signal-500/10 text-lg font-semibold text-signal-500 active:scale-[0.98]"
      >
        I've arrived — done
      </button>
    </main>
  )
}
