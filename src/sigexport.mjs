import * as T from 'three'
import { kit } from './kit.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import fs from 'node:fs'
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = b
      this.onloadend?.()
    })
  }
}
for (const count of [18, 24]) {
  const name = 'signature'
  const { build } = await import('./' + name + '.js')
  let root = new T.Group(),
    c = kit(root, 2, [4, 5, 4, 3], name === 'recipe')
  c.roseCount = count
  let cfg = build(c)
  if (
    root.children[0].children[0].children.length !== count ||
    root.children[0].children[1].children.length !== 4
  )
    throw Error('count')
  c.moves.forEach((f) => f(5.6))
  root.updateMatrixWorld(true)
  let del = []
  root.name = name.toUpperCase() + ' • Concept • m'
  root.traverseVisible((o) => {
    if (o.isMesh) {
      if (Math.abs(o.matrixWorld.determinant()) < 1e-12 || o.geometry.drawRange.count === 0) {
        del.push(o)
        return
      }
      if (o.geometry.attributes.color && !o.geometry.userData.clamp) {
        o.geometry.userData.clamp = true
        let a = o.geometry.attributes.color.array
        for (let k = 0; k < a.length; k++) a[k] = Math.min(1, Math.max(0, a[k]))
      }
      if (o.geometry.userData.petal) {
        let m = o.material.clone()
        m.side = T.DoubleSide
        m.vertexColors = true
        o.material = m
      }
      if (o.material.isMeshPhysicalMaterial) {
        let m = new T.MeshStandardMaterial({
          color: o.material.color,
          opacity: o.material.opacity,
          side: T.DoubleSide,
          transparent: true,
        })
        o.material = m
      }
      o.userData = {}
    }
  })
  for (let o of del) o.removeFromParent()
  for (let [j, t] of c.tags.entries()) {
    let o = new T.Object3D()
    o.position.copy(t.v)
    o.name = 'Station ' + (j + 1) + ' - ' + t.s
    root.add(o)
  }
  const glb = await new GLTFExporter().parseAsync(root, { binary: true, onlyVisible: true })
  let file = count === 18 ? 'assets/11-signature.glb' : 'assets/12-signature.glb'
  fs.writeFileSync(file, new Uint8Array(glb))
  console.log(file, glb.byteLength)
}
