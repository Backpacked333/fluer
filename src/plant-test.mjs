import { plant, base, profiles } from './plant.js'
import assert from 'node:assert/strict'
const sum = (a) => a.reduce((n, v) => n + v, 0)
const eq = (a, b) =>
  assert.ok(
    Number.isFinite(a) && Math.abs(a - b) < Math.max(0.0001, Math.abs(b) * 1e-10),
    String(a) + ' differs from ' + b,
  )
const x = plant(),
  q = plant({ mode: 'queens' }),
  z = plant({ mode: 'buy' })
eq(x.rev, 45838775)
eq(x.area, 39822.454589)
eq(x.total, 8261000)
assert.deepEqual(
  x.crops.map((c) => c.sold),
  [1972400, 2355100, 1821700, 1714150, 270800, 102600, 24250],
)
eq(x.crops[0].fixtures, 1496)
eq(x.crops[0].lightKwh, 5026560)
eq(q.crops[2].dli, 31.68)
eq(z.installed, 9164363.6393)
eq(z.ni, 6555576.16)
eq(
  z.gift,
  (4 * 1.1) / 0.88 +
    (5 * 0.95) / 0.88 +
    (4 * 1.6) / 0.88 +
    (3 * 0.62) / 0.88 +
    (z.sharedHub * 16) / z.total +
    24.5,
)
eq(plant({ mode: 'queens', shares: Array(7).fill(0) }).ni, z.ni)
eq(plant({ city: 25, mode: 'queens' }).ebitda, q.ebitda - 0.06 * q.kwh)
eq(plant({ nj: 16.2 }).ebitda, x.ebitda - 0.01 * x.farmKwh)
eq(plant({ mode: 'buy', shrink: 20 }).purchased, (z.purchased * 0.88) / 0.8)
eq(plant({ day: 13 }).crops[0].run, 4000)
assert(plant({ stress: true }).area > x.area && plant({ stress: true }).ni < x.ni)
assert(plant({ mode: 'queens', tiers: 1 }).installed > q.installed)
eq(plant({ mode: 'queens', tiers: 1 }).kwh, q.kwh)
eq(plant({ mode: 'queens', ppfdBy: [null, null, 200], hoursBy: [null, null, 12] }).crops[2].dli, 8.64)
eq(plant({ mode: 'queens', night: 25, discount: 20 }).lightsCost, q.lightsCost * 0.95)
let seed = 71423
const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
for (let i = 0; i < 1600; i++) {
  const p = {
    mode: ['nj', 'queens', 'buy'][i % 3],
    gifts: Math.round(rand() * 700000),
    recipe: [4, 5, 4, 3].map((n) => Math.floor(rand() * 7)),
    shares: profiles.map(() => (rand() < 0.2 ? 0 : 100 * rand())),
    day: 8 + 16 * rand(),
    grade: 60 + 40 * rand(),
    trays: 40 + 40 * rand(),
    sell: 55 + 45 * rand(),
    shrink: 40 * rand(),
    yields: 60 + 90 * rand(),
    stress: rand() < 0.2,
    build: 60 + 65 * rand(),
    light: 45 + 96 * rand(),
    wage: 75 + 60 * rand(),
    tiers: 1 + (i % 4),
    city: 12 + 15 * rand(),
    nj: 10 + 12 * rand(),
  }
  const y = plant(p),
    costs = sum(y.bridge.map((v) => v[1]))
  eq(y.rev - costs, y.ebitda)
  eq(y.ni, y.ebitda - y.dep - y.interest - y.tax)
  eq(y.cash, y.ebitda - y.tax - y.pmt - y.reserve)
  eq(sum(y.capex.map((v) => v[1])), y.installed)
  eq(sum(y.crops.map((c) => c.capex)) + y.hubCapex, y.installed)
  eq(y.opening + y.draw, y.funding)
  eq(y.equity + y.debt, y.funding)
  eq(y.total, 3141000 + p.gifts * sum(p.recipe))
  eq(sum(y.crops.map((c) => c.cost)), y.fixedProduce + y.purchased)
  eq(sum(y.crops.map((c) => c.footprint)), y.farmM2)
  eq(y.farmKwh + y.hubKwh, y.kwh)
  eq(sum(y.crops.map((c) => c.own + c.bought * (1 - p.shrink / 100))), y.total)
  for (const c of y.crops) {
    eq(c.own, (c.qualified * p.sell) / 100)
    eq(c.area * c.yield, c.qualified)
    eq(c.cost, c.stem * c.sold)
    eq(c.kw * c.run, c.lightKwh)
    eq(c.hours + c.dark, 24)
  }
  for (const r of y.ramp) eq(r.cash, r.ebitda - r.tax - y.pmt - y.reserve)
  if (y.breakPrice > 0) eq(plant({ ...p, price: y.breakPrice }).pretax, 0)
}
console.log('PASS • 1,600 reproducible scenarios and reference cases')
