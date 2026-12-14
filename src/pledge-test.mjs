import { pledge, cases50, compareOld, roadBill } from './pledge.js'
import { clock24, clockBase } from './clock24.js'
import * as T from 'three'
import { kit } from './kit.js'
import { build } from './signature.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const near = (a, b) => assert(Math.abs(a - b) < 1e-6)
const path = 'schedules/product/'
const save = process.argv[2] === 'save'
if (save) fs.mkdirSync(path, { recursive: true })
function csv(n, r) {
  if (save)
    fs.writeFileSync(
      path + n + '.csv',
      r
        .map((a) => a.map((c) => '"' + String(c ?? '').replaceAll('"', '""') + '"').join(','))
        .join('\r\n'),
    )
}
let scenarios = [],
  old = [],
  weeks = [],
  inputs = []
for (let count of [18, 24]) {
  let root = new T.Group(),
    k = kit(root, 2, [4, 5, 4, 3])
  k.roseCount = count
  build(k)
  k.compile()
  k.animate(0)
  root.traverse((o) => assert(o.matrixWorld.elements.every(Number.isFinite)))
  assert.equal(k.tags.length, 4)
  for (let [name, p] of Object.entries(cases50)) {
    const a = pledge({ ...p, count })
    inputs.push([name, ...Object.values(a.p)])
    for (let period of ['normal', 'peak', 'year']) {
      let x = a[period]
      near(x.profit + x.cost, a.net)
      near(x.profit / a.net, x.margin)
      near(
        pledge({ ...p, count, fee: x.needed - 50 })[period].profit,
        pledge({ ...p, count, fee: x.needed - 50 }).target,
      )
      near(pledge({ ...p, count, rose: x.baseCap * 100 })[period].margin, a.goal)
      scenarios.push([count, name, period, a.bill, a.net, a.card, a.required, ...Object.values(x)])
    }
    near(a.year.profit, a.normal.profit * (1 - p.share / 100) + (a.peak.profit * p.share) / 100)
    console.log(
      name,
      count,
      ...[
        a.normal.profit,
        a.peak.profit,
        a.year.profit,
        a.year.margin * 100,
        a.year.needed,
        a.volume,
        a.year.baseCap,
        a.normal.packed,
        a.normal.delivered,
      ].map((x) => x.toFixed(3)),
    )
  }
  for (const fee of [0, 15])
    for (let f of compareOld(count, fee)) old.push([count, fee, ...Object.values(f)])
}
near(pledge().normal.flower, 22.8)
near(pledge().year.profit, -4.29)
csv('Scenarios', [
  [
    'Roses',
    'Assumptions',
    'Period',
    'Billed',
    'Net receipts',
    'Processing',
    'Roses required',
    ...Object.keys(pledge().year),
  ],
  ...scenarios,
])
csv('Unit-inputs', [['Assumptions', ...Object.keys(pledge().p)], ...inputs])
csv('Original-sites', [['Roses', 'Fee', ...Object.keys(compareOld(18, 0)[0])], ...old])
for (let [name, p] of Object.entries({
  Ordinary: { peak: 877 },
  Holiday: {},
  Shortage: { stock: 80 },
  Single: { lines: 1 },
  Reduced: { riders: 30 },
})) {
  const w = clock24(p),
    r = roadBill(w)
  assert.equal(w.total, w.late + w.unserved + w.onTime)
  if (name === 'Shortage') {
    assert.equal(w.days[6].late, 114)
    assert.equal(w.days[5].onTime, 5260)
  }
  weeks.push([
    name,
    ...Object.values(w.p),
    w.total,
    w.onTime,
    w.late,
    w.unserved,
    w.p95,
    w.worst,
    ...Object.values(r),
  ])
  csv('Orders-' + name, [Object.keys(w.orders[0]), ...w.orders.map((j) => Object.values(j))])
}
csv('Weekly-results', [
  [
    'Plan',
    ...Object.keys(clockBase),
    'Requests',
    'On time',
    'Late',
    'Unserved',
    'p95 hours',
    'Longest hours',
    'Departing orders',
    'Drops per route',
    'Team hours',
    'Estimated drop USD',
  ],
  ...weeks,
])
