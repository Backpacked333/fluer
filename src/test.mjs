import { cases, blank, sim, sum } from './model.js'
import assert from 'node:assert'
import fs from 'node:fs'
for (let [name, obj] of Object.entries(cases)) {
  let p = { ...blank, ...obj },
    x = sim(p)
  console.log(name, x.out, x.short, x.bottleneck, x.peakWet, x.blocked, x.peakQueue)
  let a = [
    ['Operating assumption', 'Value'],
    ...Object.entries(p).map(([k, v]) => [k, Array.isArray(v) ? v.join('/') : v]),
    [
      'Minute',
      'Available gifts',
      'Assembled gifts',
      'Packed gifts',
      'Assigned gifts',
      'Pack queue incl sub',
      'Wet hold incl sub',
    ],
    ...x.series.map((t) => Object.values(t)),
  ]
  fs.writeFileSync('assets/' + name.replaceAll(' ', '-') + '.csv', a.map((r) => r.join(',')).join('\n'))
}
let seed = 12
let gen = (m, n = 0) => Math.floor(n + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (m - n + 1))
for (let j = 0; j < 2500; j++) {
  let p = {
    ...blank,
    gift: gen(8000, 50),
    waves: gen(8, 1),
    dwell: gen(10) * 15,
    slots: 16 * gen(100, 1),
    eff: gen(100, 35),
    lines: gen(4, 1),
    hours: gen(20, 6),
    pack: gen(8, 1),
    seconds: gen(100, 20),
    delay: 15 * gen(20),
    routes: gen(550, 10),
    days: gen(90, 5) / 10,
    recipe: [0, 0, 0, 0],
  }
  for (let k = gen(27, 10); k > 0; k--) p.recipe[gen(3)]++
  let x = sim(p)
  for (let z of x.series) {
    assert(
      z.sent <= z.packed &&
        z.packed <= z.built &&
        z.built <= z.ready &&
        z.ready <= p.gift &&
        z.q >= 0 &&
        z.wet >= 0 &&
        z.wet <= p.slots,
    )
  }
  assert(x.out.sent + x.short === p.gift)
  assert(x.out.sent <= x.maxRoutes)
}
console.log('2500 shift sweeps passed')
