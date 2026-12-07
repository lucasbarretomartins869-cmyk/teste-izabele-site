const report = await Bun.file('_interno/lh-mobile.json').json()
for (const id of ['color-contrast', 'heading-order', 'label-content-name-mismatch']) {
  const audit = report.audits[id]
  console.log('=====', id, '|', audit.title)
  for (const item of audit.details?.items ?? []) {
    console.log('-', item.node?.selector)
    console.log(' ', item.node?.explanation || item.node?.snippet || '')
  }
}
