import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE || 'http://127.0.0.1:51902'
const OUT = '_interno/final'
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)
await page.screenshot({ path: `${OUT}/home-390-cookies.png` })

await page.goto(BASE + '/limpeza-de-pele', { waitUntil: 'networkidle' })
await page.evaluate(() => {
  localStorage.setItem('ib-cookies', 'aceito')
  document.querySelectorAll('[data-cookies]').forEach((el) => ((el as HTMLElement).style.display = 'none'))
  window.scrollTo(0, 0)
})
await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/limpeza-390-topo.png` })
await page.close()
await browser.close()

const { default: sharp } = await import('sharp')
for (const name of ['home-390-cookies', 'limpeza-390-topo']) {
  await sharp(`${OUT}/${name}.png`).resize({ width: 780 }).jpeg({ quality: 84 }).toFile(`${OUT}/${name}.jpg`)
}
console.log('ok')
