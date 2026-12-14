// Design study in annual USD. Positive costs in capex and bridge. See plant-notes.md for scope.
const sum = (a) => a.reduce((s, n) => s + n, 0),
  dot = (a, b) => sum(a.map((x, i) => x * b[i]))
const bound = (v, a, b) => Math.max(a, Math.min(v, b)),
  ceil = Math.ceil,
  M = 1e6
const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i))
export const base = {
  mode: 'nj',
  gifts: 320000,
  recipe: [4, 5, 4, 3],
  shares: [100, 100, 100, 100, 100, 100, 100],
  nj: 15.2,
  city: 19,
  sell: 80,
  shrink: 12,
  yields: 100,
  light: 100,
  day: 16,
  night: 0,
  discount: 25,
  wage: 100,
  build: 100,
  buy: 100,
  price: 95,
  fee: 15,
  drop: 17,
  ad: 16,
  tiers: 3,
  grade: 90,
  trays: 72,
  rootdays: 21,
  finish: 28,
  lux: 240,
  run: 4800,
  racklight: 400,
  rackhours: 22,
  lis: 365,
  realty: 364,
  lamp: 1500,
  hvac: 100,
  stress: false,
}
// name, qualified output, downside output, NJ supplemental and indoor full PPFD, window,
// NJ full-load h, lit season fraction, NJ and indoor annual fan/pump kWh/m², cooling/dehum kWh per lamp kWh,
// delivered heat kWh/m², cost/graded stem, $/purchased stem, unlit NJ system $/m², labor weight
export const profiles = [
  ['Roses', 230, 165, 240, 350, 18, 4800, 1, 46, 98, 0.11, 0.38, 300, 0.13, 1.1, 385, 1.22],
  ['Tulips', 850, 650, 90, 180, 14, 1850, 1, 54, 102, 0.08, 0.41, 125, 0.67, 0.95, 510, 0.73],
  ['Lisianthus', 365, 210, 300, 400, 22, 4450, 1, 60, 125, 0.15, 0.45, 360, 0.23, 1.6, 390, 1.03],
  ['Other staples', 205, 145, 160, 300, 16, 3100, 1, 70, 118, 0.14, 0.42, 190, 0.12, 0.62, 350, 0.91],
  ['Seasonal accents', 120, 75, 120, 245, 16, 2700, 0.82, 42, 94, 0.1, 0.37, 195, 0.27, 1.9, 310, 1.12],
  ['Hydrangeas', 27, 20, 100, 200, 14, 2350, 0.84, 35, 85, 0.08, 0.35, 165, 0.31, 2.4, 285, 0.79],
  ['Peonies', 22, 11, 90, 170, 14, 1720, 0.55, 47, 90, 0.1, 0.36, 125, 0.9, 4.94, 320, 0.72],
].map(
  ([
    name,
    y,
    low,
    nj,
    queens,
    hours,
    run,
    season,
    njAux,
    qAux,
    njHV,
    qHV,
    heat,
    inputs,
    spot,
    structure,
    weight,
  ]) => ({
    name,
    yield: y,
    low,
    nj,
    queens,
    hours,
    run,
    season,
    njAux,
    qAux,
    njHV,
    qHV,
    heat,
    inputs,
    spot,
    structure,
    weight,
  }),
)
export const cropNames = profiles.map((r) => r.name)
const refs = [10720, 3463, 6239, 10452, 2821, 4750, 1378]
const referenceWeight =
  dot(
    refs,
    profiles.map((c) => c.weight),
  ) / sum(refs)
const areaPerFt = 0.09290304
export function plant(options = {}) {
  const p = { ...base, ...options }
  if (!['buy', 'nj', 'queens'].includes(p.mode)) throw new RangeError('Use buy, nj or queens')
  if (
    !Array.isArray(p.recipe) ||
    p.recipe.length !== 4 ||
    p.recipe.some((x) => !Number.isFinite(x) || x < 0)
  )
    throw new RangeError('Recipe must include four nonnegative stem counts')
  const city = p.mode === 'queens',
    w = p.wage / 100,
    b = p.build / 100,
    rate = (city ? p.city : p.nj) / 100
  const flags = [],
    warn = (t) => flags.push(t)
  const units = [p.gifts, 60000, 18750, 220, 1000000]
  const mix = [
    [...p.recipe, 0, 0, 0],
    [3, 5, 3, 3, 0, 0, 0],
    [12, 10, 10, 15, 8, 4, 1],
    [170, 80, 110, 195, 140, 80, 25],
    [0.25, 0.25, 0.15, 0.25, 0.09, 0.01, 0],
  ]
  const bills = [p.price + p.fee, 68, 260, 6500, 1.55].map((n, i) => n * units[i])
  const rev = dot(bills, [0.97, 0.97, 0.985, 0.985, 0.985]),
    refunds = sum(bills) - rev
  const efficiency = bound(p.sell, 0.1, 100) / 100,
    incoming = 1 - bound(p.shrink, 0, 99.9) / 100
  const grade = bound(p.grade, 1, 100) / 100,
    tray = Math.max(1, p.trays)
  const crops = profiles.map((r, i) => {
    const sold = dot(
        units,
        mix.map((v) => v[i]),
      ),
      fraction = p.mode === 'buy' ? 0 : bound(p.shares?.[i] ?? 100, 0, 100) / 100
    const own = sold * fraction,
      qualified = own / efficiency,
      bought = (sold - own) / incoming,
      buyCost = (bought * r.spot * p.buy) / 100
    let y = ((p.yieldBy?.[i] ?? (p.stress ? r.low : i === 2 ? p.lis : r.yield)) * p.yields) / 100
    const bulb = i === 1,
      bulbs = bulb ? qualified / grade : 0,
      starts = bulbs / tray / 365
    const rootTrays = ceil(starts * p.rootdays),
      finishTrays = ceil(starts * p.finish)
    // The bulb allocation includes dark rooting and handling. Light only the active finishing trays.
    if (bulb) y *= ((((grade / 0.9) * tray) / 72) * 49) / Math.max(1, p.rootdays + p.finish)
    y = Math.max(1, y)
    const minimum = bulb ? ((rootTrays * 0.24) / 4 + finishTrays * 0.24) / 0.65 : 0
    const area = Math.max(minimum, qualified / y),
      ppfd = Math.max(
        0,
        ((p.ppfdBy?.[i] ?? (city ? (i === 2 ? p.racklight : r.queens) : i === 0 ? p.lux : r.nj)) *
          p.light) /
          100,
      )
    const refHours = city && i === 2 ? p.rackhours : r.hours
    const hours = bound(p.hoursBy?.[i] ?? refHours + p.day - 16, 0, 24)
    const window = hours * 365,
      dim = city ? 1 : bound((i === 0 ? p.run : r.run) / (365 * r.hours * r.season), 0, 1)
    const run = window * dim * r.season,
      maxDli = ppfd * hours * 0.0036,
      dli = maxDli * dim
    const litArea = bulb ? 0.24 * finishTrays : area
    const fixtures = ceil((litArea * ppfd) / (2150 * 0.8)),
      kw = fixtures * 0.7,
      lightKwh = kw * run
    const aux = area * (city ? r.qAux : r.njAux),
      cooling = (lightKwh * (city ? r.qHV : r.njHV) * p.hvac) / 100
    const kwh = lightKwh + aux + cooling,
      thermal = city ? 0 : (area * r.heat) / 1000,
      heat = thermal * 45
    const lightsCost =
      rate * lightKwh * (1 - ((bound(p.night, 0, 100) / 100) * bound(p.discount, 0, 100)) / 100)
    const power = lightsCost + (aux + cooling) * rate,
      utilities = power + heat
    const lightCapex = kw * p.lamp * b,
      structure = area * (city ? 560 : r.structure) * b
    const inputs = bulb ? bulbs * 0.603 : qualified * r.inputs
    return {
      name: r.name,
      sold,
      own,
      qualified,
      bought,
      buyCost,
      area,
      yield: area ? qualified / area : y,
      share: fraction,
      ppfd,
      hours,
      dark: 24 - hours,
      run,
      dli,
      maxDli,
      fixtures,
      kw,
      lightKwh,
      litArea,
      kwh,
      power,
      lightsCost,
      utilities,
      heat,
      thermal,
      lightCapex,
      structure,
      inputs,
      aux,
      cooling,
      bulbs,
      starts,
      rootTrays,
      finishTrays,
      weight: r.weight,
      minimum,
    }
  })
  const totalOf = (k) => sum(crops.map((c) => c[k])),
    total = totalOf('sold'),
    local = totalOf('own'),
    share = local / total
  const area = totalOf('area'),
    own = area > 0,
    lot = area / 30000,
    scale = total / 5e6,
    factor = scale ** 0.68
  const hub = 13000 * factor,
    tiers = bound(p.tiers, 1, 8)
  // NJ room gross areas use the process drawings. Support scales at a shallower exponent.
  const gross = [
    134.4 * 104,
    67.2 * 104,
    86.4 * 104,
    134.4 * 104,
    57.6 * 104,
    (76.8 * 104 * 4750) / 6128,
    (76.8 * 104 * 1378) / 6128,
  ]
  const hall = city ? 0 : 5376 * (area / 39822) ** 0.72
  const footprint = crops.map((c, i) => (city ? c.area / 0.65 / tiers : (c.area * gross[i]) / refs[i]))
  const farmM2 = sum(footprint) + hall,
    sqft = hub + farmM2 / areaPerFt
  const property = own ? (city ? sqft * p.realty : 1.65e6 * lot ** 0.72) : 0,
    building = city ? property : 0
  const grid = (city ? 3.6e6 : 2.7e6) * lot ** 0.72 * b,
    grow = totalOf('structure'),
    lightCapex = totalOf('lightCapex')
  const bot = b * (2.5e6 * lot ** 0.55 + 138 * area),
    coldFarm = b * 1.25e6 * lot ** 0.65,
    coldHub = b * 1.35e6 * factor
  const line = b * (1.1e6 + 2.45e6 * scale ** 0.78),
    controlsFarm = b * 1.05e6 * lot ** 0.55,
    controlsHub = b * 0.72e6 * factor
  const farmDirect = grid + grow + lightCapex + bot + coldFarm + controlsFarm,
    hubDirect = line + coldHub + controlsHub,
    direct = farmDirect + hubDirect
  const risk = own ? (city ? 0.28 : 0.23) : 0.2,
    soft = risk * direct,
    installed = direct + property + soft
  const capex = [
    ['Land or building', property],
    ['Grid and site', grid],
    ['Growing systems', grow],
    ['LEDs installed', lightCapex],
    ['Farm robotics', bot],
    ['Cold chain', coldFarm + coldHub],
    ['Bouquet line', line],
    ['Controls', controlsFarm + controlsHub],
    ['Design and risk', soft],
  ]
  const fteFarm = own ? 6 + (city ? 24 : 28) * lot ** 0.8 : 0,
    fteHub = 7 + 13 * factor,
    fteCorp = 7 + 10 * factor
  const hubLabor = fteHub * 71000 * w,
    corpLabor = fteCorp * 108000 * w
  const farmAux = 0.28e6 * factor * share,
    hubKwh = 0.36e6 * factor
  const extra = corpLabor + 0.42e6 + 0.47e6 * factor + (own ? 0.48e6 : 0.12e6)
  const premises = building ? building * 0.021 : hub * (28.26 + 9),
    service = direct * 0.027 + installed * 0.011
  const inbound = own && !city ? 120000 * lot ** 0.45 + 0.047 * local : 0
  const hubProperty = (building * hub) / sqft,
    hubCapex = hubDirect * (1 + risk) + hubProperty
  const hubService = 0.027 * hubDirect + 0.011 * hubCapex,
    hubPremises = building ? hubProperty * 0.021 : premises
  const sharedHub = hubLabor + (hubKwh * p.city) / 100 + hubService + hubPremises
  for (const [i, c] of crops.entries()) {
    const f = area ? c.area / area : 0,
      directCrop = c.structure + c.lightCapex + f * (grid + bot + coldFarm + controlsFarm)
    const capital = directCrop * (1 + risk) + (property - hubProperty) * f
    // Preserve the reference farm staffing curve at the exact reference mix.
    c.fte = 6 * f + (Math.max(0, fteFarm - 6) * f * c.weight) / referenceWeight
    c.labor = c.fte * 78000 * w
    c.footprint = footprint[i] + hall * f
    c.capex = capital
    c.farmCost =
      c.labor +
      c.inputs +
      c.utilities +
      f * farmAux * rate +
      0.027 * directCrop +
      0.011 * capital +
      (building ? 0.021 * (property - hubProperty) * f : 0) +
      (local ? (inbound * c.own) / local : 0)
    c.cost = c.farmCost + c.buyCost + (sharedHub * c.sold) / total
    c.stem = c.cost / c.sold
    c.make = c.own ? c.farmCost / c.own : null
    c.buy = (profiles[i].spot * p.buy) / 100 / incoming
  }
  const purchased = totalOf('buyCost'),
    farmLabor = totalOf('labor'),
    inputs = totalOf('inputs')
  const fixtures = totalOf('fixtures'),
    kw = totalOf('kw'),
    lightKwh = totalOf('lightKwh'),
    thermal = totalOf('thermal')
  const farmKwh = totalOf('kwh') + farmAux,
    kwh = farmKwh + hubKwh
  const lightsCost = totalOf('lightsCost'),
    power = totalOf('power') + farmAux * rate + (hubKwh * p.city) / 100,
    heat = totalOf('heat')
  const fixedProduce = farmLabor + hubLabor + power + heat + inputs + service + premises + inbound
  const pack = dot(units, [5.25, 3.5, 20, 900, 0.07]),
    craft = dot(units, [2.25, 1.25, 37, 1850, 0.025]) * w
  const delivery = dot(units, [p.drop, (p.drop * 12) / 17, 34, 470, 0.09])
  const merchant = dot(bills, [0.03, 0.03, 0.012, 0.015, 0.006]) + 0.3 * (units[0] + units[1]),
    marketing = dot(units, [p.ad, 4, 12, 420, 0.035])
  const bridge = [
    ['Purchased stems', purchased],
    ['Bulbs and inputs', inputs],
    ['Farm payroll', farmLabor],
    ['Hub payroll', hubLabor],
    ['Lighting power', lightsCost],
    ['Other power', power - lightsCost],
    ['Heat', heat],
    ['Upkeep and site', service + premises],
    ['Farm transfers', inbound],
    ['Packaging', pack],
    ['Flex labor', craft],
    ['Delivery', delivery],
    ['Processing', merchant],
    ['Marketing', marketing],
    ['Central costs', extra],
  ]
  const directVar = pack + craft + delivery + purchased,
    fixed = fixedProduce + extra,
    contrib = rev - directVar - merchant - marketing
  const debt = installed * 0.4,
    pmt = (debt * 0.08) / (1 - 1.08 ** -12),
    carry = debt * 0.04 * (own ? (city ? 2.5 : 2) : 1)
  const launch = b * ((own ? 3.5e6 : 1.1e6) + (own ? 1.35e6 : 0.4e6) * factor)
  const long = grid + grow + (coldFarm + coldHub) / 2,
    short = bot + line + lightCapex + controlsFarm + controlsHub + (coldFarm + coldHub) / 2
  const dep = (long / 18 + short / 8) * (1 + risk) + (building * 0.8) / 35,
    reserve = short * 0.055 + long * 0.012 + building * 0.008
  const working = ((fixed + directVar + merchant + marketing) * 1.6) / 12
  let cum = 0,
    draw = 0,
    balance = debt
  const ramp = [0.35, 0.6, 0.82, 1].map((load, i) => {
    const gp = (rev - directVar) * load - fixedProduce,
      ebitda = contrib * load - fixed,
      ebit = ebitda - dep
    const interest = balance * 0.08,
      principal = pmt - interest,
      pretax = ebit - interest,
      tax = Math.max(0, pretax) * 0.28,
      ni = pretax - tax
    const cash = ni + dep - principal - reserve
    balance -= principal
    cum += cash
    if (i < 3) draw = Math.max(draw, -cum)
    return {
      year: i + 1,
      load,
      rev: rev * load,
      gp,
      gm: gp / (rev * load),
      ebitda,
      em: ebitda / (rev * load),
      ebit,
      dep,
      interest,
      principal,
      pretax,
      tax,
      taxes: tax,
      ni,
      nm: ni / (rev * load),
      cash,
    }
  })
  const y = ramp[3],
    opening = installed + carry + launch + working,
    funding = opening + draw
  const stem = (fixedProduce + purchased) / total,
    stems = sum(p.recipe),
    rawGift = dot(
      p.recipe,
      crops.map((c) => c.stem),
    )
  const packed = rawGift + 5.25 + 2.25 * w,
    gift = packed + p.drop,
    avgGift = stem * stems + 5.25 + 2.25 * w + p.drop
  const giftNet = (p.price + p.fee) * 0.97,
    giftContribution = giftNet - gift - p.ad - 0.03 * (p.price + p.fee) - 0.3
  const breakPrice = p.gifts ? Math.max(0, p.price - y.pretax / (p.gifts * 0.94)) : null
  if (city && own && tiers > 1 && [0, 5, 6].some((i) => crops[i].own))
    warn('Tall crops on stacked tiers need structural, height and harvest trials.')
  if (own && crops[2].yield > 245 && crops[2].own)
    warn('Lisianthus output assumes an intensive crop cycle.')
  if (own && crops[6].own) warn('Peony output requires mature stock and seasonal scheduling.')
  if (own && crops.some((c) => c.own && c.hours >= 24))
    warn('At least one crop has no dark interval. Validate flowering response.')
  if (own && crops.some((c) => c.own && c.ppfd === 0) && city)
    warn('Zero-light indoor production is infeasible. Output is held fixed for sensitivity only.')
  if (own && p.night > 0) warn('Discounted lamp energy requires a tariff and a feasible crop schedule.')
  if (hub * areaPerFt > 1701) warn('The resized packing hub exceeds the illustrated 1,700 m².')
  if (own && !city && crops.some((c, i) => c.area > refs[i] + 1))
    warn('At least one crop exceeds the original NJ allocation. Resize the physical plan.')
  if (own && crops[1].own && crops[1].area === crops[1].minimum)
    warn('Tulip area is constrained by physical tray occupancy.')
  if (y.cash < 0) warn('Additional funding is required beyond year three.')
  return {
    ...y,
    mode: p.mode,
    crops,
    total,
    local,
    share,
    area,
    sqft,
    hub,
    hubCapex,
    farmM2,
    fixtures,
    kw,
    lightKwh,
    lightCapex,
    lightsCost,
    kwh,
    farmKwh,
    hubKwh,
    power,
    thermal,
    heat,
    installed,
    funding,
    opening,
    launch,
    working,
    carry,
    debt,
    equity: funding - debt,
    draw,
    pmt,
    reserve,
    stem,
    stems,
    rawGift,
    packed,
    gift,
    avgGift,
    giftNet,
    giftContribution,
    breakPrice,
    bridge,
    capex,
    flags,
    ramp,
    refunds,
    purchased,
    inputs,
    hubLabor,
    farmLabor,
    fteFarm: totalOf('fte'),
    fteHub,
    fteCorp,
    fte: totalOf('fte') + fteHub + fteCorp,
    service,
    premises,
    inbound,
    sharedHub,
    fixedProduce,
    utility: power + heat,
    utilityKwh: kwh,
    annualHours: p.gifts / ((4250 / Math.max(21, stems)) * 0.8),
  }
}
