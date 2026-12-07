/* Verificação visual: Chrome headless, viewports exatos, sem depender do painel. */
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE || 'http://127.0.0.1:51902'
const OUT = '_interno/shots'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})
const errors: string[] = []

const shoot = async (path: string, width: number, height: number, name: string, actions?: (page: any) => Promise<void>) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  page.on('console', (msg: any) => {
    if (msg.type() === 'error') errors.push(`${name}: ${msg.text()}`)
  })
  page.on('pageerror', (err: any) => errors.push(`${name}: ${err.message}`))
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.evaluate(() => {
    try {
      localStorage.setItem('ib-cookies', 'aceito')
    } catch {
      /* modo privado */
    }
    document.querySelectorAll('[data-cookies]').forEach((el) => {
      ;(el as HTMLElement).hidden = true
      ;(el as HTMLElement).style.display = 'none'
    })
  })
  if (actions) await actions(page)
  await page.waitForTimeout(650)
  const size = await page.evaluate(() => ({
    iw: innerWidth,
    docW: document.documentElement.scrollWidth,
    h: document.body.scrollHeight,
  }))
  if (size.docW > size.iw + 1) errors.push(`${name}: overflow horizontal ${size.docW} > ${size.iw}`)
  await page.screenshot({ path: `${OUT}/${name}.png` })
  await page.close()
}

const goto = (sel: string) => async (page: any) => {
  await page.evaluate((s: string) => {
    document.documentElement.style.scrollBehavior = 'auto'
    const el = document.querySelector(s)
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 12)
  }, sel)
}

await shoot('/', 1440, 900, 'home-1440-hero')
await shoot('/', 1440, 900, 'home-1440-tratamentos', goto('#tratamentos'))
await shoot('/', 1440, 900, 'home-1440-metodo', goto('#metodo'))
await shoot('/', 1440, 900, 'home-1440-luz', goto('#luz'))
await shoot('/', 1440, 900, 'home-1440-sobre', goto('#sobre'))
await shoot('/', 1440, 900, 'home-1440-visita', goto('#visita'))
await shoot('/', 1440, 900, 'home-1440-final', goto('.final'))
await shoot('/', 390, 844, 'home-390-hero')
await shoot('/', 390, 844, 'home-390-tratamentos', goto('#tratamentos'))
await shoot('/', 390, 844, 'home-390-visita', goto('#visita'))
await shoot('/', 390, 844, 'home-390-final', goto('.final'))
await shoot('/', 768, 1024, 'home-768-hero')
await shoot('/limpeza-de-pele', 1440, 900, 'limpeza-1440')
await shoot('/limpeza-de-pele', 390, 844, 'limpeza-390', goto('.prose'))
await shoot('/estetica-facial', 1440, 900, 'facial-1440')
await shoot('/privacidade', 390, 844, 'privacidade-390')

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
const metrics = await page.evaluate(() => {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
  const lcp = (performance.getEntriesByType('largest-contentful-paint') as any[]).at(-1)
  return {
    domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
    load: Math.round(nav.loadEventEnd),
    lcp: lcp ? Math.round(lcp.startTime) : null,
    waLinks: [...document.querySelectorAll('a[href*="wa.me"]')].length,
    waTexts: [
      ...new Set([...document.querySelectorAll('a[href*="wa.me"]')].map((a) => {
        const u = new URL((a as HTMLAnchorElement).href)
        return decodeURIComponent(u.searchParams.get('text') || '')
      })),
    ],
    h1: [...document.querySelectorAll('h1')].map((h) => h.textContent?.trim()),
    title: document.title,
    desc: document.querySelector('meta[name="description"]')?.getAttribute('content')?.length,
  }
})
console.log(JSON.stringify(metrics, null, 2))
await page.close()

await browser.close()

// Miniaturas leves para inspeção visual.
const { default: sharp } = await import('sharp')
const { readdir } = await import('node:fs/promises')
await mkdir(`${OUT}/thumbs`, { recursive: true })
for (const file of await readdir(OUT)) {
  if (!file.endsWith('.png')) continue
  await sharp(`${OUT}/${file}`).resize({ width: 900 }).jpeg({ quality: 80 }).toFile(`${OUT}/thumbs/${file.replace('.png', '.jpg')}`)
}

console.log(errors.length ? 'ERROS:\n' + errors.join('\n') : 'sem erros de console ou overflow')
