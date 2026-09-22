import { useState } from 'react'

// Calls our own same-origin dev-server proxy (see vite.config.js) — the
// Gemini key never reaches the browser. `send` with no `question` starts
// the conversation from page context; a subsequent `send` with a
// `question` is a rider follow-up, replied to in light of prior turns.
export function useNomiAssistant() {
  const [messages, setMessages] = useState([]) // [{ role: 'user' | 'assistant', text }]
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const send = async (payload) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/nomi-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Assistant request failed')
      setMessages((prev) => [
        ...prev,
        ...(payload.question ? [{ role: 'user', text: payload.question }] : []),
        { role: 'assistant', text: data.text },
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { messages, loading, error, send }
}
