import { useEffect, useState } from 'react'
import Logo from './Logo'
import { useLanguage } from '../i18n/LanguageContext'

export default function SplashScreen({ onFinish }) {
  const { t } = useLanguage()
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => setLeaving(true), reduced ? 400 : 2200)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(onFinish, 300)
    return () => clearTimeout(timer)
  }, [leaving, onFinish])
  return (
    <button type="button" onClick={() => setLeaving(true)} aria-label={t('welcome.skipIntro')}
      className={`fixed inset-0 z-50 flex w-full flex-col items-center justify-center gap-5 bg-[#0a0e17] transition-opacity duration-300 ${leaving ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
      <div className="splash-logo"><Logo size={96} /></div>
      <div className="text-center">
        <h1 className="splash-wordmark bg-gradient-to-r from-brand-400 to-violet-400 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent">Nomi</h1>
        <p className="splash-tagline mt-2 text-sm text-[#b7c6dd]">{t('app.tagline')}</p>
      </div>
    </button>
  )
}
