import { useEffect, useState } from 'react'

export function useNearbyTransit(center) {
  // About 11 m precision avoids restarting a lookup for GPS jitter.
  const lat = center?.lat?.toFixed(4)
  const lng = center?.lng?.toFixed(4)
  const [attempt, setAttempt] = useState(0)
  const key = `${lat},${lng},${attempt}`
  const [state, setState] = useState({key:null,data:{},error:null})
  useEffect(() => {
    if (lat == null || lng == null) return
    const controller = new AbortController()
    fetch(`/api/nearby-transit?${new URLSearchParams({lat,lng})}`, {signal:controller.signal})
      .then(async (response) => {
        if (!response.ok) throw new Error('Nearby transport unavailable')
        return response.json()
      })
      .then(({data}) => { if (!controller.signal.aborted) setState({key,data,error:null}) })
      .catch((error) => { if (!controller.signal.aborted) setState({key,data:{},error}) })
    return () => controller.abort()
  }, [key,lat,lng])
  const current = state.key === key
  return {
    data:current ? state.data : {}, loading:lat != null && !current, error:current ? state.error : null,
    retry:() => setAttempt((n) => n+1),
    fallbackLabelKeys:{bus:'transit.busStop',train:'transit.trainStation',air:'transit.airport',road:'transit.parking'},
  }
}
