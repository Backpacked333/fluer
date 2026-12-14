import { sim } from './model.js'
const $ = (i) => document.getElementById(i),
  n = (i) => Math.ceil(i).toLocaleString('en-US'),
  fmt = (v) =>
    v.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })
let date = '2027-02-12',
  type = 0,
  extra = 2
export function planCrop(modal, p) {
  modal(
    'Crop calendar',
    '<div id="reader"><p>Set the cut date for the current gift orders. Work backward from the cultivar, cold program and greenhouse time. This exercise covers gifts only.</p><div class="calendar"><label>Target cut date<input id="cut" type="date" min="2025-01-01" max="2040-12-31" value="' +
      date +
      '"></label><label>Tulip cultivar<select id="cult"><option>Ad Rem</option><option>Angelique</option><option>Study batch</option></select></label><label>Extra chilling<select id="week"><option>0 weeks</option><option>1 week</option><option>2 weeks</option><option>3 weeks</option></select></label></div><div id="batch"></div></div>',
  )
  $('cult').selectedIndex = type
  $('week').selectedIndex = extra
  function paint() {
    if (!$('cut').value || !$('cut').validity.valid) {
      $('batch').innerHTML = '<p>Select a cut date between 2025 and 2040.</p>'
      return
    }
    date = $('cut').value
    type = $('cult').selectedIndex
    extra = $('week').selectedIndex
    let days = [23, 25, p.finish][type],
      weeks = [17, 17, 16][type] + extra,
      dt = new Date(date + 'T12:00:00Z'),
      back = (x) => fmt(new Date(+dt - 86400000 * x)),
      r = p.recipe,
      z = sim(p),
      plant = Math.ceil((r[1] * p.gift) / (p.grade / 100) / ((p.sell ?? 80) / 100)),
      trays = Math.ceil(plant / p.trays),
      short = type === 1
    $('batch').innerHTML =
      '<div class="stats mt">' +
      [
        ['Gift orders', p.gift],
        ['Tulips needed', p.gift * r[1]],
        ['Trays to reserve', trays],
      ]
        .map(([k, s]) => '<div><span class="small">' + k + '</span><b>' + n(s) + '</b></div>')
        .join('') +
      '</div><h3>Tulip batch</h3><p>' +
      weeks +
      ' cold weeks including ' +
      p.rootdays +
      ' rooting days. Allow ' +
      days +
      ' greenhouse days. Reserve ' +
      n(plant) +
      ' bulbs or ' +
      n(trays * p.trays) +
      ' with whole trays. The buffer assumes ' +
      p.grade +
      '% grade acceptance and ' +
      (p.sell ?? 80) +
      '% sell-through.</p>' +
      [
        [back(weeks * 7 + days), 'Start the documented supplier cold program'],
        [back(days + p.rootdays), 'Plant trays for rooting and verify the cold credit'],
        [back(days), 'Move trays into forcing after root inspection'],
        [back(0), 'Inspect color, usable length and marketable stems'],
      ]
        .map(([d, s]) => '<div class="eventrow"><b>' + d + '</b><span>' + s + '</span></div>')
        .join('') +
      '<div class="readout">' +
      (type === 2
        ? 'Study batch uses the reference 28-day finishing window. Confirm the 16-week base with the supplier.'
        : 'Cornell’s Dutch reference lists ' +
          (short ? '35 cm for Angelique' : '45 cm for Ad Rem') +
          '. ' +
          (short ? 'This falls below even a 40 cm cut specification. ' : '') +
          'Test length before promising a 50 cm bouquet. Allow for cultivar, US location and trimming.') +
      '</div>' +
      '<h3>Related orders</h3><p>Reserve ' +
      n(r[0] * p.gift) +
      ' qualifying roses from established blocks, ' +
      n(r[2] * p.gift) +
      ' lisianthus and ' +
      n(r[3] * p.gift) +
      ' supporting stems. At 450 qualifying roses per picker-hour, these gifts require ' +
      n((r[0] * p.gift) / 450) +
      ' rose cutting hours. For a conventional 105-day lisianthus crop, transplant around ' +
      back(105) +
      ' and prepare beds from ' +
      back(112) +
      '.</p><p>The entire shift, including other channels, needs ' +
      z.daysNeed.toFixed(2) +
      ' normal sales days of its tightest crop. Reserve incoming lots by variety. A date projection cannot confirm flowering or vase life.</p><a target="_blank" rel="noopener" href="https://hort.cornell.edu/bulb/forcing/cut_tulips/adrem.html">Cornell · Ad Rem</a><a target="_blank" rel="noopener" href="https://hort.cornell.edu/bulb/forcing/cut_tulips/angelique.html">Cornell · Angelique</a>'
  }
  for (let i of ['cut', 'cult', 'week']) $(i).onchange = paint
  paint()
}
