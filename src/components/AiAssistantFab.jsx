import { useState } from 'react'
import { X, Send, Mic, Volume2, Square } from 'lucide-react'
import Logo from './Logo'
import { useLanguage } from '../i18n/LanguageContext'
import { useVoice } from '../hooks/useVoice'
import { useNomiAssistant } from '../hooks/useNomiAssistant'

// Persistent bottom-right entry point to Nomi's AI assistant, present on
// every screen. `buildPayload` supplies whatever context this page has
// (journey steps, live tracking status, or just a picked destination);
// `bottomOffset` (px) lets a page clear its own fixed bottom bar, if any.
export default function AiAssistantFab({ buildPayload, bottomOffset = 20 }) {
  const { t, lang } = useLanguage()
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const { messages, loading, error, send } = useNomiAssistant()

  const voice = useVoice(lang, setQuestion)

  const handleToggle = () => {
    if (open) {
      voice.stop()
      setOpen(false)
      return
    }
    setOpen(true)
    if (messages.length === 0 && !loading) send(buildPayload())
  }

  const handleAsk = (e) => {
    e.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || loading) return
    send({ ...buildPayload(), question: trimmed, history: messages })
    setQuestion('')
  }

  const fabSize = 56
  const panelBottom = bottomOffset + fabSize + 12

  return (
    <>
      {open && (
        <div
          style={{ bottom: panelBottom, right: 20 }}
          className="fixed z-40 flex max-h-[60vh] w-[min(22rem,calc(100vw-2.5rem))] flex-col rounded-2xl border border-brand-400/30 bg-ink-800 p-4 shadow-2xl"
        >
          <div className="mb-2 flex shrink-0 items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-mist-100">
              <Logo size={22} />
              {t('journey.ai.title')}
            </div>
            <button
              type="button"
              onClick={() => { voice.stop(); setOpen(false) }}
              aria-label={t('common.close')}
              className="shrink-0 text-mist-300 transition-transform duration-150 active:scale-90"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto">
            {messages.map((m, i) => (
              <p
                key={i}
                className={
                  m.role === 'user'
                    ? 'ml-6 rounded-xl rounded-tr-sm bg-brand-500/15 px-3 py-2 text-sm text-mist-100'
                    : 'mr-6 text-sm text-mist-100'
                }
              >
                {m.text}
              </p>
            ))}
            {loading && <p className="text-sm text-mist-300">{t('journey.ai.thinking')}</p>}
            {!loading && error && <p className="text-sm text-danger-500">{t('journey.ai.error')}</p>}
          </div>

          {!voice.supported && (
            <p role="status" className="mt-2 text-sm text-mist-300">
              {t('voice.unsupported')}
            </p>
          )}
          {voice.supported && (voice.listening || voice.error) && (
            <p role="status" className="mt-2 text-sm text-mist-300">
              {t(voice.error ?? 'voice.listening')}
            </p>
          )}
          {messages.some((message) => message.role === 'assistant') && (
            <button type="button" onClick={() => voice.speaking ? voice.stop() : voice.speak(messages.filter((message) => message.role === 'assistant').at(-1).text)} className="mt-2 flex items-center gap-2 text-sm text-brand-400">
              {voice.speaking ? <Square size={16} /> : <Volume2 size={16} />}
              {t(voice.speaking ? 'voice.stop' : 'voice.read')}
            </button>
          )}
          <form onSubmit={handleAsk} className="mt-3 flex shrink-0 items-center gap-2">
              <label htmlFor="ai-follow-up" className="sr-only">
                {t('journey.ai.askPlaceholder')}
              </label>
              <input
                id="ai-follow-up"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t('journey.ai.askPlaceholder')}
                disabled={loading}
                className="min-w-0 flex-1 rounded-full border border-ink-600 bg-ink-900 px-3 py-2 text-sm text-mist-100 placeholder:text-mist-300 outline-none focus:border-brand-400"
              />
              <button
                type="button"
                onClick={voice.toggle}
                disabled={loading || !voice.supported}
                aria-pressed={voice.listening}
                aria-label={t(voice.supported ? (voice.listening ? 'voice.stop' : 'voice.ask') : 'voice.unsupported')}
                className="text-brand-400 disabled:opacity-40"
              >
                <Mic size={20} className={voice.listening ? 'animate-pulse' : ''} />
              </button>
              <button
                type="submit"
                disabled={loading || !question.trim()}
                aria-label={t('journey.ai.send')}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-white transition-transform duration-150 active:scale-90 disabled:opacity-40"
              >
                <Send size={16} aria-hidden="true" />
              </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={handleToggle}
        style={{ bottom: bottomOffset, right: 20, width: fabSize, height: fabSize }}
        aria-label={t('journey.ai.title')}
        aria-expanded={open}
        className="fixed z-40 flex items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 shadow-lg shadow-brand-500/40 transition-transform duration-150 active:scale-95"
      >
        {open ? <X size={24} className="text-white" aria-hidden="true" /> : <Logo size={32} />}
      </button>
    </>
  )
}
