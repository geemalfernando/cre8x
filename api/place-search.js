export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const url = new URL(req.url, 'http://localhost')
  const query = url.searchParams.get('q')?.trim() ?? ''
  if (query.length < 3 || query.length > 200) return res.status(400).json({ error: 'Enter 3–200 characters.' })
  const params = new URLSearchParams({ q: query, limit: '6' })
  for (const [key, max] of [['lat', 90], ['lon', 180]]) {
    const raw = url.searchParams.get(key)
    const value = Number(raw)
    if (raw !== null && Number.isFinite(value) && Math.abs(value) <= max) params.set(key, String(value))
  }
  try {
    const response = await fetch(`https://photon.komoot.io/api/?${params}`, { signal: AbortSignal.timeout(10000) })
    if (!response.ok) throw new Error('Search unavailable')
    const data = await response.json()
    const results = data.features.map(({ properties: p, geometry }, index) => ({
      id: `${p.osm_type}-${p.osm_id}-${index}`,
      label: [...new Set([p.name, p.street, p.city, p.state, p.country].filter(Boolean))].join(', '),
      lng: geometry.coordinates[0], lat: geometry.coordinates[1],
    })).filter((place) => place.label && Number.isFinite(place.lat) && Number.isFinite(place.lng))
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
    return res.status(200).json({ results })
  } catch {
    return res.status(502).json({ error: 'Place search is temporarily unavailable.' })
  }
}
