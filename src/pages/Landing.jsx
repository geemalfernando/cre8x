import { ArrowRight, Mic } from 'lucide-react'
import Logo from '../components/Logo'
import JourneyGuide from '../components/JourneyGuide'
import LanguageToggle from '../components/LanguageToggle'
import { useLanguage } from '../i18n/LanguageContext'

export default function Landing({ onFinish }) {
  const { t } = useLanguage()
  return (
    <main className="min-h-screen bg-ink-950 px-5 py-8 text-mist-100 md:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3"><Logo size={40} /><span className="text-xl font-bold">Nomi</span></div>
          <LanguageToggle />
        </header>
        <section className="mx-auto max-w-3xl py-12 text-center md:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/50 bg-brand-500/15 px-4 py-2 text-sm font-semibold text-brand-400"><Mic size={18} aria-hidden="true" />{t('voice.cta')}</span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight md:text-6xl">{t('welcome.title')}</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-mist-300">{t('welcome.body')}</p>
          <button type="button" onClick={onFinish} className="mt-8 inline-flex min-h-14 items-center gap-3 rounded-2xl bg-gradient-to-r from-brand-500 to-violet-500 px-7 py-4 font-semibold text-white shadow-lg shadow-brand-500/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400">
            {t('welcome.start')}<ArrowRight size={20} aria-hidden="true" />
          </button>
          <p className="mt-4 text-sm text-mist-300">{t('welcome.choice')}</p>
        </section>
        <figure className="mb-14 overflow-hidden rounded-3xl border border-ink-700">
          <img src="/images/colombo-transit.png" width="1942" height="809" fetchPriority="high" alt={t('landing.heroAlt')} className="aspect-[16/8] w-full object-cover" />
          <figcaption className="bg-ink-800 px-5 py-3 text-xs text-mist-300">{t('landing.concept')}</figcaption>
        </figure>
        <section className="mb-14 grid items-center gap-8 md:grid-cols-2" aria-labelledby="voice-story">
          <img src="/images/voice-journey.png" width="1536" height="1024" loading="lazy" alt={t('landing.voiceAlt')} className="aspect-[4/3] w-full rounded-3xl object-cover" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">{t('voice.cta')}</p>
            <h2 id="voice-story" className="mt-3 text-3xl font-bold">{t('landing.voiceTitle')}</h2>
            <p className="mt-4 leading-relaxed text-mist-300">{t('landing.voiceBody')}</p>
            <p className="mt-4 rounded-2xl border border-brand-400/30 bg-brand-500/10 p-4 text-sm leading-relaxed text-mist-100">{t('landing.example')}</p>
            <button type="button" onClick={onFinish} className="mt-5 inline-flex min-h-12 items-center gap-2 font-semibold text-brand-400">{t('welcome.start')}<ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </section>
        <section className="mb-14 rounded-3xl border border-ink-700 bg-ink-800 p-6 md:p-9" aria-labelledby="landing-explore">
          <h2 id="landing-explore" className="text-2xl font-bold">{t('landing.exploreTitle')}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-mist-300">{t('landing.exploreBody')}</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div><h3 className="font-semibold">{t('landing.languageTitle')}</h3><p className="mt-2 text-sm leading-relaxed text-mist-300">{t('landing.languageBody')}</p></div>
            <div><h3 className="font-semibold">{t('landing.controlTitle')}</h3><p className="mt-2 text-sm leading-relaxed text-mist-300">{t('landing.controlBody')}</p></div>
          </div>
        </section>
        <section aria-labelledby="welcome-guide">
          <h2 id="welcome-guide" className="mb-5 text-2xl font-semibold">{t('guide.title')}</h2>
          <JourneyGuide />
        </section>
        <p className="mt-6 rounded-2xl border border-ink-700 p-5 text-sm leading-relaxed text-mist-300">{t('guide.demo')}</p>
      </div>
    </main>
  )
}
