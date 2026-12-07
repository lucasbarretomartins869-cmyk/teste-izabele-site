/* Medições e testes de interação com Chrome headless. */
import { chromium } from 'playwright-core'

const BASE = process.env.BASE || 'http://127.0.0.1:51902'
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})

const collect = async (url: string, width: number, height: number) => {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.addInitScript(() => {
    ;(window as any).__perf = { lcp: 0, cls: 0 }
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) (window as any).__perf.lcp = entry.startTime
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as any[]) {
        if (!entry.hadRecentInput) (window as any).__perf.cls += entry.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })
  const bytes = { transfer: 0 }
  page.on('response', async (res: any) => {
    try {
      const len = Number(res.headers()['content-length'] || 0)
      bytes.transfer += len
    } catch {
      /* ignora */
    }
  })
  await page.goto(BASE + url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  const perf = await page.evaluate(() => (window as any).__perf)
  const html = await page.evaluate(() => ({
    title: document.title,
    desc: (document.querySelector('meta[name="description"]')?.getAttribute('content') || '').length,
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    h1: [...document.querySelectorAll('h1')].map((h) => h.textContent?.trim()),
    jsonld: document.querySelectorAll('script[type="application/ld+json"]').length,
    imgsNoAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
    wa: [...new Set([...document.querySelectorAll('a[href*="wa.me"]')].map((a) => {
      const u = new URL((a as HTMLAnchorElement).href)
      return decodeURIComponent(u.searchParams.get('text') || '')
    }))],
  }))
  await page.close()
  return { url, width, perf, bytes: bytes.transfer, ...html }
}

const results = []
for (const [url, w, h] of [
  ['/', 390, 844],
  ['/', 1440, 900],
  ['/limpeza-de-pele', 390, 844],
  ['/estetica-facial', 390, 844],
] as [string, number, number][]) {
  results.push(await collect(url, w, h))
}
console.log(JSON.stringify(results, null, 2))

// Interações
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.click('.menu-btn')
const menuOpen = await page.evaluate(() => ({
  open: document.querySelector('.menu')?.classList.contains('is-open'),
  expanded: document.querySelector('.menu-btn')?.getAttribute('aria-expanded'),
  bodyLocked: document.body.classList.contains('menu-open'),
}))
await page.keyboard.press('Escape')
const menuClosed = await page.evaluate(() => !document.querySelector('.menu')?.classList.contains('is-open'))

await page.fill('#nome', 'Ana')
const [popup] = await Promise.all([
  page.waitForEvent('popup', { timeout: 5000 }).catch(() => null),
  page.click('button[type="submit"]'),
])
const popupUrl = popup ? popup.url() : null
if (popup) await popup.close()

await page.click('[data-map-load]').catch(() => {})
const mapLoaded = await page.evaluate(() => !!document.querySelector('.map iframe'))

const reduced = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
await reduced.goto(BASE + '/', { waitUntil: 'networkidle' })
const reducedHero = await reduced.evaluate(() => ({
  mode: (document.querySelector('.hero') as HTMLElement).dataset.mode,
  height: (document.querySelector('.hero') as HTMLElement).offsetHeight,
  opacity: (document.querySelectorAll('.band')[1] as HTMLElement).style.opacity,
}))

console.log(
  JSON.stringify({ menuOpen, menuClosed, formOpensWhatsApp: popupUrl?.slice(0, 60), mapLoaded, reducedHero }, null, 2),
)
await browser.close()
