import { useEffect, useState } from 'react'
import { fetchOverpass } from './overpass'

const RADIUS_M = 1500
const LIMIT = 18

function haversineMeters(a, b) {
  const R = 6371000
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// Named, walkable points of interest around a location — powers the
// "Nearby" quick-pick list shown before the rider types anything.
// `error` is distinct from "found nothing": a failed lookup shouldn't be
// shown to the rider as "no places found nearby".
export function useNearbyPlaces(center) {
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!center) return undefined
    let cancelled = false
    setLoading(true)
    setError(null)

    const query = `[out:json][timeout:20];(
      node["name"]["amenity"](around:${RADIUS_M},${center.lat},${center.lng});
      node["name"]["shop"](around:${RADIUS_M},${center.lat},${center.lng});
      node["name"]["tourism"](around:${RADIUS_M},${center.lat},${center.lng});
    );out center 60;`

    fetchOverpass(query)
      .then((json) => {
        if (cancelled) return
        const seen = new Set()
        const items = []
        for (const el of json.elements ?? []) {
          const name = el.tags?.name
          const lat = el.lat ?? el.center?.lat
          const lng = el.lon ?? el.center?.lon
          if (!name || lat == null || lng == null || seen.has(name)) continue
          seen.add(name)
          items.push({
            id: el.id,
            label: name,
            category: el.tags?.amenity ?? el.tags?.shop ?? el.tags?.tourism ?? null,
            lat,
            lng,
            distance: haversineMeters(center, { lat, lng }),
          })
        }
        items.sort((a, b) => a.distance - b.distance)
        setPlaces(items.slice(0, LIMIT))
      })
      .catch((err) => {
        if (!cancelled) setError(err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [center?.lat, center?.lng, attempt])

  return { places, loading, error, retry: () => setAttempt((n) => n + 1) }
}
