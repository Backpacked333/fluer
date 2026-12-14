// Financial inputs use dollars. Calculations use integer cents until division.
export const periods = ['ordinary', 'peak']
export const fields = [
  [
    'Product',
    'Use two farms and two competing shops. Blind the same-day comparisons, randomize presentation and count one response per household.',
    [
      ['blind', 'Households tested'],
      ['prefer', 'Households choosing ours'],
      ['sample', 'Two farms and two shops represented', 'binary'],
    ],
  ],
  [
    'Vase life',
    'Trial 60 cm roses with buds at least 6 cm long. Check color, maturity, damage, crown width and stem count. Track heads in identical vases on day seven.',
    [
      ['quality', 'Receiving grade and inspections passed', 'binary'],
      ['heads', 'Our original heads'],
      ['present', 'Our presentable heads'],
      ['reference', 'Control’s original heads'],
      ['retained', 'Control’s presentable heads'],
    ],
  ],
  [
    'Service',
    'Enter closed requests only. A stockout is a request declined before payment. Late deliveries and unserved paid orders are separate groups. Count missed addresses once, by final outcome.',
    [
      ['paid', 'Paid orders'],
      ['stockouts', 'Prepayment stockouts'],
      ['late', 'Paid orders delivered after 24 hours'],
      ['unserved', 'Paid orders never delivered'],
    ],
  ],
  [
    'Supply',
    'Verify written terms for the exact head grade, usable yield, volume and peak price cap. Confirm the backup source independently. Repeat in every season.',
    [
      ['terms', 'All primary terms confirmed', 'binary'],
      ['backup', 'Backup terms confirmed', 'binary'],
    ],
  ],
  [
    'Sales and credits',
    'Use a $50 ticket including delivery, before sales tax. Each unserved paid order gets a full $50 refund automatically. Enter additional credits only on delivered orders.',
    [
      ['credits', 'Quality credits on delivered orders', 'usd'],
      ['other', 'Other credits on delivered orders', 'usd'],
    ],
  ],
  [
    'Operating costs',
    'Enter total dollars per period. Include waste, rejected stems, redeliveries and replacement costs in their categories. Exclude interest and income tax.',
    [
      ['flowers', 'Inbound roses and greenery', 'usd'],
      ['finish', 'Wrapping and packaging', 'usd'],
      ['labor', 'Direct labor', 'usd'],
      ['route', 'Courier charges', 'usd'],
      ['marketing', 'Payment fees and acquisition', 'usd'],
      ['fixed', 'Fixed costs and depreciation', 'usd'],
    ],
  ],
]
const all = fields.flatMap((row) => row[2])
const periodsName = { ordinary: 'Ordinary', peak: 'Peak' }
const cents = (n) => Math.round(n * 100)
const thousand = (n) => n.toLocaleString('en-US')
const rate = (r) => (100 * r).toFixed(2) + '%'
export const dollars = (n) =>
  n == null ? '—' : n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export const percentage = (n) => (n == null ? '—' : rate(n))
export const version = 'fluer-pilot-1'
export function blank() {
  const empty = () => Object.fromEntries(all.map(([k]) => [k, null]))
  return { version, synthetic: false, ordinary: empty(), peak: empty() }
}
export function example() {
  const ordinary = {
    blind: 100,
    prefer: 68,
    sample: 1,
    quality: 1,
    heads: 180,
    present: 170,
    reference: 180,
    retained: 164,
    paid: 1000,
    stockouts: 3,
    late: 4,
    unserved: 1,
    terms: 1,
    backup: 1,
    credits: 1100,
    other: 350,
    flowers: 17320,
    finish: 2750,
    labor: 3000,
    route: 8600,
    marketing: 3800,
    fixed: 5500,
  }
  return {
    version,
    synthetic: true,
    ordinary,
    peak: {
      ...ordinary,
      prefer: 61,
      present: 156,
      stockouts: 17,
      late: 21,
      unserved: 4,
      backup: 0,
      credits: 1895,
      other: 275,
      flowers: 22250,
      route: 10750,
      labor: 3375,
    },
  }
}
function invalidType(v, type) {
  if (v === null) return false
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return true
  if (type === 'binary') return v !== 0 && v !== 1
  if (type === 'usd') return v > 1e10 || cents(v) / 100 !== v
  return !Number.isInteger(v) || v > 10000000
}
export function validate(p) {
  const e = new Map()
  for (const [key, label, type] of all) {
    if (invalidType(p[key], type))
      e.set(
        key,
        label +
          ' needs ' +
          (type === 'usd'
            ? 'an amount from $0 to $10 billion with up to two decimal places.'
            : type === 'binary'
              ? 'a yes or no answer.'
              : 'a whole number from 0 to 10 million.'),
      )
  }
  if (e.size) return e
  for (const [part, total, msg] of [
    ['prefer', 'blind', 'Preferences exceed households tested.'],
    ['present', 'heads', 'More heads presentable than originally tested.'],
    ['retained', 'reference', 'Control exceeds its original head count.'],
  ])
    if (p[total] !== null && p[part] > p[total]) e.set(part, msg)
  if (p.paid !== null) {
    if ((p.unserved ?? 0) + (p.late ?? 0) > p.paid) {
      e.set('unserved', 'Late and unserved orders exceed paid orders.')
      e.set('late', e.get('unserved'))
    }
    if (cents(p.credits) + cents(p.other) > (p.paid - (p.unserved ?? 0)) * 5000 && p.unserved <= p.paid) {
      e.set('credits', 'Credits exceed billings for delivered orders.')
      e.set('other', e.get('credits'))
    }
  }
  return e
}
export function parseFile(input) {
  const data = JSON.parse(input)
  function shape(o, ref) {
    if (
      !o ||
      typeof o !== 'object' ||
      Array.isArray(o) ||
      Object.keys(o).length !== Object.keys(ref).length ||
      Object.keys(ref).some((k) => !Object.hasOwn(o, k))
    )
      throw Error('Use an exported Fluer pilot worksheet with no extra fields.')
  }
  const ref = blank()
  shape(data, ref)
  if (data.version !== version || typeof data.synthetic !== 'boolean')
    throw Error('Unrecognized worksheet format.')
  for (const k of periods) {
    shape(data[k], ref[k])
    const err = validate(data[k])
    if (err.size) throw Error(periodsName[k] + ' period — ' + err.values().next().value)
  }
  return data
}
const costs = ['flowers', 'finish', 'labor', 'route', 'marketing', 'fixed']
export function evaluate(p) {
  const errors = validate(p)
  const ready = (...keys) => keys.every((k) => p[k] !== null && !errors.has(k))
  const decision = (valid, ok) => (!valid ? 'Insufficient' : ok ? 'Pass' : 'Fail')
  const preference = ready('blind', 'prefer') && p.blind > 0 ? p.prefer / p.blind : null
  const vase = ready('heads', 'present') && p.heads > 0 ? p.present / p.heads : null
  const control = ready('reference', 'retained') && p.reference > 0 ? p.retained / p.reference : null
  const requests = ready('paid', 'stockouts') ? p.paid + p.stockouts : null
  const delivered = ready('paid', 'unserved') ? p.paid - p.unserved : null
  const onTime = ready('late') && delivered !== null ? delivered - p.late : null
  const service = requests > 0 && onTime !== null ? onTime / requests : null
  const qualityCredits = delivered > 0 && ready('credits') ? cents(p.credits) / (delivered * 5000) : null
  const receipts =
    delivered !== null && ready('credits', 'other')
      ? delivered * 5000 - cents(p.credits) - cents(p.other)
      : null
  const spent = ready(...costs) ? costs.reduce((s, k) => s + cents(p[k]), 0) : null
  const profit = receipts !== null && spent !== null ? receipts - spent : null
  const margin = receipts > 0 && profit !== null ? profit / receipts : null
  const unit = profit !== null && p.paid > 0 ? profit / (p.paid * 100) : null
  const gates = [
    [
      'Blind preference',
      decision(preference !== null && p.blind >= 100 && ready('sample'), p.sample && preference >= 0.65),
      preference === null ? '100 households minimum' : rate(preference) + ' of ' + thousand(p.blind),
    ],
    [
      'Day seven',
      decision(
        vase !== null && control !== null && ready('quality'),
        p.quality && vase >= 0.9 && vase >= control,
      ),
      vase === null || control === null ? 'Both samples required' : rate(vase) + ' vs ' + rate(control),
    ],
    [
      'Within 24 hours',
      decision(service !== null && p.paid >= 1000, service >= 0.99),
      service == null ? '1,000 paid orders minimum' : rate(service) + ' of ' + thousand(requests),
    ],
    [
      'Written supply',
      decision(ready('terms', 'backup'), p.terms && p.backup),
      ready('terms', 'backup') ? p.terms + p.backup + ' of 2 sources' : 'Check both sources',
    ],
    [
      'Quality credits',
      decision(qualityCredits !== null, qualityCredits <= 0.03),
      qualityCredits === null ? 'Delivered orders only' : rate(qualityCredits) + ' of billings',
    ],
    [
      'Operating result',
      decision(unit !== null, profit > 0),
      unit === null ? 'Enter all costs' : dollars(unit) + ' per paid order',
    ],
  ]
  return {
    errors,
    gates,
    requests,
    delivered,
    onTime,
    service,
    preference,
    vase,
    control,
    qualityCredits,
    net: receipts === null ? null : receipts / 100,
    spend: spent === null ? null : spent / 100,
    profit: profit === null ? null : profit / 100,
    margin,
    unit,
  }
}
