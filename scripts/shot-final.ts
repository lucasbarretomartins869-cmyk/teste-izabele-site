import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE || 'http://127.0.0.1:51902'
const OUT = '_interno/final'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})

// Menu aberto no celular
let page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.evaluate(() => {
  localStorage.setItem('ib-cookies', 'aceito')
  document.querySelectorAll('[data-cookies]').forEach((el) => ((el as HTMLElement).style.display = 'none'))
})
await page.click('.menu-btn')
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/menu-390.png` })
await page.close()

// Seção de luz acesa
page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.evaluate(() => {
  localStorage.setItem('ib-cookies', 'aceito')
  document.querySelectorAll('[data-cookies]').forEach((el) => ((el as HTMLElement).style.display = 'none'))
  const el = document.querySelector('#luz')
  window.scrollTo(0, (el as HTMLElement).getBoundingClientRect().top + scrollY - 12)
})
await page.dispatchEvent('.hold', 'pointerdown')
await page.waitForTimeout(2000)
await page.screenshot({ path: `${OUT}/luz-acesa-1440.png` })
await page.close()

// Fim no celular, sem cookie banner
page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.evaluate(() => {
  localStorage.setItem('ib-cookies', 'aceito')
  document.querySelectorAll('[data-cookies]').forEach((el) => ((el as HTMLElement).style.display = 'none'))
  const el = document.querySelector('.final')
  window.scrollTo(0, (el as HTMLElement).getBoundingClientRect().top + scrollY - 6)
})
await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/final-390.png` })
await page.close()

await browser.close()

const { default: sharp } = await import('sharp')
for (const name of ['menu-390', 'luz-acesa-1440', 'final-390']) {
  await sharp(`${OUT}/${name}.png`).resize({ width: 900 }).jpeg({ quality: 82 }).toFile(`${OUT}/${name}.jpg`)
}
console.log('ok')
