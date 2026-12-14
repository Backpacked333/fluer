import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { build, pose } from './cell.js'
import { kit } from './kit.js'
import { expl } from './facts.js'
import * as T from 'three'
import * as Icons from 'lucide'
import { plans } from './robustness.js'
import { runDay } from './day.js'
import { plant, base } from './plant.js'
const source = readFileSync('main.js', 'utf8')
const folder = '../dist/'
for (const name of source
  .match(/import\s*\{\s*(Layers[^}]+)\}\s*from ['"]lucide['"]/)[1]
  .split(',')
  .map((n) => n.trim())
  .filter(Boolean))
  assert(Array.isArray(Icons[name]), name)
const entries = [
  'roses',
  'bulbs',
  'robots',
  'storage',
  'bouquets',
  'utils',
  'generated/readings',
].flatMap((n) => JSON.parse(readFileSync(n + '.json')))
assert.equal(entries.length, 22)
for (let x of entries) {
  assert(x.title)
  assert(x.html || (x.intro && x.body && x.refs))
}
for (let [i, n] of [
  'campus',
  'rose',
  'tulip',
  'cold',
  'hub',
  'line',
  'recipe',
  'indoor',
  'cell',
].entries()) {
  let scene = new T.Group(),
    cfg = kit(scene, 2, [4, 5, 4, 3], i === 6)
  let view = (await import('./' + n + '.js')).build(cfg)
  const tests = i === 8 ? 5 : expl[i].length
  if (i !== 6) assert.equal(cfg.tags.length, tests, n)
  for (let j = 0; j < view.pos.length; j++) assert(Number.isFinite(view.pos[j]))
  if (i === 8) {
    let peak = 0
    for (let j = 0; j <= 720; j++) {
      let t = j / 60,
        z = pose(t)
      peak = Math.max(peak, z.d)
      const r = Math.cos(z.a) * 0.664 + Math.cos(z.b) * 0.604,
        dx = Math.sin(z.yaw) * r,
        dz = Math.cos(z.yaw) * r - 0.501,
        dy = 1.025 + Math.sin(z.a) * 0.664 + Math.sin(z.b) * 0.604 - 0.251
      assert(Math.hypot(z.x - dx, z.y - dy, z.z - dz) < 1e-9)
      if (z.held) {
        assert(Math.abs(z.gap - 0.0035) < 1e-8)
        assert(Math.hypot(z.x - z.stem[0], z.y - z.stem[1], z.z - z.stem[2]) < 1e-10)
      }
      if (j % 12 === 0) {
        cfg.animate(t)
        scene.traverse((o) => assert(o.matrixWorld.elements.every(Number.isFinite)))
      }
    }
    console.log('Peak reach', peak.toFixed(4), 'meters')
  }
}
for (const n of [
  'index.html',
  'main.js',
  'main.css',
  'signature.jpg',
  'signature24.jpg',
  'pilot.html',
  'pilot.js',
  'pilot.css',
  'Flora-50.pdf',
  'glasshouse.jpg',
  'vertical.jpg',
  'hall.jpg',
  'tour.mp4',
  'Flora-Plans.pdf',
  'Model-Book.pdf',
  'cell.jpg',
  'robot-pricing.csv',
  'technical.html',
])
  assert(existsSync(folder + n), n)
let f = runDay(plans['Long day'], 5260)
assert.equal(f.order.times.delivery, 1353)
assert.equal(f.order.line, 2)
assert.equal(f.order.route, 351)
assert.equal(f.order.cart, 339)
assert.equal(runDay(plans['Faster routes']).out.onTime, 5260)
console.log('Passed motion geometry, chapter, icon, order and reference checks')
