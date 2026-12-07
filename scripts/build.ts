/* Build estático: copia site/ para dist/ e confere o peso dos arquivos críticos. */
import { cpSync, rmSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'

rmSync('dist', { recursive: true, force: true })
// assets/src guarda os originais e o material real recebido: não vai ao ar.
cpSync('site', 'dist', {
  recursive: true,
  filter: (src) => !src.replace(/\\/g, '/').includes('site/assets/src'),
})

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })

const files = walk('dist')
const total = files.reduce((sum, f) => sum + statSync(f).size, 0)
const gz = (f: string) => gzipSync(readFileSync(f)).length
const fmt = (n: number) => (n / 1024).toFixed(1) + ' KB'

console.log(`dist: ${files.length} arquivos, ${fmt(total)}`)
for (const f of ['dist/index.html', 'dist/assets/css/site.css', 'dist/assets/js/site.js']) {
  console.log(`${f.padEnd(32)} ${fmt(statSync(f).size).padStart(9)}  gzip ${fmt(gz(f))}`)
}
