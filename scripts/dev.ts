/* Servidor estático local, sem dependências, com URLs limpas (/limpeza-de-pele). */
import { join, extname } from 'node:path'

const root = join(process.cwd(), 'site')
const port = Number(process.env.PORT || 5173)

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.json': 'application/json',
}

const resolve = (pathname: string) => {
  let clean = decodeURIComponent(pathname.split('?')[0]).replace(/\/+$/, '')
  if (clean === '') return join(root, 'index.html')
  const file = join(root, clean)
  const candidates = [file, file + '.html', join(file, 'index.html')]
  for (const candidate of candidates) {
    try {
      const info = Bun.file(candidate)
      if (info.size > 0) return candidate
    } catch {
      /* segue para o próximo */
    }
  }
  return join(root, '404.html')
}

const server = Bun.serve({
  port,
  hostname: '127.0.0.1',
  async fetch(req) {
    const url = new URL(req.url)
    const filePath = resolve(url.pathname)
    const file = Bun.file(filePath)
    const exists = file.size > 0
    if (!exists) return new Response('Não encontrado', { status: 404 })
    const status = filePath.endsWith('404.html') ? 404 : 200
    return new Response(file, {
      status,
      headers: {
        'content-type': types[extname(filePath)] || 'application/octet-stream',
        'cache-control': 'no-store',
      },
    })
  },
})

console.log(`site em http://${server.hostname}:${server.port}`)
