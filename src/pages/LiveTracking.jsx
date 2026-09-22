import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, List, Map as MapIcon, Navigation, Route as RouteIcon, Camera } from 'lucide-react'
import { trackingByRoute } from '../data/mockData'
import StatusPill from '../components/StatusPill'
import ThemeToggle from '../components/ThemeToggle'
import LanguageToggle from '../components/LanguageToggle'
import LiveMap from '../components/LiveMap'
import AiAssistantFab from '../components/AiAssistantFab'
import { useLiveLocation } from '../hooks/useLiveLocation'
import { useLanguage } from '../i18n/LanguageContext'

export default function LiveTracking() {
  const { routeId } = useParams()
  const navigate = useNavigate()
  const routerLocation = useLocation()
  const { t, lang } = useLanguage()
  const tracking = trackingByRoute[routeId] ?? trackingByRoute['route-fast']
  // A real place searched on Home (carried via navigation state) overrides
  // the map pin and Google Maps hand-off, so they point at the actual spot.
  const destination = routerLocation.state?.destination ?? tracking.destination
  const { location } = useLiveLocation()
  const you = location ?? tracking.origin
  const [view, setView] = useState('map') // 'map' | 'list'

  const buildAiPayload = () => ({
    lang,
    pageContext: 'tracking',
    vehicleLabel: t(tracking.vehicleLabelKey),
    statusMessage: t(tracking.statusMessageKey),
    nextStep: t(tracking.nextStepKey),
  })

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}&travelmode=transit`
  const streetViewUrl = `https://www.google.com/maps?layer=c&cbll=${destination.lat},${destination.lng}`

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-10 pt-6 md:max-w-2xl md:px-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-mist-200 transition-transform duration-150 active:scale-95"
          aria-label={t('tracking.back')}
        >
          <ChevronLeft size={26} />
        </button>

        <div
          className="flex rounded-full border border-ink-700 bg-ink-800 p-1"
          role="group"
          aria-label={t('tracking.viewGroup')}
        >
          <button
            type="button"
            onClick={() => setView('map')}
            aria-pressed={view === 'map'}
            className={`flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-150 ${
              view === 'map' ? 'bg-gradient-to-br from-brand-500 to-violet-500 text-white' : 'text-mist-300'
            }`}
          >
            <MapIcon size={16} aria-hidden="true" /> {t('tracking.mapTab')}
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            aria-pressed={view === 'list'}
            className={`flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-150 ${
              view === 'list' ? 'bg-gradient-to-br from-brand-500 to-violet-500 text-white' : 'text-mist-300'
            }`}
          >
            <List size={16} aria-hidden="true" /> {t('tracking.listTab')}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>

      {/* Persistent status card — always visible, in both views, never just a map pin */}
      <section
        aria-live="polite"
        className="mb-4 rounded-2xl border border-ink-700 bg-ink-800 px-5 py-4"
      >
        <div className="mb-2 flex items-center justify-between">
          <p className="text-lg font-semibold text-mist-100">{t(tracking.vehicleLabelKey)}</p>
          <StatusPill status={tracking.status}>
            {tracking.status === 'delayed' ? t('status.delayed') : t('status.onTime')}
          </StatusPill>
        </div>
        <p className="text-2xl font-bold text-mist-100">{t(tracking.statusMessageKey)}</p>
        <p className="mt-2 flex items-center gap-2 text-base text-mist-300">
          <Navigation size={18} aria-hidden="true" />
          {t('tracking.next', { step: t(tracking.nextStepKey) })}
        </p>
      </section>

      {view === 'map' ? (
        <>
          <div className="mb-4 overflow-hidden rounded-2xl border border-ink-700">
            <LiveMap you={you} destination={destination} heightClassName="h-96" />
          </div>
          <div className="mb-6 flex gap-3">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-ink-700 bg-ink-800 text-sm font-semibold text-mist-100 shadow-sm transition-transform duration-150 active:scale-[0.98]"
            >
              <RouteIcon size={18} aria-hidden="true" />
              {t('tracking.getDirections')}
            </a>
            <a
              href={streetViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-ink-700 bg-ink-800 text-sm font-semibold text-mist-100 shadow-sm transition-transform duration-150 active:scale-[0.98]"
            >
              <Camera size={18} aria-hidden="true" />
              {t('tracking.streetView')}
            </a>
          </div>
        </>
      ) : (
        <ol className="mb-6 flex flex-col gap-3" aria-label={t('tracking.textVersion')}>
          {tracking.stopKeys.map((stopKey, i) => (
            <li
              key={stopKey}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                i === 1
                  ? 'border-brand-400/50 bg-brand-500/10'
                  : 'border-ink-700 bg-ink-800/60'
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-700 text-sm font-semibold text-mist-200">
                {i + 1}
              </span>
              <span className="text-base font-medium text-mist-100">{t(stopKey)}</span>
            </li>
          ))}
        </ol>
      )}

      <button
        type="button"
        onClick={() => navigate('/')}
        className="min-h-[56px] w-full rounded-2xl border-2 border-signal-500/50 bg-signal-500/10 text-lg font-semibold text-signal-500 shadow-sm transition-transform duration-150 active:scale-[0.98]"
      >
        {t('tracking.arrived')}
      </button>

      <AiAssistantFab buildPayload={buildAiPayload} />
    </main>
  )
}
