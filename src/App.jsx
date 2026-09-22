import { useState } from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import JourneyDetails from './pages/JourneyDetails'
import LiveTracking from './pages/LiveTracking'
import { ThemeProvider } from './context/ThemeContext'
import { LanguageProvider } from './i18n/LanguageContext'
import SplashScreen from './components/SplashScreen'

export default function App() {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <ThemeProvider>
      <LanguageProvider>
        {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
        <div inert={showSplash}>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/journey/:routeId" element={<JourneyDetails />} />
            <Route path="/tracking/:routeId" element={<LiveTracking />} />
          </Routes>
        </HashRouter>
        </div>
      </LanguageProvider>
    </ThemeProvider>
  )
}
