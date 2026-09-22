import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const browser=await chromium.launch({headless:true})
try {
 const page=await browser.newPage()
 await page.addInitScript(()=>{window.open=(url)=>{window.openedUrl=url}})
 let fail=false
 await page.route('**/api/nearby-transit?**',route=>fail?route.fulfill({status:502,json:{error:'offline'}}):route.fulfill({json:{data:Object.fromEntries(['bus','train','air','road'].map(mode=>[mode,[{name:mode+' location',lat:6.91,lng:79.86,distance:120}]]))}}))
 await page.goto('http://127.0.0.1:5180')
 await page.getByRole('button',{name:'Explore with Nomi'}).first().click()
 const group=page.getByRole('group',{name:'Search across every way to travel'})
 for(const [label,mode] of [['Bus','bus'],['Train','train'],['Air-Pod','air'],['Smart Road','road']]) {
  await group.getByRole('button',{name:new RegExp(label)}).click()
  await page.waitForFunction(mode=>document.querySelector('#destination').value===mode+' location',mode)
 }
 fail=true
 await page.reload()
 await page.getByRole('button',{name:'Explore with Nomi'}).first().click()
 await page.getByRole('status').filter({hasText:'Nearby lookup is unavailable'}).waitFor()
 for(const [label,term] of [['Bus','bus stops'],['Train','train stations'],['Air-Pod','airports'],['Smart Road','parking']]) {
  await group.getByRole('button',{name:new RegExp(label)}).click()
  assert((await page.evaluate(()=>new URL(window.openedUrl).searchParams.get('query'))).startsWith(term))
 }
 console.log('PASS: all four modes select destinations and offer Maps searches on provider failure')
} finally {await browser.close()}
