import { planCrop } from './calendar.js'
import {
  Layers3,
  CalendarDays,
  Factory,
  Warehouse,
  Sprout,
  Snowflake,
  Building2,
  Flower2,
  ClipboardList,
  BookOpen,
  Play,
  Pause,
  Move,
  ZoomIn,
  ZoomOut,
  Focus,
  Layers,
  MapPin,
  Image,
  X,
  Download,
  SkipBack,
  SkipForward,
  Scan,
  LocateFixed,
  Maximize2,
} from 'lucide'
import { viewer } from './view.js'
import { names, palette } from './recipe.js'
import { places, ids, titles, subtitles, chapters, expl } from './facts.js'
import { sim, cases, blank, sum } from './model.js'
import roseBook from './roses.json'
import bulbBook from './bulbs.json'
import robotBook from './robots.json'
import coldBook from './storage.json'
import bouquetBook from './bouquets.json'
import utilities from './utils.json'
const books = [...roseBook, ...bulbBook, ...robotBook, ...coldBook, ...bouquetBook, ...utilities]
const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)],
  n = (x, d = 0) => x.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d })
const icon = (arr, cls = '') =>
  '<svg class="' +
  cls +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  arr
    .map(
      ([key, values]) =>
        '<' +
        key +
        ' ' +
        Object.entries(values)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
const p = { ...blank, recipe: blank.recipe.slice() }
const ui = {
  gift: ['Gift orders', 50, 8000, 1],
  hours: ['Shift hours', 6, 20, 1, ' h'],
  lines: ['Active lines', 1, 4, 1],
  eff: ['Line efficiency', 35, 100, 1, '%'],
  pack: ['Packing benches', 1, 8, 1],
  seconds: ['Packing cycle', 20, 100, 1, ' s'],
  routes: ['Courier shifts', 10, 550, 1],
  days: ['Available crop', 0.5, 9, 0.1, ' d'],
  waves: ['Cart waves', 1, 8, 1],
  delay: ['One line down', 0, 300, 15, ' min'],
  dwell: ['Wet hold', 0, 150, 15, ' min'],
  slots: ['Wet positions', 16, 1600, 16],
  lux: ['Canopy light', 100, 350, 5, ' µmol/m²/s'],
  run: ['Annual lamp hours', 2000, 6500, 100, ' h'],
  lis: ['Lisianthus yield', 160, 540, 5, ' /m²'],
  trays: ['Bulbs per tray', 40, 80, 1],
  grade: ['Grade yield', 60, 100, 1, '%'],
  rootdays: ['Rooting', 14, 35, 1, ' d'],
  finish: ['Finishing', 18, 42, 1, ' d'],
  half: ['Cooling half-time', 5, 60, 0.1, ' min'],
  cool: ['Time on air', 0, 240, 1, ' min'],
  racklight: ['Canopy light', 100, 500, 10, ' µmol/m²/s'],
  rackhours: ['Light per day', 8, 24, 1, ' h'],
}
let view = 5,
  item = 0,
  tags = [],
  chosen = 'Normal',
  camera,
  dialog = $('modal'),
  vSpeed = 1
$('nav').innerHTML = places
  .map(
    (s, i) =>
      '<button role="tab" data-id="' +
      i +
      '">' +
      icon([Factory, Warehouse, Sprout, Snowflake, Building2, Flower2, ClipboardList, Layers3][i]) +
      s +
      '</button>',
  )
  .join('')
$('calendar').innerHTML = icon(CalendarDays) + '<span class="desk">Crop calendar</span>'
$('calendar').onclick = () => planCrop(modal, p)
$('read').innerHTML = icon(BookOpen) + '<span class="desk">Field guide</span>'
$('run').innerHTML = icon(Play) + 'Run shift'
$('tools').innerHTML = [
  ['home', Scan, 'Fit model'],
  ['plan', Layers, 'Plan view'],
  ['pan', Move, 'Pan instead of orbit'],
  ['plus', ZoomIn, 'Zoom in'],
  ['minus', ZoomOut, 'Zoom out'],
  ['tags', MapPin, 'Station labels'],
  ['picture', Image, 'Switch between studio still and 3D'],
]
  .map(
    ([id, v, t], j) =>
      (j === 3 || j === 5 ? '<div class="gap"></div>' : '') +
      '<button id="' +
      id +
      '" title="' +
      t +
      '" aria-label="' +
      t +
      '" ' +
      (j === 5 ? 'aria-pressed="true"' : '') +
      '>' +
      icon(v) +
      '</button>',
  )
  .join('')
function range(k) {
  let [t, a, b, s, u = ''] = ui[k]
  return (
    '<label><div class="spread"><span>' +
    t +
    '</span><output data-out="' +
    k +
    '">' +
    n(p[k], k === 'days' || k === 'half' ? 1 : 0) +
    u +
    '</output></div><input data-key="' +
    k +
    '" aria-label="' +
    t +
    '" type="range" min="' +
    a +
    '" max="' +
    b +
    '" step="' +
    s +
    '" value="' +
    p[k] +
    '"></label>'
  )
}
function connect(parent, fn) {
  for (let s of parent.querySelectorAll('[data-key]'))
    s.oninput = () => {
      let k = s.dataset.key
      p[k] = +s.value
      chosen = ''
      for (let t of all('[data-out="' + k + '"]'))
        t.innerText = n(p[k], k === 'days' || k === 'half' ? 1 : 0) + (ui[k][4] || '')
      fn(k)
    }
}
const hubExplanations = expl[4].slice()
function updateHub() {
  const wet = p.lines === 2 && p.dwell > 0 && p.slots === 720
  expl[4][1] = wet
    ? 'The wider 21 × 8 m bays reserve access for replenishment and service. In the Long day layout, a second shift replaces the two additional machines.'
    : hubExplanations[1]
  expl[4][2] = wet
    ? 'The 21 × 8 m hydration room fits 45 trolley positions. At 16 bouquets each, that is 720 places. Test loaded dimensions and staggered release before counting this throughput.'
    : hubExplanations[2]
  if (view === 4) $('subtitle').textContent = wet ? 'Queens · Two lines and a 45-cart hold' : subtitles[4]
}
function navigate(i, stay = false) {
  view = i
  item = 0
  tags = camera.load(i, stay)
  $('title').textContent = titles[i]
  $('subtitle').textContent = subtitles[i]
  updateHub()
  all('[data-id]').forEach((b, j) => {
    b.setAttribute('aria-selected', j === i)
    if (j === i) b.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' })
  })
  sidebar()
  if (!stay) {
    $('panel').scrollTop = 0
    window.scrollTo(0, 0)
  }
}
function pick(j) {
  item = (j + tags.length) % tags.length
  camera.focus(item)
  if (view === 6) return
  $('selected').textContent = tags[item]
  $('desc').textContent = expl[view][item]
  all('.station').forEach((b, i) => b.classList.toggle('on', i === item))
  $('panel').scrollTop = 0
  if (innerWidth <= 750 && innerHeight > 520 && window.scrollY > 120)
    window.scrollTo({ top: 104, behavior: 'instant' })
}
function pickRecipe(i, d) {
  const next = sum(p.recipe) + d
  if (next < 10 || next > 27 || p.recipe[i] + d < 0) return
  p.recipe[i] += d
  chosen = ''
  let y = window.scrollY,
    r = $('panel').scrollTop
  navigate(6, true)
  $('panel').scrollTop = r
  window.scrollTo(0, y)
}
function sidebar() {
  let panel = $('panel')
  let ix = [
    ['lis'],
    ['lux', 'run'],
    ['trays', 'grade', 'rootdays', 'finish'],
    ['half', 'cool'],
    ['lines', 'pack'],
    ['eff'],
    [],
    ['racklight', 'rackhours', 'lis'],
  ][view]
  const sub =
    view === 6
      ? '<h2>' +
        sum(p.recipe) +
        ' stems</h2><p>Change the mix and inspect the spiral. The line, stem budget and shift model use your recipe.</p><hr><div class="stack">' +
        names
          .map(
            (nm, i) =>
              '<div class="spread"><div class="row"><span class="swatch" style="background:' +
              palette[i] +
              '"></span>' +
              nm +
              '</div><div class="row stepper"><button aria-label="Remove ' +
              nm +
              '" data-dec="' +
              i +
              '" ' +
              (sum(p.recipe) === 10 || p.recipe[i] === 0 ? 'disabled' : '') +
              '>−</button><span>' +
              p.recipe[i] +
              '</span><button aria-label="Add ' +
              nm +
              '" data-inc="' +
              i +
              '" ' +
              (sum(p.recipe) === 27 ? 'disabled' : '') +
              '>+</button></div></div>',
          )
          .join('') +
        '</div><button class="link mt" id="resetMix">Restore original mix</button><div class="small">10–27 stems across nine pockets. Every physical recipe still needs testing for head size, stem strength and balance.</div>'
      : '<h2 id="selected">' +
        tags[item] +
        '</h2><p id="desc">' +
        expl[view][item] +
        '</p><hr>' +
        tags
          .map(
            (s, i) =>
              '<button class="station ' +
              (i === item ? 'on' : '') +
              '" data-st="' +
              i +
              '"><span class="num">' +
              (i + 1) +
              '</span>' +
              s +
              icon(Focus, 'spot') +
              '</button>',
          )
          .join('') +
        '<hr><h3>' +
        [
          'Growing area',
          'Rose lighting',
          'Tray demand',
          'Dry rose cartons',
          'Shift layout',
          'Line capacity',
          'Mix',
          'Indoor lighting',
        ][view] +
        '</h3>'
  panel.innerHTML =
    sub +
    (view === 4
      ? '<button class="link" id="compareHub">' +
        (p.slots === 720 && p.lines === 2 && p.dwell > 0
          ? 'Load normal shift and layout'
          : 'Load long day and 45-cart layout') +
        '</button>'
      : '') +
    (view === 5 ? '<button class="link" id="mix">Edit ' + sum(p.recipe) + '-stem recipe</button>' : '') +
    ix.map(range).join('') +
    '<div id="metrics" class="readout"></div>' +
    (view === 6 ? '<button id="goLine" class="primary wide mt">See on bouquet line</button>' : '') +
    '<button class="link mt" id="sources">' +
    icon(BookOpen) +
    ' Read equipment notes</button><a class="link" target="_blank" rel="noopener" style="display:block;font-weight:700" href="economics.html">Compare facility costs ↗</a><div class="footnote">Concept geometry · Illustrative motion<br>Use Run shift for production counts.</div>'
  for (let b of all('[data-st]')) b.onclick = () => pick(+b.dataset.st)
  for (let b of all('[data-inc]')) b.onclick = () => pickRecipe(+b.dataset.inc, 1)
  for (let b of all('[data-dec]')) b.onclick = () => pickRecipe(+b.dataset.dec, -1)
  if (view === 6) {
    $('resetMix').onclick = () => {
      p.recipe = blank.recipe.slice()
      navigate(6, true)
    }
    $('goLine').onclick = () => navigate(5)
  }
  if (view === 4)
    $('compareHub').onclick = () => {
      chosen = p.slots === 720 && p.lines === 2 && p.dwell > 0 ? 'Normal' : 'Long day'
      for (let k of Object.keys(ui).slice(0, 12)) p[k] = cases[chosen][k] ?? blank[k]
      navigate(4)
    }
  if (view === 5) $('mix').onclick = () => navigate(6)
  $('sources').onclick = () => read(chapters[view])
  connect(panel, (k) => {
    update()
    if (k === 'lines') {
      updateHub()
      tags = camera.load(view, true)
      camera.mark(item)
      if (view === 4) {
        for (let b of all('.station')) b.childNodes[1].textContent = tags[+b.dataset.st]
        $('desc').textContent = expl[4][item]
        $('selected').textContent = tags[item]
        $('compareHub').textContent =
          p.slots === 720 && p.lines === 2 && p.dwell > 0
            ? 'Load normal shift and layout'
            : 'Load long day and 45-cart layout'
      }
    }
  })
  update()
}
function update() {
  let x = sim(p),
    a = x.lis - 6239,
    watt = p.racklight / (3.07 * 0.8),
    energy = (watt * p.rackhours * 365) / 1000
  let metric = [
    [
      n(x.lis) + ' m² of crop space',
      n(Math.abs(a)) +
        ' m² ' +
        (a > 0 ? 'above' : 'below') +
        ' the prior lisianthus allowance, assuming 80% of qualifying stems sell. Gross building area is 8,986 m².',
    ],
    [
      n(x.fixtures) + ' fixtures',
      n(x.lights / 1e6, 2) +
        ' GWh per year, $' +
        n(x.lights * 0.152) +
        ' for lighting alone. Assumes 700 W per fixture, 80% photon delivery.',
    ],
    [
      n(x.starts, 1) + ' tray starts / day',
      n(x.root) +
        ' rooting and ' +
        n(x.finish) +
        ' finishing trays. ' +
        n(x.finish * 0.24) +
        ' m² of active tray surface. ' +
        n(x.bulbs / 1e6, 2) +
        'M bulbs per year at steady demand.',
    ],
    [
      n(x.temp, 1) + '°C estimated core',
      'Time to 7/8 cooling is ' +
        n(3 * p.half, 1) +
        ' minutes. Verify core temperature with probes. The initial half-time is inferred from a published 34-minute seven-eighths test.',
    ],
    [
      n(x.out.sent) + ' of ' + n(p.gift) + ' gifts allocated',
      x.bottleneck +
        ' · ' +
        n(x.cartNeed) +
        ' inbound carts including other demand. Change the day and courier plan in Run shift.',
    ],
    [
      n(x.effective, 1) + ' bouquets / hour per line',
      n(p.lines) +
        ' lines · ' +
        n(x.effective * p.lines, 1) +
        ' per hour combined. Based on a staffed 21-stem run with a ceiling on bouquet cycles.',
    ],
    [
      '$' + n(x.buy, 2) + ' for purchased stems',
      'Illustrative wholesale mix after 12% shrink, before packaging and delivery. ' +
        n(x.stems * p.gift) +
        ' gift stems in this shift. The 3D bouquet uses one head per stem.',
    ],
    [
      n(p.racklight * p.rackhours * 0.0036, 1) + ' mol/m²/day',
      n((watt * 21.6) / 1000, 2) +
        ' kW per rack · ' +
        n(energy) +
        ' kWh/m²/yr. At 3.07 µmol/J and 80% delivery, ' +
        n(Math.ceil(x.lis / 21.6)) +
        ' racks for the full crop use about $' +
        n(energy * x.lis * 0.19) +
        ' of light annually at $0.19/kWh, before HVAC.',
    ],
  ][view]
  $('metrics').innerHTML = '<b>' + metric[0] + '</b>' + metric[1]
}
function modal(s, b) {
  dialog.innerHTML =
    '<div class="dialogtop spread"><h2>' +
    s +
    '</h2><button aria-label="Close" id="close">' +
    icon(X) +
    '</button></div><div class="dialogmain">' +
    b +
    '</div>'
  if (!dialog.open) dialog.showModal()
  $('close').onclick = () => dialog.close()
  dialog.scrollTop = 0
}
function read(j = 0) {
  const q = books[j]
  modal(
    'Field guide',
    '<div id="reader"><select id="chap" aria-label="Choose chapter">' +
      books
        .map(
          (v, i) =>
            '<option value="' + i + '" ' + (i === j ? 'selected' : '') + '>' + v.title + '</option>',
        )
        .join('') +
      '</select><div class="spread mt mut"><span>Chapter ' +
      (j + 1) +
      ' of ' +
      books.length +
      '</span><div class="row"><button id="prevChapter" ' +
      (!j ? 'disabled' : '') +
      '>Previous</button><button id="nextChapter" ' +
      (j === books.length - 1 ? 'disabled' : '') +
      '>Next</button></div></div><h2>' +
      q.title +
      '</h2><p>' +
      q.intro +
      '</p>' +
      q.body.map(([h, t]) => '<h3>' + h + '</h3><p>' + t + '</p>').join('') +
      '<hr><h3>Sources</h3>' +
      q.refs
        .map(([n, u]) => '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + n + '</a>')
        .join('') +
      '<p class="small">Vendor capacities are published claims. Calculated sizing and layout require crop trials, site surveys and supplier approval.</p></div>',
  )
  $('chap').onchange = (e) => read(+e.target.value)
  $('prevChapter').onclick = () => read(j - 1)
  $('nextChapter').onclick = () => read(j + 1)
}
function run() {
  modal(
    'Shift simulation',
    '<div class="chips">' +
      Object.keys(cases)
        .map((s) => '<button data-case="' + s + '">' + s + '</button>')
        .join('') +
      '</div><div class="simgrid"><div><div id="outputs"></div><div class="spread mt"><h3>Order flow</h3><span id="stamp" class="small"></span></div><div id="plot"></div><div class="small"><span class="legend" style="background:#196b86"></span>Assembled &nbsp; <span class="legend" style="background:#098373"></span>Route slots filled</div><div class="mt" id="progress"></div><input id="seek" type="range" aria-label="Elapsed shift minutes" min="0" step="1"><div class="spread mt"><button class="edge" id="replay">' +
      icon(Play) +
      'Replay</button><button id="save">' +
      icon(Download) +
      'Export CSV</button></div></div><div><h3>Shift inputs</h3><div class="sliders mt">' +
      Object.keys(ui).slice(0, 12).map(range).join('') +
      '</div><div class="small mt" id="assumption"></div><button id="change" class="link">Edit bouquet recipe</button><div class="small" id="crew"></div></div></div><details class="settings"><summary>Calculation method and limits</summary><p class="mt">Each minute, carried fractions from the assembly and packing rates are added to the next cycle. The first 164 bouquets are subscription orders. Select Wet hold to test a two-hour hydration step with 448 places. All bouquets use that hold in the test. New production pauses when it fills. Zero minutes assumes a different, validated direct-pack route. Packing starts a minute after assembly. One optional outage starts after hour one. Gift throughput per line is the lower of 4,250 stems divided by the recipe size or 202.38 bouquets per hour, times the selected line efficiency. Pack benches operate at 80% of cycle speed.</p><p class="mt">The simulation protects 8,605 other stems a day. A wave has room for 49 carts of 480 stems each. Approved gift stock is released evenly in waves starting at minute zero across the first 85% of the shift. Crop days mean equivalent available graded stock in the normal sold mix, including reserved outside supply. They do not mean permissible storage days.</p><p class="mt">Courier slots allow 15 gifts per shift. Results indicate capacity assigned, not delivery confirmations. The model does not optimize travel times, predict yields from climate or simulate grip forces. Rose lighting, tray and cooling calculators are independent sizing studies. Motion in the 3D views is illustrative.</p></details>',
  )
  let seek = $('seek'),
    timer,
    x
  const stop = () => {
    clearInterval(timer)
    timer = null
    $('replay').innerHTML = icon(Play) + 'Replay'
  }
  const frame = () => {
    let t = +seek.value,
      j = x.series[t]
    $('stamp').textContent = Math.floor(t / 60) + 'h ' + (t % 60) + 'm'
    $('progress').innerHTML =
      '<div class="spread small"><span>Made <b>' +
      n(j.built) +
      '</b></span><span>Packed <b>' +
      n(j.packed) +
      '</b></span><span>Assigned <b>' +
      n(j.sent) +
      '</b></span></div>'
    $('cursor').setAttribute('x1', (t / x.span) * 450)
    $('cursor').setAttribute('x2', (t / x.span) * 450)
  }
  const calc = () => {
    stop()
    x = sim(p)
    seek.max = x.span
    seek.value = x.span
    all('[data-case]').forEach((b) => b.classList.toggle('on', b.dataset.case === chosen))
    $('outputs').innerHTML =
      '<div class="stats">' +
      [
        ['Assigned', n(x.out.sent)],
        ['Unfilled', n(x.short)],
        ['Fill rate', n((x.out.sent / p.gift) * 100, 1) + '%'],
      ]
        .map(([k, v]) => '<div><span class="small">' + k + '</span><b>' + v + '</b></div>')
        .join('') +
      '</div><h3 class="' +
      (x.short ? 'warn' : '') +
      '">' +
      (x.short ? 'Constraint · ' + x.bottleneck : 'All gift orders covered') +
      '</h3><div class="mut">Gift capacity by stage across ' +
      p.hours +
      ' hours</div><div class="rates">' +
      x.limits
        .map(
          ([l, r]) =>
            '<div class="limits"><div class="spread">' +
            l +
            '<strong>' +
            n(r) +
            '</strong></div><div class="track"><div class="' +
            (r < p.gift ? 'warn' : '') +
            '" style="width:' +
            Math.min(100, (r * 100) / p.gift) +
            '%"></div></div></div>',
        )
        .join('') +
      '</div>'
    let y = (t) => 123 - (120 * t) / p.gift
    $('plot').innerHTML =
      '<svg id="shiftChart" viewBox="0 0 450 130" aria-label="Accumulated shift production"><path stroke="#bed0cf" d="M0 3H450 M0 63H450 M0 123H450" stroke-dasharray="4 4"/>' +
      ['built', 'sent']
        .map(
          (k, j) =>
            '<polyline fill="none" points="' +
            x.series.map((a, i) => n((i * 450) / x.span, 2) + ',' + n(y(a[k]), 2)).join(' ') +
            '" stroke="' +
            (j ? '#098373' : '#196b86') +
            '" stroke-width="' +
            (j ? '2.5' : '4.6') +
            '"/>',
        )
        .join('') +
      '<line id="cursor" x1="0" x2="0" y1="0" y2="124" stroke="#233c39" stroke-width="2"/></svg>'
    $('assumption').innerHTML =
      '<b>' +
      p.recipe.join(' / ') +
      ' · ' +
      x.stems +
      ' stems per gift</b><br>' +
      n(p.gift * x.stems + 8605) +
      ' stems required with other channels. Allow ' +
      n(x.daysNeed, 2) +
      ' equivalent days of peak crop availability and at least ' +
      Math.ceil(x.cartNeed / 49) +
      ' cart waves. Peak waiting queue is ' +
      n(x.peakQueue) +
      ' bouquets. Peak wet hold is ' +
      n(x.peakWet) +
      ' bouquets. ' +
      (p.dwell
        ? 'At 16 per cart, this needs ' +
          n(Math.ceil(x.peakWet / 16) * 2.4, 1) +
          ' m² before extra handling space. '
        : '') +
      ' Wet places release individually, excluding cart transfer time. The shared line and packing allowance includes 164 subscription orders before gifts.'
    $('crew').innerHTML =
      '<b>Staffing screen</b><br>' +
      (Math.ceil(p.lines / 2) * 11 + p.pack) +
      ' simultaneous line and packing roles if full 11-person crews are booked per pair of lines. Allow separate relief, cooler, exception and dispatch staff.'
    if (x.out.sent === p.gift) {
      let end = x.series.find((q) => q.sent >= p.gift).t
      $('assumption').innerHTML +=
        ' Last gift assigned at minute ' + n(end) + ' with ' + n(x.span - end) + ' minutes to spare.'
    }
    if (p.lines === 2 && p.dwell > 0 && p.slots === 720)
      $('assumption').innerHTML += ' Open NYC hub to see the 45-cart layout.'
    frame()
  }
  connect(dialog, calc)
  for (let b of all('[data-case]'))
    b.onclick = () => {
      chosen = b.dataset.case
      for (let k of Object.keys(ui).slice(0, 12)) p[k] = cases[chosen][k] ?? blank[k]
      for (let e of all('dialog [data-key]')) {
        let k = e.dataset.key
        e.value = p[k]
        e.parentNode.querySelector('output').textContent =
          n(p[k], k === 'days' || k === 'half' ? 1 : 0) + (ui[k][4] || '')
      }
      calc()
    }
  seek.oninput = () => {
    stop()
    frame()
  }
  $('replay').onclick = () => {
    if (timer) {
      stop()
      return
    }
    if (+seek.value >= x.span) seek.value = 0
    $('replay').innerHTML = icon(Pause) + 'Pause'
    timer = setInterval(() => {
      seek.value = Math.min(x.span, +seek.value + Math.ceil(x.span / 180))
      frame()
      if (+seek.value === x.span) stop()
    }, 50)
  }
  $('save').onclick = () => {
    let rows = [
        ['Scenario', chosen || 'Custom'],
        ...Object.entries(p).map(([k, v]) => [k, Array.isArray(v) ? v.join('/') : v]),
        [
          'Minute',
          'Available gifts',
          'Built gifts',
          'Packed gifts',
          'Route slots assigned',
          'Queue incl subs',
          'Wet hold occupancy',
        ],
        ...x.series.map((v) => Object.values(v)),
      ],
      a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([rows.map((z) => z.join(',')).join('\r\n')], { type: 'text/csv' }),
    )
    a.download = 'Flora-Shift.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  let edit = false
  $('change').onclick = () => {
    edit = true
    dialog.close()
  }
  dialog.addEventListener(
    'close',
    () => {
      stop()
      if (edit) navigate(6)
      else if (view === 4) navigate(4, false)
      else sidebar()
    },
    { once: true },
  )
  calc()
}
$('run').onclick = run
$('read').onclick = () => read(chapters[view])
camera = viewer(p, pick)
for (let b of all('nav button')) b.onclick = () => navigate(+b.dataset.id)
for (let b of all('#tools button')) b.onclick = () => camera.action(b.id)
function playIcon() {
  $('play').innerHTML = icon(camera.playing ? Pause : Play)
  $('play').setAttribute('aria-label', camera.playing ? 'Pause' : 'Play')
}
$('play').onclick = () => {
  camera.playing = !camera.playing
  playIcon()
}
$('scrub').oninput = (e) => {
  camera.playing = false
  playIcon()
  camera.jump(e.target.value)
}
$('back').innerHTML = icon(SkipBack)
$('next').innerHTML = icon(SkipForward)
$('back').onclick = () => pick(item - 1)
$('next').onclick = () => pick(item + 1)
$('speed').onclick = () => {
  vSpeed = vSpeed === 4 ? 0.5 : vSpeed * 2
  camera.speed = vSpeed
  $('speed').textContent = vSpeed + '×'
}
document.addEventListener('keydown', (e) => {
  if (dialog.open || /INPUT|BUTTON|SELECT/.test(document.activeElement.tagName)) return
  if (e.code === 'Space') {
    e.preventDefault()
    $('play').click()
  }
  if (e.key === 'Escape') camera.action('home')
  if (e.key === 'ArrowRight') pick(item + 1)
  if (e.key === 'ArrowLeft') pick(item - 1)
})
playIcon()
navigate(5)
