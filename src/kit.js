import * as T from 'three'
const TAU = 2 * Math.PI
export function kit(root, lines, recipe, hd = false) {
  const mats = new Map(),
    geos = new Map(),
    tags = [],
    moves = [],
    cache = [],
    batches = []
  let deck = []
  const geo = (k, fn) => {
    if (!geos.has(k)) geos.set(k, fn())
    return geos.get(k)
  }
  const mat = (k) => {
    if (!mats.has(k)) {
      let m = new T.MeshStandardMaterial({ color: k, roughness: 0.64, metalness: 0.055 })
      mats.set(k, m)
    }
    return mats.get(k)
  }
  const put = (p, o, x, y, z) => {
    p.add(o)
    o.position.set(x, y, z)
    return o
  }
  const group = (p, x = 0, y = 0, z = 0) => put(p, new T.Group(), x, y, z)
  function inst(p, g, x, y, z, a, b, c, col) {
    let o = put(p, new T.Mesh(g, mat(col)), x, y, z)
    o.scale.set(a, b, c)
    o.userData.batched = 1
    return o
  }
  const box = (p, x, y, z, w, h, d, col, r = 0) => {
    let o = inst(
      p,
      geo('box', () => new T.BoxGeometry()),
      x,
      y,
      z,
      w,
      h,
      d,
      col,
    )
    o.rotation.y = r
    return o
  }
  const sphere = (p, x, y, z, a, b, c, col) =>
    inst(
      p,
      geo('round', () => new T.SphereGeometry(1, hd ? 20 : 9, hd ? 12 : 6)),
      x,
      y,
      z,
      a,
      b,
      c,
      col,
    )
  function cyl(p, x, y, z, r, h, col, t = r, s = 16) {
    let f = Math.round((t / Math.max(0.000001, r)) * 1000) / 1000
    return inst(
      p,
      geo('cy' + f + '-' + s, () => new T.CylinderGeometry(f, 1, 1, s)),
      x,
      y,
      z,
      r,
      h,
      r,
      col,
    )
  }
  function strut(p, a, b, u, v, col) {
    let d = new T.Vector3(...b).sub(new T.Vector3(...a)),
      [x, y, z] = b.map((n, i) => (n + a[i]) / 2)
    let o = v ? box(p, x, y, z, u, d.length(), v, col) : cyl(p, x, y, z, u, d.length(), col, u, 8)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
    return o
  }
  const beam = (p, a, b, w, d, c) => strut(p, a, b, w, d, c),
    rod = (p, a, b, w, c) => strut(p, a, b, w, null, c)
  function glass(p, x, y, z, w, h, d, opacity = 0.17, hex = '#9bd1d8') {
    let o = box(p, x, y, z, w, h, d, hex)
    o.userData.batched = 0
    o.material = new T.MeshPhysicalMaterial({
      color: hex,
      transparent: true,
      opacity,
      roughness: 0.2,
      metalness: 0.02,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    })
    return o
  }
  function label(p, s, x, y, z, w, h, bg = '#21443d', fg = '#fff', horizontal = false) {
    let g = geo('plate', () => new T.PlaneGeometry(1, 1))
    let m
    if (typeof document != 'undefined') {
      let c = document.createElement('canvas')
      c.width = Math.min(2048, Math.round((128 * w) / h))
      c.height = 128
      let a = c.getContext('2d')
      a.fillStyle = bg
      a.fillRect(0, 0, c.width, 128)
      a.fillStyle = fg
      a.font = '700 81px Arial'
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText(s, c.width / 2, 66, c.width * 0.9)
      let map = new T.CanvasTexture(c)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      m = new T.MeshBasicMaterial({ map, side: T.DoubleSide })
    } else m = mat(bg)
    let o = put(p, new T.Mesh(g, m), x, y, z)
    o.scale.set(w, h, 1)
    if (horizontal) o.rotation.x = -Math.PI / 2
    return o
  }
  function floor(w, d) {
    deck = [w, d]
    let f = Math.max(0.06, Math.min(w, d) * 0.015)
    box(root, 0, -f * 0.55, 0, w, f, d, '#99a6ab')
    let deckMesh = box(root, 0, -0.03, 0, w, 0.058, d, '#dbdedc')
    if (typeof document != 'undefined') {
      let cv = document.createElement('canvas')
      cv.width = cv.height = 512
      let a = cv.getContext('2d'),
        pix = a.createImageData(512, 512)
      let seed = 452
      for (let i = 0; i < pix.data.length; i += 4) {
        seed = (seed * 16807) % 2147483647
        let n = 219 + (seed % 25)
        pix.data.set([n, n + 2, n + 1, 255], i)
      }
      a.putImageData(pix, 0, 0)
      a.strokeStyle = '#b5bdbc'
      a.strokeRect(0, 0, 512, 512)
      let map = new T.CanvasTexture(cv)
      map.colorSpace = T.SRGBColorSpace
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.repeat.set(Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(d / 2)))
      deckMesh.userData.batched = 0
      deckMesh.material = new T.MeshStandardMaterial({ map, roughness: 0.82 })
    }
  }
  function petals(kind) {
    let a = [],
      idx = [],
      rgb = [],
      n = kind === 1 ? 6 : kind === 3 ? 10 : kind === 2 ? 11 : 19,
      m = hd ? 8 : 4,
      r = hd ? 6 : 3
    for (let i = 0; i < n; i++) {
      let k = (i + 0.25) / n,
        ph = i * 2.399963,
        ang = kind === 1 ? 2.35 : kind === 2 ? 2.75 : kind === 3 ? 1.2 : 2.52
      let off = a.length / 3
      for (let j = 0; j <= r; j++)
        for (let l = 0; l <= m; l++) {
          let h = j / r,
            u = (l / m) * 2 - 1,
            c = Math.cos(u * 1.35),
            radius = (0.11 + k * 0.83) * Math.sin(h * (kind === 1 ? 2.12 : 1.47)),
            z = ph + ang * u * 0.5 * (0.5 + 0.5 * h) + 0.35 * h
          radius *= 1 + 0.15 * c - 0.075 * Math.sin(6 * h)
          let high =
            (kind === 1 ? 1.36 : 1.06) * h * (1 - 0.29 * k + 0.21 * c) + 0.037 * Math.cos(z * 4) * h
          if (kind === 3) high *= 0.62
          a.push(radius * Math.cos(z), high, radius * Math.sin(z))
          let f = 0.6 + 0.41 * h + 0.08 * c
          rgb.push(f, f, f)
          if (j && l) {
            let b = off + j * (m + 1) + l
            idx.push(b - m - 2, b - 1, b, b - m - 2, b, b - m - 1)
          }
        }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    g.userData.petal = 1
    return g
  }
  function flower(p, x, y, z, h, col, k = 0) {
    let o = group(p, x, y, z),
      r = [0.047, 0.034, 0.041, 0.036][k] || 0.045
    let green = ['#3e7231', '#63993e', '#508849', '#55753a'][k] || '#496535'
    cyl(o, 0, h / 2, 0, 0.0034, h, green, 0.0028, 6)
    let head = inst(
      o,
      geo('pet' + k, () => petals(k)),
      0,
      h,
      0,
      r,
      r * (k === 0 ? 1.26 : k === 1 ? 1.36 : 1),
      r,
      col,
    )
    head.rotation.y = x * 5 + z * 13 + h * 30
    for (let i = 0; i < (hd ? 5 : 2); i++) {
      let b = group(o, 0, h * (0.53 + i * 0.085), 0)
      b.rotation.y = i * 2.4 + h * 50
      let leaf = sphere(b, 0.019, 0.037, 0, 0.013, 0.053, 0.003, i % 2 ? '#557f32' : green)
      leaf.rotation.z = -0.54
    }
    if (k === 3 || k === 2) sphere(o, 0, h + 0.025, 0, 0.008, 0.006, 0.008, '#edbd4c')
    return o
  }
  function bunch(p, x, y, z, h, col, n = 7, k = 0) {
    let o = group(p, x, y, z)
    for (let j = 0; j < n; j++) {
      let r = Math.sqrt(j / n) * Math.min(0.47, 0.13 * Math.sqrt(n)),
        a = 2.39996 * j
      let b = flower(
        o,
        0,
        0,
        0,
        h * (1 - (0.048 * j) / n),
        Array.isArray(col) ? col[j % col.length] : col,
        k,
      )
      b.rotation.x = r * Math.cos(a)
      b.rotation.z = r * Math.sin(a)
    }
    return o
  }
  function person(p, x, y, z, yaw = 0, coat = '#254947') {
    let o = group(p, x, y, z)
    o.rotation.y = yaw
    let skin = ['#ba7951', '#e5ac83', '#8d573d'][Math.floor(Math.abs(x * 5 + z) * 10) % 3],
      pants = '#334655',
      boot = '#1c282e'
    for (let i of [-1, 1]) {
      let d = i * 0.121
      let a = i * 0.04
      cyl(o, d, 0.302, a, 0.068, 0.41, pants, 0.086, 10)
      cyl(o, d, 0.687, a, 0.088, 0.442, pants, 0.101, 10)
      sphere(o, d, 0.519, a, 0.087, 0.09, 0.087, pants)
      sphere(o, d, 0.079, a + 0.038, 0.084, 0.077, 0.147, boot)
      box(o, d, 0.031, a + 0.039, 0.149, 0.041, 0.256, boot)
    }
    sphere(o, 0, 0.91, 0, 0.22, 0.146, 0.147, pants)
    let t = cyl(o, 0, 1.146, 0, 0.189, 0.46, coat, 0.229, 16)
    t.scale.z *= 0.61
    sphere(o, 0, 1.366, 0, 0.252, 0.085, 0.132, coat)
    box(o, 0, 1.173, 0.128, 0.3, 0.398, 0.012, '#193f40')
    box(o, 0.086, 1.303, 0.138, 0.073, 0.031, 0.005, '#d3ece8')
    cyl(o, 0, 1.448, 0, 0.063, 0.135, skin)
    sphere(o, 0, 1.59, 0.019, 0.107, 0.14, 0.113, skin)
    sphere(o, 0, 1.637, -0.012, 0.113, 0.109, 0.113, '#3a2d29')
    sphere(o, 0, 1.56, 0.125, 0.021, 0.019, 0.02, skin)
    sphere(o, 0, 1.683, 0, 0.121, 0.077, 0.127, coat)
    sphere(o, 0, 1.658, 0.105, 0.103, 0.012, 0.098, coat)
    for (let s of [-1, 1]) {
      let shoulder = [s * 0.22, 1.339, 0],
        elbow = [s * 0.27, 1.079, 0.125],
        wrist = [s * 0.176, 1.041, 0.365]
      rod(o, shoulder, elbow, 0.076, coat)
      sphere(o, ...shoulder, 0.076, 0.078, 0.078, coat)
      sphere(o, ...elbow, 0.065, 0.066, 0.064, skin)
      rod(o, elbow, wrist, 0.05, skin)
      sphere(o, ...wrist, 0.054, 0.045, 0.076, '#76989a')
    }
    return o
  }
  const tick = (o, f) => {
      moves.push(f)
      o.userData.mov = 1
    },
    tag = (x, y, z, s) => tags.push({ v: new T.Vector3(x, y, z), s })
  function compile() {
    let sets = new Map(),
      extras = [],
      all = []
    root.updateMatrixWorld(true)
    root.traverse((o) => {
      if (!o.isMesh) return
      let dyn = false
      for (let a = o; a; a = a.parent) if (a.userData.mov) dyn = true
      if (!o.userData.batched) {
        o.castShadow = !o.material.transparent && !o.material.map
        o.receiveShadow = true
        return
      }
      o.layers.set(3)
      let key = o.geometry.id + '-' + dyn
      let s = sets.get(key) || { geom: o.geometry, arr: [], dyn }
      s.arr.push(o)
      sets.set(key, s)
    })
    for (let s of sets.values()) {
      let pet = s.geom.userData.petal,
        mesh = new T.InstancedMesh(
          s.geom,
          new T.MeshStandardMaterial({
            color: 0xffffff,
            roughness: pet ? 0.87 : 0.61,
            metalness: pet ? 0 : 0.07,
            side: pet ? T.DoubleSide : T.FrontSide,
            vertexColors: !!pet,
          }),
          s.arr.length,
        )
      mesh.receiveShadow = true
      mesh.castShadow = true
      mesh.frustumCulled = false
      s.arr.forEach((o, i) => {
        mesh.setColorAt(i, o.material.color)
        mesh.setMatrixAt(i, o.matrixWorld)
      })
      root.add(mesh)
      s.mesh = mesh
      if (s.dyn) batches.push(s)
    }
    root.traverse((o) => {
      if (o.layers.mask === 8 || o === root) return
      let d = false
      for (let a = o; a; a = a.parent) if (a.userData.mov) d = true
      if (!d) o.matrixAutoUpdate = false
    })
  }
  function animate(t) {
    for (let fn of moves) fn(t)
    root.updateMatrixWorld()
    for (let s of batches) {
      s.arr.forEach((o, i) => s.mesh.setMatrixAt(i, o.matrixWorld))
      s.mesh.instanceMatrix.needsUpdate = true
    }
  }
  return {
    T,
    root,
    lines,
    recipe,
    group,
    box,
    cyl,
    rod,
    beam,
    glass,
    sphere,
    floor,
    person,
    label,
    flower,
    bunch,
    tag,
    tick,
    tags,
    moves,
    compile,
    animate,
    get deck() {
      return deck
    },
  }
}
