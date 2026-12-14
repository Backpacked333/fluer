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
for (let [i, name] of [
  'campus',
  'rose',
  'tulip',
  'cold',
  'hub',
  'line',
  'recipe',
  'indoor',
  'longday',
  'cell',
].entries()) {
  if (name !== 'cell') continue
  const { build } = await import('./' + name + '.js')
  let root = new T.Group(),
    c = kit(root, 2, [4, 5, 4, 3], name === 'recipe')
  let cfg = build(c)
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
  let samples = new Map(),
    times = [],
    tracks = []
  root.traverse((node) => {
    let d = { position: [], scale: [], quaternion: [] }
    samples.set(node, d)
  })
  for (let frame = 0; frame <= 288; frame++) {
    const t = frame / 24
    times.push(t)
    c.moves.forEach((f) => f(frame < 288 ? t : 11.999999))
    for (let [node, d] of samples) for (let key of Object.keys(d)) d[key].push(...node[key].toArray())
  }
  let index = 0
  for (let [node, d] of samples)
    for (let key of Object.keys(d)) {
      const data = d[key],
        q = key === 'quaternion',
        n = q ? 4 : 3
      if (data.some((v, j) => Math.abs(v - data[j % n]) > 1e-6)) {
        if (!node.name) node.name = 'Part_' + ++index
        const track = q ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack
        tracks.push(new track(node.name + '.' + key, times, data))
      }
    }
  const clip = new T.AnimationClip('Rose transfer', 12, tracks)
  c.moves.forEach((f) => f(5.25))
  const glb = await new GLTFExporter().parseAsync(root, {
    binary: true,
    onlyVisible: true,
    animations: [clip],
  })
  console.log('Baked channels', tracks.length)
  let file = 'assets/' + (i + 1) + '-' + name + '.glb'
  fs.writeFileSync(file, new Uint8Array(glb))
  console.log(file, glb.byteLength)
}
