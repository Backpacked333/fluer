import { plant } from './plant.js'
export const targetDefaults = {
  count: 18,
  fee: 0,
  rose: 114,
  usable: 90,
  greens: 200,
  wrap: 300,
  labor: 325,
  drop: 900,
  cac: 400,
  burden: 550,
  peak: 150,
  peakdrop: 300,
  share: 10,
  goal: 15,
  credits: 3,
}
export const cases50 = {
  'Listed price': targetDefaults,
  'Separate delivery': { ...targetDefaults, fee: 15 },
  'Cost targets': {
    ...targetDefaults,
    rose: 80,
    usable: 94,
    wrap: 275,
    labor: 300,
    drop: 860,
    cac: 200,
    peak: 115,
    peakdrop: 150,
  },
  'Holiday shock': { ...targetDefaults, rose: 114, peak: 200, peakdrop: 600, share: 15 },
}
export function pledge(o = {}) {
  let p = { ...targetDefaults, ...o },
    bill = 50 + p.fee,
    net = bill * (1 - p.credits / 100),
    goal = p.goal / 100,
    card = bill * 0.03 + 0.3,
    required = p.count / (p.usable / 100)
  function run(s) {
    let factor = 1 + s * (p.peak / 100 - 1),
      flower = (required * p.rose * factor) / 100,
      drop = (p.drop + s * p.peakdrop) / 100
    const packed = flower + (p.greens + p.wrap + p.labor) / 100,
      delivered = packed + drop
    let other = delivered - flower + (p.cac + p.burden) / 100
    const cost = delivered + (p.cac + p.burden) / 100 + card,
      profit = net - cost,
      margin = profit / net
    const available = net * (1 - goal) - card - other
    return {
      flower,
      drop,
      packed,
      delivered,
      cost,
      profit,
      margin,
      cap: available / required,
      baseCap: available / required / factor,
      needed: (cost - 0.03 * bill) / ((1 - p.credits / 100) * (1 - goal) - 0.03),
      gap: net * goal - profit,
      breakEven: (cost - 0.03 * bill) / (1 - p.credits / 100 - 0.03),
    }
  }
  const normal = run(0),
    peak = run(1),
    year = run(p.share / 100)
  return {
    p,
    bill,
    net,
    card,
    goal,
    required,
    normal,
    peak,
    year,
    target: net * goal,
    volume: 320000 * year.profit,
  }
}
export function compareOld(count, fee) {
  return ['buy', 'nj', 'queens'].map((mode, i) => {
    const v = plant({ mode, price: 50, fee, recipe: [count, 0, 0, 4] })
    return {
      facility: ['Purchased stems', 'New Jersey', 'Queens indoor'][i],
      installed: v.installed,
      packed: v.packed,
      delivered: v.gift,
      contribution: v.giftContribution,
      netIncome: v.ni,
      breakEven: v.breakPrice + fee,
    }
  })
}
export function roadBill(c) {
  const trips = c.routeLog.filter((t) => t.depart >= 0 && t.depart < 168 * 60)
  const count = trips.reduce((s, t) => s + t.count, 0),
    hours = trips.reduce((s, t) => s + (t.back - t.depart) / 60, 0)
  return {
    count,
    stops: trips.length ? count / trips.length : 0,
    hours,
    cost: count ? (42 * hours) / count + 1.5 : null,
  }
}
