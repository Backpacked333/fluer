// Synthetic operating-day study. Absolute minutes from 00:00 NYC local.
// No traffic feed, weather feed, customer records or machine telemetry.
const normal = {
  gift: 877,
  recipe: [4, 5, 4, 3],
  hours: 10,
  start: 420,
  lines: 2,
  eff: 80,
  pack: 6,
  seconds: 40,
  routes: 60,
  days: 1.1,
  waves: 2,
  delay: 0,
  dwell: 0,
  slots: 448,
  cartSize: 16,
  half: 11.3,
  cool: 34,
  seed: 47,
  drive: 55,
  truckDelay: 0,
  cutoff: 1320,
  reject: 2,
  fleet: 24,
  road: 100,
}
const holiday = { ...normal, gift: 5260, pack: 8, routes: 351, fleet: 105 }
const surge = { ...holiday, start: 360, hours: 12, lines: 4, days: 6, waves: 5, fleet: 155 }
const long = { ...holiday, start: 120, hours: 20, days: 6, waves: 5, dwell: 120, slots: 720, fleet: 130 }
export const presets = {
  Normal: normal,
  Holiday: holiday,
  'Surge crew': surge,
  'Long day': long,
  'Late truck': { ...long, truckDelay: 170 },
  'Cold hold': { ...long, half: 59, cool: 212, slots: 448 },
  'Line fault': { ...long, delay: 270 },
  'Courier gap': { ...surge, fleet: 45, road: 150 },
}
export const stages = [
  ['harvest', 'Farm lot ready'],
  ['cool', 'Cooling complete'],
  ['ship', 'Truck departs'],
  ['receive', 'Hub received'],
  ['line', 'Line starts'],
  ['build', 'Bouquet built'],
  ['release', 'Ready to pack'],
  ['pack', 'Packed'],
  ['dispatch', 'Courier departs'],
  ['delivery', 'Doorstep'],
]
const names = ['Roses', 'Tulips', 'Lisianthus', 'Fillers'],
  baseRecipe = [4, 5, 4, 3]
const annual = [1972400, 2355100, 1821700, 1714150]
const zoneNames = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island']
const zonePattern = [0, 1, 2, 0, 1, 0, 3, 2, 0, 1, 0, 2, 1, 3, 0, 4, 2, 1, 0, 0]
const plus = (a) => a.reduce((x, y) => x + y, 0)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
function randomSequence(seed) {
  let k = seed >>> 0
  return () => {
    k = (Math.imul(1664525, k) + 1013904223) >>> 0
    return k / 4294967296
  }
}
function config(cfg) {
  let p = { ...normal, ...cfg }
  const ranges = {
    gift: [1, 12000],
    start: [120, 900],
    hours: [1, 24],
    lines: [1, 6],
    eff: [1, 100],
    pack: [1, 20],
    seconds: [5, 600],
    routes: [0, 1500],
    days: [0, 15],
    waves: [1, 12],
    delay: [0, 1440],
    dwell: [0, 480],
    slots: [0, 6000],
    cartSize: [1, 24],
    half: [1, 90],
    cool: [0, 480],
    drive: [0, 360],
    truckDelay: [0, 720],
    cutoff: [0, 1800],
    reject: [0, 100],
    fleet: [0, 750],
    road: [25, 300],
  }
  for (const [k, [min, max]] of Object.entries(ranges)) {
    let x = Number.isFinite(+p[k]) ? +p[k] : normal[k]
    p[k] = clamp(['days', 'half', 'reject'].includes(k) ? x : Math.round(x), min, max)
  }
  p.recipe = baseRecipe.map((v, i) =>
    clamp(Number.isFinite(+p.recipe?.[i]) ? Math.round(+p.recipe[i]) : v, 0, 35),
  )
  if (!plus(p.recipe)) p.recipe = baseRecipe.slice()
  return p
}
export function runDay(cfg = {}, orderId = 1) {
  const p = config(cfg),
    seed = p.seed >>> 0,
    roads = randomSequence(seed + 30091),
    rejects = randomSequence(seed + 881)
  const n = p.gift,
    S = plus(p.recipe),
    start = p.start,
    end = start + 60 * p.hours,
    sub = 164
  const endDispatch = Math.max(480, Math.ceil((end + 30) / 30) * 30),
    maxSpan = Math.max(endDispatch + 700, p.cutoff)
  const times = () => Object.fromEntries(stages.map(([k]) => [k, null]))
  const order = (id, zi) => ({
    id,
    zi,
    zone: zi < 0 ? 'Reserved subscriptions' : zoneNames[zi],
    times: times(),
    wave: null,
    line: null,
    cart: null,
    bench: null,
    route: null,
    stop: null,
    status: 'Waiting',
  })
  // Neighboring groups of orders share a zone. One final route may carry fewer than fifteen gifts.
  const orders = Array.from({ length: n }, (_, j) =>
    order(j + 1, zonePattern[(Math.floor(j / 15) + seed) % zonePattern.length]),
  )
  const subscriptions = Array.from({ length: sub }, (_, j) => order(-1 - j, -1))
  const availableByCrop = annual.map((a, j) =>
    Math.floor(Math.max(0, (a * p.days) / 365 - (a - 320000 * baseRecipe[j]) / 365)),
  )
  const cover = availableByCrop.map((x, j) => (p.recipe[j] ? Math.floor(x / p.recipe[j]) : Infinity))
  const cropCap = Math.min(...cover),
    limitingCrop = names[cover.indexOf(cropCap)]
  const other = 8605,
    truckCap = Math.max(0, Math.floor((p.waves * 49 * 480 - other) / S))
  const gross = Math.min(cropCap, truckCap, Math.ceil(n * 1.04))
  const cooling = Math.max(p.cool, Math.ceil(p.half * Math.log2(19 / 2)))
  const firstReserve = Math.max(sub * 14, Math.floor(other / p.waves)),
    reserveTail = other - firstReserve
  const waves = []
  let allocated = 0,
    received = 0,
    rejected = 0,
    broken = 0,
    surplus = 0
  for (let j = 0; j < p.waves; j++) {
    const reserve =
      j === 0
        ? firstReserve
        : Math.floor((reserveTail * j) / (p.waves - 1)) -
          Math.floor((reserveTail * (j - 1)) / (p.waves - 1))
    const quantity = Math.min(
      Math.ceil((gross - allocated) / (p.waves - j)),
      Math.floor((49 * 480 - reserve) / S),
    )
    const harvest = start - 120 + Math.floor(((end - start) * 0.72 * j) / p.waves)
    const cool = harvest + cooling,
      ship = cool + 15,
      receive = ship + p.drive + p.truckDelay + 10
    const culled = p.recipe.map((r) => {
      let c = 0
      for (let x = 0; x < quantity * r; x++) if (rejects() < p.reject / 100) c++
      return c
    })
    const good = Math.min(
      ...p.recipe.map((r, i) => (r ? Math.floor((quantity * r - culled[i]) / r) : Infinity)),
    )
    const accepted = Math.min(good, n - received)
    const clocks = { harvest, cool, ship, receive }
    const assign = (o) => {
      Object.assign(o.times, clocks)
      o.wave = j + 1
    }
    if (!j) subscriptions.forEach(assign)
    for (let k = received; k < received + accepted; k++) assign(orders[k])
    const usable = quantity * S - plus(culled)
    waves.push({
      id: j + 1,
      ...clocks,
      reserve,
      gross: quantity,
      accepted,
      good,
      culled,
      stems: quantity * S,
      byCrop: p.recipe.map((r) => r * quantity),
      carts: Math.ceil((quantity * S + reserve) / 480),
    })
    allocated += quantity
    received += accepted
    rejected += plus(culled)
    broken += usable - good * S
    surplus += good - accepted
  }
  const possible = Math.min(n, cropCap, truckCap, allocated)
  const jobs = subscriptions.concat(orders.slice(0, received))
  const zoneQueues = zoneNames.map(() => []),
    remaining = zoneNames.map(() => 0)
  for (const o of orders.slice(0, received)) remaining[o.zi]++
  const active = Array.from({ length: p.lines }, () => ({ task: null, seconds: 0 }))
  const benches = Array.from({ length: p.pack }, () => ({ task: null, seconds: 0 }))
  const effective = (Math.min(4250 / 21, 4250 / S) * p.eff) / 100
  const duration = (o) => 3600 / (o.id > 0 ? effective : ((4250 / 21) * p.eff) / 100)
  const carts = [],
    queue = [],
    waiting = [],
    trips = [],
    events = new Map()
  const capacity = Math.floor(p.slots / p.cartSize)
  let cursor = 0,
    packCursor = 0,
    building = 0,
    openCart = null,
    occupied = 0,
    peakWet = 0,
    peakCarts = 0,
    peakQueue = 0
  let wet = 0,
    blockTime = 0,
    deadTime = 0,
    assembled = 0,
    finished = 0,
    builtSubs = 0,
    packedSubs = 0,
    dispatched = 0
  let earlyDeliveries = 0,
    lateDeliveries = 0,
    shipped = 0,
    harvested = 0,
    cooled = 0,
    arrived = 0,
    departedWave = 0
  let lastDrop = 0,
    lastPack = 0,
    maxActive = 0
  const future = Array.from({ length: p.fleet }, (_, i) => ({ id: i + 1, until: 0 }))
  const series = []
  const release = (o, t) => {
    o.times.release = t
    queue.push(o)
  }
  function seal(t) {
    if (!openCart) return
    const a = openCart
    a.seal = t
    a.release = t + p.dwell
    a.free = a.release + 4
    waiting.push(a)
    openCart = null
  }
  function admit(o, t) {
    if (p.dwell) {
      if (!openCart) {
        if (occupied >= capacity) return false
        openCart = { id: carts.length + 1, started: t, ids: [], seal: null, release: null, free: null }
        carts.push(openCart)
        occupied++
      }
      openCart.ids.push(o.id)
      o.cart = openCart.id
      wet++
      if (openCart.ids.length === p.cartSize) seal(t)
    } else release(o, t)
    o.times.build = t
    if (o.id > 0) assembled++
    else builtSubs++
    building--
    return true
  }
  function depart(t) {
    let free = future.filter((x) => x.until <= t)
    const pool = zoneQueues.map((q, i) => ({ q, i }))
    while (free.length && trips.length < p.routes) {
      let candidates = pool.filter(
        ({ q, i }) => q.length > 0 && (q.length >= 15 || !remaining[i] || t === endDispatch),
      )
      if (!candidates.length) break
      candidates.sort((a, b) => a.q[0].times.pack - b.q[0].times.pack || a.i - b.i)
      const { q, i } = candidates[0],
        manifest = q.splice(0, 15),
        courier = free.pop()
      const trip = {
        id: trips.length + 1,
        courier: courier.id,
        zone: zoneNames[i],
        depart: t,
        ids: manifest.map((o) => o.id),
      }
      const base = [25, 27, 19, 33, 51][i],
        factor = p.road / 100
      const leg = Math.ceil((base + roads() * 10) * factor)
      let at = t + leg
      manifest.forEach((o, j) => {
        if (j) at += Math.ceil((4 + roads() * 3) * factor)
        o.times.dispatch = t
        o.times.delivery = at
        o.route = trip.id
        o.stop = j + 1
        o.courier = courier.id
        events.set(at, (events.get(at) || 0) + 1)
      })
      trip.last = at
      trip.back = at + leg + 10
      courier.until = trip.back
      lastDrop = Math.max(lastDrop, at)
      dispatched += manifest.length
      trips.push(trip)
    }
  }
  for (let t = 0; t <= Math.max(maxSpan, waves.at(-1).receive); t++) {
    for (const w of waves) {
      if (t === w.harvest) harvested += w.gross
      if (t === w.cool) cooled += w.gross
      if (t === w.ship) shipped += w.gross
      if (t === w.receive) {
        arrived += w.accepted
        departedWave++
      }
    }
    let blocked = false,
      starved = false
    // A cart sealing at minute k enters hold as a single batch. Release all its positions together.
    for (let j = waiting.length - 1; j >= 0; j--) {
      const a = waiting[j]
      if (a.release === t) {
        for (const id of a.ids) release(id > 0 ? orders[id - 1] : subscriptions[-id - 1], t)
        wet -= a.ids.length
      }
      if (a.free === t) {
        occupied--
        waiting.splice(j, 1)
      }
    }
    if (t > start && t <= end) {
      for (let j = 0; j < active.length; j++) {
        if (!j && t > start + 60 && t <= start + 60 + p.delay) continue
        const a = active[j]
        let secs = 60
        while (secs > 1e-8) {
          if (!a.task) {
            if (cursor >= jobs.length) break
            if (jobs[cursor].times.receive > t - 1) {
              starved = true
              break
            }
            if (p.dwell && !openCart && occupied >= capacity) {
              blocked = true
              break
            }
            a.task = jobs[cursor++]
            building++
            a.seconds = duration(a.task)
            a.task.times.line = t - 1
            a.task.line = j + 1
          }
          const worked = Math.min(secs, a.seconds)
          a.seconds -= worked
          secs -= worked
          if (a.seconds > 1e-8) break
          if (!admit(a.task, t)) {
            blocked = true
            break
          }
          a.task = null
        }
      }
      if (openCart && ((cursor === jobs.length && building === 0) || t === end)) seal(t)
      if (blocked) blockTime++
      if (starved) deadTime++
      for (let j = 0; j < benches.length; j++) {
        const a = benches[j]
        let secs = 60
        while (secs > 1e-8) {
          if (!a.task) {
            if (packCursor >= queue.length || queue[packCursor].times.release > t - 1) break
            a.task = queue[packCursor++]
            a.seconds = p.seconds / 0.8
            a.task.bench = j + 1
          }
          const worked = Math.min(secs, a.seconds)
          secs -= worked
          a.seconds -= worked
          if (a.seconds > 1e-8) break
          const o = a.task
          o.times.pack = t
          if (o.id > 0) {
            finished++
            remaining[o.zi]--
            zoneQueues[o.zi].push(o)
            lastPack = t
          } else packedSubs++
          a.task = null
        }
      }
    }
    if (t >= 480 && t <= endDispatch && t % 30 === 0) depart(t)
    if (t <= p.cutoff) earlyDeliveries += events.get(t) || 0
    else lateDeliveries += events.get(t) || 0
    const couriers = future.reduce((k, x) => k + (x.until > t ? 1 : 0), 0),
      queued = assembled + builtSubs - wet - finished - packedSubs
    maxActive = Math.max(couriers, maxActive)
    peakWet = Math.max(peakWet, wet)
    peakCarts = Math.max(peakCarts, occupied)
    peakQueue = Math.max(peakQueue, queued)
    series.push({
      t,
      harvested,
      cooled,
      shipped,
      arrived,
      built: assembled,
      wet,
      packed: finished,
      sent: dispatched,
      delivered: earlyDeliveries + lateDeliveries,
      onTime: earlyDeliveries,
      late: lateDeliveries,
      queued,
      couriers,
      blocked: blockTime,
      carts: occupied,
      loads: departedWave,
      routes: trips.length,
      staged: finished - dispatched,
      subs: packedSubs,
      starved: deadTime,
    })
    if (t >= Math.max(p.cutoff, endDispatch, lastDrop, waves.at(-1).receive) && !waiting.length) break
  }
  const out = series.at(-1),
    losses = {}
  const noStock = Math.max(0, n - cropCap)
  for (const o of orders) {
    const t = o.times
    o.status =
      t.delivery !== null
        ? t.delivery <= p.cutoff
          ? 'On time'
          : 'Late delivery'
        : t.dispatch !== null
          ? 'On road'
          : t.pack !== null
            ? 'Courier capacity'
            : t.build !== null
              ? t.release === null || t.release >= end
                ? 'Wet dwell'
                : 'Packing'
              : t.receive !== null
                ? t.receive >= end
                  ? 'Inbound delay'
                  : blockTime > 0
                    ? 'Wet capacity'
                    : deadTime > p.hours * 24
                      ? 'Stock timing'
                      : 'Line capacity'
                : o.id <= possible
                  ? 'Grade loss'
                  : o.id <= n - noStock
                    ? 'Inbound carts'
                    : limitingCrop + ' stock'
    if (o.status !== 'On time') losses[o.status] = (losses[o.status] || 0) + 1
  }
  const bottleneck = Object.keys(losses).sort((a, b) => losses[b] - losses[a])[0] || 'Covered'
  const missed = n - out.delivered,
    crafted = assembled - out.delivered,
    boxed = finished - out.delivered
  const crew = p.lines * 5 + p.pack + 2,
    earlyHours = Math.max(0, Math.min(end, 420) - start) / 60,
    extraHours = Math.max(0, end - Math.max(1020, start)) / 60
  const early = (earlyHours * crew * 12 * n) / (n + sub),
    overtime = (extraHours * crew * 12 * n) / (n + sub)
  const late = lateDeliveries * 20,
    spent = missed * 16,
    unused = broken + surplus * S + (received - assembled) * S
  const waste = rejected * 1.63 + unused * 0.2 * 1.63 + crafted * S * 1.63 + boxed * 7.5
  const lost = missed * 36.48,
    recipeCost = (S - 16) * 1.63 * out.delivered
  const base = n * 36.48,
    extra = early + overtime + late + spent + waste + lost + recipeCost,
    margin = base - extra
  const costs = {
    base,
    early,
    overtime,
    late,
    waste,
    lost,
    spent,
    recipeCost,
    extra,
    margin,
    perGift: margin / n,
  }
  return {
    p,
    stages,
    span: out.t,
    series,
    out,
    order: orders[clamp(Math.round(+orderId) || 1, 1, n) - 1],
    orders,
    costs,
    losses,
    bottleneck,
    short: n - out.onTime,
    missed,
    peakWet,
    peakCarts,
    peakQueue,
    maxActive,
    blockTime,
    deadTime,
    trips,
    waves,
    carts,
    subscriptions,
    effective,
    capacity,
    sub,
    cropCap,
    truckCap,
    allocated,
    received,
    rejected,
    broken,
    surplus,
    unused,
    limitingCrop,
    cooling,
    lastPack,
    lastDrop,
    start,
    end,
    endDispatch,
    availableByCrop,
  }
}
