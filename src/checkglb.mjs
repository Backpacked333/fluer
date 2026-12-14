import v from 'gltf-validator'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const files = fs.readdirSync('assets').filter((x) => x.endsWith('.glb'))
for (let i = 1; i <= 12; i++)
  assert(
    files.some((f) => f.startsWith(String(i).padStart(2, '0') + '-')),
    'Missing GLB ' + i,
  )
for (const f of files) {
  const data = fs.readFileSync('assets/' + f)
  const report = await v.validateBytes(new Uint8Array(data), { uri: f, maxIssues: 5000 })
  const r = report.issues
  console.log(f, 'errors', r.numErrors, 'warnings', r.numWarnings)
  if (r.numErrors) {
    console.error(r.messages.slice(0, 4))
    process.exitCode = 1
  }
  if (f === '10-cell.glb') assert.equal(report.info.animationCount, 1, 'Rose transfer clip is missing')
}
