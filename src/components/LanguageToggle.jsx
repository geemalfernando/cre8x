import { useLanguage } from '../i18n/LanguageContext'

export default function LanguageToggle() {
  const { lang, toggleLang, t } = useLanguage()

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={t('lang.toggleAria')}
      className="flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-full border border-ink-700 bg-ink-800 px-3 text-sm font-semibold text-mist-200 transition-transform duration-150 active:scale-95"
    >
      {lang === 'en' ? 'සිං' : 'EN'}
    </button>
  )
}
