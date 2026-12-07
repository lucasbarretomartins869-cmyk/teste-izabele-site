const report = await Bun.file('_interno/lh-mobile.json').json()
for (const key of Object.keys(report.categories)) {
  console.log(key, Math.round(report.categories[key].score * 100))
}
console.log('--- falhas binárias:')
for (const audit of Object.values<any>(report.audits)) {
  if (audit.score !== null && audit.score < 1 && audit.scoreDisplayMode === 'binary') {
    console.log('*', audit.id, '|', audit.title)
  }
}
console.log('--- métricas:')
for (const id of [
  'first-contentful-paint',
  'largest-contentful-paint',
  'total-blocking-time',
  'cumulative-layout-shift',
  'speed-index',
  'total-byte-weight',
]) {
  console.log(id, report.audits[id]?.displayValue)
}
