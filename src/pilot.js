import {
  periods,
  fields,
  blank,
  example,
  evaluate,
  dollars,
  percentage,
  parseFile,
} from './pilot-model.js'

const el = (id) => document.getElementById(id)
let data = blank()
const rules = [
  'Two farms and two shops. At least 65% choose ours among 100+ households.',
  'Grade checks pass. At least 90% presentable and at least as high as the control.',
  'At least 1,000 paid orders. At least 99% on time across all requests, including stockouts.',
  'Written terms confirmed with both sources.',
  'At most 3% of delivered billings in quality credits.',
  'Positive operating profit after the full cost allocation.',
]
function inputs() {
  el('inputs').innerHTML = fields
    .map(
      ([title, note, entries], i) =>
        '<section class="card"><div class="row"><span class="num">0' +
        (i + 1) +
        '</span><h2>' +
        title +
        '</h2></div><p>' +
        note +
        '</p><div class="grid labels"><span></span><span>Ordinary</span><span>Peak</span></div>' +
        entries
          .map(
            ([id, label, type]) =>
              '<div class="grid field"><span>' +
              label +
              (type === 'usd' ? ' ($)' : '') +
              '</span>' +
              periods
                .map((period, idx) => {
                  const attr =
                    'id="' +
                    period +
                    '-' +
                    id +
                    '" data-period="' +
                    period +
                    '" data-id="' +
                    id +
                    '" aria-label="' +
                    (idx ? 'Peak' : 'Ordinary') +
                    ' ' +
                    label +
                    (type === 'usd' ? ' USD' : '') +
                    '"'
                  return type === 'binary'
                    ? '<select ' +
                        attr +
                        '><option value="">—</option><option value="1">Yes</option><option value="0">No</option></select>'
                    : '<input type="number" min="0" placeholder="—" ' +
                        attr +
                        (type === 'usd'
                          ? ' step=".01" inputmode="decimal">'
                          : ' step="1" inputmode="numeric">')
                })
                .join('') +
              '</div>',
          )
          .join('') +
        '<p class="errors" role="alert" id="errors-' +
        i +
        '"></p></section>',
    )
    .join('')
}
function sync(state, message = '') {
  data = state
  for (const input of document.querySelectorAll('[data-id]')) {
    input.value = data[input.dataset.period][input.dataset.id] ?? ''
  }
  el('origin').textContent = data.synthetic ? 'Synthetic example · illustrative only' : 'Local worksheet'
  el('origin').classList.toggle('example', data.synthetic)
  el('status').textContent = message
  render()
}
function render() {
  const result = periods.map((k) => evaluate(data[k]))
  const bad = result.some((r) => r.errors.size)
  el('save').disabled = bad
  fields.forEach(([, , entries], i) => {
    const errors = new Set()
    for (const [key] of entries) {
      result.forEach((r, j) => {
        const msg = r.errors.get(key)
        el(periods[j] + '-' + key).setAttribute('aria-invalid', String(!!msg))
        if (msg) errors.add((j ? 'Peak — ' : 'Ordinary — ') + msg)
      })
    }
    el('errors-' + i).textContent = [...errors].join(' ')
  })
  const states = result.flatMap((r) => r.gates.map((g) => g[1]))
  const passed = states.filter((v) => v === 'Pass').length
  const failed = states.filter((v) => v === 'Fail').length
  el('score').textContent = passed + ' of ' + states.length + ' checks passed'
  el('outcome').textContent = bad
    ? 'Correct highlighted entries before exporting.'
    : passed === states.length
      ? 'Both periods meet the proposed thresholds.'
      : failed + ' failed  ·  ' + (states.length - passed - failed) + ' with insufficient evidence'
  el('gates').innerHTML = result[0].gates
    .map(
      ([name], i) =>
        '<section class="gate"><h3>' +
        name +
        '</h3><p class="small">' +
        rules[i] +
        '</p><div class="pair">' +
        result
          .map((r, j) => {
            const [, state, info] = r.gates[i]
            return (
              '<div><span class="period">' +
              (j ? 'Peak' : 'Ordinary') +
              '</span><strong class="' +
              state +
              '">' +
              state +
              '</strong><small>' +
              info +
              '</small></div>'
            )
          })
          .join('') +
        '</div></section>',
    )
    .join('')
  const numeric = (v) => (v === null ? '—' : v.toLocaleString('en-US'))
  const metrics = [
    ['Requests', 'requests', numeric],
    ['On time', 'onTime', numeric],
    ['Net sales', 'net', dollars],
    ['Costs', 'spend', dollars],
    ['Total profit', 'profit', dollars],
    ['Per paid order', 'unit', dollars],
    ['Margin', 'margin', percentage],
  ]
  el('metrics').innerHTML =
    '<table><thead><tr><th>Metric</th><th>Ordinary</th><th>Peak</th></tr></thead><tbody>' +
    metrics
      .map(
        ([name, key, fmt]) =>
          '<tr><th scope="row">' +
          name +
          '</th>' +
          result.map((r) => '<td>' + fmt(r[key]) + '</td>').join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table>'
}
el('inputs').addEventListener('input', (e) => {
  const f = e.target
  if (!f.dataset.id) return
  data[f.dataset.period][f.dataset.id] = f.validity.badInput
    ? NaN
    : f.value === ''
      ? null
      : Number(f.value)
  el('status').textContent = ''
  render()
})
const replace = () =>
  periods.every((k) => Object.values(data[k]).every((v) => v === null)) ||
  confirm('Replace all entries? Export first to keep a copy.')
el('load').onclick = () => {
  if (replace())
    sync(example(), 'Synthetic data loaded. Clear the example before entering actual observations.')
}
el('reset').onclick = () => {
  if (replace()) sync(blank(), 'Cleared both periods.')
}
el('read').onclick = () => el('file').click()
el('file').onchange = async (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    if (file.size > 50000) throw Error('Choose a worksheet under 50 KB.')
    const state = parseFile(await file.text())
    if (replace()) sync(state, 'Imported both periods.')
  } catch (err) {
    el('status').textContent =
      err instanceof SyntaxError ? 'Invalid JSON. Choose a Fluer pilot export.' : err.message
  }
}
el('save').onclick = () => {
  if (el('save').disabled) return
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = data.synthetic ? 'fluer-synthetic.json' : 'fluer-pilot.json'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
inputs()
sync(blank())
