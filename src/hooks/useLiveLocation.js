import { useEffect, useState } from 'react'

// Shared live-GPS watcher. Multiple components (search bias, the map)
// all want "where is the user right now" — this keeps it to one watch
// instead of each component polling the device separately.
export function useLiveLocation() {
  const [location, setLocation] = useState(null)
  const [status, setStatus] = useState('locating') // locating | ready | denied | unsupported

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('unsupported')
      return undefined
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setStatus('ready')
      },
      () => {
        setLocation(null)
        setStatus('denied')
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 8000 },
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  return { location, status }
}
