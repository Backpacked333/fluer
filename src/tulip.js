// Tulip production. A cutaway of a single material transfer lane, metres.
// Layout and motion envelopes are illustrative. OEM installation CAD is required.
export function build(c) {
  const {
    T,
    root: R,
    group: g,
    box: B,
    cyl: C,
    rod: r,
    sphere: S,
    beam,
    flower,
    bunch,
    person,
    tag,
    tick,
    floor,
    label: L,
    glass,
  } = c
  const W = '#e7ece9',
    I = '#b3c4c6',
    D = '#274651',
    K = '#122a32',
    A = '#f5ac34',
    G = '#138880',
    J = '#6f969e',
    H = '#f7efe0',
    red = '#b44736',
    Bk = '#172728',
    steel = '#798e93',
    steel2 = '#ced4d0',
    bar = '#344f52',
    cream = '#f2dfbb'
  const PI = Math.PI,
    clamp = (x) => Math.min(1, Math.max(0, x)),
    ease = (x) => {
      x = clamp(x)
      return x * x * (3 - 2 * x)
    }
  let seed = 3451
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
  floor(14.4, 8.2)
  const colors = [
    '#e94748',
    '#f37669',
    '#f4c45c',
    '#ee89a8',
    '#fff0dc',
    '#df5266',
    '#ce2344',
    '#eb858a',
    '#e44b42',
    '#fcdf95',
  ]
  // Batch low-poly leaves, calyces and bulbs into single meshes per crop cohort.
  const pal = {}
  function batch(P) {
    let a = [],
      v = []
    function tri(p, q, s, col) {
      a.push(...p, ...q, ...s)
      let clr = pal[col] || (pal[col] = new T.Color(col).toArray())
      v.push(...clr, ...clr, ...clr)
    }
    function layers(xx, yy, zz, rings, n, cs, theta = 0) {
      let prev
      rings.forEach(([y, rad, dx = 0, dz = 0, alt = 0], k) => {
        let cur = []
        for (let i = 0; i < n; i++) {
          let t = theta + (2 * PI * i) / n
          cur.push([xx + dx + Math.cos(t) * rad, yy + y + alt * (i % 2), zz + dz + Math.sin(t) * rad])
        }
        if (prev)
          for (let i = 0; i < n; i++) {
            const j = (i + 1) % n,
              col = cs[Math.min(k - 1, cs.length - 1)]
            if (rings[k - 1][1]) tri(prev[i], cur[i], prev[j], col)
            if (rad) tri(prev[j], cur[i], cur[j], col)
          }
        prev = cur
      })
    }
    function bulb(x, y, z) {
      const shade = rand() < 0.45 ? '#a56636' : '#bd814d'
      layers(
        x,
        y,
        z,
        [
          [0, 0.012],
          [0.015, 0.022],
          [0.034, 0.018],
          [0.05, 0, 0.003],
        ],
        7,
        [shade, shade, '#e5b775'],
        rand() * 2,
      )
    }
    function crop(x, y, z, ht, shade) {
      let h = ht * (0.89 + 0.18 * rand()),
        q = rand() * 2 * PI,
        u = Math.sin(q),
        w = Math.cos(q),
        a = 0.036 * rand(),
        dx = u * a,
        dz = w * a
      const bot = [x, y, z],
        tip = [x + dx, y + h, z + dz]
      if (shade) {
        tri([x - 0.004, y, z], [x + 0.004, y, z], tip, '#699146')
        tri([x, y, z - 0.004], [x, y, z + 0.004], tip, '#5c8139')
        layers(
          x + dx,
          y + h - 0.012,
          z + dz,
          [
            [0, 0.007],
            [0.023, 0.022],
            [0.052, 0.017, dx * 0.15, dz * 0.15, 0.006],
            [0.059, 0, dx * 0.22, dz * 0.22],
          ],
          6,
          ['#b68c49', shade, shade],
          q,
        )
      }
      for (let j = 0; j < 3; j++) {
        let t = q + j * 2.21,
          s = Math.sin(t),
          c = Math.cos(t),
          h0 = h * (0.57 + 0.41 * rand()),
          b = 0.026 + 0.024 * rand(),
          rt = (d, off, yy) => [x + s * d + c * off + dx * yy, y + h0 * yy, z + c * d - s * off + dz * yy]
        let e = rt(b * 0.62, -0.016, 0.54),
          f = rt(b * 0.62, 0.016, 0.54),
          k = rt(b * 0.46, 0, 0.53),
          up = rt(b * 1.55, 0, 1)
        let left = ['#65934f', '#406e49', '#668f44'][j],
          right = ['#427441', '#53864a', '#507538'][j]
        tri(bot, e, k, left)
        tri(bot, k, f, right)
        tri(e, up, k, left)
        tri(k, up, f, right)
      }
    }
    function finish() {
      let u = new T.BufferGeometry()
      u.setAttribute('position', new T.Float32BufferAttribute(a, 3))
      u.setAttribute('color', new T.Float32BufferAttribute(v, 3))
      u.computeVertexNormals()
      let m = new T.Mesh(
        u,
        new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.72 }),
      )
      P.add(m)
      return m
    }
    return { tri, crop, bulb, finish }
  }
  function tray(P, x, y, z, kind = 0, cl = colors[1], extract = false) {
    let Q = g(P, x, y, z)
    B(Q, 0, 0.041, 0, 0.59, 0.075, 0.388, K)
    B(Q, 0, 0.087, 0, 0.6, 0.019, 0.399, D)
    B(Q, 0, 0.096, 0, 0.576, 0.009, 0.375, kind === -1 ? steel2 : '#475e50')
    if (kind !== -1) {
      let b = batch(Q)
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 8; j++) {
          if (extract && i >= 7 && j >= 2 && j <= 5) continue
          let xx = (i - 4) * 0.063,
            zz = (j - 3.5) * 0.046
          if (kind === 0) b.bulb(xx, 0.1, zz)
          else b.crop(xx, 0.1, zz, kind < 0.32 ? kind : kind + 0.01, kind >= 0.32 ? cl : null)
        }
      b.finish()
    }
    B(Q, 0.183, 0.052, 0.195, 0.128, 0.038, 0.004, cream)
    return Q
  }
  function roller(P, x, y, z, w, d, pitch = 0.12, cl = I) {
    const n = Math.ceil(w / pitch)
    for (let i = 0; i < n; i++) {
      let xx = x - w / 2 + ((i + 0.5) * w) / n
      r(P, [xx, y - 0.026, z - d / 2], [xx, y - 0.026, z + d / 2], 0.026, i % 5 ? cl : J)
    }
    for (let e of [-1, 1]) {
      B(P, x, y - 0.055, z + (e * d) / 2, w, 0.1, 0.04, D)
      const n = Math.ceil(w / 1.4)
      for (let i = 0; i <= n; i++) {
        let xx = x + (w - 0.12) * (i / n - 0.5)
        B(P, xx, (y - 0.1) / 2, z + e * d * 0.46, 0.049, y - 0.1, 0.049, steel)
        B(P, xx, 0.046, z + e * d * 0.46, 0.084, 0.092, 0.084, K)
      }
    }
  }
  function pipe(P, pts, rad, col) {
    for (let i = 1; i < pts.length; i++) r(P, pts[i - 1], pts[i], rad, col)
    for (let p of pts.slice(1, -1)) S(P, ...p, rad * 1.05, rad * 1.05, rad * 1.05, col)
  }
  function hmi(P, x, y, z) {
    B(P, x, y, z, 0.31, 0.239, 0.085, K)
    B(P, x, y, z + 0.045, 0.257, 0.185, 0.008, '#497984')
    for (let i = 0; i < 3; i++) {
      B(P, x - 0.033, y + 0.051 - i * 0.048, z + 0.05, 0.144, 0.019, 0.005, W)
      B(P, x + 0.084, y + 0.051 - i * 0.048, z + 0.05, 0.04, 0.03, 0.005, i === 2 ? A : '#73d6b5')
    }
    r(P, [x, y - 0.19, z], [x, y - 0.19, z + 0.05], 0.043, A)
    r(P, [x, y - 0.19, z + 0.05], [x, y - 0.19, z + 0.09], 0.028, red)
  }
  function tower(x, y, z) {
    C(R, x, y + 0.073, z, 0.019, 0.145, K)
    for (let i = 0; i < 3; i++) C(R, x, y + 0.185 + 0.069 * i, z, 0.039, 0.06, [G, A, '#e06447'][i])
  }
  function fan(x, y, z, d) {
    B(R, x, y, z, d, d, 0.17, W)
    const P = g(R, x, y, z + 0.092)
    r(P, [0, 0, -0.04], [0, 0, 0.016], d * 0.455, D)
    let Q = g(P, 0, 0, 0.025)
    for (let i = 0; i < 6; i++) {
      let a = g(Q)
      a.rotation.z = (i * PI) / 3
      let p = S(a, 0, d * 0.208, 0, d * 0.077, d * 0.19, 0.017, steel2)
      p.rotation.z = 0.28
    }
    S(Q, 0, 0, 0.025, 0.052, 0.052, 0.035, I)
    tick(Q, (t) => (Q.rotation.z = -t * 2.91))
    for (let i = -2; i <= 2; i++) B(P, 0, i * d * 0.13, 0.072, d * 0.87, 0.009, 0.01, steel)
  }
  // Housekeeping routes and exclusion strips.
  B(R, 0, 0.004, 1.3, 13.64, 0.006, 0.043, '#e4a238')
  B(R, 0, 0.004, 2.56, 13.64, 0.006, 0.043, '#e4a238')
  for (let i = -6; i <= 6; i += 2) {
    B(R, i, 0.005, 1.93, 0.42, 0.005, 0.026, cream)
    for (let z of [-1, 1]) B(R, i + 0.13, 0.0055, 1.93 + z * 0.042, 0.17, 0.005, 0.027, cream, z * 0.55)
  }
  // Loading hopper, inspection cups and pinning cabinet.
  roller(R, -3.455, 0.88, 0.53, 3.9, 0.65, 0.084)
  for (let e of [-1, 1]) B(R, -3.46, 0.963, 0.53 + e * 0.244, 3.91, 0.027, 0.026, I)
  for (let u of [-1, 1])
    for (let v of [-1, 1]) B(R, -6.12 + u * 0.42, 0.62, 0.5 + v * 0.34, 0.07, 1.24, 0.07, D)
  B(R, -6.12, 1.1, 0.5, 1.14, 0.26, 0.83, steel)
  for (let s of [-1, 1]) {
    let f = B(R, -6.12 + s * 0.58, 1.36, 0.5, 0.046, 0.5, 0.99, I)
    f.rotation.z = -s * 0.34
    f = B(R, -6.12, 1.36, 0.5, 1.31, 0.5, 0.044, W)
    f.position.z = 0.5 + s * 0.478
    f.rotation.x = s * 0.32
  }
  let bulbs = batch(R)
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 15; j++) bulbs.bulb(-6.65 + i * 0.05, 1.43 + 0.07 * rand(), 0.14 + j * 0.05)
  bulbs.finish()
  B(R, -5.44, 1.2, 0.5, 0.46, 0.19, 0.36, bar)
  B(R, -4.49, 0.413, 0.49, 1.81, 0.745, 1.03, W)
  for (let u of [-1, 1])
    for (let v of [-1, 1]) B(R, -4.49 + u * 0.878, 1.435, 0.49 + v * 0.503, 0.056, 1.32, 0.056, I)
  B(R, -4.49, 2.04, 0.49, 1.89, 0.134, 1.13, W)
  B(R, -4.49, 2.003, 1.066, 1.89, 0.06, 0.022, A)
  for (let i = 0; i < 3; i++) {
    B(R, -5.07 + i * 0.58, 0.411, 1.014, 0.544, 0.685, 0.019, '#d5dfda')
    B(R, -4.89 + i * 0.58, 0.61, 1.03, 0.022, 0.116, 0.022, steel)
  }
  glass(R, -4.49, 1.476, 1.012, 1.66, 0.945, 0.015, 0.135)
  glass(R, -3.62, 1.565, 0.48, 0.014, 0.76, 0.991, 0.15)
  L(R, '01   /   PINNING', -4.52, 0.39, 1.029, 0.51, 0.135, D)
  hmi(R, -3.58, 1.43, 1.04)
  tower(-5.21, 2.104, 0.858)
  C(R, -4.95, 1.185, 0.408, 0.303, 0.137, D)
  const drum = g(R, -4.95, 1.277, 0.408)
  for (let i = 0; i < 9; i++) {
    let a = (2 * PI * i) / 9,
      xx = 0.235 * Math.sin(a),
      zz = 0.235 * Math.cos(a)
    C(drum, xx, 0, zz, 0.044, 0.067, I, 0.054)
    S(drum, xx, 0.043, zz, 0.026, 0.036, 0.027, '#c68c4d')
  }
  tick(drum, (t) => (drum.rotation.y = -0.69 * t))
  B(R, -4.98, 1.55, 0.12, 0.2, 0.16, 0.18, K)
  C(R, -4.98, 1.434, 0.12, 0.045, 0.081, steel)
  B(R, -4.46, 1.858, 0.378, 1.56, 0.065, 0.086, steel)
  const wrist = g(R, -4.5, 1.77, 0.38),
    claw = g(wrist, 0, -0.34, 0)
  B(wrist, 0, 0, 0, 0.178, 0.107, 0.227, D)
  B(wrist, 0, 0, 0, 0.08, 0.067, 0.67, I)
  C(claw, 0, 0.194, 0, 0.025, 0.405, steel)
  C(claw, 0, 0.038, 0, 0.044, 0.082, D)
  for (let i of [-1, 1]) B(claw, i * 0.026, -0.022, 0, 0.009, 0.053, 0.033, A)
  let grab = S(claw, 0, -0.034, 0, 0.021, 0.029, 0.021, '#c78d4d')
  tick(wrist, (t) => {
    let u = (t * 1.05) % 1,
      n = Math.floor(t * 1.05) % 72,
      e = ease((u - 0.12) / 0.3) - ease((u - 0.64) / 0.34)
    wrist.position.x = -4.72 + e * (0.61 + (Math.floor(n / 8) - 4) * 0.063)
    claw.position.z = 0.015 + e * (0.126 + ((n % 8) - 3.5) * 0.046)
    claw.position.y =
      -0.245 - 0.145 * (1 - e) - 0.48 * (ease((u - 0.36) / 0.15) - ease((u - 0.55) / 0.13))
    grab.scale.set(0.021, 0.029, 0.021).multiplyScalar(u > 0.08 && u < 0.53 ? 1 : 1e-6)
  })
  const pinTray = tray(R, -4.11, 0.883, 0.518, -1),
    pinB = batch(pinTray)
  for (let i = 0; i < 72; i++) pinB.bulb((Math.floor(i / 8) - 4) * 0.063, 0.1, ((i % 8) - 3.5) * 0.046)
  let deposits = pinB.finish(),
    steps = deposits.geometry.attributes.position.count / 72
  tick(deposits, (t) => deposits.geometry.setDrawRange(0, (Math.floor(t * 1.05 + 0.47) % 72) * steps))
  tray(R, -3.28, 0.883, 0.527, 0)
  // Cold room cutaway, cooling coils and independently travelling elevator carriage.
  B(R, -3.53, 0.067, -2.16, 6.54, 0.126, 3.21, '#91a6aa')
  B(R, -3.55, 1.75, -3.73, 6.52, 3.5, 0.108, '#cfdbdc')
  B(R, -6.75, 1.75, -2.17, 0.108, 3.5, 3.22, '#dfe7e6')
  for (let i = 0; i < 9; i++) B(R, -6.56 + i * 0.754, 1.76, -3.668, 0.015, 3.43, 0.016, J)
  for (let i = 0; i < 4; i++) fan(-5.67 + i * 1.09, 3.001, -3.5, 0.795)
  B(R, -4.385, 2.505, -3.31, 4.334, 0.091, 0.532, steel)
  for (let i = 0; i <= 6; i++)
    for (let s of [-1, 1]) {
      B(R, -6.26 + i * 0.733, 1.369, -2.225 + s * 0.574, 0.055, 2.5, 0.061, D)
      B(R, -6.26 + i * 0.733, 0.283, -2.225 + s * 0.574, 0.079, 0.27, 0.082, A)
    }
  for (let k = 0; k < 5; k++) {
    let y = 0.28 + 0.465 * k
    B(R, -4.055, y, -2.22, 4.48, 0.053, 1.18, steel)
    B(R, -4.055, y, -1.615, 4.48, 0.063, 0.049, I)
    for (let i = 0; i < 6; i++) {
      if ((k === 3 && i === 5) || (k === 1 && i === 2)) continue
      let x = -5.9 + 0.733 * i
      tray(R, x, y + 0.029, -1.924, (i + k) % 3 === 0 ? 0.087 : 0)
      tray(R, x, y + 0.029, -2.43, -1)
    }
  }
  B(R, -4.05, 2.668, -1.633, 4.49, 0.22, 0.057, D)
  L(R, '02     /     COLD ROOTING       05°C', -4.05, 2.667, -1.595, 2.91, 0.175, D)
  for (let i of [-1, 1]) {
    B(R, -1.095 + i * 0.467, 0.159, -0.812, 0.066, 0.09, 3.44, steel)
    B(R, -1.095 + i * 0.467, 0.211, -0.812, 0.036, 0.019, 3.44, W)
  }
  const lift = g(R, -1.095, 0, 0.53),
    car = g(lift, 0, 0.88, 0),
    load = g(car)
  B(lift, 0, 0.294, 0, 1.049, 0.137, 0.742, D)
  for (let i of [-1, 1]) {
    B(lift, 0.403, 1.478, i * 0.302, 0.094, 2.406, 0.074, steel)
    B(lift, 0.456, 1.402, i * 0.302, 0.042, 2.508, 0.054, A)
    B(car, -0.077, -0.07, i * 0.142, 0.834, 0.088, 0.059, I)
  }
  B(lift, 0.408, 2.725, 0, 0.125, 0.074, 0.72, K)
  B(car, 0.343, -0.01, 0, 0.085, 0.212, 0.724, D)
  tray(load, 0, 0, 0, 0)
  const offload = tray(R, -2.235, 1.704, -1.924, 0)
  tick(lift, (t) => {
    let u = (t + 5.4) % 14,
      a = ease((u - 2.8) / 3.8) - ease((u - 10) / 3.8)
    lift.position.z = 0.53 - 2.454 * a
    car.position.y = 0.88 + 0.824 * a
    load.position.x = -1.516 * (1 - ease(u / 2.7)) - 1.14 * ease((u - 6.7) / 1.75)
    load.scale.setScalar(u < 8.45 ? 1 : 1e-6)
    offload.scale.setScalar(u >= 8.45 ? 1 : 1e-6)
  })
  tick(offload, () => {})
  glass(R, -0.365, 1.66, -2.16, 0.035, 3.22, 3.21, 0.169)
  B(R, -0.358, 1.673, -0.567, 0.063, 3.31, 0.071, W)
  B(R, -0.356, 3.32, -2.16, 0.092, 0.071, 3.206, W)
  B(R, -0.356, 0.28, -2.16, 0.102, 0.274, 3.206, W)
  // Glazed forcing span, cross-flow pipes, sloped ridge and mobile benches.
  for (let k = 0; k < 4; k++) {
    let x = -0.12 + 2.285 * k
    for (let s of [-1, 1]) {
      let z = -2.188 + 1.55 * s
      B(R, x, 1.477, z, 0.064, 2.96, 0.064, I)
      beam(R, [x, 2.93, z], [x, 3.616, -2.188], 0.069, 0.049, W)
      beam(R, [x, 2.92, z], [x, 3.23, -2.188], 0.028, 0.025, I)
      if (k < 3) {
        let p = glass(R, x + 1.14, 3.265, -2.188 + s * 0.775, 2.26, 0.018, 1.681, 0.08)
        p.rotation.x = -s * 0.417
      }
    }
    r(R, [x, 2.904, -3.734], [x, 2.904, -0.638], 0.021, steel)
    r(R, [x, 2.901, -2.188], [x, 3.604, -2.188], 0.019, I)
  }
  for (let i = -1; i <= 1; i++) B(R, 3.308, i ? 2.93 : 3.62, -2.188 + 1.55 * i, 6.97, 0.081, 0.069, I)
  glass(R, 3.31, 1.468, -3.745, 6.84, 2.93, 0.023, 0.145)
  glass(R, 6.736, 1.468, -2.188, 0.019, 2.93, 3.1, 0.066)
  for (let i = 0; i < 2; i++) {
    let z = -2.99 + i * 1.493
    for (let j = 0; j < 3; j++) {
      let x = 1.024 + j * 2.28
      for (let u of [-0.769, 0.769]) r(R, [x + u, 2.94, z], [x + u, 2.44, z], 0.007, steel)
      B(R, x, 2.435, z, 1.773, 0.065, 0.19, D)
      B(R, x, 2.402, z, 1.679, 0.012, 0.158, '#fffada')
      B(R, x, 2.434, z + 0.093, 0.517, 0.046, 0.018, J)
    }
    const y = i ? 0.85 : 0.989
    for (let s of [-1, 1]) {
      r(R, [0.122, 0.353, z + s * 0.332], [6.464, 0.353, z + s * 0.332], 0.059, steel)
      B(R, 3.31, y - 0.085, z + s * 0.347, 6.35, 0.106, 0.083, steel)
      for (let j = 0; j < 6; j++)
        B(R, 0.264 + j * 1.212, y / 2 - 0.035, z + s * 0.347, 0.061, y - 0.071, 0.063, I)
    }
    B(R, 3.305, y - 0.02, z, 6.36, 0.052, 0.92, D)
    r(R, [0.195, y + 0.041, z + 0.464], [6.413, y + 0.041, z + 0.464], 0.031, I)
    r(R, [6.412, y + 0.038, z + 0.464], [6.412, 0.115, z + 0.464], 0.028, G)
    for (let j = 0; j < 10; j++) {
      let x = 0.497 + j * 0.624
      for (let k = 0; k < 2; k++) {
        let h = i ? 0.38 + 0.072 * rand() : 0.13 + j * 0.024
        tray(R, x, y + 0.011, z - 0.209 + k * 0.418, h, colors[j])
      }
      r(R, [x, y + 0.058, z + 0.452], [x, y + 0.12, z + 0.365], 0.007, G)
      if (j % 3 === 0) L(R, 'T-' + (28 + i * 10 + j), x, y - 0.053, z + 0.476, 0.216, 0.075, G)
    }
  }
  for (let i of [0, 1]) {
    let x = 0.556 + i * 5.433
    r(R, [x, 2.902, -2.18], [x, 2.334, -2.18], 0.013, I)
    let p = g(R, x, 2.165, -2.187)
    p.rotation.y = 0.33
    r(p, [0, 0, 0.111], [0, 0, -0.111], 0.215, J)
    r(p, [0, 0, 0.12], [0, 0, -0.116], 0.183, D)
    let Q = g(p, 0, 0, 0.13)
    for (let k = 0; k < 4; k++) {
      let m = g(Q)
      m.rotation.z = (k * PI) / 2
      S(m, 0, 0.094, 0, 0.036, 0.081, 0.016, W)
    }
    tick(Q, (t) => (Q.rotation.z = -4.7 * t))
  }
  B(R, 3.327, 2.93, -0.586, 2.131, 0.186, 0.042, D)
  L(R, '03    /    FORCING     18°C', 3.326, 2.93, -0.56, 1.997, 0.152, D)
  // Mature trays advance into a soft-grip lift, with a manual maturity check.
  roller(R, 1.13, 0.94, 0.48, 2.28, 0.74, 0.082)
  for (let i = 0; i < 3; i++) tray(R, 0.404 + i * 0.636, 0.946, 0.452, 0.468, colors[6 + i], i === 2)
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) B(R, 1.206 + i * 1.291, 1.57, 0.02 + j * 0.884, 0.05, 1.374, 0.05, I)
  B(R, 1.846, 2.244, 0.456, 1.397, 0.104, 0.991, D)
  B(R, 1.846, 2.195, 0.95, 1.397, 0.047, 0.027, A)
  glass(R, 1.835, 1.665, 0.903, 1.214, 0.89, 0.016, 0.102)
  // A representative eight-stem group lifted clear, rolled 90° and released flat.
  const pick = g(R, 1.896, 1.25, 0.452),
    joint = g(pick),
    pods = g(R),
    crop = batch(pods)
  B(pick, 0, 0.465, 0, 0.293, 0.076, 0.314, steel)
  C(pick, 0, 0.709, 0, 0.037, 0.463, D)
  for (let i of [-1, 1]) {
    B(pick, i * 0.128, 0.249, 0, 0.026, 0.448, 0.049, I)
    r(pick, [i * 0.114, 0.0, 0], [i * 0.152, 0, 0], 0.037, D)
  }
  const jaws = []
  for (let i of [-1, 1]) {
    let jaw = g(joint, i * 0.065, 0, 0)
    jaws.push(jaw)
    B(jaw, 0, 0, 0, 0.038, 0.051, 0.216, I)
    B(jaw, -i * 0.02, 0, 0, 0.016, 0.051, 0.209, G)
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 4; j++) {
      let xx = (i - 0.5) * 0.063,
        zz = (j - 1.5) * 0.046
      crop.bulb(xx, -0.195, zz)
      crop.crop(xx, -0.168, zz, 0.424, colors[8])
    }
  crop.finish()
  tick(pods, () => {})
  tick(pick, (t) => {
    const u = (t * 0.236 + 0.437) % 1,
      z = ease((u - 0.26) / 0.235) - ease((u - 0.808) / 0.161),
      twist = ease((u - 0.381) / 0.172) - ease((u - 0.749) / 0.149),
      lift =
        0.503 *
        (1 -
          ease(u / 0.11) +
          ease((u - 0.16) / 0.152) -
          ease((u - 0.523) / 0.112) +
          ease((u - 0.696) / 0.114)),
      close = ease((u - 0.106) / 0.052) - ease((u - 0.632) / 0.058)
    pick.position.set(1.8965 + z * 0.414, 1.241 + lift - 0.063 * z, 0.452)
    joint.rotation.x = twist * PI * 0.5
    jaws[0].position.x = -(0.098 - 0.029 * close)
    jaws[1].position.x = 0.098 - 0.029 * close
    if (u < 0.158) {
      pods.position.set(1.8965, 1.241, 0.452)
      pods.rotation.x = 0
    } else if (u < 0.676) {
      pods.position.copy(pick.position)
      pods.rotation.x = joint.rotation.x
    } else {
      pods.position.set(2.31 + 0.27 * ease((u - 0.676) / 0.26), 1.178, 0.452)
      pods.rotation.x = PI * 0.5
    }
  })
  person(R, 0.531, 0, 1.762, PI + 0.121, '#44726c')
  person(R, -2.492, 0, 1.812, PI - 0.38, '#35576a')
  // Horizontal input → suspended by bulb, four alignment sections → stripped cane discharge.
  roller(R, 2.743, 1.111, 0.496, 0.942, 0.876, 0.087, steel)
  roller(R, 5.896, 1.111, 0.496, 1.735, 0.876, 0.086, steel)
  B(R, 2.754, 1.12, 0.642, 0.964, 0.033, 0.588, D)
  B(R, 2.754, 1.12, 0.196, 0.964, 0.032, 0.148, G)
  B(R, 5.866, 1.12, 0.615, 1.753, 0.032, 0.622, G)
  for (let s of [0, 1]) {
    let x = 3.011 + s * 1.936
    for (let j of [0, 1]) B(R, x, 0.756, 0.07 + j * 0.831, 0.073, 1.512, 0.069, steel)
    B(R, x, 1.602, 0.482, 0.079, 0.751, 0.076, W)
  }
  B(R, 4.021, 0.267, 0.487, 2.054, 0.323, 0.841, W)
  B(R, 4.05, 0.443, 0.492, 2.211, 0.05, 0.865, steel)
  B(R, 4.017, 1.808, 0.453, 2.198, 0.311, 0.862, W)
  B(R, 4.017, 1.676, 0.889, 2.195, 0.048, 0.031, A)
  B(R, 4.017, 1.821, 0.893, 1.324, 0.175, 0.018, D)
  L(R, '04    /    DEBULB', 4.017, 1.825, 0.905, 1.063, 0.132, D)
  glass(R, 4.021, 1.04, 0.918, 1.89, 1.221, 0.015, 0.13)
  for (let j = 0; j <= 4; j++)
    for (let s of [-1, 1]) {
      let x = 3.387 + 0.3 * j
      C(R, x, 1.332, 0.26 + s * 0.051, 0.046, 0.074, steel)
      C(R, x, 1.334, 0.26 + s * 0.051, 0.025, 0.096, K)
      if (j !== 4) r(R, [x, 1.359, 0.26 + s * 0.014], [x + 0.3, 1.359, 0.26 + s * 0.014], 0.008, D)
    }
  for (let j = 0; j < 4; j++)
    r(
      R,
      [3.137 + j * 0.07, 1.134 + 0.057 * j, 0.247],
      [3.207 + j * 0.07, 1.19 + 0.054 * j, 0.247],
      0.014,
      G,
    )
  for (let s of [-1, 1]) {
    r(R, [4.585, 1.311, 0.26 + s * 0.048], [4.883, 1.269, 0.26 + s * 0.048], 0.031, I)
    B(R, 4.808, 1.437, 0.26 + s * 0.098, 0.258, 0.053, 0.145, D)
  }
  B(R, 5.44, 1.525, 0.45, 0.516, 0.64, 0.984, D)
  B(R, 5.44, 1.51, 0.95, 0.416, 0.584, 0.041, I)
  hmi(R, 5.43, 1.537, 0.999)
  tower(5.438, 1.86, 0.763)
  // Loose projection of successive stems moving along the separating strings.
  for (let i = 0; i < 12; i++) {
    const stalk = g(R),
      top = g(stalk),
      bul = g(stalk)
    S(bul, 0, 0, 0, 0.028, 0.036, 0.028, '#b8773c')
    S(bul, 0, -0.028, 0, 0.026, 0.022, 0.028, '#9b7148')
    flower(top, 0, 0.029, 0, 0.479, colors[7], 1)
    tick(stalk, (t) => {
      let f = (i / 12 + t * 0.129) % 1,
        x = 2.579 + 4.074 * f,
        u = ease((x - 3.02) / 0.398),
        v = ease((x - 4.849) / 0.609)
      stalk.position.set(x, 1.161 + 0.226 * u - 0.224 * v, 0.26 + 0.029 * v)
      stalk.rotation.x = PI / 2 + (PI / 2) * (u - v)
      let d = clamp((x - 4.69) / 0.37)
      bul.position.y = 0.99 * d * d
      bul.position.z = -0.131 * d
      bul.scale.setScalar(d < 1 ? 1 : 1e-6)
    })
  }
  // Hydration cells, empty bins, wet-return and spray tunnel.
  for (let i = 0; i < 2; i++) {
    const x = 5.91 + i * 0.586
    const Q = g(R, x, 0, 2.345)
    B(Q, 0, 0.198, 0, 0.547, 0.067, 1.632, D)
    for (let j of [-1, 1])
      for (let s of [-1, 1]) {
        B(Q, j * 0.228, 0.113, s * 0.731, 0.055, 0.12, 0.055, I)
        r(Q, [j * 0.228 - 0.032, 0.081, s * 0.732], [j * 0.228 + 0.032, 0.081, s * 0.732], 0.077, K)
      }
    for (let j = 0; j < 3; j++) {
      let z = -0.52 + j * 0.534
      C(Q, 0, 0.458, z, 0.172, 0.45, i ? J : '#ecede5', 0.217)
      C(Q, 0, 0.686, z, 0.204, 0.015, K)
      bunch(Q, 0, 0.487, z, 0.572, colors[i * 3 + j], 13, 1)
      B(Q, 0, 0.449, z + 0.209, 0.156, 0.096, 0.006, cream)
    }
    for (let s of [-1, 1]) r(Q, [s * 0.213, 0.211, -0.766], [s * 0.213, 1.223, -0.766], 0.017, I)
    r(Q, [-0.214, 1.22, -0.768], [0.214, 1.22, -0.768], 0.017, I)
  }
  const bx = 4.576
  B(R, bx, 0.333, 2.014, 0.822, 0.545, 0.691, '#536865')
  B(R, bx, 0.609, 2.014, 0.847, 0.067, 0.737, D)
  B(R, bx, 0.639, 2.014, 0.763, 0.012, 0.657, '#735f49')
  let heap = batch(R)
  for (let i = 0; i < 160; i++)
    heap.bulb(bx - 0.33 + rand() * 0.67, 0.645 + rand() * 0.062, 1.742 + rand() * 0.535)
  heap.finish()
  L(R, 'BULBS', bx, 0.406, 2.364, 0.427, 0.135, D)
  roller(R, 0.09, 0.65, 3.322, 7.86, 0.629, 0.106)
  for (let j = 0; j < 4; j++) {
    let x = -1.39 + j * 0.993
    B(R, x, 0.343, 3.322, 0.965, 0.515, 0.811, I)
    B(R, x, 1.154, 3.322, 0.947, 0.131, 0.857, j === 1 ? G : steel2)
    B(R, x, 0.895, 3.003, 0.952, 0.403, 0.045, steel)
    glass(R, x, 0.886, 3.666, 0.932, 0.371, 0.013, 0.17, '#a3dae0')
    r(R, [x - 0.416, 1.021, 3.327], [x + 0.418, 1.021, 3.327], 0.018, D)
    for (let k = 0; k < 4; k++) {
      let u = x + (k - 1.5) * 0.214
      C(R, u, 0.999, 3.323, 0.035, 0.049, J, 0.013)
      if (j !== 2)
        for (let side of [-1, 1])
          r(R, [u, 0.979, 3.337], [u + side * 0.042, 0.792, 3.327 + side * 0.105], 0.0036, '#c9e7e5')
    }
    B(R, x, 0.456, 3.733, 0.451, 0.135, 0.018, D)
    L(R, ['04 FINAL', '03 AIR', '02 WASH', '01 RINSE'][j], x, 0.455, 3.749, 0.411, 0.104, D)
    for (let s of [-1, 1]) B(R, x + s * 0.47, 0.85, 3.666, 0.032, 0.612, 0.045, W)
  }
  pipe(
    R,
    [
      [-1.786, 0.231, 3.81],
      [-1.786, 0.114, 3.81],
      [1.994, 0.114, 3.81],
      [1.994, 0.28, 3.81],
    ],
    0.036,
    steel,
  )
  for (let j = 0; j < 5; j++) {
    let q = tray(R, 0, 0.654, 3.331, -1)
    tick(q, (t) => {
      q.position.x = 3.67 - 7.124 * ((t * 0.058 + j / 5) % 1)
    })
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < (i === 1 ? 9 : 6); j++) tray(R, -6.107 + i * 0.689, 0.099 + 0.106 * j, 3.267, -1)
  B(R, -5.418, 0.048, 3.263, 2.097, 0.095, 0.597, steel)
  tag(-4.51, 2.24, 0.48, 'Bulb planter')
  tag(-3.78, 3.58, -2.35, 'Cold rooting')
  tag(-1.09, 2.88, -0.55, 'Tray shuttle')
  tag(3.33, 3.58, -2.23, 'Forcing benches')
  tag(4.17, 2.03, 0.52, 'Lift & debulb')
  tag(0.09, 1.31, 3.3, 'Tray return')
  return { target: [0, 1.12, 0], pos: [8.0, 10.6, 16.6], span: 14.4 }
}
