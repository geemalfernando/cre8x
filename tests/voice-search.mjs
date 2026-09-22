// Run with PLAYWRIGHT_MODULE pointing to an installed Playwright index.mjs.
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage()
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      constructor() { window.recognition = this }
      start() {}
      abort() { this.onend?.() }
    }
    window.speechSynthesis.speak = (value) => { window.spoken = value.text }
    window.speechSynthesis.cancel = () => {}
  })
  await page.route('**/api/place-search?**', async (route) => {
    const q = new URL(route.request().url()).searchParams.get('q')
    if (q === 'Broken') return route.fulfill({status:502,json:{error:'unavailable'}})
    await route.fulfill({ json: { results: [{ id:q, label:q + ', Sri Lanka',lat:6.93,lng:79.85 }] } })
  })
  await page.route('**/api/nomi-assistant', (route) => route.fulfill({ json:{text:'Welcome rider.'} }))
  await page.goto('http://127.0.0.1:5180')
  await page.getByRole('button', {name:'Explore with Nomi'}).first().click()
  const input = page.locator('#destination')
  await input.fill('Colombo')
  await input.press('Enter')
  await page.getByRole('button', {name:'Colombo, Sri Lanka',exact:true}).waitFor()
  assert(!page.url().includes('journey'))
  await input.fill('Broken')
  await page.getByRole('alert').filter({hasText:'Could not search places'}).waitFor()
  await page.getByRole('button',{name:'Use your voice',exact:true}).click()
  await page.getByRole('status').filter({hasText:'Listening'}).waitFor()
  await page.evaluate(() => { window.recognition.onresult({results:[[{transcript:'Kandy'}]]}); window.recognition.onend() })
  assert.equal(await input.inputValue(),'Kandy')
  await page.getByRole('button',{name:'Kandy, Sri Lanka',exact:true}).waitFor()
  await page.getByRole('button',{name:'Use your voice',exact:true}).click()
  await page.evaluate(() => { window.recognition.onerror({error:'not-allowed'}); window.recognition.onend() })
  await page.getByRole('status').filter({hasText:'Microphone access was denied'}).waitFor()
  await page.locator('button[aria-expanded]').last().click()
  await page.getByText('Welcome rider.',{exact:true}).waitFor()
  await page.getByRole('button',{name:'Dictate a question'}).click()
  await page.evaluate(() => { window.recognition.onresult({results:[[{transcript:'Where do I go?'}]]}); window.recognition.onend() })
  await page.waitForFunction(() => document.getElementById('ai-follow-up').value === 'Where do I go?')
  assert.equal(await page.locator('#ai-follow-up').inputValue(),'Where do I go?')
  await page.getByRole('button',{name:'Read latest reply aloud'}).click()
  assert.equal(await page.evaluate(() => window.spoken),'Welcome rider.')
  await page.getByRole('button',{name:'Close',exact:true}).click()
  await page.evaluate(() => { delete window.SpeechRecognition; window.webkitSpeechRecognition = undefined })
  await page.getByRole('button',{name:'Use your voice',exact:true}).click()
  await page.getByRole('status').filter({hasText:'Voice input is unavailable'}).waitFor()
  console.log('PASS: search submission, results, errors, voice transcription, denied/unsupported microphone, assistant dictation and playback')
} finally { await browser.close() }
