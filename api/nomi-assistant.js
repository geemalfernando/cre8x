import { buildPrompt, GEMINI_MODEL } from '../server/nomi.js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return res.status(503).json({ error: 'Assistant is not configured.' })

  let prompt
  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new Error('Invalid payload')
    }
    prompt = buildPrompt(payload)
  } catch {
    return res.status(400).json({ error: 'Invalid request.' })
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(25000),
      },
    )
    if (!response.ok) throw new Error('Provider request failed')
    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text).join('') ?? ''
    return res.status(200).json({ text })
  } catch {
    return res.status(502).json({ error: 'Assistant is temporarily unavailable. Please try again.' })
  }
}
