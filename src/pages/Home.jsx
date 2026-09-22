import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Mic,
  Bus,
  Plane,
  Car,
  TrainFront,
  ShieldCheck,
  ChevronRight,
  Home as HomeIcon,
  Stethoscope,
  MapPin,
  Loader2,
  LocateFixed,
  Route as RouteIcon,
  Camera,
  Compass,
  Utensils,
  Coffee,
  Pill,
  BedDouble,
  ShoppingBag,
  Landmark,
} from 'lucide-react'
import { savedTrips, homeLocation } from '../data/mockData'
import ThemeToggle from '../components/ThemeToggle'
import LanguageToggle from '../components/LanguageToggle'
import LiveMap from '../components/LiveMap'
import Logo from '../components/Logo'
import JourneyGuide from '../components/JourneyGuide'
import AiAssistantFab from '../components/AiAssistantFab'
import { useLanguage } from '../i18n/LanguageContext'
import { formatDistance } from '../i18n/format'
import { useLiveLocation } from '../hooks/useLiveLocation'
import { useVoice } from '../hooks/useVoice'
import { usePlaceSearch } from '../hooks/usePlaceSearch'
import { useNearbyPlaces } from '../hooks/useNearbyPlaces'
import { useNearbyTransit } from '../hooks/useNearbyTransit'

const MODES = [
  { id: 'bus', labelKey: 'mode.bus', Icon: Bus, gradient: 'from-brand-500 to-brand-600', shadow: 'shadow-brand-500/25' },
  { id: 'train', labelKey: 'mode.train', Icon: TrainFront, gradient: 'from-pink-500 to-pink-600', shadow: 'shadow-pink-500/25' },
  { id: 'air', labelKey: 'mode.air', Icon: Plane, gradient: 'from-teal-400 to-teal-600', shadow: 'shadow-teal-500/25' },
  { id: 'road', labelKey: 'mode.road', Icon: Car, gradient: 'from-alert-500 to-alert-600', shadow: 'shadow-alert-500/25' },
]

const TRIP_ICONS = {
  'home-work': { Icon: HomeIcon, className: 'bg-brand-500/10 text-brand-500' },
  'home-clinic': { Icon: Stethoscope, className: 'bg-teal-500/10 text-teal-500' },
}

const LOCATION_STATUS_KEY = {
  locating: 'location.locating',
  ready: 'location.ready',
  denied: 'location.denied',
  unsupported: 'location.unsupported',
}

const CATEGORY_ICONS = {
  restaurant: Utensils,
  fast_food: Utensils,
  food_court: Utensils,
  cafe: Coffee,
  pharmacy: Pill,
  hospital: Stethoscope,
  clinic: Stethoscope,
  doctors: Stethoscope,
  supermarket: ShoppingBag,
  convenience: ShoppingBag,
  mall: ShoppingBag,
  hotel: BedDouble,
  guest_house: BedDouble,
  attraction: Landmark,
  museum: Landmark,
  bank: Landmark,
}

function categoryIcon(category) {
  return CATEGORY_ICONS[category] ?? MapPin
}

const NEARBY_PREVIEW_COUNT = 6

function getGreetingKey() {
  const hour = new Date().getHours()
  if (hour < 5) return 'greeting.night'
  if (hour < 12) return 'greeting.morning'
  if (hour < 17) return 'greeting.afternoon'
  if (hour < 21) return 'greeting.evening'
  return 'greeting.night'
}

export default function Home() {
  const navigate = useNavigate()
  const { t, lang } = useLanguage()
  const { location, status: locationStatus } = useLiveLocation()
  const you = location ?? homeLocation

  const [query, setQuery] = useState('')
  const [destination, setDestination] = useState(null)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [nearbyExpanded, setNearbyExpanded] = useState(false)

  const { results, loading, error: searchError, retry: retrySearch } = usePlaceSearch(query, { near: you })
  const {
    places: nearbyPlaces,
    loading: nearbyPlacesLoading,
    error: nearbyPlacesError,
    retry: retryNearbyPlaces,
  } = useNearbyPlaces(you)
  const {
    data: nearbyTransit,
    loading: nearbyTransitLoading,
    error: nearbyTransitError,
    retry: retryNearbyTransit,
    fallbackLabelKeys,
  } = useNearbyTransit(you)

  const handleSearch = (e) => {
    e.preventDefault()
    if (destination) {
      window.open(buildDirectionsUrl(destination), '_blank', 'noopener,noreferrer')
      return
    }
    setShowSuggestions(true)
    document.getElementById('destination')?.focus()
  }

  const voice = useVoice(lang, (text) => {
    setDestination(null)
    setQuery(text)
    setShowSuggestions(true)
    document.getElementById('destination')?.focus()
  })

  const buildDirectionsUrl = (dest) =>
    `https://www.google.com/maps/dir/?api=1&origin=${you.lat},${you.lng}&destination=${dest.lat},${dest.lng}&travelmode=transit`

  const buildStreetViewUrl = (dest) => `https://www.google.com/maps?layer=c&cbll=${dest.lat},${dest.lng}`

  const handleViewJourney = () => {
    // Show Nomi's own guided multi-modal journey view, personalized to
    // whichever real place is currently searched or picked (if any).
    const target = destination ?? results[0]
    navigate('/journey/route-fast', target ? { state: { destination: target } } : undefined)
  }

  const handlePick = (place) => {
    setDestination(place)
    setQuery(place.label.split(',').slice(0, 2).join(','))
    setShowSuggestions(false)
  }

  const handlePickMode = (mode, nearest) => {
    if (!nearest) {
      const terms = { bus: 'bus stops', train: 'train stations', air: 'airports', road: 'parking' }
      const params = new URLSearchParams({ api: '1', query: `${terms[mode]} near ${you.lat},${you.lng}` })
      window.open(`https://www.google.com/maps/search/?${params}`, '_blank', 'noopener,noreferrer')
      return
    }
    const label = nearest.name ?? t(fallbackLabelKeys[mode])
    setDestination({ lat: nearest.lat, lng: nearest.lng, label })
    setQuery(label)
    setShowSuggestions(false)
  }

  const buildAiPayload = () => ({
    lang,
    pageContext: 'home',
    destination: destination?.label?.split(',')[0] ?? null,
  })

  const isEmptyQuery = query.trim().length === 0
  const isShortQuery = query.trim().length > 0 && query.trim().length < 3

  return (
    <main className="home-grid mx-auto w-full max-w-6xl px-5 pb-10 pt-8 md:px-10">
      <header className="area-header mb-2 flex items-start justify-between gap-3 md:mb-0">
        <div className="flex items-center gap-3">
          <Logo size={44} className="shrink-0" />
          <div>
            <h1 className="text-3xl font-bold text-mist-100">Nomi</h1>
            <p className="mt-1 text-base font-medium text-mist-100">{t(getGreetingKey())}</p>
            <p className="text-xs text-mist-300">{t('app.tagline')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <div className="area-search relative">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-mist-300">
          <LocateFixed
            size={14}
            className={locationStatus === 'ready' ? 'text-brand-400' : 'text-mist-300'}
            aria-hidden="true"
          />
          {t(LOCATION_STATUS_KEY[locationStatus])}
        </p>

        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-3">
          <label htmlFor="destination" className="sr-only">
            {t('search.placeholder')}
          </label>
          <div className="flex min-h-[56px] basis-full flex-1 items-center gap-3 rounded-2xl border border-ink-600 bg-ink-800 px-4 focus-within:border-brand-400">
            <button type="submit" aria-label={t('search.ariaSearch')} className="shrink-0 text-mist-300">
              {loading ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Search size={20} aria-hidden="true" />}
            </button>
            <input
              id="destination"
              type="search"
              enterKeyHint="search"
              placeholder={t('search.placeholder')}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setShowSuggestions(true)
                if (destination) setDestination(null)
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={(e) => {
                if (!e.currentTarget.closest('.area-search')?.contains(e.relatedTarget)) setShowSuggestions(false)
              }}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-base text-mist-100 placeholder:text-mist-300 outline-none"
            />
          </div>
          <button
            type="button"
            onClick={voice.supported ? voice.toggle : undefined}
            disabled={!voice.supported}
            aria-pressed={voice.listening}
            aria-label={t(voice.supported ? (voice.listening ? 'voice.stop' : 'voice.cta') : 'voice.unsupported')}
            className={
              voice.supported
                ? 'voice-cta-highlight flex min-h-14 flex-1 items-center justify-center gap-3 rounded-2xl border-2 border-brand-400 bg-brand-500/15 px-4 py-3 font-bold text-brand-400 shadow-lg shadow-brand-500/20 ring-2 ring-brand-400/20 ring-offset-2 ring-offset-ink-950 transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400'
                : 'flex min-h-14 flex-1 items-center justify-center gap-3 rounded-2xl border-2 border-ink-600 bg-ink-800 px-4 py-3 font-bold text-mist-300 opacity-70'
            }
          >
            <Mic size={22} className={voice.listening ? 'animate-pulse text-brand-500' : ''} aria-hidden="true" />
            <span>{t(voice.listening ? 'voice.stop' : 'voice.cta')}</span>
          </button>
          <button
            type="button"
            onClick={handleViewJourney}
            aria-label={t('search.ariaJourney')}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-md shadow-brand-500/25 transition-transform duration-150 active:scale-95"
          >
            <Compass size={22} aria-hidden="true" />
          </button>
        </form>

        <p className="mt-3 text-sm leading-relaxed text-mist-300">{t('voice.hint')}</p>

        {!voice.supported && (
          <p role="status" className="mt-2 text-sm text-mist-300">
            {t('voice.unsupported')}
          </p>
        )}
        {voice.supported && (voice.listening || voice.error) && (
          <p role="status" className="mt-2 text-sm text-mist-300">
            {t(voice.error ?? 'voice.listening')}
          </p>
        )}

        {showSuggestions && (
          <div className="absolute inset-x-0 top-[calc(100%+8px)] z-10 max-h-80 overflow-y-auto rounded-2xl border border-ink-700 bg-ink-800 py-2 shadow-xl">
            {isEmptyQuery && (
              <>
                <p className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-mist-300">
                  {t('search.nearbyAreas')}
                </p>
                {nearbyPlacesLoading && <p className="px-4 py-3 text-sm text-mist-300">{t('search.findingNearby')}</p>}
                {!nearbyPlacesLoading && nearbyPlacesError && (
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <p className="text-sm text-mist-300">{t('search.nearbyError')}</p>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={retryNearbyPlaces}
                      className="shrink-0 text-sm font-semibold text-brand-400"
                    >
                      {t('common.retry')}
                    </button>
                  </div>
                )}
                {!nearbyPlacesLoading && !nearbyPlacesError && nearbyPlaces.length === 0 && (
                  <p className="px-4 py-3 text-sm text-mist-300">{t('search.noNearby')}</p>
                )}
                <ul>
                  {nearbyPlaces.map((place) => (
                    <li key={place.id}>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handlePick(place)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-ink-700/60"
                      >
                        <MapPin size={18} className="shrink-0 text-mist-300" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm text-mist-100">{place.label}</span>
                          <span className="block text-xs text-mist-300">
                            {t('search.away', { distance: formatDistance(place.distance, lang) })}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {isShortQuery && <p className="px-4 py-3 text-sm text-mist-300">{t('search.keepTyping')}</p>}

            {!isEmptyQuery && !isShortQuery && (
              <ul>
                {searchError && <li className="px-4 py-3 text-sm text-mist-300" role="alert">{t('search.error')} <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={retrySearch} className="text-brand-400">{t('common.retry')}</button></li>}
                {loading && <li className="px-4 py-3 text-sm text-mist-300">{t('search.searching')}</li>}
                {!loading && !searchError && results.length === 0 && (
                  <li className="px-4 py-3 text-sm text-mist-300">{t('search.noResults')}</li>
                )}
                {results.map((place) => (
                  <li key={place.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handlePick(place)}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-ink-700/60"
                    >
                      <MapPin size={18} className="mt-0.5 shrink-0 text-mist-300" aria-hidden="true" />
                      <span className="text-sm text-mist-100">{place.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <section className="area-modes">
        <h2 className="mb-3 text-sm font-medium text-mist-300">{t('modes.heading')}</h2>
        <div className="flex flex-wrap gap-3" role="group" aria-label={t('modes.heading')}>
          {MODES.map(({ id, labelKey, Icon, gradient, shadow }) => {
            const nearest = nearbyTransit[id]?.[0]
            const unavailable = !nearbyTransitLoading && !!nearbyTransitError
            const muted = false
            return (
              <button
                key={id}
                type="button"
                onClick={() => handlePickMode(id, nearest)}
                className={`flex flex-col items-start gap-1 rounded-2xl px-5 py-3 text-left transition-transform duration-150 active:scale-[0.98] ${
                  muted ? 'bg-ink-800 text-mist-300' : `bg-gradient-to-br ${gradient} text-white shadow-md ${shadow}`
                }`}
              >
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <Icon size={18} aria-hidden="true" />
                  {t(labelKey)}
                </span>
                <span className={`text-xs ${muted ? 'text-mist-300' : 'text-white/80'}`}>
                  {nearbyTransitLoading
                    ? t('mode.maps')
                    : unavailable
                      ? t('mode.maps')
                      : nearest
                        ? t('search.away', { distance: formatDistance(nearest.distance, lang) })
                        : t('mode.maps')}
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-mist-300">{t('modes.demoNote')}</p>
        {nearbyTransitError && <p className="mt-2 text-xs text-mist-300" role="status">{t('modes.lookupError')} <button type="button" onClick={retryNearbyTransit} className="font-semibold text-brand-400">{t('common.retry')}</button></p>}
        {!nearbyTransitLoading && !nearbyTransitError && <p className="mt-2 text-xs text-mist-300">{t('modes.source')}</p>}
      </section>

      <section className="area-map" aria-labelledby="map-heading">
        <div className="map-sticky">
        <h2 id="map-heading" className="mb-3 text-base font-semibold text-mist-200">
          {destination ? t('map.routePreviewTo', { place: destination.label.split(',')[0] }) : t('map.yourArea')}
        </h2>
        <div className="overflow-hidden rounded-2xl border border-ink-700 md:h-[calc(100vh-8rem)]">
          <LiveMap you={you} home={homeLocation} destination={destination} heightClassName="h-72 md:h-full" />
        </div>
        {destination && (
          <div className="mt-3 flex gap-3">
            <a
              href={buildDirectionsUrl(destination)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-sm font-semibold text-white shadow-md shadow-brand-500/25 transition-transform duration-150 active:scale-[0.98]"
            >
              <RouteIcon size={18} aria-hidden="true" />
              {t('tracking.getDirections')}
            </a>
            <a
              href={buildStreetViewUrl(destination)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-ink-700 bg-ink-800 text-sm font-semibold text-mist-100 shadow-sm transition-transform duration-150 active:scale-[0.98]"
            >
              <Camera size={18} aria-hidden="true" />
              {t('tracking.streetView')}
            </a>
          </div>
        )}
        </div>
      </section>

      <section className="area-explore" aria-labelledby="explore-heading">
        <h2 id="explore-heading" className="mb-3 text-base font-semibold text-mist-200">
          {t('explore.heading')}
        </h2>
        <div className={nearbyExpanded ? 'flex flex-wrap gap-3' : 'flex gap-3 overflow-x-auto pb-1'}>
          {nearbyPlacesLoading && <p className="shrink-0 text-sm text-mist-300">{t('search.findingNearby')}</p>}
          {!nearbyPlacesLoading && nearbyPlacesError && (
            <div className="flex shrink-0 items-center gap-3">
              <p className="text-sm text-mist-300">{t('search.nearbyError')}</p>
              <button type="button" onClick={retryNearbyPlaces} className="text-sm font-semibold text-brand-400">
                {t('common.retry')}
              </button>
            </div>
          )}
          {!nearbyPlacesLoading && !nearbyPlacesError && nearbyPlaces.length === 0 && (
            <p className="shrink-0 text-sm text-mist-300">{t('search.noNearby')}</p>
          )}
          {(nearbyExpanded ? nearbyPlaces : nearbyPlaces.slice(0, NEARBY_PREVIEW_COUNT)).map((place) => {
            const Icon = categoryIcon(place.category)
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => handlePick(place)}
                className="flex w-36 shrink-0 flex-col items-start gap-2 rounded-2xl border border-ink-700 bg-ink-800 p-3 text-left shadow-sm transition-transform duration-150 active:scale-[0.98]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/10 text-brand-500">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="line-clamp-2 text-sm font-medium text-mist-100">{place.label}</span>
                <span className="text-xs text-mist-300">
                  {t('search.away', { distance: formatDistance(place.distance, lang) })}
                </span>
              </button>
            )
          })}
        </div>
        {!nearbyPlacesLoading && !nearbyPlacesError && nearbyPlaces.length > NEARBY_PREVIEW_COUNT && (
          <button
            type="button"
            onClick={() => setNearbyExpanded((v) => !v)}
            className="mt-3 text-sm font-semibold text-brand-400"
          >
            {nearbyExpanded ? t('explore.showLess') : t('explore.showMore')}
          </button>
        )}
      </section>

      <section aria-labelledby="saved-trips-heading" className="area-trips">
        <h2 id="saved-trips-heading" className="mb-3 text-base font-semibold text-mist-200">
          {t('trips.heading')}
        </h2>
        <ul className="flex flex-col gap-3">
          {savedTrips.map((trip) => {
            const { Icon, className } = TRIP_ICONS[trip.id] ?? TRIP_ICONS['home-work']
            return (
              <li key={trip.id}>
                <button
                  type="button"
                  onClick={() => navigate('/journey/route-fast')}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-2xl border border-ink-700 bg-ink-800 px-4 py-3 text-left shadow-sm transition-transform duration-150 active:scale-[0.98]"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${className}`}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-mist-100">{t(trip.labelKey)}</span>
                    <span className="block text-sm text-mist-300">{t(trip.subKey)}</span>
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-mist-300" aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <button
        type="button"
        onClick={() => navigate('/journey/route-safe')}
        className="area-cta mt-auto flex min-h-[64px] w-full items-center gap-3 rounded-2xl bg-gradient-to-br from-signal-600 to-teal-600 px-5 py-4 text-left shadow-lg shadow-signal-600/30 transition-transform duration-150 active:scale-[0.98]"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
          <ShieldCheck size={24} aria-hidden="true" />
        </span>
        <span>
          <span className="block text-lg font-semibold text-white">{t('safety.title')}</span>
          <span className="block text-sm text-white/80">{t('safety.subtitle')}</span>
        </span>
      </button>

      <section className="area-guide rounded-3xl border border-ink-700 bg-ink-900 p-5 md:p-7" aria-labelledby="home-guide">
        <h2 id="home-guide" className="text-2xl font-semibold text-mist-100">{t('guide.title')}</h2>
        <p className="mb-5 mt-2 text-sm text-mist-300">{t('guide.intro')}</p>
        <JourneyGuide />
        <details className="mt-5 rounded-2xl border border-ink-600 p-4 text-sm text-mist-300">
          <summary className="cursor-pointer font-semibold text-mist-100">{t('guide.permissions.title')}</summary>
          <p className="mt-3 leading-relaxed">{t('guide.permissions.body')}</p>
        </details>
        <p className="mt-4 text-sm leading-relaxed text-mist-300">{t('guide.demo')}</p>
      </section>

      <AiAssistantFab buildPayload={buildAiPayload} />
    </main>
  )
}
