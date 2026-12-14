export const names = ['Roses', 'Tulips', 'Lisianthus', 'Fillers'],
  palette = ['#d63558', '#ff975d', '#d295c4', '#fff3cb']
export function build(c) {
  const { root, T, box, cyl, group, rod, sphere, tick, tag, flower, recipe } = c
  let n = recipe.reduce((a, b) => a + b),
    seq = [],
    copy = recipe.slice(),
    a = group(root)
  while (seq.length < n)
    for (let k = 0; k < 4; k++)
      if (copy[k] > 0) {
        seq.push(k)
        copy[k]--
      }
  let m = group(a)
  let firsts = {}
  for (let i = 0; i < n; i++) {
    let k = seq[i],
      f = i * 2.39996,
      r = 0.052 * Math.sqrt(i),
      head = [
        r * Math.sin(f),
        0.5 + 0.11 * Math.sqrt(1 - i / n) + 0.014 * Math.cos(i * 13),
        r * Math.cos(f),
      ]
    const p = new T.Vector3(...head),
      tie = new T.Vector3(
        0.022 * Math.sin(f + 0.9) * Math.sqrt(i / n),
        0.285,
        0.022 * Math.cos(f + 0.9) * Math.sqrt(i / n),
      )
    let first = p.clone().sub(tie),
      base = tie.clone().addScaledVector(first, -0.257 / first.y)
    let o = flower(m, ...base.toArray(), p.distanceTo(base), palette[k], k)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), first.normalize())
    if (firsts[k] === undefined) firsts[k] = head
    for (let j = 0; j < 2; j++) {
      let q = group(o, 0, 0.345 + j * 0.062, 0)
      q.rotation.y = f + j * 2.5
      let l = sphere(q, 0.016, 0, 0, 0.018, 0.071, 0.004, '#3e7145')
      l.rotation.z = -0.55
    }
  }
  for (let [k, h] of Object.entries(firsts)) tag(h[0], h[1] + 0.038, h[2], names[k])
  for (let j = 0; j < 3; j++) cyl(a, 0, 0.28 + j * 0.004, 0, 0.031, 0.004, '#baa273', 0.031, 48)
  const cloth = new T.Mesh(
    new T.CylinderGeometry(0.169, 0.036, 0.167, 64, 1, true, 0.32, 5.61),
    new T.MeshStandardMaterial({ side: T.DoubleSide, color: '#ead3af', roughness: 0.93 }),
  )
  cloth.position.y = 0.366
  a.add(cloth)
  for (let i of [-1, 1]) {
    let r = new T.Mesh(
      new T.TorusGeometry(0.03, 0.0035, 10, 60),
      new T.MeshStandardMaterial({ color: '#b16857' }),
    )
    r.scale.set(1.15, 0.5, 1)
    r.position.set(i * 0.033, 0.278, 0.039)
    r.rotation.z = i * 0.44
    a.add(r)
    beam(i)
  }
  function beam(i) {
    let r = box(a, i * 0.022, 0.209, 0.054, 0.013, 0.155, 0.002, '#af6251')
    r.rotation.z = 0.26 * i
    r.rotation.x = -0.18
  }
  cyl(a, 0, -0.009, 0, 0.316, 0.014, '#adbfbe', 0.318, 80)
  cyl(a, 0, -0.003, 0, 0.313, 0.012, '#f1f1ea', 0.313, 80)
  cyl(a, 0, 0.008, 0, 0.085, 0.018, '#94aaa6', 0.087, 80)
  return { pos: [0.49, 0.91, 1.26], target: [0, 0.356, 0], span: 0.8 }
}
