import { plans, sweep, header } from './robustness.js'
import { runDay, stages } from './day.js'
import { plant, base } from './plant.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let dir = 'schedules/factory/'
fs.mkdirSync(dir, { recursive: true })
function csv(name, rows) {
  fs.writeFileSync(
    dir + name + '.csv',
    rows
      .map((r) => r.map((v) => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(','))
      .join('\r\n') + '\r\n',
  )
}
let summary = [],
  studies = []
for (const [label, p] of Object.entries(plans)) {
  const d = runDay(p),
    a = [...sweep(p)]
  for (let v of a) assert.equal(v[3] + v[4] + v[5], p.gift)
  assert.equal(a[0][3], d.out.onTime)
  const s = [
    label,
    p.gift,
    d.out.packed,
    d.out.onTime,
    d.out.late,
    d.missed,
    d.lastPack,
    d.lastDrop,
    a.filter((r) => r[3] === p.gift).length,
    Math.min(...a.map((r) => r[3])),
  ]
  console.log(s.join(' / '))
  summary.push(s)
  studies.push(...a.map((r) => [label, ...r]))
  csv('Orders-' + label.replace(' ', '-'), [
    [
      'Gift ID',
      'Borough',
      'Inbound wave',
      'Line',
      'Cart',
      'Bench',
      'Courier',
      'Route',
      'Stop',
      'Status',
      ...stages.map((s) => s[1] + ' (min)'),
    ],
    ...d.orders.map((o) => [
      o.id,
      o.zone,
      o.wave,
      o.line,
      o.cart,
      o.bench,
      o.courier,
      o.route,
      o.stop,
      o.status,
      ...Object.values(o.times),
    ]),
  ])
}
csv('Service', [
  [
    'Scenario',
    'Ordered',
    'Packed',
    'On time',
    'Late',
    'Unserved',
    'Last pack minute',
    'Last drop minute',
    'Cases fully met out of 60',
    'Minimum on time',
  ],
  ...summary,
])
csv('Stress', [['Scenario', ...header], ...studies])
csv('Settings', [
  ['Scenario', ...Object.keys(plans.Normal)],
  ...Object.entries(plans).map(([k, p]) => [k, ...Object.values(p)]),
])
let modes = ['buy', 'nj', 'queens'],
  cases = modes.map((mode) => plant({ mode })),
  keys = Object.keys(cases[0].crops[0])
csv('Annual-crops', [
  ['Mode', ...keys],
  ...cases.flatMap((m, i) => m.crops.map((r) => [modes[i], ...keys.map((k) => r[k])])),
])
csv('Annual-cash', [
  ['Mode', ...Object.keys(cases[0].ramp[0])],
  ...cases.flatMap((m) => m.ramp.map((r) => [m.mode, ...Object.values(r)])),
])
csv('Annual-plan', [
  ['Setting', 'Default'],
  ...Object.entries(base),
  [],
  ['Metric', ...modes],
  ...Object.keys(cases[0])
    .filter((k) => typeof cases[0][k] === 'number')
    .map((k) => [k, ...cases.map((m) => m[k])]),
  [],
  ['Category', 'Item', 'Cost or income USD', 'Mode'],
  ...cases.flatMap((m) => [
    ...m.capex.map((r) => ['Installed', ...r, m.mode]),
    ...m.bridge.map((r) => ['Annual', ...r, m.mode]),
  ]),
])
for (let m of cases)
  console.log(
    m.mode,
    ...[
      'rev',
      'installed',
      'funding',
      'ebitda',
      'ni',
      'gm',
      'nm',
      'stem',
      'packed',
      'gift',
      'farmKwh',
    ].map((k) => k + '=' + m[k]),
  )
