// Shared by useNearbyTransit and useNearbyPlaces — both query the same
// free Overpass API and hit the same failure modes (it's a shared public
// instance that occasionally rate-limits or times out under load).
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'
const RETRY_DELAY_MS = 1200

async function requestOnce(query) {
  const res = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
  })
  if (!res.ok) throw new Error(`Overpass request failed (${res.status})`)
  return res.json()
}

// One retry after a short pause — enough to ride out a transient timeout
// or momentary rate limit without hammering a shared public service.
export async function fetchOverpass(query) {
  try {
    return await requestOnce(query)
  } catch {
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
    return requestOnce(query)
  }
}
