import { portfolios } from './robustness.js'
import { base, plant } from './plant.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const rows = []
if (process.argv[2] === 'save') fs.mkdirSync('schedules/factory', { recursive: true })
for (let mode of ['nj', 'queens']) {
  let a = portfolios({ ...base, mode })
  assert.equal(new Set(a.map((x) => x.mask)).size, 128)
  for (let entry of a) {
    const g = plant({ ...base, mode, shares: entry.shares, price: base.price + entry.priceGap })
    assert(Math.abs(g.ni - plant({ mode: 'buy' }).ni) < 0.001)
    rows.push(entry)
  }
  console.log(
    mode,
    'prices for 50% and 100%',
    a.find((k) => k.own >= 0.5).priceGap,
    a.find((k) => k.mask === 127).priceGap,
  )
}
if (process.argv[2] === 'save')
  fs.writeFileSync(
    'schedules/factory/Mixes.csv',
    [Object.keys(rows[0]), ...rows.map((x) => Object.values(x))]
      .map((r) => r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))
      .join('\r\n'),
  )
