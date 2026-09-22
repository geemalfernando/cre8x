import { useEffect, useState } from 'react'

export function usePlaceSearch(query, { minLength = 3, debounceMs = 450, near } = {}) {
  const trimmed = query.trim()
  const lat = near?.lat
  const lng = near?.lng
  const [attempt, setAttempt] = useState(0)
  const key = JSON.stringify([trimmed, lat, lng, attempt])
  const [state, setState] = useState({ key: null, results: [], loading: false, error: null })

  useEffect(() => {
    if (trimmed.length < minLength) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: trimmed })
        if (lat != null && lng != null) { params.set('lat', lat); params.set('lon', lng) }
        const response = await fetch(`/api/place-search?${params}`, { signal: controller.signal })
        if (!response.ok) throw new Error('Search failed')
        const data = await response.json()
        if (!controller.signal.aborted) setState({ key, results: data.results, loading: false, error: null })
      } catch (error) {
        if (!controller.signal.aborted) setState({ key, results: [], loading: false, error })
      }
    }, debounceMs)
    return () => { clearTimeout(timer); controller.abort() }
  }, [key, trimmed, minLength, debounceMs, lat, lng])

  const current = trimmed.length < minLength ? { results: [], loading: false, error: null }
    : state.key === key ? state : { results: [], loading: true, error: null }
  return { ...current, retry: () => setAttempt((value) => value + 1) }
}
