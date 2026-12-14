// Single gift workstream. Synthetic, local wall-clock minutes with no DST transition.
// The seven scored days begin on Monday. Orders enter continuously in 10-minute cohorts.
export const clockBase = {
  daily: 877,
  peak: 5260,
  stock: 100,
  lines: 2,
  rate: 160,
  hours: 12,
  riders: 90,
  minutes: 120,
}
const limits = {
  daily: [1, 5000],
  peak: [0, 15000],
  stock: [0, 150],
  lines: [0, 6],
  rate: [0, 400],
  hours: [0, 16],
  riders: [0, 500],
  minutes: [30, 300],
}
const hourWeight = [
  6, 4, 2, 2, 2, 4, 10, 22, 42, 65, 79, 77, 70, 68, 64, 60, 65, 70, 67, 63, 59, 50, 32, 17,
]
const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const zones = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island']
const pattern = [0, 1, 2, 0, 1, 0, 3, 2, 0, 1, 0, 2, 1, 3, 0, 4, 2, 1, 0, 0]
const totalWeight = 6 * hourWeight.reduce((x, y) => x + y, 0)
const lengths = [0.87, 0.91, 0.95, 1.01, 1.09, 1, 1.17]
const sum = (a) => a.reduce((x, y) => x + y, 0)
const percentile = (a, x) => (a.length ? a[Math.ceil(a.length * x) - 1] : null)
const gate = () => ({ stock: 0, production: 0, dispatch: 0 })
export function clock24(settings = {}) {
  const p = { ...clockBase }
  for (let [k, [a, b]] of Object.entries(limits)) {
    const v = +settings[k]
    if (Number.isFinite(v)) p[k] = Math.min(b, Math.max(a, Math.round(v)))
  }
  const normal = lengths.map((w) => Math.round(p.daily * w))
  normal[6] += 7 * p.daily - sum(normal)
  const jobs = [],
    orders = [],
    lots = [],
    routes = [],
    pending = zones.map(() => ({ items: [], cursor: 0 }))
  const ready = Array(p.riders).fill(-Infinity)
  let lot = 0,
    line = 0,
    received = 0,
    expired = 0,
    discarded = 0,
    consumed = 0,
    shipped = 0,
    unserved = 0
  let peakTransit = 0,
    peakQueue = 0,
    peakStock = 0,
    stockOnHand = 0
  const tick = 10,
    life = 2160,
    keep = 2160
  const days = labels.map((label, i) => ({
    label,
    total: i === 5 ? p.peak : normal[i],
    onTime: 0,
    late: 0,
    unserved: 0,
    issues: gate(),
    times: [],
  }))
  function fail(j, why) {
    j.status = 'Unserved'
    j.issue = j.issue || why
    unserved++
  }
  function current(q) {
    return q.items[q.cursor]
  }
  function checkPacked(t) {
    for (const q of pending)
      while (current(q)) {
        const j = current(q)
        if (t - j.placed < keep && t + p.minutes <= j.intake + life) break
        discarded++
        fail(j, 'dispatch')
        q.cursor++
      }
  }
  const maxDeparture = 1320 - p.minutes
  function send(t, local) {
    if (local < 480 || local > maxDeparture || local % 30 !== 0) return
    const final = local + 30 > maxDeparture
    for (let i = 0; i < ready.length; i++) {
      if (ready[i] > t) continue
      let z = -1,
        oldest = Infinity
      for (let k = 0; k < pending.length; k++) {
        const q = pending[k],
          j = current(q)
        if (!j) continue
        // Do not wait for a full route on the final wave or if the next risks a miss.
        if (
          q.items.length - q.cursor < 15 &&
          !final &&
          t + 30 + p.minutes <= Math.min(j.deadline, j.intake + life)
        )
          continue
        if (j.placed < oldest) {
          z = k
          oldest = j.placed
        }
      }
      if (z === -1) break
      const q = pending[z],
        n = Math.min(15, q.items.length - q.cursor)
      let r = {
        id: routes.length + 1,
        rider: i + 1,
        zone: zones[z],
        depart: t,
        count: n,
        last: t,
        back: t,
      }
      for (let k = 0; k < n; k++) {
        const j = q.items[q.cursor++]
        j.dispatch = t
        j.delivery = t + Math.ceil(p.minutes * (0.23 + (0.77 * k) / 14) - 1e-7)
        j.route = r.id
        j.rider = r.rider
        j.stop = k + 1
        j.status = j.delivery <= j.deadline ? 'On time' : 'Late'
        if (j.status === 'Late') j.issue = j.issue || 'dispatch'
        r.last = j.delivery
        shipped++
      }
      r.back = r.last + 30
      ready[i] = r.back
      routes.push(r)
    }
    peakTransit = Math.max(peakTransit, ready.filter((x) => x > t).length)
  }
  for (let d = -2; d <= 8; d++) {
    const dow = (d + 7) % 7,
      qty = d === 5 ? p.peak : normal[dow]
    const intake =
      d === 5 ? p.daily + Math.round((Math.max(0, p.peak - p.daily) * p.stock) / 100) : normal[dow]
    let count = 0,
      weight = 0,
      capacity = 0
    for (let local = 0; local < 1440; local += tick) {
      const t = d * 1440 + local
      weight += hourWeight[Math.floor(local / 60)]
      const target = Math.round((weight * qty) / totalWeight)
      while (count < target) {
        const z = pattern[(jobs.length * 7 + 11) % pattern.length]
        const j = {
          id: d >= 0 && d < 7 ? orders.length + 1 : 0,
          day: d,
          zone: zones[z],
          z,
          placed: t,
          deadline: t + 1440,
          intake: null,
          built: null,
          dispatch: null,
          delivery: null,
          route: null,
          rider: null,
          stop: null,
          status: 'Waiting',
          issue: null,
        }
        jobs.push(j)
        if (j.id) orders.push(j)
        count++
      }
      if (local === 330) {
        lots.push({ time: t, left: intake })
        stockOnHand += intake
        received += intake
        peakStock = Math.max(peakStock, stockOnHand)
      }
      while (lot < lots.length && (!lots[lot].left || lots[lot].time + life < t + tick + p.minutes)) {
        expired += lots[lot].left
        stockOnHand -= lots[lot].left
        lots[lot++].left = 0
      }
      while (line < jobs.length && jobs[line].placed + keep <= t)
        fail(jobs[line++], stockOnHand ? 'production' : 'stock')
      checkPacked(t)
      send(t, local)
      // At the deadline classify the queue only. The outcome can still be a late delivery.
      for (let k = line; k < jobs.length && jobs[k].deadline <= t; k++) {
        const j = jobs[k]
        if (!j.issue) j.issue = stockOnHand ? 'production' : 'stock'
      }
      peakQueue = Math.max(peakQueue, jobs.length - line)
      if (local < 360 || local >= 360 + p.hours * 60) continue
      const cumulative = Math.floor(((local + tick - 360) * p.lines * p.rate) / 60)
      let now = cumulative - capacity
      capacity = cumulative
      while (now > 0 && line < jobs.length && lot < lots.length) {
        const j = jobs[line++],
          s = lots[lot]
        j.intake = s.time
        j.built = t + tick
        pending[j.z].items.push(j)
        consumed++
        now--
        stockOnHand--
        if (--s.left === 0) lot++
      }
    }
  }
  const issues = gate(),
    times = []
  let example = null
  for (const j of orders) {
    const day = days[j.day]
    if (j.status === 'Waiting') throw Error('Incomplete scored order')
    if (j.issue) {
      day.issues[j.issue]++
      issues[j.issue]++
    }
    if (j.status === 'On time') day.onTime++
    else if (j.status === 'Late') day.late++
    else day.unserved++
    for (const k of ['placed', 'deadline', 'intake', 'built', 'dispatch', 'delivery'])
      if (j[k] !== null) j[k] /= 60
    j.elapsed = j.delivery === null ? null : j.delivery - j.placed
    if (j.elapsed !== null) {
      times.push(j.elapsed)
      day.times.push(j.elapsed)
    }
    if (
      !example ||
      (j.day === 5 &&
        (example.day !== 5 ||
          (j.status === 'Unserved' && example.status !== 'Unserved') ||
          (example.status !== 'Unserved' && j.elapsed > example.elapsed)))
    )
      example = j
  }
  function summarize(obj, a) {
    a.sort((x, y) => x - y)
    obj.service = obj.total ? obj.onTime / obj.total : 1
    obj.p95 = percentile(a, 0.95)
    obj.worst = percentile(a, 1)
  }
  for (const d of days) {
    summarize(d, d.times)
    delete d.times
  }
  const n = (k) => sum(days.map((x) => x[k]))
  const out = {
    p,
    total: orders.length,
    onTime: n('onTime'),
    late: n('late'),
    unserved: n('unserved'),
    days,
    peakDay: days[5],
    example,
    issues,
    orders,
    received,
    expired,
    discarded,
    consumed,
    remaining: stockOnHand,
    shipped,
    routes: routes.length,
    peakTransit,
    peakQueue,
    peakStock,
    routeLog: routes,
    allRequests: jobs.length,
    allUnserved: unserved,
    allWaiting: jobs.length - unserved - shipped,
    packedWaiting: consumed - discarded - shipped,
  }
  summarize(out, times)
  return out
}
