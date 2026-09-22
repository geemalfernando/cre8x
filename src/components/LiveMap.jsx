import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet'
import { divIcon, latLngBounds } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useLanguage } from '../i18n/LanguageContext'

const youIcon = divIcon({
  className: '',
  html: '<span class="pulse-dot block h-4 w-4 rounded-full border-2 border-white bg-brand-500 shadow-[0_0_0_4px_rgba(77,125,255,0.35)]"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

const homeIcon = divIcon({
  className: '',
  html: `<span class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-mist-100 text-ink-950 shadow-lg">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5 12 3l9 6.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>
  </span>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

const destinationIcon = divIcon({
  className: '',
  html: '<span class="block h-4 w-4 rounded-full border-2 border-white bg-signal-500"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

// Keeps the map centered as "you" updates without remounting it.
function Recenter({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) map.panTo([position.lat, position.lng])
  }, [position, map])
  return null
}

// When a destination is picked, zoom out so both it and "you" are visible —
// otherwise a far-away destination just draws a line straight off-screen.
function FitToDestination({ you, destination }) {
  const map = useMap()
  useEffect(() => {
    if (!destination) return
    const bounds = latLngBounds([
      [you.lat, you.lng],
      [destination.lat, destination.lng],
    ])
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 })
  }, [you, destination, map])
  return null
}

// Leaflet measures its container once on mount; a later CSS-driven resize
// (e.g. the mobile <-> desktop layout switch) needs an explicit nudge.
function ResizeAware() {
  const map = useMap()
  useEffect(() => {
    const onResize = () => map.invalidateSize()
    window.addEventListener('resize', onResize)
    const initial = setTimeout(onResize, 200)
    return () => {
      window.removeEventListener('resize', onResize)
      clearTimeout(initial)
    }
  }, [map])
  return null
}

/**
 * `you` — the current position to track (live GPS, already resolved by the
 * caller via useLiveLocation, with its own fallback baked in).
 * `home` — optional fixed reference point (e.g. saved address), shown with a house pin.
 * `destination` — optional; adds a pin + a straight-line preview from "you".
 */
export default function LiveMap({ you, home, destination, heightClassName = 'h-72' }) {
  const { t } = useLanguage()
  if (!you) return null

  return (
    <MapContainer
      center={[you.lat, you.lng]}
      zoom={14}
      scrollWheelZoom={false}
      className={`w-full ${heightClassName}`}
      aria-label={t('map.ariaLabel')}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {destination && (
        <Polyline
          positions={[
            [you.lat, you.lng],
            [destination.lat, destination.lng],
          ]}
          pathOptions={{ color: '#4d7dff', weight: 4, dashArray: '1 10' }}
        />
      )}
      {home && <Marker position={[home.lat, home.lng]} icon={homeIcon} />}
      <Marker position={[you.lat, you.lng]} icon={youIcon} />
      {destination && <Marker position={[destination.lat, destination.lng]} icon={destinationIcon} />}
      {destination ? <FitToDestination you={you} destination={destination} /> : <Recenter position={you} />}
      <ResizeAware />
    </MapContainer>
  )
}
