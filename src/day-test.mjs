import assert from 'node:assert/strict'
import { presets, runDay, stages } from './day.js'
const approx = (a, b) => assert(Math.abs(a - b) < 1e-5, a + ' != ' + b)
const sum = (a) => a.reduce((x, y) => x + y, 0)
function audit(r) {
  const { series, out, p, orders, carts, trips, waves, subscriptions, costs } = r
  const total = p.gift,
    stems = sum(p.recipe)
  assert.equal(total, orders.length)
  assert.equal(r.span + 1, series.length)
  assert.equal(total, out.onTime + sum(Object.values(r.losses)))
  assert.equal(out.onTime + out.late, out.delivered)
  assert.equal(out.sent, out.delivered)
  assert.equal(out.delivered, trips.flatMap((x) => x.ids).length)
  assert.equal(out.delivered, orders.filter((o) => o.times.delivery !== null).length)
  assert.equal(
    out.onTime,
    orders.filter((o) => o.times.delivery !== null && o.times.delivery <= p.cutoff).length,
  )
  assert.equal(out.subs, subscriptions.filter((o) => o.times.pack !== null).length)
  assert.equal(out.wet, 0)
  assert.equal(out.carts, 0)
  assert(out.routes <= p.routes && r.maxActive <= p.fleet)
  assert.equal(sum(waves.map((w) => w.reserve)), 8605)
  assert(waves[0].reserve >= 164 * 14)
  assert.equal(sum(waves.map((w) => w.stems)), r.rejected + r.broken + (r.received + r.surplus) * stems)
  assert.equal(sum(waves.map((w) => w.accepted)), out.arrived)
  assert.equal(sum(waves.map((w) => w.gross)), out.harvested)
  for (const w of waves) {
    assert(w.carts <= 49)
    assert(w.gross >= w.good && w.good >= w.accepted && w.accepted >= 0)
    assert(w.cool - w.harvest >= p.cool)
    assert(1 + 19 * 2 ** (-(w.cool - w.harvest) / p.half) <= 3 + 1e-8)
    assert.equal(w.receive - w.ship, p.drive + p.truckDelay + 10)
  }
  const byId = (id) => (id > 0 ? orders[id - 1] : subscriptions[-id - 1])
  for (const o of [...subscriptions, ...orders]) {
    let t = -1
    for (const [field] of stages) {
      const next = o.times[field]
      if (next === null) t = Infinity
      else {
        assert(next >= t && next <= r.span)
        t = next
      }
    }
    if (o.times.build !== null) {
      assert(o.times.build > o.times.line || o.times.build === o.times.line)
      assert(o.times.release - o.times.build >= p.dwell)
      if (o.line === 1) assert(!(o.times.build > r.start + 60 && o.times.build <= r.start + 60 + p.delay))
    }
    if (o.times.pack !== null) assert(o.times.pack <= r.end && o.times.pack > o.times.release)
  }
  let prev = series[0]
  for (const x of series) {
    assert(x.delivered <= x.sent && x.sent <= x.packed && x.packed <= x.built && x.built <= x.arrived)
    assert(x.arrived <= x.shipped && x.shipped <= x.cooled && x.cooled <= x.harvested)
    assert(
      x.queued >= 0 &&
        x.wet >= 0 &&
        x.carts >= 0 &&
        x.carts <= r.capacity &&
        x.wet <= x.carts * p.cartSize,
    )
    assert(x.couriers <= p.fleet)
    for (const k of [
      'harvested',
      'shipped',
      'cooled',
      'arrived',
      'built',
      'packed',
      'sent',
      'delivered',
      'late',
      'onTime',
      'blocked',
    ])
      assert(x[k] >= prev[k])
    prev = x
  }
  for (const [i, c] of carts.entries()) {
    assert(c.ids.length === p.cartSize || i === carts.length - 1)
    assert.equal(c.free, c.release + 4)
    assert.equal(c.release, c.seal + p.dwell)
    for (const id of c.ids) {
      const o = byId(id)
      assert.equal(o.times.release, c.release)
      assert.equal(o.cart, c.id)
    }
  }
  let timers = {},
    distinct = new Set()
  for (const t of trips) {
    assert(t.ids.length > 0 && t.ids.length <= 15 && t.depart % 30 === 0)
    assert(t.depart >= (timers[t.courier] || 480))
    timers[t.courier] = t.back
    let previous = t.depart
    for (const id of t.ids) {
      const o = byId(id)
      assert(o.zone === t.zone && o.times.dispatch === t.depart && o.times.delivery > previous)
      assert(!distinct.has(id))
      distinct.add(id)
      previous = o.times.delivery
    }
  }
  approx(costs.margin + costs.extra, costs.base)
  approx(costs.margin, costs.perGift * total)
  approx(
    costs.margin,
    out.delivered * 36.48 -
      costs.early -
      costs.overtime -
      costs.late -
      costs.spent -
      costs.waste -
      costs.recipeCost,
  )
}
for (const [name, cfg] of Object.entries(presets)) {
  const r = runDay(cfg, cfg.gift)
  audit(r)
  assert.equal(r.order.id, cfg.gift)
  assert.deepEqual(r.order, runDay(cfg, cfg.gift).order)
  if (['Normal', 'Surge crew'].includes(name)) assert.equal(r.out.onTime, cfg.gift)
  console.log(
    name,
    r.out.onTime,
    r.out.late,
    r.missed,
    r.bottleneck,
    r.peakWet,
    r.blockTime,
    Math.round(r.costs.margin),
  )
}
let seed = 462717
const rd = (n) => Math.floor(n * ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296))
for (let i = 0; i < 75; i++) {
  const c = {
    gift: rd(6000) + 1,
    days: 0.1 + rd(90) / 10,
    seed: i,
    drive: 10 + rd(120),
    truckDelay: rd(160),
    cutoff: 780 + rd(600),
    waves: 1 + rd(8),
    start: 120 + rd(400),
    hours: 4 + rd(18),
    slots: rd(76) * 16,
    cartSize: 8 + rd(13),
    dwell: rd(5) * 25,
    half: 6 + rd(60),
    reject: rd(12),
    delay: rd(300),
    pack: 1 + rd(8),
    lines: 1 + rd(4),
    eff: rd(61) + 40,
    fleet: rd(120),
    routes: rd(360),
    seconds: rd(75) + 20,
    recipe: [rd(8), rd(8), rd(8), rd(8)],
  }
  audit(runDay(c))
}
for (const c of [
  { gift: 1 },
  { fleet: 0 },
  { routes: 0 },
  { dwell: 120, slots: 0 },
  { half: 90, drive: 360, truckDelay: 720 },
  { days: 0 },
  { start: 120, hours: 1 },
  { reject: 100 },
  { recipe: [0, 0, 0, 0] },
])
  audit(runDay(c))
console.log('All 8 presets, 75 deterministic stress cases and 9 edge cases pass.')
