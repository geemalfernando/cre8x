import { Mic, MapPin, Volume2 } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

export default function JourneyGuide() {
  const { t } = useLanguage()
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {[[Mic, 'voice'], [MapPin, 'place'], [Volume2, 'help']].map(([Icon, key], index) => (
        <article key={key} className="rounded-2xl border border-ink-600 bg-ink-800 p-5">
          <div className="mb-3 flex items-center justify-between text-brand-400">
            <Icon size={24} aria-hidden="true" />
            <span className="text-xs font-semibold text-mist-300">0{index + 1}</span>
          </div>
          <h3 className="font-semibold text-mist-100">{t(`guide.${key}.title`)}</h3>
          <p className="mt-2 text-sm leading-relaxed text-mist-300">{t(`guide.${key}.body`)}</p>
        </article>
      ))}
    </div>
  )
}
