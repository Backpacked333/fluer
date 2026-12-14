import { roomView } from './sphere.js'
import { viewer } from './inspect.js'
import { pose } from './cell.js'
import { expl, places, ids, titles, subtitles, chapters } from './facts.js'
import { names, palette } from './recipe.js'
import { presets, runDay, stages } from './day.js'
import { base, plant, cropNames, profiles } from './plant.js'
import { planCrop } from './calendar.js'
import { blank } from './model.js'
import rose from './roses.json'
import bulb from './bulbs.json'
import robot from './robots.json'
import storage from './storage.json'
import bunch from './bouquets.json'
import utilities from './utils.json'
import readings from './generated/readings.json'
import {
  Layers,
  Box,
  Scan,
  FlaskConical,
  Timer,
  Volume2,
  SlidersHorizontal,
  Factory,
  Activity,
  Settings2,
  BookOpen,
  ChartColumn,
  Flower2,
  Orbit,
  ZoomIn,
  ZoomOut,
  Maximize,
  LocateFixed,
  Move,
  Play,
  Pause,
  MapPin,
  Eye,
  LayoutGrid,
  Fullscreen,
  CalendarDays,
  History,
  ShoppingBag,
  Check,
  Clock4,
  Warehouse,
  Camera,
  Download,
  X,
  ChevronDown,
  Truck,
  Snowflake,
  RotateCcw,
  PackageCheck,
  Scissors,
  Hand,
  ClipboardList,
  Monitor,
} from 'lucide'
const $ = (s) => document.getElementById(s),
  all = (s) => Array.from(document.querySelectorAll(s)),
  q = (s) => document.querySelector(s),
  N = (x, d = 0) =>
    Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }),
  money = (x, d = 2) => (x < 0 ? '−' : '') + '$' + N(Math.abs(x), d),
  mil = (x) => money(x / 1e6) + 'M',
  pct = (x) => N(x * 100, 1) + '%',
  num = (a) => a.reduce((x, y) => x + y, 0)
const icon = (ar) =>
  '<svg class="i" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  ar
    .map(
      ([tag, v]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(v)
          .map(([k, f]) => k + '="' + f + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
const csv = (nm, rows) => {
  let a = document.createElement('a')
  a.download = nm + '.csv'
  a.href = URL.createObjectURL(
    new Blob(
      [
        '\ufeff' +
          rows
            .map((r) => r.map((v) => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(','))
            .join('\r\n'),
      ],
      { type: 'text/csv' },
    ),
  )
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
const tabs = ['Factory', 'Order flow', 'Economics', 'Engineering', '$50 test'],
  icons = [Factory, Activity, ChartColumn, BookOpen, Flower2],
  books = [...rose, ...bulb, ...robot, ...storage, ...bunch, ...utilities, ...readings]
const chaptersImg = [
  'rose',
  'indoor',
  'rose',
  'recipe',
  'tulip',
  'tulip',
  'tulip',
  'rose',
  'hub',
  'cold',
  'cold',
  'cold',
  'line',
  'line',
  'recipe',
  'indoor',
  'rose',
  'hub',
  'indoor',
  'cell',
  'longday',
  'campus',
]
const U = $('dashboard'),
  main = $('space'),
  modal = $('modal')
let page = 0,
  room = 0,
  which = 8,
  index = 0,
  camera = null,
  ctrl,
  loop = 0,
  book = 19,
  tags = [],
  spec = 0,
  showTime = 0,
  playing = false,
  frames = 0,
  speed = 1,
  settings = false
let config = 'Normal',
  mix = [4, 5, 4, 3],
  shift = { ...presets.Normal },
  plan = { ...base, shares: base.shares.slice() },
  session = 1,
  pc = { ...blank, recipe: mix },
  model,
  day
function recalc() {
  model = plant({ ...plan, recipe: mix })
  Object.assign(pc, { lines: shift.lines, recipe: mix, dwell: shift.dwell, slots: shift.slots })
}
function run() {
  recalc()
  day = runDay({ ...shift, recipe: mix }, session)
  session = day.order.id
}
function focusProduct() {
  return page === 4 || (page === 0 && room === -1 && which === 9)
}
function badge() {
  if (focusProduct()) {
    $('custom').innerHTML = icon(Flower2) + offer.count + ' roses' + icon(ChevronDown)
    return
  }
  $('custom').innerHTML = icon(Flower2) + num(mix) + ' stems' + icon(ChevronDown)
}
function popup(head, html) {
  modal.innerHTML =
    '<div class="dialogtop spread"><h2>' +
    head +
    '</h2><button id="close" aria-label="Close">' +
    icon(X) +
    '</button></div><div class="inner">' +
    html +
    '</div>'
  if (!modal.open) modal.showModal()
  $('close').onclick = () => modal.close()
  modal.scrollTop = 0
}
modal.onclick = (e) => {
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left) modal.close()
}
const act = (t, fn, cl = 'soft', i = '') =>
  '<button class="' + cl + '" data-act="' + fn + '">' + (i ? icon(i) : '') + t + '</button>'
function go(n) {
  clearInterval(loop)
  loop = 0
  playing = false
  modal.close()
  page = n
  main.hidden = n !== 0
  U.hidden = n === 0
  U.scrollTop = 0
  U.innerHTML = ''
  all('#routes button').forEach((b, i) => {
    b.classList.toggle('on', i === n)
    b.setAttribute('aria-current', i === n ? 'page' : 'false')
  })
  if (n === 0) {
    if (room >= 0) showRoom(room)
    else inspect(which)
  }
  if (n === 1) orderPanel()
  if (n === 2) econPanel()
  if (n === 3) research()
  if (n === 4) pledgePage()
  badge()
}
$('flower').innerHTML = Array.from(
  { length: 9 },
  (_, i) => '<ellipse cx="0" cy="-11.1" rx="3.55" ry="9.1" transform="rotate(' + i * 40 + ')"/>',
).join('')
$('routes').innerHTML = tabs.map((v, i) => act(v, 'nav' + i, '', icons[i])).join('')
$('logo').onclick = () => go(4)
$('custom').onclick = () => {
  if (focusProduct()) {
    changeRoses()
    return
  }
  if (page !== 0 || room !== -1 || which !== 6) {
    openScene(6)
  } else popMix()
}
const tools = (list, prefix = '') =>
  list
    .map(
      ([k, t, v]) =>
        '<button id="' +
        prefix +
        k +
        '" data-tool="' +
        k +
        '" aria-label="' +
        t +
        '" title="' +
        t +
        '">' +
        icon(v) +
        '</button>',
    )
    .join('')
const shared = [
  ['plus', 'Zoom in', ZoomIn],
  ['minus', 'Zoom out', ZoomOut],
  ['home', 'Reset view', Scan],
  ['tags', 'Show or hide markers', MapPin],
]
$('tools').innerHTML =
  tools([...shared, ['pan', 'Pan model', Move], ['plan', 'Plan view', Layers]]) +
  '<button id="picture" hidden></button>'
$('sphereButtons').innerHTML = tools([...shared, ['full', 'Full screen', Maximize]], 'p')
const rooms = [
  [
    'hall',
    'Robotics lab',
    'Queens   /   Experimental cell',
    'One rose, two cradles and a 12-second transfer.',
    8,
    [6, -4, 96],
    [
      [0, 0, 'Vision gate', 8, 0],
      [19, 3, 'Arm drive', 8, 2],
      [33, -6, 'Stem grip', 8, 3],
      [-41, -17, 'Cut roses', 1, 3],
      [126, 0, 'Assembly line', 5, 2],
      [-106, -2, 'Wet staging', 4, 0],
    ],
  ],
  [
    'glasshouse',
    'Rose house',
    'New Jersey   /   Greenhouse',
    'Explore the growing beds, heating rails and harvest trolley.',
    1,
    [0, -3, 90],
    [
      [-31, -1, 'Rose canopy', 1, 2],
      [0, -3, 'Picking cart', 1, 3],
      [-26, 16, 'Air circulation', 1, 0],
      [26, 50, 'LED bars', 1, 1],
      [154, -4, 'Collection', 1, 5],
      [6, -35, 'Rail heat', 1, 0],
    ],
  ],
  [
    'vertical',
    'Vertical farm',
    'Queens   /   Indoor alternative',
    'Three tiers of lisianthus under controlled lighting.',
    7,
    [0, 6, 91],
    [
      [29, -10, 'Flowering tier', 7, 0],
      [-31, 31, 'LED bars', 7, 1],
      [-41, 8, 'Aisle probe', 7, 4],
      [0, 39, 'Air supply', 7, 4],
      [-151, -9, 'Lift access', 7, 5],
    ],
  ],
]
places.push('Robotics lab')
titles.push('Rose transfer')
subtitles.push('Queens · Prototype')
ids.push('cell')
chapters.push(19)
expl.push([
  'Two camera positions check whether the stem is alone and whether the receiving cradle is empty. Blind-test doubles and missing heads under changing light.',
  'Indexed carriers present the stem at 0.986 m. The gripper closes onto a 7 mm stem. A separate feeder must still untangle bulk stems.',
  'The arm solves joint positions from the wrist target. The cradles are 1.36 m apart. The motion needs about 1.18 m of shoulder-to-wrist reach.',
  'Four contact pads move from a 59 mm opening to 7 mm. The 26 mm-stroke gripper in the bench budget cannot copy this opening. Test a narrower guide.',
  'The destination cradle takes the stem before the wrist opens. Check for double drops, bruising and contact damage after a day in water.',
])
const tour = [
  ['Robotics lab', 'hall', 0],
  ['Rose house', 'glasshouse', 1],
  ['Vertical farm', 'vertical', 2],
  ['Tulips', 'tulip', -2],
  ['Cold chain', 'cold', -3],
  ['NYC hub', 'hub', -4],
  ['Bouquet line', 'line', -5],
  ['Recipe', 'recipe', -6],
  ['Campus', 'campus', -10],
  ['Signature', 'signature', -9],
]
$('tour').innerHTML = tour
  .map(
    ([nm, img, id], j) =>
      (j === 3 ? '<div class="split"></div>' : '') +
      '<button data-tour="' +
      id +
      '"><img src="' +
      (j < 3 ? img + '-thumb' : img) +
      '.jpg" alt="">' +
      nm +
      '</button>',
  )
  .join('')
function highlight(v) {
  for (let el of all('[data-tour]')) {
    el.classList.toggle('active', +el.dataset.tour === v)
    if (+el.dataset.tour === v) {
      let bar = $('tour')
      bar.scrollLeft = el.offsetLeft + el.offsetWidth / 2 - bar.clientWidth / 2
    }
  }
}
const sphere = roomView($('pano'), $('hot'), (pt) => {
  inspect(pt[3])
  pick(pt[4])
})
function showRoom(i) {
  room = i
  badge()
  let [src, t, k, d, m, pose, hot] = rooms[i]
  $('walk').hidden = false
  $('inspect').hidden = true
  $('sceneText').innerHTML =
    '<div class="eyebrow">' +
    k +
    '</div><h1>' +
    t +
    '</h1><p>' +
    d +
    '</p><div class="sceneactions">' +
    act(i ? 'Inspect in 3D' : 'Run the robot', 'scene' + m, 'primary', i ? Box : Play) +
    act(i ? 'Crop costs' : 'Follow an order', i ? 'nav2' : 'nav1', 'pill', i ? ChartColumn : Activity) +
    '</div>'
  $('locator').innerHTML = icon(Orbit) + '360° · Drag to look around'
  $('movie').innerHTML = icon(Play) + '57s tour'
  sphere.show(src, pose, hot).catch(() => {
    if (room === i) inspect(m)
  })
  highlight(i)
}
const timed = [1.47, 3.1, 5.25, 5.25, 7.4]
function status() {
  if (!camera) return
  $('play').innerHTML = icon(camera.playing ? Pause : Play)
  $('play').setAttribute('aria-label', camera.playing ? 'Pause motion' : 'Play motion')
}
function pick(k) {
  index = k
  if (which === 8) {
    camera.playing = false
    camera.jump(timed[k])
    status()
  }
  camera.focus(k)
  if (which !== 6) {
    $('component').textContent = tags[k]
    $('explain').textContent = expl[which][k]
    all('.stationlist button').forEach((b, i) => b.classList.toggle('on', k === i))
  }
  $('equipment').scrollTop = 0
  $('inspect').scrollTop = 0
}
pc.pose = (t) => {
  let z = $('axis')
  if (!z) return
  let p = pose(t)
  z.innerHTML =
    '<div class="label">' +
    (t < 1.5
      ? 'Index and inspect'
      : t < 2.7
        ? 'Approach'
        : t < 3.1
          ? 'Grip'
          : t < 4.2
            ? 'Lift'
            : t < 6.3
              ? 'Transfer'
              : t < 7.3
                ? 'Lower'
                : t < 7.7
                  ? 'Release'
                  : t < 8.9
                    ? 'Retract'
                    : 'Reset') +
    '</div><strong>' +
    N(p.gap * 2000, 1) +
    ' mm opening</strong><div class="subtle">Wrist reach ' +
    N(p.d, 3) +
    ' m &nbsp; · &nbsp; ' +
    (p.held ? 'Stem carried' : 'Cradle support') +
    '</div>'
}
ids.push('signature')
places.push('Signature')
titles.push('Signature')
subtitles.push('Prototype  /  USD 50')
chapters.push(3)
expl.push([
  'Inspect each head for color, opening stage, damage and uniformity. The proposed receiving standard is a 60 cm stem and a 6 cm bud length.',
  'Four eucalyptus sprays sit just below the roses. Keep foliage out of the water and reject any crushed tips.',
  'Check the cream paper collar, satin bow and binding. Simulate a full courier run to test water leakage and movement.',
  'Recut and hydrate. Use identical vases and water to compare our product with a blind retail control on days one, three and seven.',
])
const frameTitle = [
  'Growing campus',
  'Rose house',
  'Tulip forcing',
  'Cold chain',
  'Queens hub',
  'Bouquet line',
  'Bouquet design',
  'Indoor tiers',
  'Robotic transfer',
  'Signature roses',
]
function openScene(id) {
  if (page !== 0) {
    page = 0
    clearInterval(loop)
    U.hidden = true
    main.hidden = false
    U.innerHTML = ''
    all('#routes button').forEach((b, i) => {
      b.classList.toggle('on', i === 0)
      b.setAttribute('aria-current', i === 0 ? 'page' : 'false')
    })
  }
  inspect(id)
}
function inspect(id, keep = false) {
  recalc()
  room = -1
  which = id
  index = 0
  pc.roseCount = offer.count
  badge()
  $('stage').classList.toggle('productView', id === 9)
  modal.close()
  $('walk').hidden = true
  $('inspect').hidden = false
  if (!camera) {
    camera = viewer(pc, pick)
    $('play').onclick = () => {
      camera.playing = !camera.playing
      status()
    }
    $('scrub').oninput = (e) => {
      camera.playing = false
      camera.jump(+e.target.value)
      status()
    }
    $('speed').onclick = () => {
      speed = speed === 2 ? 0.25 : speed * 2
      camera.speed = speed
      $('speed').textContent = speed + '×'
    }
  }
  if (!keep) {
    camera.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches
    $('inspect').scrollTop = 0
    $('equipment').scrollTop = 0
  }
  tags = camera.load(id, keep)
  $('scrub').max = id === 8 ? 12 : 90
  status()
  let back = { 8: 0, 1: 1, 7: 2 }[id]
  $('viewtitle').innerHTML =
    '<div class="label">' +
    (id === 8 ? 'R&D  /  1.36 m stroke' : id === 6 ? 'Product study' : subtitles[id]) +
    '</div><h1>' +
    frameTitle[id] +
    '</h1>'
  const parameters = [
    [
      'Grow area',
      N(model.area) + ' m²',
      'All crops in the current economics case. The site plan stays at its baseline size.',
    ],
    [
      'Lighting design',
      N(model.crops[0].fixtures) + ' fixtures',
      'Current cost model for roses. Actual daylight and uniformity require measurement.',
    ],
    [
      'Tulip program',
      N(model.crops[1].starts, 1) + ' trays / day',
      'The calendar calculates the actual gift batch separately.',
    ],
    [
      'Dry carton model',
      N(Math.max(shift.cool, Math.ceil(shift.half * Math.log2(19 / 2)))) + ' min',
      'From 20°C toward 3°C in 1°C air. Wet loads require their own tests.',
    ],
    [
      'Current operating day',
      shift.lines + ' lines · ' + shift.pack + ' packers',
      shift.dwell
        ? 'Wet-hold mode. The alternate plan shows 45 cart bays for two lines.'
        : 'Zero additional dwell requires a validated direct-pack option.',
    ],
    [
      'Crewed rate',
      N((Math.min(4250 / num(mix), 4250 / 21) * shift.eff) / 100, 1) + ' gifts / h',
      'Per line at ' + shift.eff + '% efficiency. Change the recipe to see its effect.',
    ],
    [
      'Packed cost',
      money(model.packed),
      'For this blend before courier cost. The site model updates when you edit the mix.',
    ],
    [
      'Lisianthus lamps',
      N(model.crops[2].kw) + ' kW',
      plan.mode === 'queens'
        ? 'Queens sole-source design.'
        : 'The current cost case is not fully indoor. Select Queens in Economics.',
    ],
  ][id]
  let orig = tags
    .map(
      (v, i) =>
        '<button data-pick="' +
        i +
        '" class="' +
        (!i ? 'on' : '') +
        '"><b>' +
        (i + 1) +
        '</b>' +
        v +
        '</button>',
    )
    .join('')
  if (id === 9) orig = orig.replace('Rose crown', offer.count + ' roses')
  let buttons =
    id === 9
      ? act('The $50 test', 'nav4', 'primary', ChartColumn) +
        act('Try ' + (offer.count === 18 ? 24 : 18) + ' roses', 'changeRoses', 'soft', Flower2)
      : (back !== undefined ? act('360° room', 'room' + back, 'soft', Orbit) : '') +
        (id === 2
          ? act('Crop calendar', 'calendar', 'soft', CalendarDays)
          : id === 5
            ? act('Change recipe', 'scene6', 'soft', Flower2)
            : id === 6
              ? act('See on line', 'scene5', 'soft', Factory)
              : id === 4
                ? act('Run the day', 'nav1', 'soft', Activity)
                : id === 8
                  ? act('Feed rate', 'arm', 'soft', Timer)
                  : act('Cost model', 'nav2', 'soft', ChartColumn))
  $('equipment').innerHTML =
    '<select id="models" aria-label="Choose 3D study">' +
    frameTitle
      .map((s, j) => '<option value="' + j + '" ' + (j === id ? 'selected' : '') + '>' + s + '</option>')
      .join('') +
    '</select>' +
    (id === 6
      ? mixPanel()
      : '<h2 id="component">' + tags[0] + '</h2><p id="explain">' + expl[id][0] + '</p>') +
    '<div class="wrap">' +
    buttons +
    '</div>' +
    (id === 9
      ? '<div class="well"><div class="label">Current cost assumptions</div><strong>' +
        money(pledge(offer).year.delivered) +
        ' delivered</strong><div class="subtle">' +
        offer.count +
        ' roses · 4 greenery sprays · year blend, before CAC, fees and overhead</div></div>'
      : id === 8
        ? '<div class="well" id="axis"></div>'
        : '<div class="well"><div class="label">' +
          parameters[0] +
          '</div><strong>' +
          parameters[1] +
          '</strong><div class="subtle">' +
          parameters[2] +
          '</div></div>') +
    (id !== 6 ? '<div class="stationlist">' + orig + '</div>' : '') +
    act('Engineering notes', 'book' + chapters[id], 'ghost wide', BookOpen) +
    '<p class="subtle">Concept geometry and illustrative motion. Use Order flow for production times.</p>'
  $('models').onchange = (e) => inspect(+e.target.value)
  highlight({ 8: 0, 1: 1, 7: 2, 0: -10 }[id] ?? -id)
}
function mixPanel() {
  return (
    '<h2>' +
    num(mix) +
    ' stems</h2><p>Adjust the gift recipe. Every view uses the same blend.</p>' +
    names
      .map(
        (n, i) =>
          '<div class="mix"><i style="background:' +
          palette[i] +
          '"></i><span>' +
          n +
          '</span><button data-mix="' +
          i +
          '" data-v="-1" aria-label="Remove ' +
          n +
          '" ' +
          (num(mix) <= 10 || !mix[i] ? 'disabled' : '') +
          '>−</button><strong>' +
          mix[i] +
          '</strong><button data-mix="' +
          i +
          '" data-v="1" aria-label="Add ' +
          n +
          '" ' +
          (num(mix) >= 27 ? 'disabled' : '') +
          '>+</button></div>',
      )
      .join('') +
    '<div class="wrap">' +
    act('Restore mix', 'resetMix', 'ghost') +
    act('Crop calendar', 'calendar', 'ghost', CalendarDays) +
    '</div><div class="divider"></div>'
  )
}
function popMix() {
  popup(
    'Shared recipe',
    mixPanel() +
      '<p>Choose 10–27 stems over nine pockets. The standard gift uses four roses, five tulips, four lisianthus and three supporting stems.</p><div class="wrap">' +
      act('3D bouquet', 'scene6', 'primary') +
      act('Test the day', 'nav1') +
      act('View costs', 'nav2') +
      '</div>',
  )
}
const field = (k, label, min, max, step = 1, unit = '', o = shift) =>
  '<label class="sl"><div class="spread"><span>' +
  label +
  '</span><output id="v-' +
  k +
  '">' +
  display(k, o[k], unit) +
  '</output></div><input type="range" aria-label="' +
  label +
  '" min="' +
  min +
  '" max="' +
  max +
  '" step="' +
  step +
  '" value="' +
  o[k] +
  '" data-value="' +
  k +
  '" data-unit="' +
  unit +
  '"></label>'
function display(k, v, u) {
  return ['start', 'cutoff'].includes(k) ? clock(v) : N(v, Number.isInteger(v) ? 0 : 1) + u
}
function arm() {
  popup(
    'Can one arm keep up?',
    '<p>This demonstrator transfers a single rose between indexed cradles. The capacity test compares the busiest table to Havatec’s staffed reference. The test excludes pickup from a tangled bundle.</p><div id="armresult" class="well"></div>' +
      [
        ['cycle', 'Seconds per pick', 1, 16, 0.1, ' s'],
        ['util', 'Availability', 50, 100, 1, '%'],
        ['accepted', 'Good placements', 90, 100, 0.1, '%'],
        ['arms', 'Parallel arms', 1, 8],
      ]
        .map((t) =>
          field(
            ...[...t, ...(t.length === 4 ? [1, ''] : []), { cycle: 12, util: 90, accepted: 98, arms: 1 }],
          ),
        )
        .join('') +
      '<p class="mt">This changes the rate calculation only. The 12-second motion study stays fixed. Hardware prices and grip limitations are documented below.</p>' +
      act('Open robotics review', 'book19', 'primary', BookOpen),
  )
  const run = () => {
    let [t, u, a, r] = all('#modal input').map((x) => +x.value),
      good = ((3600 / t) * u * a) / 1e4,
      busy = num(mix) === 16 && mix.join() === '4,5,4,3' ? 6 : Math.ceil(num(mix) / 3),
      goal = Math.min(4250 / 21, 4250 / num(mix))
    $('armresult').innerHTML =
      '<div class="label">' +
      busy +
      ' stems at busiest table</div><strong>' +
      N((good * r) / busy, 1) +
      ' / ' +
      N(goal, 1) +
      ' bouquets per hour</strong><p>' +
      Math.ceil((goal * busy) / good) +
      ' arms needed at this cycle time. A single arm needs ' +
      N((3600 * u * a) / 10000 / goal / busy, 2) +
      ' seconds per pick or faster.</p>' +
      pct((a / 100) ** num(mix)) +
      ' first-pass gifts if placement errors are independent.'
  }
  for (let i of all('#modal input'))
    i.oninput = () => {
      $('v-' + i.dataset.value).textContent = display(i.dataset.value, +i.value, i.dataset.unit)
      run()
    }
  run()
}
const clock = (t) =>
  t == null
    ? '—'
    : String(Math.floor(t / 60) % 24).padStart(2, '0') +
      ':' +
      String(t % 60).padStart(2, '0') +
      (t >= 1440 ? ' +1' : '')
const panelHead = (title, blurb, keys) =>
  '<div class="titlebar"><div><h1>' +
  title +
  '</h1><p>' +
  blurb +
  '</p></div><div class="wrap">' +
  keys +
  '</div></div>'
const tiles = (items) =>
  '<div class="tiles">' +
  items
    .map(
      ([a, b, c, x = '']) =>
        '<div><span>' + a + '</span><b class="' + x + '">' + b + '</b><small>' + c + '</small></div>',
    )
    .join('') +
  '</div>'
const table = (head, rows, chosen = -1) =>
  '<div class="hscroll"><table class="tbl"><thead><tr>' +
  head.map((t) => '<th>' + t + '</th>').join('') +
  '</tr></thead><tbody>' +
  rows
    .map(
      (r, i) =>
        '<tr class="' +
        (chosen === i ? 'current' : '') +
        '">' +
        r.map((v) => '<td>' + v + '</td>').join('') +
        '</tr>',
    )
    .join('') +
  '</tbody></table></div>'
function segments(labels, attr, test) {
  return (
    '<div class="seg">' +
    labels
      .map(
        (t, i) =>
          '<button data-' +
          attr +
          '="' +
          i +
          '" class="' +
          (i === test ? 'on' : '') +
          '">' +
          t +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
const knobs = (list, o) => list.map(([k, t, a, b, s = 1, u = '']) => field(k, t, a, b, s, u, o)).join('')
const changeSettings = act('Assumptions', 'settings', 'soft phone', SlidersHorizontal),
  exporter = act('Export CSV', 'export', 'soft', Download)
import { plans, header, sweep, portfolios } from './robustness.js'
const orderInputs = [
  [
    ['gift', 'Gift orders', 1, 8000],
    ['start', 'Line start', 120, 720, 15],
    ['hours', 'Operating hours', 6, 22, 1, ' h'],
    ['cutoff', 'Doorstep cutoff', 900, 1440, 15],
    ['lines', 'Active lines', 1, 4],
    ['eff', 'Line efficiency', 50, 100, 1, '%'],
  ],
  [
    ['days', 'Crop available', 0.5, 9, 0.1, ' days'],
    ['waves', 'Inbound waves', 1, 9],
    ['half', 'Cooling half-time', 5, 60, 0.1, ' min'],
    ['cool', 'Minimum cooling', 0, 240, 1, ' min'],
    ['reject', 'Incoming culls', 0, 20, 0.5, '%'],
    ['drive', 'Farm drive', 0, 180, 5, ' min'],
    ['truckDelay', 'Truck delay', 0, 300, 5, ' min'],
  ],
  [
    ['delay', 'Line outage', 0, 360, 5, ' min'],
    ['dwell', 'Hydration hold', 0, 180, 5, ' min'],
    ['carts', 'Wet carts', 0, 90],
    ['cartSize', 'Bouquets per cart', 10, 20],
    ['pack', 'Staffed benches', 1, 8],
    ['seconds', 'Pack cycle', 20, 100, 1, ' s'],
  ],
  [
    ['fleet', 'Concurrent couriers', 10, 240],
    ['routes', 'Route budget', 0, 600],
    ['road', 'Travel time index', 50, 200, 1, '%'],
  ],
]
function orderPanel() {
  run()
  showTime = day.span
  U.innerHTML =
    '<div class="container">' +
    panelHead(
      'Order flow',
      'Follow a regional harvest through the five boroughs. NYC local time.',
      changeSettings + act('Crop calendar', 'calendar', 'soft', CalendarDays) + exporter,
    ) +
    segments(Object.keys(plans), 'preset', Object.keys(plans).indexOf(config)) +
    '<div class="cols"><div id="result"></div><aside class="sticky card ' +
    (settings ? 'visible' : '') +
    '"><div class="spread"><h3>Day settings</h3>' +
    act('Reset', 'resetday', 'ghost', RotateCcw) +
    '</div>' +
    orderInputs
      .map(
        (r, i) =>
          (i
            ? '<details><summary>' +
              ['', 'Harvest and inbound', 'Packing and hold', 'Courier capacity'][i] +
              '</summary>'
            : '') +
          knobs(r, { ...shift, carts: Math.floor(shift.slots / shift.cartSize) }) +
          (i ? '</details>' : ''),
      )
      .join('') +
    '<div class="divider"></div>' +
    act('Edit ' + num(mix) + '-stem recipe', 'mix', 'soft wide', Flower2) +
    '<p class="subtle mt">The crop supply index uses the original annual NYC mix. A day of supply measures volume available, including reserved stock.</p>' +
    act('Model assumptions', 'book20', 'ghost wide mt', BookOpen) +
    '</aside></div></div>'
  orderResult()
}
const keys = ['harvested', 'arrived', 'built', 'packed', 'delivered']
function dayMargin() {
  const c = day.costs,
    del = day.out.delivered,
    unit = model.rawGift / num(mix)
  let hit =
    ((c.early + c.overtime) * plan.wage) / 100 +
    c.late +
    day.missed * plan.ad +
    (day.rejected + day.unused * 0.2) * unit +
    (day.out.built - del) * model.rawGift +
    (day.out.packed - del) * (model.packed - model.rawGift)
  return [del * model.giftContribution - hit, hit]
}
function orderResult() {
  clearInterval(loop)
  playing = false
  const d = day,
    z = d.out,
    p = d.p,
    [delta, hit] = dayMargin(),
    last = d.orders.at(-1),
    sel = day.order
  let strip = tiles([
    [
      'On time',
      N(z.onTime),
      pct(z.onTime / p.gift) + ' of ' + N(p.gift) + ' gifts',
      d.short ? 'danger' : 'good',
    ],
    ['Late', N(z.late), 'Cutoff ' + clock(p.cutoff), z.late ? 'danger' : ''],
    ['Unserved', N(d.missed), d.bottleneck, d.missed ? 'danger' : ''],
    ['Contribution', money(delta, 0), 'Before central overhead', delta < 0 ? 'danger' : ''],
  ])
  let data =
    '<div class="card"><div class="spread"><h3>Throughput</h3><span class="chip">Simulated day</span></div><div id="flow" class="flow"></div><div class="wrap">' +
    [
      ['#5b8a8f', 'At hub'],
      ['#cf8145', 'Packed'],
      ['#1d6547', 'Delivered'],
    ]
      .map((v) => '<span class="key"><i style="background:' + v[0] + '"></i>' + v[1] + '</span>')
      .join('') +
    '</div>'
  let M = Math.max(p.gift, d.out.harvested),
    width = 670,
    height = 145,
    xx = (t) => 40 + (t * width) / d.span,
    yy = (v) => 157 - (height * v) / M
  data +=
    '<svg class="graph" viewBox="0 0 735 186" role="img" aria-label="Accumulated receipts, parcels and doorstep deliveries by time" preserveAspectRatio="none">' +
    [0, 0.5, 1]
      .map(
        (r) =>
          '<path stroke="#d5ddda" stroke-dasharray="4 3" d="M40 ' +
          yy(M * r) +
          ' h670"/><text font-size="12" fill="#5b6a61" x="0" y="' +
          (yy(M * r) + 4) +
          '">' +
          N(M * r) +
          '</text>',
      )
      .join('') +
    [0, 1, 2, 3, 4, 5, 6]
      .map(
        (i) =>
          '<text fill="#5a6c63" font-size="12" text-anchor="middle" x="' +
          xx((d.span * i) / 6) +
          '" y="178">' +
          clock(Math.round((d.span * i) / 6)) +
          '</text>',
      )
      .join('') +
    ['arrived', 'packed', 'delivered']
      .map(
        (k, j) =>
          '<polyline fill="none" stroke="' +
          ['#5b8a8f', '#cf8145', '#1d6547'][j] +
          '" stroke-width="3.3" stroke-linejoin="round" points="' +
          d.series.map((r, i) => xx(i).toFixed(1) + ',' + yy(r[k]).toFixed(2)).join(' ') +
          '"/>',
      )
      .join('') +
    '<path stroke="#a34e30" stroke-dasharray="4 3" d="M' +
    xx(p.cutoff) +
    ' 11 v147"/><line y1="9" y2="157" id="needle" stroke="#192e22" stroke-width="1.6"/></svg>' +
    '<div class="transport"><button id="replay" aria-label="Play day" class="primary">' +
    icon(Play) +
    '</button><input id="minute" type="range" aria-label="Day timeline" min="0" max="' +
    d.span +
    '" value="' +
    showTime +
    '"><strong id="now"></strong></div><div class="subtle" id="onfloor"></div></div>'
  let advise =
    d.bottleneck === 'Covered'
      ? 'All gifts meet the modeled cutoff.'
      : d.bottleneck === 'Late delivery'
        ? N(z.late) + ' gifts leave too little time for the road.'
        : Object.entries(d.losses)
            .map(([k, n]) => N(n) + ' · ' + k)
            .join(' &nbsp; / &nbsp; ')
  data +=
    '<div class="card"><div class="spread"><h3>Order trace</h3><label class="subtle">Gift # <input class="orderid" id="serial" type="number" value="' +
    sel.id +
    '" min="1" max="' +
    p.gift +
    '"></label></div><div class="wrap mt">' +
    act('First', 'first', 'ghost') +
    act('Last', 'last', 'ghost') +
    (d.short ? act('Find issue', 'miss', 'ghost') : '') +
    '<span id="routeplace" class="subtle"></span></div><div id="journey" class="mt"></div><p class="subtle mt">Select a recorded event to move the clock. A blank time means the order did not reach that step.</p></div>'
  data +=
    '<div class="card"><div class="spread"><h3>Delivery stress test</h3>' +
    act('Run 60 cases', 'stress', 'primary', Activity) +
    '</div><p class="subtle mt">Keep this recipe and shift. Add 0–90 minutes to inbound trucks, lose up to 10 efficiency points and extend road times by up to 30%. Each combination counts once. This grid tests sensitivity, without assigning probabilities.</p><div id="stressTest" aria-live="polite"></div></div>'
  data +=
    '<div class="card"><h3>Capacity check</h3><p>' +
    advise +
    '</p>' +
    table(
      ['Wave', 'Farm', 'Exit', 'Receipt', 'Carts', 'Accepted'],
      d.waves.map((a) => [
        a.id,
        clock(a.harvest),
        clock(a.ship),
        clock(a.receive),
        a.carts,
        N(a.accepted),
      ]),
    ) +
    '<p class="mt">Peak wet load was ' +
    N(d.peakWet) +
    ' bouquets using ' +
    d.peakCarts +
    ' of ' +
    d.capacity +
    ' carts. Wet holding blocked production for ' +
    d.blockTime +
    ' minutes. Last pack at ' +
    clock(d.lastPack || null) +
    ', last stop at ' +
    clock(d.lastDrop || null) +
    '.</p><div class="notice">' +
    (p.lines > 2
      ? 'Three or four lines require a separate space check. The 45-cart wet plan accommodates only two lines. '
      : '') +
    (p.dwell === 0
      ? 'Direct packing assumes a separately validated packaging method. '
      : p.dwell < 120
        ? 'A shorter hold requires its own hydration test. '
        : '') +
    (p.dwell && d.capacity > 45 ? 'The alternate hub has only 45 cart positions. ' : '') +
    'Trips use synthetic routes of up to 15 stops. The study reserves 164 subscriptions and 8,605 total non-gift stems.</div>' +
    act('Inspect hub', 'scene4', 'soft', Warehouse) +
    '</div>'
  data +=
    '<div class="card"><h3>Day economics</h3><p>Use the ' +
    modeName(plan.mode) +
    ' cost case to value this regional logistics test. The truck schedule stays independent of the annual site choice.</p>' +
    table(
      ['Component', 'Amount'],
      [
        [
          'Delivered gifts × ' + money(model.giftContribution),
          money(z.delivered * model.giftContribution, 0),
        ],
        ['Incremental penalties and waste', money(hit, 0)],
        ['Net contribution', money(delta, 0)],
      ],
    ) +
    '<p class="subtle mt">Charges include off-hour labor premiums, $20 per late gift, acquisition spend on misses, extra culls, unused stock at 20% loss and stranded work. Excludes extra capital or leased peak lines. Avoid annualizing this single day.</p></div>'
  $('result').innerHTML = strip + data
  $('minute').oninput = (e) => {
    pause()
    showTime = +e.target.value
    flow()
  }
  $('replay').onclick = () => {
    if (playing) {
      pause()
      return
    }
    if (showTime >= d.span) showTime = Math.max(0, p.start - 126)
    playing = true
    $('replay').innerHTML = icon(Pause)
    loop = setInterval(() => {
      showTime = Math.min(d.span, showTime + 4)
      flow()
      if (showTime === d.span) pause()
    }, 60)
  }
  $('serial').onchange = (e) => trace(+e.target.value)
  trace(session)
}
function pause() {
  clearInterval(loop)
  playing = false
  if ($('replay')) $('replay').innerHTML = icon(Play)
}
function trace(k) {
  session = Math.min(day.p.gift, Math.max(1, Math.round(k) || 1))
  const o = day.orders[session - 1]
  day.order = o
  $('serial').value = session
  $('routeplace').innerHTML =
    o.zone +
    (o.courier ? ' · Courier ' + o.courier : '') +
    ' · <b class="' +
    (o.status === 'On time' ? 'good' : 'danger') +
    '">' +
    o.status +
    '</b>'
  const cols = [
    'Lot ' + o.wave,
    'Cold store',
    'Wave ' + o.wave,
    'Receiving',
    'Line ' + o.line,
    num(mix) + ' stems',
    o.cart ? 'Cart ' + o.cart : 'Direct',
    'Bench ' + o.bench,
    'Route ' + o.route,
    'Stop ' + o.stop,
  ]
  $('journey').innerHTML = stages
    .map(
      ([key, n], i) =>
        '<button class="event" ' +
        (o.times[key] == null ? 'disabled' : 'data-jump="' + o.times[key] + '"') +
        '><span class="orderdot">' +
        (i + 1) +
        '</span><time>' +
        clock(o.times[key]) +
        '</time><b>' +
        n +
        '</b><small>' +
        (o.times[key] == null ? '' : cols[i]) +
        '</small></button>',
    )
    .join('')
  flow()
}
function flow() {
  const d = day,
    t = showTime,
    c = d.series[t]
  if (!c) return
  $('minute').value = t
  $('now').textContent = clock(t)
  $('flow').innerHTML = keys
    .map(
      (k, i) =>
        '<button data-act="scene' +
        [1, 3, 5, 4, 6][i] +
        '" title="Inspect associated 3D study">' +
        icon([Flower2, Snowflake, Scissors, PackageCheck, Truck][i]) +
        '<b>' +
        N(c[k]) +
        '</b><span>' +
        ['Farm lots', 'At hub', 'Built', 'Packed', 'Delivered'][i] +
        '</span><div class="progress"><i style="width:' +
        Math.min(100, (100 * c[k]) / day.p.gift) +
        '%"></i></div></button>',
    )
    .join('')
  $('onfloor').textContent =
    N(c.wet) +
    ' in hydration · ' +
    N(c.queued) +
    ' queued · ' +
    c.couriers +
    ' couriers active · ' +
    N(c.routes) +
    ' routes started'
  $('needle').setAttribute('x1', 40 + (t * 670) / d.span)
  $('needle').setAttribute('x2', 40 + (t * 670) / d.span)
  for (let b of all('[data-jump]')) b.classList.toggle('done', +b.dataset.jump <= showTime)
}
const modeName = (m) => ({ nj: 'NJ greenhouse', queens: 'Queens indoor', buy: 'Purchased stems' })[m]
let selectedCrop = 2
function econPanel() {
  recalc()
  let fields = knobs(
    [
      ['gifts', 'Gifts / year', 40000, 650000, 5000],
      ['price', 'Flower price · $', 40, 175],
      ['fee', 'Delivery fee · $', 0, 35],
      ['drop', 'Courier cost · $', 9, 35],
      ['ad', 'Acquisition · $', 3, 40],
    ],
    plan,
  )
  let crops =
    plan.mode === 'buy'
      ? ''
      : '<div class="divider"></div><h3>Crop sourcing</h3><select class="wide" id="cropchoice">' +
        cropNames
          .map((n, i) => '<option ' + (i === selectedCrop ? 'selected' : '') + '>' + n + '</option>')
          .join('') +
        '</select>' +
        knobs(
          [
            ['share', 'Grow locally', 0, 100, 5, '%'],
            ['yield', 'Grade yield / m²', 10, 1000],
            ['ppfd', 'Light · µmol/m²/s', 30, 550, 5],
            ['window', 'Lit hours / day', 8, 24],
          ],
          {
            share: plan.shares[selectedCrop],
            yield: plan.yieldBy?.[selectedCrop] ?? profiles[selectedCrop].yield,
            ppfd: plan.ppfdBy?.[selectedCrop] ?? profiles[selectedCrop][plan.mode],
            window: plan.hoursBy?.[selectedCrop] ?? profiles[selectedCrop].hours,
          },
        ) +
        '<div class="wrap mt">' +
        act('Only this crop', 'only', 'ghost') +
        act('Grow all', 'grow', 'ghost') +
        '</div><div id="cropdetail"></div>'
  let extra = knobs(
    [
      ['sell', 'Own sell-through', 50, 100, 1, '%'],
      ['shrink', 'Purchased loss', 0, 35, 1, '%'],
      ['buy', 'Wholesale cost index', 60, 150, 1, '%'],
      ['yields', 'All yields index', 60, 135, 1, '%'],
      ['wage', 'Labor index', 60, 170, 1, '%'],
      ['build', 'Build cost index', 60, 180, 1, '%'],
      ['nj', 'NJ power · ¢/kWh', 7, 35, 0.1],
      ['city', 'NYC power · ¢/kWh', 7, 40, 0.1],
      ['tiers', 'Queens tiers', 1, 4],
      ['realty', 'Building · $/ft²', 120, 540, 4],
      ['lamp', 'Lighting · $/kW', 500, 2800, 50],
      ['hvac', 'HVAC index', 50, 200, 5, '%'],
    ],
    plan,
  )
  U.innerHTML =
    '<div class="container">' +
    panelHead(
      'Facility economics',
      'Annual NYC sales and build costs for your ' + num(mix) + '-stem gift.',
      changeSettings +
        act('Compare 128 mixes', 'screen', 'primary', Layers) +
        act('Edit recipe', 'mix', 'soft', Flower2) +
        exporter,
    ) +
    segments(
      ['NJ greenhouse', 'Queens indoor', 'Purchased stems'],
      'mode',
      ['nj', 'queens', 'buy'].indexOf(plan.mode),
    ) +
    '<div class="cols"><div id="result"></div><aside class="sticky card ' +
    (settings ? 'visible' : '') +
    '"><div class="spread"><h3>Assumptions</h3>' +
    act('Reset', 'resetecon', 'ghost', RotateCcw) +
    '</div>' +
    fields +
    crops +
    '<details><summary>Power, land and losses</summary>' +
    extra +
    '</details><div class="mt">' +
    act('Cost basis', 'book21', 'ghost wide', BookOpen) +
    '</div></aside></div></div>'
  if ($('cropchoice'))
    $('cropchoice').onchange = (e) => {
      let top = q('.sticky').scrollTop
      selectedCrop = e.target.selectedIndex
      econPanel()
      q('.sticky').scrollTop = top
    }
  econResult()
}
function compareCrops() {
  let rows = portfolios({ ...plan, recipe: mix }),
    site = rows[0].mode
  popup(
    'Which crops should we grow?',
    '<p>Rank all 128 grow-or-buy choices in the ' +
      modeName(site) +
      ' case by year-four profit. Each of seven crop groups is either grown in full or purchased. Your demand, blend, utility and wage inputs stay fixed.</p><label class="sl"><div class="spread">Minimum share of stems grown<output id="threshold"></output></div><input id="minGrow" type="range" min="0" max="100" step="5" value="50" aria-label="Minimum locally grown share"></label><div id="winner"></div><div class="wrap mt"><button id="tryWinner" class="primary">Use this mix</button><button id="downScreen" class="soft">Export all 128</button></div><div id="rank" class="mt"></div><p class="subtle mt">Price gap is the change in price per gift required to equal the all-purchased business’s year-four profit, assuming unchanged demand and 94¢ of each additional dollar retained before tax. This does not pay a return on additional invested capital. Read the crop warnings before committing space.</p>',
  )
  const cut = $('minGrow')
  function refresh() {
    const valid = rows.filter((r) => r.own * 100 + 1e-8 >= +cut.value)
    const row = valid[0]
    $('threshold').textContent = cut.value + '%'
    $('winner').innerHTML =
      '<div class="well"><div class="label">' +
      N(valid.length) +
      ' qualify · ' +
      pct(row.own) +
      ' local</div><strong>' +
      row.names +
      '</strong><p>' +
      mil(row.profit) +
      ' net income on ' +
      mil(row.funding) +
      ' total funding. Delivered gift cost ' +
      money(row.gift) +
      '. Price gap ' +
      (row.priceGap > 0 ? '+' : '') +
      money(row.priceGap) +
      '.</p></div>'
    $('rank').innerHTML = table(
      ['Leading mixes', 'Grown', 'Funding', 'Net'],
      valid.slice(0, 5).map((v) => [v.names, pct(v.own), mil(v.funding), mil(v.profit)]),
      0,
    )
    $('tryWinner').onclick = () => {
      plan.mode = site
      plan.shares = [...row.shares]
      selectedCrop = Math.max(
        0,
        plan.shares.findIndex((x) => x),
      )
      modal.close()
      econPanel()
      U.scrollTop = 0
    }
  }
  $('downScreen').onclick = () =>
    csv('Flora-' + site + '-sourcing', [Object.keys(rows[0]), ...rows.map((v) => Object.values(v))])
  cut.oninput = refresh
  refresh()
}
function bars(rows) {
  let max = Math.max(...rows.map((r) => r[1]), 0.01)
  return rows
    .map(
      ([t, x]) =>
        '<div class="tinybar"><span>' +
        t +
        '</span><em><i style="width:' +
        (x * 100) / max +
        '%"></i></em><b>' +
        mil(x) +
        '</b></div>',
    )
    .join('')
}
function econResult() {
  const m = model,
    v = m.crops[selectedCrop],
    p = plan
  let peers = ['nj', 'queens', 'buy'].map((mode) =>
    mode === p.mode ? m : plant({ ...p, mode, recipe: mix, ppfdBy: undefined, hoursBy: undefined }),
  )
  $('result').innerHTML =
    tiles([
      ['Installed', mil(m.installed), mil(m.funding) + ' through ramp'],
      ['Net sales', mil(m.rev), N(m.total) + ' stems'],
      ['Net income', mil(m.ni), pct(m.nm) + ' net margin', m.ni < 0 ? 'danger' : 'good'],
      ['Cost per gift', money(m.gift), money(m.packed) + ' packed'],
    ]) +
    '<div class="balance"><div class="label" style="color:#cef79e">Gift economics · ' +
    num(mix) +
    ' stems</div><div class="spread"><b>' +
    money(m.giftContribution) +
    '</b><span>Before central overhead</span></div><p>' +
    money(m.rawGift) +
    ' stems and hub + ' +
    money(m.packed - m.rawGift) +
    ' packing + ' +
    money(p.drop) +
    ' courier. Net receipts of ' +
    money(m.giftNet) +
    ' also cover marketing and payment fees. Average cost per sold stem across all orders is ' +
    money(m.stem) +
    '.</p></div>' +
    '<div class="card"><h3>Same orders, different facilities</h3>' +
    table(
      ['Site', 'Grow share', 'Build', 'Energy / yr', 'Net income', 'Gift cost'],
      peers.map((k) => [
        modeName(k.mode),
        pct(k.share),
        mil(k.installed),
        N(k.kwh / 1e6, 1) + ' GWh',
        mil(k.ni),
        money(k.gift),
      ]),
      peers.indexOf(m),
    ) +
    '<p class="subtle mt">Production shares, prices and grade yield carry across sites. Lighting overrides apply to your selected facility. The city building is purchased, the regional case leases a finishing hub.</p></div>' +
    '<div class="card"><h3>Grow or buy by crop</h3>' +
    table(
      ['Crop', 'Sold', 'Grow', 'm²', 'Lights', 'Grow cost', 'Buy cost'],
      m.crops.map((a, i) => [
        '<button data-crop="' + i + '">' + a.name + '</button>',
        N(a.sold),
        pct(a.share),
        N(a.area),
        N(a.kw) + ' kW',
        a.make == null ? '—' : money(a.make),
        money(a.buy),
      ]),
      selectedCrop,
    ) +
    '<p class="subtle mt">Per sold stem before shared hub and financing. Select a crop to adjust its yield and sourcing. Fixed costs change as the farm shrinks. Lighting inputs change cost. They do not predict biological yield.</p></div>' +
    '<div class="twin"><div class="card"><h3>Build · ' +
    mil(m.installed) +
    '</h3>' +
    bars(m.capex) +
    '</div><div class="card"><h3>Annual operating costs</h3>' +
    bars(m.bridge) +
    '</div></div>' +
    '<div class="card"><h3>Ramp and funding</h3>' +
    table(
      ['Year', 'Sales', 'EBITDA', 'Net', 'Cash'],
      m.ramp.map((a, i) => [i + 1, mil(a.rev), mil(a.ebitda), mil(a.ni), mil(a.cash)]),
    ) +
    '<p class="mt">' +
    mil(m.opening) +
    ' through opening + ' +
    mil(m.draw) +
    ' ramp deficit. Assumes ' +
    mil(m.debt) +
    ' in loans and ' +
    mil(m.equity) +
    ' in equity. Break-even gift price ' +
    money(m.breakPrice) +
    ' with the delivery fee charged separately.</p>' +
    m.flags.map((a) => '<div class="notice">' + a + '</div>').join('') +
    act('Engineering assumptions', 'book21', 'ghost', BookOpen) +
    '</div>'
  if ($('cropdetail'))
    $('cropdetail').innerHTML =
      '<div class="well"><div class="label">' +
      v.name +
      '</div><strong>' +
      N(v.area) +
      ' m²</strong>' +
      N(v.fixtures) +
      ' fixtures · ' +
      N(v.dli, 1) +
      ' mol/m²/day from lamps<br>' +
      money(v.power, 0) +
      ' annual power</div>'
}
function research() {
  let v = books[book],
    url = v.title
  U.innerHTML =
    '<div class="container">' +
    panelHead(
      'Engineering library',
      'Equipment, engineering constraints and acceptance tests.',
      act('57s tour', 'movie', 'soft', Play) +
        act('Crop calendar', 'calendar', 'soft', CalendarDays) +
        act('Floor plans', 'plans', 'soft', LayoutGrid) +
        act('Model book', 'pdf', 'primary', BookOpen),
    ) +
    '<div class="library"><aside class="card sticky list">' +
    [19, 20, 21, ...Array.from({ length: 19 }, (_, i) => i)]
      .map((i) => act(books[i].title, 'book' + i, i === book ? 'on' : ''))
      .join('') +
    '</aside>' +
    '<div class="card reader"><select class="wide" id="chap" aria-label="Read chapter">' +
    books
      .map(
        (v, i) =>
          '<option value="' + i + '" ' + (book === i ? 'selected' : '') + '>' + v.title + '</option>',
      )
      .join('') +
    '</select><div class="mt label">' +
    (book >= 19 ? 'Technical study' : 'Facility guide') +
    '</div><h2>' +
    url +
    '</h2><img src="' +
    chaptersImg[book] +
    '.jpg" alt="">' +
    (book === 19
      ? '<div class="wrap">' +
        act('Inspect cell', 'scene8', 'primary', Box) +
        act('Test transfer rate', 'arm', 'soft', Timer) +
        '<a href="robot-pricing.csv" download>Hardware prices</a></div>'
      : '') +
    (v.html ||
      '<p>' +
        v.intro +
        '</p>' +
        v.body.map(([a, b]) => '<h3>' + a + '</h3><p>' + b + '</p>').join('') +
        '<h3>Evidence</h3>' +
        v.refs
          .map(
            ([label, link]) => '<a target="_blank" rel="noopener" href="' + link + '">' + label + '</a>',
          )
          .join('')) +
    '<div class="divider"></div><div class="wrap">' +
    act(
      '3D study',
      'scene' + ({ 19: 8, 20: 4, 21: 0 }[book] ?? ids.indexOf(chaptersImg[book])),
      'soft',
      Box,
    ) +
    act('Original technical viewer', 'early', 'ghost', History) +
    '</div></div></div></div>'
  $('chap').onchange = (e) => {
    book = Number(e.target.value)
    go(3)
  }
}
function exportData() {
  if (page === 1) {
    csv('Flora-operations', [
      ['Setting', 'Value'],
      ...Object.entries(day.p).map(([k, v]) => [k, Array.isArray(v) ? v.join('/') : v]),
      ['Simulated contribution', dayMargin()[0]],
      [
        'ID',
        'Zone',
        'Status',
        'Wave',
        'Line',
        'Cart',
        'Bench',
        'Courier',
        'Route',
        'Stop',
        ...stages.map((s) => s[1] + ' (minute)'),
      ],
      ...day.orders.map((o) => [
        o.id,
        o.zone,
        o.status,
        o.wave,
        o.line,
        o.cart,
        o.bench,
        o.courier,
        o.route,
        o.stop,
        ...stages.map((s) => o.times[s[0]]),
      ]),
    ])
  } else {
    let top = Object.entries(model).filter(([k, v]) => typeof v === 'number' || typeof v === 'string'),
      names = Object.keys(model.crops[0])
    csv('Flora-business-case', [
      ['Setting', 'Value'],
      ...Object.entries({ ...plan, recipe: mix }).map(([k, v]) => [
        k,
        Array.isArray(v) ? v.join('/') : v,
      ]),
      ['Computed', 'Amount'],
      ...top,
      ['Capital', 'USD'],
      ...model.capex,
      ['Operating', 'USD'],
      ...model.bridge,
      names,
      ...model.crops.map((c) => names.map((k) => c[k])),
      Object.keys(model.ramp[0]),
      ...model.ramp.map((r) => Object.values(r)),
    ])
  }
}
function stress(b) {
  const target = $('stressTest'),
    params = day.p,
    rows = [],
    iterator = sweep(params)
  b.disabled = true
  function tick() {
    if (!target.isConnected) return
    for (let i = 0; i < 2; i++) rows.push(iterator.next().value)
    b.textContent = 'Testing ' + rows.length + ' / 60'
    if (rows.length < 60) return setTimeout(tick, 8)
    const pass = rows.filter((r) => r[3] === params.gift).length,
      worst = rows.reduce((r, a) => (a[3] < r[3] ? a : r))
    b.textContent = 'Export cases'
    b.disabled = false
    b.dataset.act = ''
    b.onclick = () => csv('Flora-delivery-stress', [header, ...rows])
    target.innerHTML =
      '<p><b>' +
      pass +
      ' of 60 cases</b> met every promise. The lowest result was ' +
      N(worst[3]) +
      ' on time, ' +
      N(worst[4]) +
      ' late and ' +
      N(worst[5]) +
      ' unserved.</p>' +
      table(
        ['Extra truck time', 'Base road time', '+10%', '+20%', '+30%'],
        [0, 20, 40, 60, 90].map((m) => [
          '+' + m + ' min',
          ...[0, 10, 20, 30].map((t) => {
            let vals = rows.filter((r) => r[0] === m && r[2] === t).map((r) => r[3])
            return N(Math.min(...vals)) + '–' + N(Math.max(...vals))
          }),
        ]),
      ) +
      '<p class="subtle mt">On-time gifts at line efficiency losses of 0, 5 and 10 points. Each cell spans the worst to best result. Traffic inputs round to the nearest index point.</p>'
  }
  tick()
}
function dayChange() {
  run()
  showTime = day.span
  orderResult()
}
function updateMix() {
  recalc()
  badge()
  if (page === 0 && room === -1) inspect(which, true)
  if (page === 2) econPanel()
  if (page === 1) orderPanel()
}
document.addEventListener('input', (e) => {
  let z = e.target,
    k = z.dataset.value
  if (!k || modal.open) return
  if (page === 4) {
    setPromise(k, z)
    return
  }
  let v = +z.value
  $('v-' + k).textContent = display(k, v, z.dataset.unit)
  if (page === 1) {
    if (k === 'carts') shift.slots = v * shift.cartSize
    else if (k === 'cartSize') {
      shift.slots = +q('[data-value=carts]').value * v
      shift.cartSize = v
    } else shift[k] = v
    all('[data-preset]').forEach((b) => b.classList.remove('on'))
    dayChange()
  } else if (page === 2) {
    if (k === 'share') plan.shares[selectedCrop] = v
    else if (['yield', 'ppfd', 'window'].includes(k)) {
      let name = { yield: 'yieldBy', ppfd: 'ppfdBy', window: 'hoursBy' }[k]
      plan[name] = plan[name] ?? Array(7).fill(null)
      plan[name][selectedCrop] = v
    } else plan[k] = v
    recalc()
    econResult()
  }
})
document.addEventListener('click', (e) => {
  let b = e.target.closest('button')
  if (!b) return
  let d = b.dataset,
    a = d.act || ''
  if (a === 'changeRoses') changeRoses()
  if (a === 'factorytour') {
    room = 0
    go(0)
  }
  if ('tour' in d) {
    let i = +d.tour
    if (i >= 0) showRoom(i)
    else inspect(i === -10 ? 0 : -i)
    return
  }
  if ('tool' in d) {
    if (d.tool === 'full') {
      if (document.fullscreenElement) document.exitFullscreen()
      else if (document.documentElement.requestFullscreen)
        document.documentElement.requestFullscreen().catch(() => document.body.classList.toggle('pure'))
      else document.body.classList.toggle('pure')
      return
    }
    if (room >= 0) sphere.action(d.tool)
    else camera.action(d.tool)
  }
  if ('pick' in d) pick(+d.pick)
  if ('preset' in d) {
    config = Object.keys(plans)[+d.preset]
    shift = { ...plans[config] }
    session = shift.gift
    orderPanel()
    let i = q('[data-preset].on')
    if (i) i.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' })
  }
  if ('jump' in d) {
    pause()
    showTime = +d.jump
    flow()
  }
  if ('mode' in d) {
    const selected = ['nj', 'queens', 'buy'][+d.mode]
    if (plan.mode !== selected) {
      plan.mode = selected
      delete plan.ppfdBy
      delete plan.hoursBy
      econPanel()
    }
  }
  if ('crop' in d) {
    selectedCrop = +d.crop
    if (plan.mode === 'buy') plan.mode = 'nj'
    settings = true
    econPanel()
    q('.sticky').scrollTop = $('cropchoice').offsetTop - 40
    if (innerWidth < 921) $('cropchoice').scrollIntoView({ block: 'center' })
  }
  if ('mix' in d || a === 'resetMix') {
    if (a === 'resetMix') mix = [4, 5, 4, 3]
    else mix[+d.mix] += +d.v
    let isOpen = modal.open
    updateMix()
    if (isOpen) popMix()
  }
  if (a.startsWith('nav')) go(+a.slice(3))
  if (a.startsWith('scene')) openScene(+a.slice(5))
  if (a.startsWith('room')) showRoom(+a.slice(4))
  if (a.startsWith('book')) {
    book = +a.slice(4)
    go(3)
  }
  if (a === 'arm') arm()
  if (a === 'movie') {
    popup(
      'Factory tour',
      '<video width="100%" style="display:block;max-height:66dvh;background:#102720" playsinline controls autoplay muted src="tour.mp4"></video><p class="subtle mt">Silent concept film · simulated equipment and costs</p>',
    )
    modal.addEventListener('close', () => q('#modal video')?.pause(), { once: true })
  }
  if (a === 'mix') popMix()
  if (a === 'calendar') planCrop(popup, { ...blank, ...shift, sell: plan.sell, recipe: mix })
  if (a === 'export') exportData()
  if (a === 'stress') stress(b)
  if (a === 'screen') compareCrops()
  if (a === 'first') trace(1)
  if (a === 'last') trace(day.p.gift)
  if (a === 'miss') trace(day.orders.find((x) => x.status !== 'On time')?.id || 1)
  if (a === 'settings') {
    settings = !settings
    q('.sticky').classList.toggle('visible', settings)
  }
  if (a === 'resetday') {
    shift = { ...plans[config] }
    orderPanel()
  }
  if (a === 'resetecon') {
    plan = { ...base, mode: plan.mode, shares: base.shares.slice() }
    econPanel()
  }
  if (a === 'only' || a === 'grow') {
    plan.shares = cropNames.map((c, i) => (a === 'grow' || i === selectedCrop ? 100 : 0))
    econPanel()
  }
  if (['early', 'plans', 'pdf'].includes(a))
    window.open(
      { early: 'technical.html', plans: 'Flora-Plans.pdf', pdf: 'Model-Book.pdf' }[a],
      '_blank',
      'noopener',
    )
})
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !modal.open && e.target === document.body) {
    e.preventDefault()
    if (page === 1) $('replay').click()
    if (page === 0 && room === -1) $('play').click()
  }
})

import { pledge, targetDefaults, compareOld, cases50, roadBill } from './pledge.js'
import { clock24, clockBase } from './clock24.js'
import methods from './generated/promiseDocs.json'
let offer = { ...targetDefaults },
  promiseCase = 0,
  week = { ...clockBase },
  weekCase = 1,
  sheet = 0
const weeks = {
  'Regular week': { ...clockBase, peak: 877 },
  Holiday: clockBase,
  'Short shipment': { ...clockBase, stock: 80 },
  'One line': { ...clockBase, lines: 1 },
  '30 couriers': { ...clockBase, riders: 30 },
}
const unitFields = [
  ['fee', 'Delivery charged · $', 0, 20],
  ['rose', 'Inbound rose · ¢', 45, 240],
  ['usable', 'Usable roses', 70, 100, 1, '%'],
  ['drop', 'Courier per gift · ¢', 400, 3000, 5],
  ['cac', 'Acquisition per gift · ¢', 0, 2000, 25],
  ['peak', 'Peak rose index', 100, 250, 5, '%'],
  ['peakdrop', 'Peak courier extra · ¢', 0, 1000, 25],
  ['share', 'Peak share of sales', 0, 40, 1, '%'],
  ['goal', 'Operating margin goal', 0, 30, 1, '%'],
  ['greens', 'Four greens · ¢', 100, 600, 25],
  ['wrap', 'Gift packaging · ¢', 100, 800, 25],
  ['labor', 'Direct labor · ¢', 100, 1200, 25],
  ['burden', 'Fixed allocation · ¢', 100, 2400, 25],
  ['credits', 'Credits', 0, 10, 0.5, '%'],
]
const weekFields = [
  ['peak', 'Saturday orders', 877, 8000],
  ['stock', 'Extra volume secured', 0, 120, 1, '%'],
  ['lines', 'Dedicated lines', 1, 4],
  ['rate', 'Good gifts / line-hour', 70, 220],
  ['hours', 'Shift from 06:00', 6, 16, 1, ' h'],
  ['riders', 'Courier teams', 10, 150],
  ['minutes', 'Full route', 60, 240, 10, ' min'],
]
function changeRoses() {
  offer.count = offer.count === 18 ? 24 : 18
  badge()
  if (page === 4) pledgePage()
  else inspect(9)
}
function pledgePage() {
  let run = sheet === 1
  U.innerHTML =
    '<div class="container promise"><section class="offerhero"><div><div class="eyebrow">NEW YORK &nbsp; / &nbsp; PRODUCT TARGET</div><h1>The $200 bouquet <br>for $50</h1><p>' +
    offer.count +
    ' long-stem roses, four eucalyptus sprays and a hand-tied finish. Delivered within 24 hours of ordering, every day of the year.</p><div class="wrap">' +
    act('Inspect in 3D', 'scene9', 'primary', Box) +
    act('Try ' + (offer.count === 18 ? 24 : 18) + ' roses', 'changeRoses', 'pill') +
    act('Factory tour', 'factorytour', 'pill', Orbit) +
    '</div></div><button aria-label="Inspect the rose bouquet" data-act="scene9"><img src="signature' +
    (offer.count === 24 ? '24' : '') +
    '.jpg" alt="Rendered crimson roses, eucalyptus, paper and ribbon"><span>3D CONCEPT</span></button></section>' +
    '<div class="fluer-links"><a href="pilot.html">Pilot worksheet ↗</a><a href="Flora-50.pdf" target="_blank" rel="noopener">Read the four-page brief ↗</a><a href="tour.mp4">Watch the factory tour ↗</a></div><div class="promtabs">' +
    segments(['Price test', '24-hour test', 'Quality test'], 'sheet', sheet) +
    '<div class="wrap">' +
    (sheet === 2
      ? ''
      : act('Inputs', 'pknobs', 'soft phone', SlidersHorizontal) +
        act('CSV', 'pdown', 'soft', Download)) +
    '</div></div>' +
    (sheet < 2
      ? segments(Object.keys(run ? weeks : cases50), 'variant', run ? weekCase : promiseCase)
      : '') +
    '<div class="' +
    (sheet < 2 ? 'cols' : 'mt') +
    '"><div id="presult"></div>' +
    (sheet === 2
      ? ''
      : '<aside class="card sticky" id="pinputs"><h3>' +
        (run ? 'Operating week' : 'Cost assumptions') +
        '</h3>' +
        knobs(run ? weekFields : unitFields, run ? week : offer) +
        '<p class="subtle mt">This test is separate from the mixed-product factory. ' +
        (run
          ? 'The speed of a line is an input. Time the selected recipe before promising delivery.'
          : 'Unit costs in cents per item unless marked. No tax charged in this model.') +
        '</p></aside>') +
    '</div></div>'
  fillPledge()
}
const ymd = (h) =>
  h == null
    ? '—'
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon +1', 'Tue +1'][Math.floor(h / 24)] +
      ' ' +
      clock(Math.round(h * 60) % 1440)
let wk, pu
function fillPledge() {
  const dest = $('presult')
  if (sheet === 0) {
    let m = (pu = pledge(offer)),
      a = m.year,
      x = m.normal,
      y = m.peak,
      p = m.p
    const cash = (v) => (v < 0 ? 'No budget' : money(v))
    dest.innerHTML =
      tiles([
        [
          'Customer pays',
          money(m.bill, 0),
          p.fee ? '$50 + ' + money(p.fee, 0) + ' delivery' : 'Delivery included',
        ],
        [
          'Profit / order',
          money(a.profit),
          pct(a.margin) + ' annual blend',
          a.margin >= m.goal ? 'good' : 'danger',
        ],
        ['Holiday profit', money(y.profit), 'At ' + p.peak + '% rose cost', y.profit < 0 ? 'danger' : ''],
        ['Required ticket', money(a.needed), p.goal + '% margin target'],
      ]) +
      '<div class="balance"><div class="label" style="color:#cef79e">At your ' +
      p.goal +
      '% operating target</div><div class="spread"><b>' +
      cash(a.baseCap) +
      '</b><span>Max ordinary inbound rose price</span></div><p>' +
      N(m.required, 2) +
      ' incoming roses per gift after losses. With the selected peak uplift, the year can carry ' +
      cash(a.cap) +
      ' per inbound rose on average. To hit the same margin on peak days alone, the cap is ' +
      cash(y.cap) +
      '.</p></div>' +
      '<div class="card"><div class="spread"><h3>One finished bouquet</h3><span class="chip">USD / order</span></div>' +
      table(
        ['Item', 'Ordinary', 'Peak', 'Year blend'],
        [
          ['Net receipts', m.net],
          ['Roses + losses', x.flower, y.flower, a.flower],
          ['Greenery', p.greens / 100],
          ['Gift wrap', p.wrap / 100],
          ['Direct labor', p.labor / 100],
          ['Packed cost', x.packed, y.packed, a.packed],
          ['Courier', x.drop, y.drop, a.drop],
          ['Delivered cost', x.delivered, y.delivered, a.delivered],
          ['Card fee', m.card],
          ['Acquisition', p.cac / 100],
          ['Fixed allocation', p.burden / 100],
          ['Operating profit', x.profit, y.profit, a.profit],
          ['Break-even ticket', x.breakEven, y.breakEven, a.breakEven],
        ].map(([t, z, b = z, c = z]) => [t, money(z), money(b), money(c)]),
        11,
      ) +
      '<p class="mt">At 320,000 sales this gives ' +
      mil(m.volume) +
      ' before interest and tax, conditional on the selected unit costs. Fixed costs and depreciation must fit inside ' +
      mil(p.burden * 3200) +
      ' per year. The volume is a target. Demand, costs, quality and physical throughput remain unproven.</p><p class="subtle">The $1.14 listing is a promotional shipped price. Cost targets use $0.80, 94% usable stems, $2 acquisition and $8.60 delivery. These terms need supplier quotes and field tests. Credits reduce receipts. Processing is 3% of the gross bill plus $0.30. The annual blend weights ordinary and peak orders. No surcharge is added to holiday customer prices.</p>' +
      act('Check the evidence', 'pnotes', 'soft', BookOpen) +
      '</div>' +
      '<div class="card"><h3>Can the original factory do this?</h3>' +
      table(
        ['Existing design', 'Build', 'Packed', 'Delivered', 'Contribution'],
        compareOld(p.count, p.fee).map((v) => [
          v.facility,
          mil(v.installed),
          money(v.packed),
          money(v.delivered),
          money(v.contribution),
        ]),
      ) +
      '<p class="mt">The original facility keeps its other sales channels, $17 delivery cost and $16 customer acquisition cost. Its gift is repriced to your ticket, with ' +
      p.count +
      ' roses plus four supporting stems as a foliage proxy. The new single-product budget above is a separate cost target. A negative contribution precedes central overhead, financing and tax.</p>' +
      act('Test the 24-hour window', 'ptime', 'primary', Clock4) +
      '</div>'
  } else if (sheet === 1) {
    let z = (wk = clock24(week)),
      o = z.example,
      r = roadBill(z),
      p = z.p,
      received = p.daily + Math.round((Math.max(0, p.peak - p.daily) * p.stock) / 100),
      roll = z.issues
    dest.innerHTML =
      tiles([
        [
          'Within 24 h',
          N(z.onTime),
          N(z.total) + ' requested · ' + pct(z.service),
          z.onTime === z.total ? 'good' : 'danger',
        ],
        ['Late', N(z.late), 'Delivered after 24 h'],
        ['Unserved', N(z.unserved), 'Expired or unfilled'],
        ['95th percentile', z.p95 == null ? '—' : N(z.p95, 1) + ' h', 'Delivered only'],
      ]) +
      '<div class="balance"><div class="label" style="color:#cef79e">Saturday inbound · ' +
      N(received) +
      ' approved sets</div><div class="spread"><b>' +
      N(received * offer.count) +
      '</b><span>Accepted roses</span></div><p>At ' +
      offer.usable +
      '% usable yield, plan on ' +
      N(Math.ceil((received * offer.count * 100) / offer.usable)) +
      ' incoming roses, plus foliage. Each request gets its own deadline. Check Sunday for stock pulled forward to rescue Saturday.</p></div>' +
      '<div class="card"><h3>One clock per customer</h3>' +
      table(
        ['Orders placed', 'Requests', 'On time', 'Late', 'Unserved', 'Slowest'],
        z.days.map((d) => [
          d.label,
          N(d.total),
          N(d.onTime),
          N(d.late),
          N(d.unserved),
          d.worst == null ? '—' : N(d.worst, 1) + ' h',
        ]),
        5,
      ) +
      '<p class="mt">First blocking step for missed promises &nbsp; · &nbsp; ' +
      N(roll.stock) +
      ' inventory &nbsp; · &nbsp; ' +
      N(roll.production) +
      ' assembly &nbsp; · &nbsp; ' +
      N(roll.dispatch) +
      ' dispatch.</p><p>Across departures during the week, ' +
      N(r.stops, 1) +
      ' stops per route implies ' +
      (r.cost == null ? 'no estimate' : money(r.cost) + ' per drop') +
      ' at an assumed $42 per active team-hour plus $1.50 per stop. Compare the ' +
      money(offer.drop / 100) +
      ' ordinary budget. Standby, tolls and second attempts require quotes. Apply the result to ordinary deliveries rounded up to the next five cents. The separate holiday surcharge stays in the cost model.</p><p class="subtle">A 10-minute simulation with 877 ordinary daily requests on average. Approved stock lands at 05:30. Assembly starts at 06:00. Teams leave every 30 minutes for up to 15 stops with final delivery by 22:00 each day. Each approved set must last through delivery within 36 hours of receipt. Real addresses, order times and traffic are still needed.</p>' +
      (r.cost != null && r.cost >= 4 && r.cost <= 30
        ? act('Apply delivery cost', 'applyroad', 'primary', ChartColumn) + ' &nbsp; '
        : '') +
      act('Read timing assumptions', 'ptimes', 'soft', BookOpen) +
      '</div>' +
      '<div class="card"><h3>Saturday order ' +
      N(o.id) +
      ' · ' +
      o.zone +
      '</h3><p>' +
      o.status +
      (o.elapsed == null ? '' : ' · ' + N(o.elapsed, 1) + ' hours') +
      ' · deadline ' +
      ymd(o.deadline) +
      '</p>' +
      table(
        ['Event', 'Local time'],
        [
          ['Order placed', ymd(o.placed)],
          ['Stock received', ymd(o.intake)],
          ['Bouquet finished', ymd(o.built)],
          ['Courier departure', ymd(o.dispatch)],
          ['Doorstep', ymd(o.delivery)],
        ],
      ) +
      '<p class="subtle mt">A missed or slow order is shown where possible. Stock can arrive before an order. This dedicated line operates independently of the regional mixed-gift timetable.</p></div>'
  } else {
    dest.innerHTML =
      '<div class="card"><a class="pilotlink" href="pilot.html">Score your field trial ↗</a><h2>Would someone choose ours blind?</h2><p class="mt">The $200 value is a hypothesis. Buy an actual $180–$220 bouquet and a value-market control on the same day. Remove brands and prices. Compare the unboxing first, then present the stems in identical vases.</p>' +
      table(
        ['Proposed launch gate', 'Pass condition'],
        [
          ['Incoming grade', '60 cm rose grade · minimum 6 cm bud length'],
          ['Pack audit', offer.count + ' sound roses, four eucalyptus sprays, correct color and card'],
          ['Product consistency', 'Crown diameter within 5% of an approved sample'],
          ['Blind preference', 'At least 65 of 100 judges choose ours over the premium control'],
          ['Day seven', 'At least 90% of heads presentable and performance at least equal to control'],
          ['Order-to-door', 'At least 99% of all requests within 24 h, including stockouts as misses'],
          ['Quality credits', 'No more than 3% of receipts lost to quality credits'],
        ],
      ) +
      '<p class="mt">Use independent households, randomized left/right order and separate ordinary and peak cohorts. Sample different shifts, inbound lots and ZIP codes. Photograph opening, bent necks and petal damage at delivery, day three and day seven. Record every reject and replacement. Repeat across seasons before claiming year-round equivalence.</p><div class="notice">No physical test has been conducted. All thresholds are proposed criteria. A flower count or rendering cannot establish customer preference.</div>' +
      act('Inspect the design', 'scene9', 'primary', Box) +
      '</div><div class="card reader">' +
      methods[0] +
      '</div>'
  }
}
function setPromise(k, z) {
  const v = +z.value,
    ph = sheet === 1
  if (ph) {
    week[k] = v
    weekCase = -1
  } else {
    offer[k] = v
    promiseCase = -1
  }
  $('v-' + k).textContent = display(k, v, z.dataset.unit)
  all('[data-variant]').forEach((b) => b.classList.remove('on'))
  fillPledge()
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b || page !== 4) return
  let { sheet: s, variant: v, act: a } = b.dataset
  if (s != null || a === 'ptime') {
    sheet = a === 'ptime' ? 1 : +s
    pledgePage()
    q('.promtabs').scrollIntoView({ block: 'start' })
  }
  if (v != null) {
    if (sheet === 1) {
      weekCase = +v
      week = { ...Object.values(weeks)[weekCase] }
    } else {
      promiseCase = +v
      offer = { ...Object.values(cases50)[promiseCase], count: offer.count }
    }
    let vis = $('pinputs').classList.contains('visible')
    pledgePage()
    if (vis) $('pinputs').classList.add('visible')
    q('[data-variant].on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  if (a === 'applyroad') {
    offer.drop = Math.ceil(roadBill(wk).cost * 20) * 5
    promiseCase = -1
    sheet = 0
    pledgePage()
    q('.promtabs').scrollIntoView({ block: 'start' })
  }
  if (a === 'pknobs') $('pinputs').classList.toggle('visible')
  if (a === 'pnotes' || a === 'ptimes')
    popup(
      a === 'pnotes' ? 'Price and grade evidence' : 'Order timing',
      '<div class="reader">' + methods[a === 'pnotes' ? 0 : 1] + '</div>',
    )
  if (a === 'pdown') {
    if (sheet === 1)
      csv('Flora-24h', [
        ['Input', 'Value'],
        ...Object.entries(week),
        ['Rose count', offer.count],
        ['Times in hours from Monday midnight'],
        Object.keys(wk.orders[0]),
        ...wk.orders.map((o) => Object.values(o)),
      ])
    else
      csv('Flora-50', [
        ['Assumptions', 'Value'],
        ...Object.entries(offer),
        ['Amounts USD, margins as fractions'],
        ['Metric', 'Ordinary', 'Peak', 'Year'],
        ...Object.keys(pu.normal).map((k) => [k, pu.normal[k], pu.peak[k], pu.year[k]]),
      ])
  }
})
recalc()
badge()
go(4)
