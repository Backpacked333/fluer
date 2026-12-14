import { presets, runDay } from './day.js'
export const plans = { ...presets, 'Faster routes': { ...presets['Long day'], eff: 90, road: 80 } }
export const header = [
  'Extra inbound minutes',
  'Lost efficiency points',
  'Extra road %',
  'On time',
  'Late',
  'Unserved',
  'Last drop minute',
  'Largest issue',
]
export function* sweep(p) {
  for (const delay of [0, 20, 40, 60, 90])
    for (const down of [0, 5, 10])
      for (const slowdown of [0, 10, 20, 30]) {
        let d = runDay({
          ...p,
          truckDelay: p.truckDelay + delay,
          eff: p.eff - down,
          road: Math.round(p.road * (1 + slowdown / 100)),
        })
        yield [
          delay,
          down,
          slowdown,
          d.out.onTime,
          d.out.late,
          d.missed,
          d.lastDrop || null,
          d.bottleneck,
        ]
      }
}

import { plant, cropNames } from './plant.js'
export function portfolios(config) {
  const mode = config.mode === 'buy' ? 'nj' : config.mode
  const purchased = plant({ ...config, mode: 'buy' })
  return Array.from({ length: 128 }, (_, mask) => {
    const shares = cropNames.map((_, i) => ((mask >> i) & 1) * 100)
    const m = plant({ ...config, mode, shares })
    const premium = (purchased.pretax - m.pretax) / (0.94 * config.gifts)
    return {
      mask,
      mode,
      shares,
      names: cropNames.filter((n, i) => shares[i]).join(' + ') || 'Buy all',
      own: m.share,
      installed: m.installed,
      funding: m.funding,
      profit: m.ni,
      priceGap: premium,
      gift: m.gift,
      energy: m.farmKwh,
      cash: m.cash,
      notes: m.flags.join(' '),
    }
  }).sort((a, b) => b.profit - a.profit)
}
