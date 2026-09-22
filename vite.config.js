import nearbyTransitHandler from './api/nearby-transit.js'
import placeSearchHandler from './api/place-search.js'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

import { buildPrompt, GEMINI_MODEL } from './server/nomi.js'

// Keeps the Gemini key server-side: the browser calls this same-origin
// endpoint, never the Generative Language API directly with the raw key.
function geminiJourneyAssistantPlugin(apiKey) {
  async function handler(req, res) {
    if (req.method !== 'POST') {
      res.statusCode = 405
      res.end('Method not allowed')
      return
    }
    if (!apiKey) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ error: 'GEMINI_API_KEY is not set. Add it to .env.local.' }))
      return
    }

    let body = ''
    req.on('data', (chunk) => {
      body += chunk
    })
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}')
        const prompt = buildPrompt(payload)
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          },
        )
        const data = await geminiRes.json()
        if (!geminiRes.ok) throw new Error(data.error?.message ?? 'Gemini request failed')
        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? ''
        res.statusCode = 200
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ text }))
      } catch (err) {
        res.statusCode = 502
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ error: err.message }))
      }
    })
  }

  return {
    name: 'gemini-nomi-assistant',
    configureServer(server) {
      server.middlewares.use('/api/nomi-assistant', handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/nomi-assistant', handler)
    },
  }
}

function placeSearchPlugin() {
  const configure = (server) => {
    for (const [path, handler] of [['/api/place-search', placeSearchHandler], ['/api/nearby-transit', nearbyTransitHandler]]) {
      server.middlewares.use(path, (req, res) => {
    res.status = (code) => { res.statusCode = code; return res }
    res.json = (body) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)) }
    return handler(req, res)
      })
    }
  }
  return { name: 'place-search', configureServer: configure, configurePreviewServer: configure }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [placeSearchPlugin(), react(), tailwindcss(), geminiJourneyAssistantPlugin(env.GEMINI_API_KEY)],
  }
})
