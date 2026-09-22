import { useEffect, useRef, useState } from 'react'

// Mobile browsers only expose SpeechRecognition (and reliably grant mic
// access) on a secure origin (https, or localhost). Serving the dev app
// over a plain http://<lan-ip> address to test on a phone silently breaks
// voice input — this is the most common real-world cause of "voice
// doesn't work on mobile", so it gets its own clear message.
function getVoicesAsync() {
  return new Promise((resolve) => {
    const existing = window.speechSynthesis.getVoices()
    if (existing.length) {
      resolve(existing)
      return
    }
    const handle = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handle)
      resolve(window.speechSynthesis.getVoices())
    }
    window.speechSynthesis.addEventListener('voiceschanged', handle)
    // Some mobile browsers never fire voiceschanged — don't hang forever.
    setTimeout(() => {
      window.speechSynthesis.removeEventListener('voiceschanged', handle)
      resolve(window.speechSynthesis.getVoices())
    }, 500)
  })
}

// iOS never implements SpeechRecognition in any browser — Safari, Chrome,
// Firefox for iOS all run on WebKit, and Apple has not shipped this API
// there. Checking this upfront (instead of only on tap) means the UI can
// be honest about it before inviting a tap that can never do anything.
export function isVoiceInputSupported() {
  return (
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    !!(window.SpeechRecognition ?? window.webkitSpeechRecognition)
  )
}

export function useVoice(lang, onTranscript) {
  const recognition = useRef(null)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState(null)
  const [speaking, setSpeaking] = useState(false)
  const supported = isVoiceInputSupported()
  const locale = lang === 'si' ? 'si-LK' : 'en-US'

  const stop = () => {
    if (recognition.current) {
      recognition.current.onend = null
      recognition.current.onresult = null
      recognition.current.onerror = null
      recognition.current.abort()
      recognition.current = null
    }
    window.speechSynthesis?.cancel()
    setListening(false)
    setSpeaking(false)
  }

  useEffect(() => () => {
    if (recognition.current) {
      recognition.current.onend = null
      recognition.current.onresult = null
      recognition.current.onerror = null
      recognition.current.abort()
      recognition.current = null
    }
    window.speechSynthesis?.cancel()
  }, [lang])

  const toggle = () => {
    if (recognition.current) { stop(); return }
    setError(null)
    if (!window.isSecureContext) { setError('voice.insecureContext'); return }
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Recognition) { setError('voice.unsupported'); return }
    window.speechSynthesis?.cancel()
    setSpeaking(false)
    const session = new Recognition()
    recognition.current = session
    session.lang = locale
    session.interimResults = false
    session.continuous = false
    session.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript?.trim()
      if (text) onTranscript(text)
    }
    session.onerror = (event) => {
      if (event.error !== 'aborted') setError(
        ['not-allowed', 'service-not-allowed'].includes(event.error) ? 'voice.denied'
          : event.error === 'no-speech' ? 'voice.noSpeech' : 'voice.failed',
      )
    }
    session.onend = () => { recognition.current = null; setListening(false) }
    try { session.start(); setListening(true) }
    catch { recognition.current = null; setListening(false); setError('voice.failed') }
  }

  const speak = async (text) => {
    stop()
    setError(null)
    if (!window.speechSynthesis) { setError('voice.noPlayback'); return }
    const voices = await getVoicesAsync()
    const voice = voices.find((item) => item.lang.startsWith(lang))
    if (lang === 'si' && voices.length && !voice) { setError('voice.noPlayback'); return }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = locale
    if (voice) utterance.voice = voice
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = (event) => {
      setSpeaking(false)
      if (!['interrupted', 'canceled'].includes(event.error)) setError('voice.noPlayback')
    }
    setSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  return { listening, error, toggle, speak, speaking, stop, supported }
}
