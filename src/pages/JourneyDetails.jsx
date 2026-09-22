import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Sparkles } from 'lucide-react'
import { routes } from '../data/mockData'
import ModeIcon from '../components/ModeIcon'
import StatusPill from '../components/StatusPill'
import ThemeToggle from '../components/ThemeToggle'
import LanguageToggle from '../components/LanguageToggle'
import Logo from '../components/Logo'
import AiAssistantFab from '../components/AiAssistantFab'
import { useLanguage } from '../i18n/LanguageContext'
import { formatCurrency } from '../i18n/format'

const IDLE_HINT_MS = 8000

export default function JourneyDetails() {
  const { routeId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { t, lang } = useLanguage()
  const route = routes[routeId] ?? routes['route-fast']

  // A real place searched on Home carries through here (and on to Live
  // Tracking) so the guided demo route feels personalized to it, even
  // though the underlying steps/timing are still Nomi's illustrative demo.
  const customDestination = location.state?.destination ?? null
  const destinationLabel = customDestination ? customDestination.label.split(',')[0] : t(route.destinationKey)

  const [simplify, setSimplify] = useState(false)
  const [showIdleHint, setShowIdleHint] = useState(false)

  const buildAiPayload = () => ({
    lang,
    pageContext: 'journey',
    destination: destinationLabel,
    totalTime: route.totalTime,
    costLabel: formatCurrency(route.cost, lang),
    delayStatus: route.delayStatus === 'delayed' ? t('status.delayed') : t('status.onTime'),
    delayMessage: t(route.delayMessageKey),
    steps: route.steps.map((s) => ({
      mode: s.mode,
      label: t(s.labelKey),
      detail: t(s.detailKey, { place: destinationLabel }),
      duration: s.duration,
    })),
  })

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
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-28 pt-6 md:max-w-2xl md:px-8">
      <div className="relative mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-mist-200 transition-transform duration-150 active:scale-95"
          aria-label={t('journey.back')}
        >
          <ChevronLeft size={26} />
        </button>
        <Logo size={28} className="absolute left-1/2 -translate-x-1/2" />
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>

      <section
        aria-live="polite"
        className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink-800 px-5 py-4"
      >
        <div>
          <p className="text-sm text-mist-300">{t('journey.to', { destination: destinationLabel })}</p>
          <p className="text-2xl font-bold text-mist-100">
            {t('journey.minutes', { min: route.totalTime })}{' '}
            <span className="text-mist-300 font-medium text-lg">· {formatCurrency(route.cost, lang)}</span>
          </p>
        </div>
        <StatusPill status={route.delayStatus}>
          {route.delayStatus === 'delayed' ? t('status.delayed') : t('status.onTime')}
        </StatusPill>
      </section>

      <div
        className="mb-4 rounded-xl border border-alert-500/40 bg-alert-500/10 px-4 py-3 text-base text-alert-500"
        role="status"
      >
        {t(route.delayMessageKey)}
      </div>

      <div className="mb-6 flex items-center justify-between rounded-2xl border border-ink-700 bg-ink-800/60 px-4 py-3">
        <span className="flex items-center gap-2 text-base font-medium text-mist-100">
          <Sparkles size={20} className="text-brand-400" aria-hidden="true" />
          {t('journey.simplifyView')}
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
          <p className="text-sm text-mist-100">{t('journey.idleHint')}</p>
          <button
            type="button"
            onClick={() => {
              setSimplify(true)
              setShowIdleHint(false)
            }}
            className="shrink-0 rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.98]"
          >
            {t('journey.switch')}
          </button>
        </div>
      )}

      {simplify ? (
        <section className="mb-6 rounded-2xl border border-ink-700 bg-ink-800/60 p-5">
          <div className="mb-4 flex items-center gap-3">
            <ModeIcon mode={firstStep.mode} />
            <p className="text-xl font-semibold text-mist-100">{t(firstStep.plainKey)}</p>
          </div>
          <p className="text-base text-mist-300">{t('journey.simplifyFollow')}</p>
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
                <p className="text-lg font-semibold text-mist-100">{t(step.labelKey)}</p>
                <p className="text-base text-mist-300">{t(step.detailKey, { place: destinationLabel })}</p>
                <p className="mt-1 text-sm font-medium text-mist-300">{t('journey.durationMin', { duration: step.duration })}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="fixed inset-x-0 bottom-0 mx-auto max-w-md border-t border-ink-700 bg-ink-950/95 px-5 py-4 backdrop-blur md:max-w-2xl md:px-8">
        <button
          type="button"
          onClick={() =>
            navigate(`/tracking/${route.id}`, customDestination ? { state: { destination: customDestination } } : undefined)
          }
          className="min-h-[56px] w-full rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-lg font-semibold text-white shadow-lg shadow-brand-500/30 transition-transform duration-150 active:scale-[0.98]"
        >
          {t('journey.startJourney')}
        </button>
      </div>

      <AiAssistantFab buildPayload={buildAiPayload} bottomOffset={104} />
    </main>
  )
}
