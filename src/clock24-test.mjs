import assert from 'node:assert/strict'
import { clock24, clockBase } from './clock24.js'
const total = (a) => a.reduce((x, y) => x + y, 0)
function audit(cfg) {
  const x = clock24(cfg),
    p = x.p
  assert.equal(x.total, 6 * p.daily + p.peak)
  assert.equal(x.total, x.orders.length)
  assert.equal(x.peakDay.total, p.peak)
  assert.equal(x.service, x.onTime / x.total)
  assert.equal(x.onTime + x.late + x.unserved, x.total)
  assert.equal(total(Object.values(x.issues)), x.total - x.onTime)
  assert.equal(x.days.length, 7)
  for (let key of ['onTime', 'late', 'unserved', 'total'])
    assert.equal(total(x.days.map((d) => d[key])), x[key])
  for (const d of x.days) {
    assert.equal(d.onTime + d.late + d.unserved, d.total)
    assert.equal(total(Object.values(d.issues)), d.total - d.onTime)
    assert(d.worst >= d.p95 && d.service <= 1)
  }
  const ready = new Map(),
    count = new Map()
  let last = -Infinity
  for (const r of x.routeLog) {
    assert(r.depart >= last && r.depart % 30 === 0)
    assert(r.count >= 1 && r.count <= 15 && r.rider <= p.riders)
    assert(r.depart >= (ready.get(r.rider) ?? -Infinity))
    const start = r.depart - 1440 * Math.floor(r.depart / 1440)
    assert(start >= 480 && start <= 1320 - p.minutes)
    assert(r.last <= r.depart + p.minutes)
    assert(r.last > r.depart && r.back === r.last + 30)
    ready.set(r.rider, r.back)
    last = r.depart
  }
  for (const [i, o] of x.orders.entries()) {
    assert.equal(o.id, i + 1)
    assert.equal(o.day, Math.floor(o.placed / 24))
    assert(Math.abs(o.deadline - o.placed - 24) < 1e-8)
    if (o.built !== null) {
      assert(o.intake !== null && o.built > o.intake && o.built > o.placed)
      assert(o.built % 24 > 6 && o.built % 24 <= 6 + p.hours)
    }
    assert.equal(o.status === 'On time', o.issue === null)
    if (o.delivery === null) {
      assert.equal(o.status, 'Unserved')
      assert.equal(o.dispatch, null)
      continue
    }
    assert(o.built !== null && o.dispatch >= o.built && o.delivery > o.dispatch)
    assert(o.delivery - o.intake <= 36 + 1e-8)
    assert(o.dispatch - o.placed < 36)
    assert.equal(o.status, o.delivery <= o.deadline ? 'On time' : 'Late')
    let r = x.routeLog[o.route - 1]
    assert.equal(r.rider, o.rider)
    assert.equal(r.zone, o.zone)
    assert.equal(r.depart / 60, o.dispatch)
    assert(o.stop <= r.count)
    assert(!count.has(o.route + '-' + o.stop))
    count.set(o.route + '-' + o.stop, 1)
  }
  assert.equal(x.received, x.expired + x.consumed + x.remaining)
  assert.equal(x.consumed, x.discarded + x.shipped + x.packedWaiting)
  assert.equal(x.shipped, total(x.routeLog.map((r) => r.count)))
  assert.equal(x.allRequests, x.allWaiting + x.shipped + x.allUnserved)
  assert(x.peakTransit <= p.riders && x.remaining >= 0 && x.packedWaiting >= 0 && x.allWaiting >= 0)
  return x
}
const a = audit(clockBase)
assert.equal(a.total, 10522)
assert.equal(a.onTime, a.total)
assert.equal(a.worst, 17)
assert.equal(audit({ peak: 877 }).total, 6139)
assert.equal(audit({ riders: 0 }).service, 0)
assert.equal(audit({ lines: 0 }).service, 0)
assert.equal(audit({ stock: 0 }).onTime, 6139)
assert.deepEqual(clock24().days, a.days)
let seed = 421
function rand(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed % n
}
for (let k = 0; k < 48; k++)
  audit({
    daily: 1 + rand(1150),
    peak: rand(6000),
    stock: rand(151),
    lines: rand(6),
    hours: rand(17),
    minutes: 30 + rand(271),
    rate: rand(280),
    riders: rand(110),
  })
console.log(
  'PASS • 48 seeded scenarios plus baseline, ordinary week, route outage, line outage and no extra procurement',
)
