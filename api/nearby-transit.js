const ENDPOINTS = ['https://overpass.private.coffee/api/interpreter', 'https://overpass-api.de/api/interpreter']

export function buildTransitQuery(lat, lng) {
  const around = (radius) => `(around:${radius},${lat},${lng})`
  return `[out:json][timeout:8];
    (nwr["highway"="bus_stop"]${around(2500)};nwr["amenity"="bus_station"]${around(2500)};);out center;
    nwr["railway"~"^(station|halt)$"]${around(6000)};out center;
    nwr["aeroway"~"^(aerodrome|helipad)$"]${around(35000)};out center;
    nwr["amenity"="parking"]["access"!="private"]${around(2000)};out center;`
}

function distance(a, b) {
  const rad = (n) => n * Math.PI / 180
  const h = Math.sin(rad(b.lat-a.lat)/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lng-a.lng)/2)**2
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function groupTransit(elements, center) {
  const data = { bus: [], train: [], air: [], road: [] }
  const seen = new Set()
  for (const el of elements) {
    const lat = el.lat ?? el.center?.lat
    const lng = el.lon ?? el.center?.lon
    const id = `${el.type}-${el.id}`
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || seen.has(id)) continue
    seen.add(id)
    const tags = el.tags ?? {}
    const mode = tags.highway === 'bus_stop' || tags.amenity === 'bus_station' ? 'bus'
      : ['station','halt'].includes(tags.railway) ? 'train'
        : ['aerodrome','helipad'].includes(tags.aeroway) ? 'air'
          : tags.amenity === 'parking' ? 'road' : null
    if (mode) data[mode].push({ id, lat, lng, name: tags.name ?? tags['name:en'] ?? null, distance: distance(center, {lat,lng}) })
  }
  for (const mode of Object.keys(data)) data[mode] = data[mode].sort((a,b) => a.distance-b.distance).slice(0,6)
  return data
}

export default async function handler(req, res) {
  if (req.method !== 'GET') { res.setHeader('Allow','GET'); return res.status(405).json({error:'Method not allowed'}) }
  const params = new URL(req.url, 'http://localhost').searchParams
  const lat = Number(params.get('lat')), lng = Number(params.get('lng'))
  if (!params.get('lat') || !params.get('lng') || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180) return res.status(400).json({error:'Invalid location'})
  const query = buildTransitQuery(lat,lng)
  for (const endpoint of ENDPOINTS) {
    try {
      const response = await fetch(endpoint, { method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded', 'User-Agent':'NomiJourneyCompanion/1.0 (+https://cre8x-two.vercel.app)'}, body:new URLSearchParams({data:query}), signal:AbortSignal.timeout(11000) })
      if (!response.ok) throw new Error('Provider unavailable')
      const json = await response.json()
      if (json.remark || !Array.isArray(json.elements)) throw new Error('Incomplete provider response')
      res.setHeader('Cache-Control','public, s-maxage=600, stale-while-revalidate=1800')
      return res.status(200).json({data:groupTransit(json.elements,{lat,lng})})
    } catch { /* Try the independent backup before returning an error. */ }
  }
  return res.status(502).json({error:'Nearby transport is temporarily unavailable'})
}
