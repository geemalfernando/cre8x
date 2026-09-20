import { HashRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import JourneyDetails from './pages/JourneyDetails'
import LiveTracking from './pages/LiveTracking'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/journey/:routeId" element={<JourneyDetails />} />
        <Route path="/tracking/:routeId" element={<LiveTracking />} />
      </Routes>
    </HashRouter>
  )
}
