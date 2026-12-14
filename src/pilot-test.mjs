import assert from 'node:assert/strict'
import { blank, example, parseFile, evaluate, validate } from './pilot-model.js'
const empty = blank()
const sample = example()
const ordinary = sample.ordinary
const test = (change) => evaluate({ ...ordinary, ...change })
const gate = (id, changes) => test(changes).gates[id][1]
assert(evaluate(empty.ordinary).gates.every((g) => g[1] === 'Insufficient'))
assert(test({}).gates.every((g) => g[1] === 'Pass'))
assert.equal(evaluate(sample.peak).gates.filter((g) => g[1] === 'Fail').length, 6)
assert.equal(gate(0, { blind: 99 }), 'Insufficient')
assert.equal(gate(0, { blind: 200, prefer: 129 }), 'Fail')
assert.equal(gate(0, { blind: 200, prefer: 130 }), 'Pass')
assert.equal(gate(0, { sample: 0 }), 'Fail')
assert.equal(gate(1, { heads: 100, present: 90, reference: 200, retained: 180 }), 'Pass')
assert.equal(gate(1, { heads: 100, present: 90, reference: 200, retained: 181 }), 'Fail')
assert.equal(gate(1, { quality: 0 }), 'Fail')
assert.equal(gate(2, { paid: 999 }), 'Insufficient')
assert.equal(gate(2, { stockouts: 0, late: 9, unserved: 1 }), 'Pass')
assert.equal(gate(2, { stockouts: 1, late: 9, unserved: 1 }), 'Fail')
assert.equal(gate(3, { terms: null }), 'Insufficient')
assert.equal(gate(4, { credits: 1498.5 }), 'Pass')
assert.equal(gate(4, { credits: 1498.51 }), 'Fail')
assert.equal(gate(5, { finish: null }), 'Insufficient')
const r = test({})
assert.equal(r.net, 48500)
assert.equal(r.requests, 1003)
assert.equal(r.onTime, 995)
assert.equal(r.profit, 7530)
assert.equal(r.unit, 7.53)
assert.equal(gate(5, { fixed: 13030 }), 'Fail')
assert.equal(test({ fixed: 13030 }).profit, 0)
assert(validate({ ...ordinary, blind: Infinity }).size)
for (const bad of [
  { paid: -1 },
  { paid: 1.5 },
  { terms: 2 },
  { blind: '1' },
  { late: 1000 },
  { prefer: 101 },
  { retained: 181 },
  { flowers: 0.001 },
  { other: 60000 },
]) {
  assert(validate({ ...ordinary, ...bad }).size)
  assert.throws(() => parseFile(JSON.stringify({ ...sample, ordinary: { ...ordinary, ...bad } })))
}
for (const item of [sample, empty]) assert.deepEqual(parseFile(JSON.stringify(item)), item)
assert.throws(() => parseFile(JSON.stringify({ ...sample, extra: 'oops' })))
assert.throws(() => parseFile(JSON.stringify({ ...sample, ordinary: { ...ordinary, name: 'oops' } })))
assert.throws(() => parseFile(JSON.stringify({ ...sample, synthetic: 1 })))
assert.throws(() => parseFile('null'))
console.log('PASS • Pilot evidence gates, stockouts, credits, costs and JSON validation')
