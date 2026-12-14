/* One cutaway rose-house span. Geometry and equipment layout are indicative.
   Trial bed geometry follows Wageningen WPR-1145. Harvest robot = research only. */
export function build(c) {
  const {
    T,
    root,
    group,
    box,
    cyl,
    rod,
    sphere,
    beam,
    flower,
    bunch,
    person,
    tag,
    tick,
    floor,
    label,
    glass,
  } = c
  const steel = '#97abb0',
    zinc = '#b8c4c6',
    white = '#eeefe9',
    blue = '#508db3',
    ink = '#244953',
    dark = '#27383b',
    petrol = '#216762',
    orange = '#f6b748',
    soil = '#514535',
    deep = '#122d2d',
    green = '#609174',
    light = '#daf0dd'
  const pi = Math.PI,
    tau = 2 * pi,
    sin = Math.sin,
    cos = Math.cos
  let seed = 873433
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const posts = [-4.8, 4.8],
    beds = Array.from({ length: 5 }, (_, i) => -4.2 + i * 1.92)
  const blooms = ['#faac89', '#b41940', '#f5dad3', '#e95276', '#c31d46']
  floor(9.85, 16.1)
  const house = group(root),
    garden = group(root),
    mechanical = group(root)
  // A single indexed botanical mesh per bed. Leaves have a central fold, and
  // rose petals curl into a tapered spiral around the receptacle.
  function plants(x0, j) {
    const p = [],
      rgb = [],
      ix = [],
      C = (h) => new T.Color(h)
    function put(x, y, z, col, k = 1) {
      let i = p.length / 3
      p.push(Math.max(-4.76, x), y, z)
      rgb.push(col.r * k, col.g * k, col.b * k)
      return i
    }
    function face(a, b, c, d) {
      ix.push(a, b, c, c, d, a)
    }
    const greens = [
      '#274b2d',
      '#33633c',
      '#486f37',
      '#34713a',
      '#618640',
      '#5a7537',
      '#779341',
      '#477844',
    ].map(C)
    const stem = C('#496636'),
      young = C('#7a9342'),
      petal = C(blooms[j]),
      tip = C('#ffe7c3')
    function twig(a, b, d, e, f, g, r, r2) {
      let i = p.length / 3
      for (let m = 0; m < 4; m++) {
        let s = sin((m * pi) / 2),
          v = cos((m * pi) / 2)
        put(a + v * r, b, d + s * r, stem)
        put(e + v * r2, f, g + s * r2, young, 0.8)
      }
      for (let m = 0; m < 4; m++) {
        const a = i + 2 * m,
          b = i + ((2 * m + 2) % 8)
        face(a, a + 1, b + 1, b)
      }
    }
    function leaf(x, y, z, a, len, dy, shade) {
      const c = cos(a) * len,
        s = sin(a) * len,
        h = len * 0.12,
        w = 0.24,
        col = greens[Math.floor(rand() * greens.length)]
      let t = put(x, y, z, col, 0.55 * shade)
      put(x + c * 0.4 - s * w, y + dy * 0.38 + h, z + s * 0.4 + c * w, col, 0.88 * shade)
      put(x + c * 0.52, y + dy * 0.52 + h * 1.55, z + s * 0.52, col, 1.17 * shade)
      put(x + c * 0.4 + s * w, y + dy * 0.38 + h * 0.56, z + s * 0.4 - c * w, col, 0.7 * shade)
      put(
        x + c * 0.76 - s * w * 0.68,
        y + dy * 0.7 + h * 0.78,
        z + s * 0.76 + c * w * 0.68,
        col,
        1.05 * shade,
      )
      put(
        x + c * 0.76 + s * w * 0.68,
        y + dy * 0.7 + h * 0.77,
        z + s * 0.76 - c * w * 0.68,
        col,
        0.91 * shade,
      )
      put(x + c, y + dy, z + s, col, 1.06 * shade)
      ix.push(
        t,
        t + 1,
        t + 2,
        t,
        t + 2,
        t + 3,
        t + 1,
        t + 4,
        t + 2,
        t + 2,
        t + 5,
        t + 3,
        t + 4,
        t + 6,
        t + 2,
        t + 2,
        t + 6,
        t + 5,
      )
    }
    function rose(x, y, z, s, open) {
      const rot = rand() * tau,
        leanX = (rand() - 0.5) * 0.5,
        leanZ = (rand() - 0.5) * 0.5
      const col = petal.clone().lerp(tip, rand() * 0.065),
        size = 0.052 * s
      function pt(angle, r, H, k, color = col) {
        return put(
          x + (r * cos(angle) + H * leanX) * size,
          y + (H - leanX * r * cos(angle) - leanZ * r * sin(angle)) * size,
          z + (r * sin(angle) + H * leanZ) * size,
          color,
          k,
        )
      }
      for (let m = 0; m < 5; m++) {
        let a = rot + (tau * m) / 5,
          b = pt(a - 0.4, 0.13, -0.07, 0.7, stem)
        pt(a, 0.68, 0.38 + rand() * 0.26, 1.12, young)
        pt(a + 0.4, 0.13, -0.07, 0.9, stem)
        ix.push(b, b + 1, b + 2)
      }
      // Overlapping lobes from the outside toward the tightly rolled core.
      for (let m = 0; m < (open ? 13 : 9); m++) {
        const layer = m < 5 ? 0 : m < 9 ? 1 : 2
        const a = rot + 2.4 * m + 0.06 * rand(),
          l = 1 - 0.28 * layer
        const width = (open ? 1 : 0.64) * l,
          h = 1.03 + 0.12 * layer + 0.16 * rand(),
          v = (1 - 0.09 * layer) * (0.88 + 0.17 * rand())
        let q = pt(a, 0.07, 0.02 + 0.16 * layer, 0.51 * v)
        for (let n = -1; n <= 1; n++) {
          pt(a + n * 0.9, width * (0.78 - 0.09 * n), 0.49 * h, v * 0.9)
        }
        for (let n = -1; n <= 1; n++) {
          const A = a + n * 0.83 + 0.1
          pt(
            A,
            width * ((open ? 1.04 : 0.79) - 0.19 * layer - 0.13 * n),
            h * (1 - 0.16 * n * n),
            v * (1.21 - 0.14 * n),
          )
        }
        ix.push(q, q + 1, q + 2, q, q + 2, q + 3)
        face(q + 1, q + 4, q + 5, q + 2)
        face(q + 2, q + 5, q + 6, q + 3)
      }
      let a = pt(rot, 0, 1.25, 0.78)
      for (let n = 0; n < 7; n++) pt(rot + (n * tau) / 7, 0.23, 1.1, 0.65)
      for (let n = 0; n < 7; n++) ix.push(a, a + 1 + n, a + 1 + ((n + 1) % 7))
    }
    for (let i = 0; i < 41; i++)
      for (let row = 0; row < 4; row++) {
        let x = x0 + (row - 1.5) * 0.29,
          z = -6.91 + (i + (row % 2) * 0.39) * 0.279
        // 73–74 staggered flowering shoots per section. Other canes are in leaf.
        let bloom = ((i * 4 + row) * 71 + j * 5) % 164 < 73
        const h = (bloom ? 0.76 : 0.39) + rand() * (bloom ? 0.38 : 0.56)
        let u = x + (rand() - 0.5) * 0.19,
          w = z + (rand() - 0.5) * 0.2
        const a = 0.598,
          leaves = 8 + Math.floor(rand() * 4)
        twig(x, a, z, u, a + h, w, 0.006, 0.0035)
        for (let k = 0; k < leaves; k++) {
          const s = (k + 0.18) / leaves,
            angle = k * 2.4 + row + j + i * 0.3
          leaf(
            x + s * (u - x),
            a + s * h,
            z + s * (w - z),
            angle,
            (0.135 + rand() * 0.105) * (1 - 0.42 * s),
            0.09 * (rand() - 0.22),
            0.7 + s * 0.51,
          )
        }
        if (row === 0 || row === 3) {
          // Lower blind shoots bend down over the edges of the growing gutter.
          const slope = row === 0 ? (j === 0 ? -0.28 : -1) : 1,
            u2 = x + 0.24 * slope,
            w2 = z + rand() * 0.12
          twig(x, a + 0.14, z, u2, 0.4, w2, 0.0045, 0.003)
          for (let k = 0; k < 6; k++) {
            let b = k / 6
            leaf(
              x + b * (u2 - x),
              a + 0.14 - 0.34 * b,
              z + (w2 - z) * b,
              slope > 0 ? -1.35 + rand() * 2.7 : pi - 1.35 + rand() * 2.7,
              0.105 + rand() * 0.092,
              -0.07 * rand(),
              0.83,
            )
          }
        }
        if (bloom) rose(u, a + h, w, 0.82 + 0.26 * rand(), rand() > 0.32)
      }
    let geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geom.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    geom.setIndex(ix)
    geom.computeVertexNormals()
    const mesh = new T.Mesh(
      geom,
      new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.81 }),
    )
    mesh.name = 'Rose canopy ' + (j + 1)
    garden.add(mesh)
  }
  // Primary structural frame. The viewer-side roof is cut away at the headland.
  const colH = 6.68,
    peak = colH + 2.4 * Math.tan((22 * pi) / 180)
  for (let x of posts) {
    for (let z of [-8, -4, 0, 4]) {
      const h = z === 4 ? 3.75 : colH
      box(house, x, h / 2, z, 0.105, h, 0.12, steel)
      box(house, x, 0.11, z, 0.21, 0.22, 0.22, zinc)
      box(house, x, 0.025, z, 0.29, 0.05, 0.3, dark)
    }
    box(house, x, 0.15, -2, 0.081, 0.3, 12, zinc)
    for (let y of [1.65, 3.56, 5.1]) box(house, x, y, -4, 0.05, 0.052, 8, zinc)
    for (let z of [-6, -2]) glass(house, x, 3.45, z, 0.017, 6.34, 3.97, 0.085, '#c1dfe1')
    for (let i = 1; i < 8; i++) box(house, x, 3.49, -8 + i, 0.036, 6.33, 0.027, zinc)
    for (let i of [0, 1]) rod(house, [x, 0.27, -8 + 4 * i], [x, 6.59, -4 - 4 * i], 0.012, steel)
  }
  for (let x of [-4.8, 0, 4.8]) {
    box(house, x, colH, -4, 0.135, 0.135, 8.1, steel)
    box(house, x, colH + 0.058, -4, 0.2, 0.047, 8.1, zinc)
  }
  for (let z of [-8, -4, 0]) {
    for (let y of [colH, colH - 0.43]) box(house, 0, y, z, 9.7, 0.063, 0.072, zinc)
    for (let i = 0; i < 16; i++) {
      const x = -4.8 + i * 0.6,
        u = i % 2
      beam(house, [x, colH - 0.43 * u, z], [x + 0.6, colH - 0.43 * (1 - u), z], 0.032, 0.032, zinc)
    }
  }
  for (let x of [-2.4, 2.4]) {
    box(house, x, peak, -4, 0.092, 0.073, 8.15, zinc)
    for (let d of [-1, 1]) {
      for (let i = 0; i <= 8; i++)
        beam(house, [x, peak, -8 + i], [x + d * 2.4, colH, -8 + i], 0.035, 0.043, zinc)
      for (let z of [-6, -2]) {
        const wing = group(house, x, peak, z)
        let vent = z === -6 && d === 1
        wing.rotation.z = (-d * 22 * pi) / 180
        if (vent) {
          const w = group(wing)
          w.rotation.z = d * 0.49
          glass(w, d * 0.5, 0, 0, 0.99, 0.015, 3.98, 0.19, '#9fdae2')
          box(w, d, 0, 0, 0.046, 0.035, 4, zinc)
          for (let l = -2; l < 3; l++) box(w, d * 0.5, 0, l, 1, 0.035, 0.036, zinc)
          for (let l of [-1.47, 1.47]) rod(wing, [d * 0.92, 0, l], [d * 0.77, 0.4, l], 0.017, dark)
          box(wing, d, 0, 0, 0.05, 0.04, 4, zinc)
        }
        const left = vent ? 1 : 0,
          reach = 2.4 / cos((22 * pi) / 180)
        glass(wing, (d * (left + reach)) / 2, 0, 0, reach - left, 0.012, 3.98, 0.135, '#a9cfd9')
      }
    }
  }
  glass(house, 0, 3.46, -8, 9.56, 6.32, 0.02, 0.09, '#c4dada')
  for (let i = 0; i <= 10; i++) box(house, -4.8 + i * 0.96, 3.4, -8, 0.032, 6.52, 0.033, zinc)
  for (let y of [1.65, 3.56, 5.1]) box(house, 0, y, -8, 9.58, 0.038, 0.036, steel)
  // Three retracting curtains on two wire beds, partly unfurled on the back bay.
  for (let j = 0; j < 3; j++) {
    let y = 6.1 - j * 0.14,
      c = ['#758f90', '#d6d9cf', '#d4e2df'][j]
    rod(house, [-4.75, y, -7.81 + 0.29 * j], [4.75, y, -7.81 + 0.29 * j], 0.076, c)
    for (let i = 0; i < 9; i++) {
      const z = -7.79 + 0.29 * j + i * 0.054
      const a = box(house, 0, y - 0.057, z, 9.47, 0.014, 0.153, c)
      a.rotation.x = (i % 2 ? 1 : -1) * 1.2
    }
    for (let x of [-4.1, -2.06, 0, 2.06, 4.1]) rod(house, [x, y, -7.93], [x, y, 0], 0.005, c)
  }
  // Glasshouse air recirculation modules with ring and fin protection.
  function coil(x, y, z) {
    const o = group(house, x, y, z)
    for (let s of [-0.39, 0.39]) rod(o, [s, 0.34, 0], [s, 6.28 - y, 0], 0.012, steel)
    box(o, 0, 0, 0, 1.04, 0.76, 0.62, white)
    box(o, 0, 0.34, 0, 1.11, 0.1, 0.69, zinc)
    box(o, 0, -0.35, 0, 1.11, 0.064, 0.69, steel)
    box(o, 0.404, 0, 0.333, 0.15, 0.64, 0.053, petrol)
    const fan = group(o, -0.064, 0, 0.333)
    fan.rotation.x = pi / 2
    cyl(fan, 0, 0, 0, 0.325, 0.09, steel, 0.325, 28)
    cyl(fan, 0, 0.049, 0, 0.291, 0.025, dark, 0.291, 28)
    const rotor = group(fan)
    for (let k = 0; k < 6; k++) {
      const a = (k * tau) / 6
      box(rotor, sin(a) * 0.16, 0.069, cos(a) * 0.16, 0.085, 0.022, 0.23, zinc, a + 0.23)
    }
    cyl(fan, 0, 0.097, 0, 0.086, 0.075, white)
    for (let k = -2; k < 3; k++) {
      let p = k * 0.102,
        d = Math.sqrt(0.083 - p * p)
      rod(fan, [p, 0.135, -d], [p, 0.135, d], 0.005, steel)
    }
    tick(rotor, (t) => {
      rotor.rotation.y = t * 2.4
    })
  }
  for (let x of [-3.7, 0, 3.7]) coil(x, 4.73, -7.28)
  // Conversion concept: compact toplights. 5 x 3 = 15 bodies over ~115 m².
  for (let x of [-4.7, 4.7]) box(house, x, 3.73, -1.9, 0.08, 0.091, 11.92, zinc)
  for (let z of [-5, -1, 3]) {
    box(house, 0, 3.71, z, 9.45, 0.053, 0.057, zinc)
    for (let x of beds) {
      const o = group(house, x, 3.565, z)
      for (let u of [-0.26, 0.26]) box(o, u, 0.081, 0, 0.018, 0.105, 0.045, steel)
      box(o, 0, 0, 0, 0.72, 0.09, 0.24, ink)
      for (let k = 0; k < 7; k++) box(o, -0.29 + 0.095 * k, 0.05, 0, 0.013, 0.028, 0.22, steel)
      box(o, 0, -0.049, 0, 0.696, 0.016, 0.227, '#fff9db')
      for (let k = -1; k < 2; k++)
        box(o, 0, -0.061, k * 0.074, 0.64, 0.011, 0.046, k === 0 ? '#ffe5d8' : '#fffdea')
      rod(o, [0.34, 0.024, 0], [0.406, 0.146, 0], 0.009, dark)
    }
  }
  // Narrow return and supply trenches sit below the rails at each head.
  box(mechanical, 0, 0.002, 4.74, 9.56, 0.009, 0.32, steel)
  for (let q = 0; q < 95; q++) box(mechanical, -4.7 + 0.1 * q, 0.008, 4.74, 0.044, 0.008, 0.25, dark)
  box(mechanical, 0, 0.003, 5.18, 9.6, 0.006, 0.048, orange)
  box(mechanical, 0, 0.003, 7.69, 9.6, 0.006, 0.048, orange)
  for (let q = 0; q < 5; q++) {
    const x = beds[q],
      w = x + 0.96
    // Four open channels with a necked-down end header and zoned return.
    for (let r = 0; r < 4; r++) {
      let u = x + (r - 1.5) * 0.29
      box(mechanical, u, 0.477, -1.25, 0.28, 0.06, 11.5, steel)
      box(mechanical, u, 0.548, -1.25, 0.235, 0.097, 11.48, white)
      box(mechanical, u, 0.599, -1.25, 0.202, 0.012, 11.45, soil)
      for (let k of [-1, 1]) box(mechanical, u + k * 0.126, 0.521, -1.25, 0.018, 0.066, 11.49, zinc)
      rod(mechanical, [u + 0.1, 0.615, -7], [u + 0.1, 0.615, 4.5], 0.008, deep)
      for (let k = 0; k < 41; k++) {
        let z = -6.91 + (k + (r % 2) * 0.39) * 0.279
        rod(mechanical, [u + 0.1, 0.611, z + 0.022], [u, 0.615, z], 0.0047, ink)
      }
      rod(mechanical, [u + 0.1, 0.62, 4.49], [u + 0.1, 0.346, 4.49], 0.015, blue)
      cyl(mechanical, u, 0.39, 4.437, 0.022, 0.163, steel)
    }
    for (let t = 0; t < 9; t++) {
      const z = 4.35 - t * 1.4
      box(mechanical, x, 0.406, z, 1.18, 0.064, 0.08, steel)
      for (let k of [-0.42, 0.42]) {
        box(mechanical, x + k, 0.196, z, 0.055, 0.392, 0.063, steel)
        box(mechanical, x + k, 0.014, z, 0.113, 0.028, 0.128, dark)
      }
    }
    rod(mechanical, [x - 0.46, 0.347, 4.49], [x + 0.55, 0.347, 4.49], 0.021, blue)
    rod(mechanical, [x - 0.55, 0.265, 4.437], [x + 0.5, 0.265, 4.437], 0.045, zinc)
    rod(mechanical, [x + 0.49, 0.25, 4.437], [x + 0.49, 0.015, 4.437], 0.045, zinc)
    rod(mechanical, [x + 0.55, 0.347, 4.49], [x + 0.55, 0.023, 4.49], 0.021, blue)
    box(mechanical, x + 0.55, 0.2, 4.49, 0.065, 0.09, 0.075, petrol)
    rod(mechanical, [x + 0.49, 0.233, 4.55], [x + 0.61, 0.233, 4.55], 0.014, orange)
    box(mechanical, x, 0.51, 4.54, 0.47, 0.145, 0.046, ink)
    label(mechanical, 'R  /  0' + (q + 1), x, 0.51, 4.565, 0.456, 0.131, ink, white)
    // Double pipe rails and a narrow over-crop liftable heating pipe.
    for (let s of [-0.225, 0.225])
      rod(mechanical, [w + s, 0.102, -7.19], [w + s, 0.102, 4.83], 0.0255, steel)
    rod(mechanical, [w - 0.225, 0.102, -7.19], [w + 0.225, 0.102, -7.19], 0.0255, steel)
    for (let t = 0; t < 12; t++) box(mechanical, w, 0.048, -6.76 + t * 1.024, 0.58, 0.071, 0.068, dark)
    for (let s of [-0.225, 0.225]) {
      rod(mechanical, [w + s, 0.102, 4.83], [w + s, 0.004, 4.92], 0.0255, dark)
      rod(mechanical, [w + s, 0.102, 4.759], [w + s, 0.102, 4.828], 0.027, orange)
    }
    rod(mechanical, [x, 2.08, -7.25], [x, 2.08, 4.38], 0.014, steel)
    for (let z of [-5, -1, 3]) rod(mechanical, [x, 2.08, z], [x, 3.47, z], 0.005, steel)
    plants(x, q)
  }
  // Incoming screened water, blue distribution riser, zonal metering cabinet.
  function intake() {
    const g = group(mechanical, 4.065, 0, 6.7)
    box(g, 0, 0.06, 0, 1.24, 0.12, 1.33, ink)
    for (let x of [-0.514, 0.514]) {
      box(g, x, 0.782, -0.48, 0.04, 1.39, 0.04, steel)
      box(g, x, 0.782, 0.505, 0.04, 1.39, 0.04, steel)
      box(g, x, 1.45, 0, 0.046, 0.04, 1.05, steel)
    }
    for (let z of [-0.49, 0.51]) box(g, 0, 1.45, z, 1.07, 0.046, 0.046, steel)
    for (let x of [-0.31, 0.05]) {
      cyl(g, x, 0.52, -0.13, 0.134, 0.82, steel, 0.134, 20)
      cyl(g, x, 0.915, -0.13, 0.156, 0.062, ink)
      cyl(g, x, 0.22, -0.13, 0.159, 0.08, petrol)
      cyl(g, x, 1.061, -0.13, 0.108, 0.25, petrol)
      for (let k = 0; k < 10; k++)
        box(
          g,
          x + 0.108 * sin((k * tau) / 10),
          1.078,
          -0.13 + 0.108 * cos((k * tau) / 10),
          0.017,
          0.16,
          0.018,
          ink,
        )
      rod(g, [x, 0.324, -0.13], [x, 0.324, 0.391], 0.041, blue)
      cyl(g, x, 0.499, 0.391, 0.019, 0.347, steel)
      box(g, x, 0.56, 0.391, 0.088, 0.062, 0.084, ink)
      rod(g, [x - 0.09, 0.633, 0.391], [x + 0.09, 0.633, 0.391], 0.014, orange)
    }
    rod(g, [-0.48, 0.324, 0.391], [0.4, 0.324, 0.391], 0.049, blue)
    rod(g, [0.4, 0.324, 0.391], [0.4, 0.324, -1.2], 0.049, blue)
    rod(g, [0.4, 0.324, -1.2], [0.4, 0.025, -1.2], 0.049, blue)
    box(g, 0.354, 0.95, 0.277, 0.28, 0.53, 0.263, white)
    box(g, 0.356, 1.019, 0.414, 0.214, 0.137, 0.018, dark)
    box(g, 0.356, 1.02, 0.427, 0.172, 0.094, 0.009, '#7fdad4')
    for (let k = 0; k < 3; k++)
      rod(
        g,
        [0.278 + 0.076 * k, 0.826, 0.412],
        [0.278 + 0.076 * k, 0.826, 0.442],
        0.019,
        [petrol, orange, '#ab3337'][k],
      )
    label(g, 'R · 05    /    DRIP', 0, 1.347, 0.536, 0.779, 0.117, petrol, white)
  }
  intake()
  function trolley(x, z, col) {
    let g = group(root, x, 0, z)
    for (let k of [-0.225, 0.225])
      for (let v of [-0.419, 0.419]) {
        rod(g, [k - 0.033, 0.185, v], [k + 0.033, 0.185, v], 0.068, dark)
        rod(g, [k - 0.039, 0.185, v], [k + 0.039, 0.185, v], 0.033, steel)
      }
    box(g, 0, 0.245, 0, 0.526, 0.102, 1.137, col)
    box(g, 0, 0.301, 0, 0.547, 0.022, 1.15, steel)
    for (let k of [-1, 1]) {
      box(g, 0, 0.251, k * 0.564, 0.518, 0.048, 0.026, orange)
      for (let s of [-0.16, 0.16]) box(g, s, 0.248, k * 0.581, 0.052, 0.027, 0.014, white)
    }
    return g
  }
  const cart = trolley(0.6, 1.7, petrol)
  person(cart, 0, 0.314, -0.097, -1.22, '#244b56')
  for (let x of [-0.233, 0.233]) {
    rod(cart, [x, 0.319, 0.521], [x, 1.263, 0.521], 0.013, steel)
    rod(cart, [x, 1.263, 0.521], [x, 1.263, 0.266], 0.013, steel)
  }
  rod(cart, [-0.235, 1.263, 0.266], [0.235, 1.263, 0.266], 0.021, ink)
  box(cart, 0, 0.781, 0.416, 0.38, 0.163, 0.256, ink)
  box(cart, 0, 0.855, 0.414, 0.393, 0.042, 0.275, zinc)
  bunch(cart, 0, 0.875, 0.407, 0.692, blooms[2], 6, 0)
  // Cutting and trolley reposition phases alternate. Up to 0.39 m/s in motion.
  tick(cart, (t) => {
    const v = (t % 32) / 16,
      p = v < 1 ? v : 2 - v
    cart.position.z = 3.111 - 0.328 * (Math.floor(p * 8) + Math.min(1, ((p * 8) % 1) * 2.37))
  })
  // Experimental vision station on rails, with a planar two-link reach cycle.
  const pilot = trolley(2.52, 3.68, ink)
  box(pilot, 0, 0.473, 0, 0.458, 0.317, 0.762, white)
  box(pilot, 0, 0.595, 0, 0.466, 0.058, 0.771, orange)
  label(pilot, 'PILOT', 0, 0.465, 0.386, 0.346, 0.114, ink, white)
  box(pilot, 0, 0.945, 0, 0.104, 0.662, 0.118, steel)
  for (let j of [-0.155, 0.155]) box(pilot, j, 0.446, 0.398, 0.046, 0.056, 0.025, orange)
  cyl(pilot, 0, 1.254, 0, 0.149, 0.119, dark)
  cyl(pilot, 0, 1.315, 0, 0.138, 0.048, orange)
  const shoulder = group(pilot, 0, 1.369, 0)
  const upper = group(shoulder),
    joint = group(upper, 0.365, 0, 0),
    tool = group(joint, 0.318, 0, 0)
  function arm(o, d) {
    rod(o, [0, 0, -0.073], [0, 0, 0.073], 0.07, steel)
    rod(o, [0, 0, 0.075], [0, 0, 0.083], 0.049, dark)
    rod(o, [0, 0, 0.084], [0, 0, 0.088], 0.028, orange)
    box(o, d / 2, 0, 0, d - 0.08, 0.079, 0.078, white)
    box(o, d / 2, 0.048, -0.022, d - 0.069, 0.018, 0.022, dark)
  }
  arm(upper, 0.365)
  arm(joint, 0.318)
  rod(tool, [0, 0, -0.055], [0, 0, 0.055], 0.044, ink)
  box(tool, 0.061, 0, 0, 0.111, 0.05, 0.064, steel)
  box(tool, 0.061, 0.054, 0, 0.063, 0.05, 0.097, ink)
  for (let z of [-0.025, 0.025]) rod(tool, [0.095, 0.056, z], [0.103, 0.056, z], 0.014, '#85cbc6')
  const fingers = [-1, 1].map((d) => box(tool, 0.138, 0, d * 0.02, 0.087, 0.016, 0.012, orange))
  box(pilot, 0, 1.005, -0.354, 0.048, 1.05, 0.068, dark)
  box(pilot, 0.013, 1.574, -0.353, 0.173, 0.115, 0.165, white)
  box(pilot, 0.1, 1.576, -0.354, 0.018, 0.085, 0.149, ink)
  for (let z of [-0.391, -0.318]) rod(pilot, [0.105, 1.58, z], [0.118, 1.58, z], 0.025, dark)
  tick(pilot, (t) => {
    const a = (t * tau) / 10.8,
      k = (1 - cos(a)) / 2
    shoulder.rotation.y = 0.51 * (1 - k)
    upper.rotation.z = 1.7 - 0.84 * k
    joint.rotation.z = -2.15 + 0.76 * k
    tool.rotation.z = -upper.rotation.z - joint.rotation.z
    fingers.forEach((o, i) => (o.position.z = (2 * i - 1) * (0.011 + 0.016 * Math.min(1, (1 - k) * 7))))
  })
  // Headland intake: harvesting nets delivered to a water-filled buffer.
  const wet = group(root, -2.64, 0, 6.889)
  box(wet, 0, 0.202, 0, 2.58, 0.109, 0.72, ink)
  for (let x of [-1.11, 1.11])
    for (let z of [-0.277, 0.277]) {
      rod(wet, [x - 0.032, 0.073, z], [x + 0.032, 0.073, z], 0.074, dark)
      box(wet, x, 0.349, z, 0.051, 0.478, 0.051, steel)
    }
  box(wet, 0, 0.581, 0, 2.56, 0.323, 0.634, petrol)
  box(wet, 0, 0.739, 0, 2.617, 0.076, 0.688, zinc)
  box(wet, 0, 0.78, 0, 2.54, 0.018, 0.595, '#7197a6')
  for (let j = 0; j < 5; j++) {
    let x = -1.014 + j * 0.507
    cyl(wet, x, 0.835, 0, 0.19, 0.114, deep, 0.23)
    cyl(wet, x, 0.899, 0, 0.241, 0.043, steel)
    cyl(wet, x, 0.924, 0, 0.212, 0.009, dark)
    bunch(wet, x, 0.911, 0, 0.566 + rand() * 0.123, blooms[j], 8, 0)
    box(wet, x, 0.589, 0.332, 0.34, 0.108, 0.026, white)
    label(wet, 'R-0' + (j + 1), x, 0.592, 0.349, 0.293, 0.091, white, petrol)
  }
  person(root, -1.997, 0, 6.056, -0.24, green)
  // A handheld receiving terminal mounted to the rail.
  box(wet, 1.247, 0.964, 0.155, 0.036, 0.668, 0.041, steel)
  box(wet, 1.244, 1.295, 0.172, 0.301, 0.238, 0.057, ink)
  box(wet, 1.244, 1.297, 0.202, 0.259, 0.186, 0.007, '#d3e9df')
  for (let h = 0; h < 3; h++)
    box(wet, 1.225, 1.349 - h * 0.047, 0.209, 0.197 - h * 0.044, 0.019, 0.005, petrol)
  label(root, 'R O S E S     /     B A Y   0 1', 0.816, 0.008, 7.011, 2.93, 0.484, ink, white, true)
  tag(-3.66, 6.96, -6.05, 'Venlo roof')
  tag(3.48, 3.68, -1, 'LED array')
  tag(-4.2, 1.82, -1.8, 'Rose gutters')
  tag(0.6, 2.14, 2.06, 'Pipe-rail harvest')
  tag(2.84, 1.81, 3.77, 'Vision pilot')
  tag(-2.57, 1.69, 6.88, 'Water buffer')
  return { target: [0, 2.17, 1.0], pos: [15.1, 12.15, 18.88], span: 16 }
}
