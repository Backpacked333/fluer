export const blank = {
  gift: 877,
  hours: 10,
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
  lux: 240,
  run: 4800,
  lis: 365,
  trays: 72,
  grade: 90,
  rootdays: 21,
  finish: 28,
  racklight: 400,
  rackhours: 22,
  half: 11.3,
  cool: 34,
  recipe: [4, 5, 4, 3],
}
export const cases = {
  Normal: {},
  Holiday: { gift: 5260, pack: 8, routes: 351, days: 1.1, waves: 2 },
  'Reserve stock': { gift: 5260, pack: 8, routes: 351, days: 6, waves: 5 },
  'Surge crew': { gift: 5260, pack: 8, routes: 351, days: 6, waves: 5, lines: 4, hours: 12 },
  'Wet hold': { gift: 5260, pack: 8, routes: 351, days: 6, waves: 5, lines: 4, hours: 12, dwell: 120 },
  'Larger hold': {
    gift: 5260,
    pack: 8,
    routes: 351,
    days: 6,
    waves: 5,
    lines: 4,
    hours: 12,
    dwell: 120,
    slots: 1296,
  },
  'Long day': {
    gift: 5260,
    pack: 8,
    routes: 351,
    days: 6,
    waves: 5,
    lines: 2,
    hours: 20,
    dwell: 120,
    slots: 720,
  },
  'Line outage': { gift: 3000, pack: 6, routes: 220, days: 4, waves: 3, delay: 180 },
}
export const sum = (a) => a.reduce((x, y) => x + y, 0)
export function sim(p) {
  const stems = sum(p.recipe),
    sub = 164,
    span = p.hours * 60,
    loss = p.eff / 100,
    costs = [1.1, 0.95, 1.6, 0.62],
    buy = p.recipe.reduce((s, x, j) => s + x * costs[j], 0) / 0.88
  const avg = [1972400, 2355100, 1821700, 1714150],
    other = avg.map((x, i) => (x - 320000 * [4, 5, 4, 3][i]) / 365)
  const max = [
    ...avg.map((x, i) => (p.recipe[i] ? ((x * p.days) / 365 - other[i]) / p.recipe[i] : Infinity)),
  ]
  const capStock = Math.max(0, Math.floor(Math.min(...max))),
    maxCart = Math.max(0, Math.floor((49 * p.waves * 480 - 8605) / stems))
  const available = Math.min(p.gift, capStock, maxCart),
    effective = loss * Math.min(4250 / stems, 4250 / 21),
    packRate = (3600 / p.seconds) * p.pack * 0.8,
    maxRoutes = p.routes * 15,
    stop = Math.min(p.delay, span - 60)
  let made = 0,
    finished = 0,
    carry = 0,
    done = 0,
    series = [],
    peakQueue = 0,
    stocked = 0,
    blocked = 0,
    peakWet = 0,
    wet = 0
  let releases = new Uint32Array(span + 1 + p.dwell)
  // Pre-stage planned waves. Orders are known before the shift. Subscriptions run first.
  for (let i = 0; i <= span; i++) {
    if (i) {
      const inlet = Math.floor(
        (available * Math.min(p.waves, Math.floor(((i - 1) * p.waves) / (span * 0.85)) + 1)) / p.waves,
      )
      stocked = inlet
      let n = p.lines - (i > 60 && i <= 60 + stop ? 1 : 0)
      let last = made
      let possible = carry + (effective * n) / 60
      let inc = Math.min(inlet + sub - made, Math.floor(possible + 1e-8))
      wet -= releases[i]
      if (p.dwell) {
        let space = p.slots - wet
        if (inc > space) blocked++
        inc = Math.min(space, inc)
        wet += inc
        releases[i + p.dwell] = inc
        peakWet = Math.max(peakWet, wet)
      }
      made += inc
      carry = Math.min(0.999999, possible - Math.floor(possible))
      const queue = Math.max(0, last - finished - (wet - (p.dwell ? inc : 0))),
        action = done + packRate / 60
      let f = Math.min(queue, Math.floor(action + 1e-8))
      done = Math.min(0.999999, action - Math.floor(action))
      finished += f
      peakQueue = Math.max(peakQueue, made - finished - wet)
    }
    series.push({
      t: i,
      ready: stocked,
      built: Math.max(0, made - sub),
      packed: Math.max(0, finished - sub),
      sent: Math.min(Math.max(0, finished - sub), maxRoutes),
      q: made - finished - wet,
      wet,
    })
  }
  const out = series.at(-1),
    short = p.gift - out.sent,
    supply =
      capStock <= maxCart
        ? ['Roses', 'Tulips', 'Lisianthus', 'Fillers'][max.indexOf(Math.min(...max))] + ' stock'
        : 'Inbound carts'
  const limits = [
    ['Stem supply', capStock],
    ['Inbound carts', maxCart],
    ['Bouquet line', Math.max(0, Math.floor(effective * (p.lines * p.hours - stop / 60) - sub))],
    ['Gift packing', Math.max(0, Math.floor((packRate * (span - 1)) / 60) - sub)],
    ['Courier slots', maxRoutes],
  ]
  if (p.dwell)
    limits.splice(3, 0, [
      'Wet hold ceiling',
      Math.max(0, Math.floor((span - 1) / p.dwell) * p.slots - sub),
    ])
  let bottleneck = short
    ? out.sent < out.packed
      ? 'Courier slots'
      : p.dwell && blocked && out.q < 20
        ? 'Wet hold'
        : out.packed < out.built - 1 && out.q > (effective * p.lines) / 60 + 1
          ? 'Gift packing'
          : out.built < available
            ? 'Bouquet line'
            : out.wet
              ? 'Hydration dwell'
              : available < p.gift
                ? supply
                : 'Last pack'
    : 'Covered'
  const bulbs = 2355100 / 0.8 / (p.grade / 100),
    starts = bulbs / (p.trays * 365),
    root = Math.ceil(starts * p.rootdays),
    finish = Math.ceil(starts * p.finish)
  const fixtures = Math.ceil((10720 * p.lux) / (2150 * 0.8)),
    lights = fixtures * 0.7 * p.run,
    lis = Math.ceil(1821700 / 0.8 / p.lis)
  const temp = 1 + 19 * 2 ** (-p.cool / p.half),
    cartNeed = Math.ceil((p.gift * stems + 8605) / 480),
    daysNeed = Math.max(...avg.map((x, i) => ((p.gift * p.recipe[i] + other[i]) * 365) / x))
  return {
    blocked,
    peakWet,
    limits,
    out,
    short,
    stems,
    buy,
    capStock,
    maxCart,
    available,
    maxRoutes,
    series,
    span,
    effective,
    packRate,
    peakQueue,
    bottleneck,
    bulbs,
    starts,
    root,
    finish,
    fixtures,
    lights,
    lis,
    temp,
    cartNeed,
    daysNeed,
  }
}
