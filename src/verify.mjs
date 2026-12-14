import { kit } from './kit.js'
import * as T from 'three'
import { writeFileSync } from 'node:fs'
for (let name of ['campus', 'rose', 'tulip', 'cold', 'hub', 'line', 'recipe', 'indoor', 'longday']) {
  const { build } = await import('./' + name + '.js')
  let root = new T.Group(),
    c = kit(root, name == 'hub' ? 4 : 2, [4, 5, 4, 3], name === 'recipe')
  let cfg = build(c)
  c.compile()
  let count = 0,
    tri = 0,
    n = 0
  for (let t of [0, 1, 4, 17, 43, 60, 92]) {
    c.animate(t)
    root.traverse((o) => {
      if (!o.matrixWorld.elements.every(Number.isFinite)) throw new Error(name + ' ' + o.id + ' invalid')
      if (o.layers.mask === 1 && o.isMesh && t === 0) {
        count++
        tri += ((o.geometry.index || o.geometry.attributes.position).count / 3) * (o.count || 1)
        n += o.count || 1
      }
    })
  }
  console.log(
    name,
    cfg.span,
    count,
    n,
    tri,
    c.tags.map((t) => t.s),
  )
}
