import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE || 'http://127.0.0.1:51902'
const OUT = '_interno/final'
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})

const shoot = async (sel: string, name: string, width: number, height: number, hold = false) => {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.evaluate(() => {
    localStorage.setItem('ib-cookies', 'aceito')
    document.querySelectorAll('[data-cookies]').forEach((el) => ((el as HTMLElement).style.display = 'none'))
  })
  await page.locator(sel).scrollIntoViewIfNeeded()
  if (hold) {
    await page.dispatchEvent('.hold', 'pointerdown')
    await page.waitForTimeout(1600)
  }
  await page.waitForTimeout(1400)
  await page.locator(sel).screenshot({ path: `${OUT}/${name}.png` })
  await page.close()
}

await shoot('.final', 'final-element-390', 390, 844)
await shoot('#luz', 'luz-lit-390', 390, 844, true)
await shoot('#luz', 'luz-rest-390', 390, 844, false)
await browser.close()

const { default: sharp } = await import('sharp')
for (const name of ['final-element-390', 'luz-lit-390', 'luz-rest-390']) {
  await sharp(`${OUT}/${name}.png`).resize({ width: 760 }).jpeg({ quality: 84 }).toFile(`${OUT}/${name}.jpg`)
}
console.log('ok')
