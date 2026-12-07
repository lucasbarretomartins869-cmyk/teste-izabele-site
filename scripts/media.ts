import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const SRC = 'site/assets/src'
const OUT = 'site/assets/img'
await mkdir(OUT, { recursive: true })

type Job = {
  name: string
  src: string
  ratio: [number, number]
  widths: number[]
  quality?: number
  position?: string
}

const jobs: Job[] = [
  { name: 'hero', src: 'hero-liquid.jpg', ratio: [16, 9], widths: [640, 1280] },
  { name: 'hero-m', src: 'hero-liquid.jpg', ratio: [4, 5], widths: [480, 800], position: 'right' },
  { name: 'light', src: 'atm-glass-light.jpg', ratio: [4, 3], widths: [640, 1184] },
  { name: 'drop', src: 'atm-drop.jpg', ratio: [1, 1], widths: [560, 1024] },
  { name: 'water', src: 'hero-glass.jpg', ratio: [4, 5], widths: [560, 900], position: 'right' },
  { name: 'serum', src: 'sup-serum.jpg', ratio: [4, 5], widths: [560, 900] },
  { name: 'towels', src: 'sup-towels.jpg', ratio: [4, 5], widths: [560, 900] },
  { name: 'night', src: 'sup-light.jpg', ratio: [16, 9], widths: [900, 1392] },
]

for (const job of jobs) {
  const input = sharp(join(SRC, job.src))
  const meta = await input.metadata()
  const [rw, rh] = job.ratio
  const targetRatio = rw / rh
  const srcRatio = (meta.width ?? 1) / (meta.height ?? 1)
  let w = meta.width ?? 1
  let h = meta.height ?? 1
  if (srcRatio > targetRatio) w = Math.round(h * targetRatio)
  else h = Math.round(w / targetRatio)

  const position = job.position ?? 'centre'
  for (const width of job.widths) {
    const base = sharp(join(SRC, job.src))
      .rotate()
      .resize({ width, height: Math.round(width / targetRatio), fit: 'cover', position, kernel: 'lanczos3' })
      .modulate({ saturation: 0.96, brightness: 1.01 })
      .sharpen({ sigma: 0.6 })

    await base.clone().avif({ quality: 46, effort: 5 }).toFile(join(OUT, `${job.name}-${width}.avif`))
    await base.clone().webp({ quality: job.quality ?? 74 }).toFile(join(OUT, `${job.name}-${width}.webp`))
  }
}

// Portrait: the only real photo of the professional. Crop below the wall lettering,
// gentle upscale and a warmer balance to match the site. The face is not retouched.
const pmeta = await sharp(join(SRC, 'real-izabelle.webp')).metadata()
const pw = pmeta.width ?? 328
const ph = pmeta.height ?? 410
const portraitBase = sharp(join(SRC, 'real-izabelle.webp'))
  .rotate()
  .extract({
    left: Math.round(pw * 0.1),
    top: Math.round(ph * 0.1),
    width: Math.round(pw * 0.8),
    height: Math.round(ph * 0.82),
  })
  .resize({ width: 680, height: 850, fit: 'cover', position: 'centre', kernel: 'lanczos3' })
  .modulate({ saturation: 0.92, brightness: 1.03 })
  .recomb([
    [1.04, 0.02, 0],
    [0.01, 1, 0],
    [0, 0.01, 0.96],
  ])
  .sharpen({ sigma: 0.8 })
await portraitBase.clone().avif({ quality: 56 }).toFile(join(OUT, 'izabelle-680.avif'))
await portraitBase.clone().webp({ quality: 80 }).toFile(join(OUT, 'izabelle-680.webp'))
await portraitBase.clone().resize({ width: 340 }).webp({ quality: 78 }).toFile(join(OUT, 'izabelle-340.webp'))
console.log('portrait source', pw, ph)

// O emblema da logo oficial é glossy e perde forma em 30px, então o site usa um
// monograma tipográfico (Ib) em favicon.svg. A logo original fica em assets/src
// para quando existir uma versão vetorial.

// OG image: hero, darkened at the left so the title reads, 1200x630.
await sharp(join(SRC, 'hero-liquid.jpg'))
  .resize({ width: 1200, height: 630, fit: 'cover', position: 'right' })
  .modulate({ brightness: 0.92 })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(join(OUT, 'og.jpg'))

const { readdir, stat } = await import('node:fs/promises')
for (const f of (await readdir(OUT)).sort()) {
  const s = await stat(join(OUT, f))
  console.log(f.padEnd(22), (s.size / 1024).toFixed(1) + ' KB')
}
