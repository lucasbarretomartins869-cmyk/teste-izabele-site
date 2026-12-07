/* Auditoria de conteúdo: SEO, JSON-LD, palavras por página, links de WhatsApp. */
import { readFileSync } from 'node:fs'

const pages = ['index', 'limpeza-de-pele', 'estetica-facial', 'privacidade', '404']
const titles = new Map<string, string[]>()
const descs = new Map<string, string[]>()

for (const page of pages) {
  const html = readFileSync(`site/${page}.html`, 'utf8')
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? ''
  const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/s)?.[1] ?? ''
  const jsonld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  let jsonOk = true
  for (const block of jsonld) {
    try {
      JSON.parse(block[1])
    } catch (err) {
      jsonOk = false
      console.log('JSON-LD inválido em', page, String(err))
    }
  }
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const h1 = (html.match(/<h1/g) || []).length
  const hero = html.includes('class="hero"')
  console.log(
    `${page.padEnd(15)} title ${String(title.length).padStart(3)} | desc ${String(desc.length).padStart(3)} | h1 ${h1} | palavras ${String(words).padStart(4)} | jsonld ${jsonOk ? 'ok' : 'ERRO'}`,
  )
  if (!titles.has(title)) titles.set(title, [])
  titles.get(title)!.push(page)
  if (!descs.has(desc)) descs.set(desc, [])
  descs.get(desc)!.push(page)
}

for (const [title, list] of titles) if (list.length > 1) console.log('TITLE DUPLICADO', list, title)
for (const [desc, list] of descs) if (list.length > 1) console.log('DESC DUPLICADA', list)
