// Illustrative indoor option. Crops stay in their independently serviced trays.
export function build(c) {
  const { T, root, group, box, cyl, rod, beam, person, label, glass, tick, floor, tag } = c
  const pi = Math.PI,
    tau = 2 * pi,
    C = (h) => new T.Color(h),
    sin = Math.sin,
    cos = Math.cos
  const dk = '#173640',
    aqua = '#216d73',
    muted = '#739098',
    steel = '#b2c3ca',
    fog = '#e4e9ec',
    ink = '#203d52',
    cream = '#fffbe8',
    blue = '#408fb0',
    coral = '#e98662',
    gold = '#f9b43f',
    lav = '#bd9be8',
    green = '#4bc7a6'
  let seed = 86231
  const R = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const rig = group(root),
    deck = group(root),
    shade = ['#faa9d6', '#b587ff', '#f877bd', '#bc9cff', '#fff2f3', '#ea79b6']
  floor(11, 5.05)
  // The open face exposes nine crop lots. Each 10 by 16 grid receives a
  // different maturity profile. A single indexed mesh carries the entire crop.
  const P = [],
    I = [],
    K = []
  function v(x, y, z, h, l = 1) {
    P.push(x, y, z)
    K.push(h.r * l, h.g * l, h.b * l)
    return P.length / 3 - 1
  }
  function quad(a, b, c, d) {
    I.push(a, b, c, c, d, a)
  }
  const gr = ['#5e9859', '#588c50', '#86b658', '#3d7f51', '#6d9e61', '#538542', '#7eae78'].map(C),
    petals = shade.map(C)
  const pollen = C('#ffc367'),
    purple = C('#673f82')
  function plant(x, y, z, stage, idx) {
    const h = [0.082, 0.3, 0.59, 0.785, 0.838][stage] * (0.84 + 0.31 * R()),
      dx = 0.06 * (R() - 0.5),
      dz = 0.062 * (R() - 0.5),
      X = x + dx,
      Z = z + dz,
      Y = y + h
    const stem = gr[Math.floor(R() * 6)]
    let i = v(x - 0.0037, y, z, stem, 0.6)
    v(x + 0.0037, y, z, stem, 0.6)
    v(X + 0.0029, Y, Z, stem, 1.18)
    v(X - 0.0029, Y, Z, stem, 1.14)
    quad(i, i + 1, i + 2, i + 3)
    i = v(x, y, z - 0.0034, stem)
    v(x, y, z + 0.0034, stem)
    v(X, Y, Z + 0.0028, stem)
    v(X, Y, Z - 0.0028, stem)
    quad(i, i + 1, i + 2, i + 3)
    const leaves = stage === 0 ? 4 : stage === 1 ? 6 : 8
    let ang = R() * tau
    for (let j = 0; j < leaves; j++) {
      const f = 0.05 + (Math.floor(j / 2) * 1.54) / leaves,
        ph = ang + Math.floor(j / 2) * 1.31 + (j % 2) * pi
      const r = (stage === 0 ? 0.052 : 0.086) * (0.72 + 0.56 * R()) * (1 - 0.42 * f),
        u = r * cos(ph),
        w = r * sin(ph)
      const m = x + dx * f,
        n = y + h * f,
        b = z + dz * f,
        k = gr[Math.floor(R() * gr.length)]
      let a = v(m, n, b, k, 0.54)
      v(m + u * 0.46 - w * 0.31, n + r * 0.42, b + w * 0.46 + u * 0.31, k, 1.1)
      v(m + u * 0.63, n + r * 0.32, b + w * 0.63, k, 0.77)
      v(m + u * 0.46 + w * 0.31, n + r * 0.38, b + w * 0.46 - u * 0.31, k, 0.99)
      v(m + u, n + r * (0.4 + R() * 0.52), b + w, k, 1.2)
      I.push(a, a + 1, a + 2, a, a + 2, a + 3, a + 1, a + 4, a + 2, a + 2, a + 4, a + 3)
    }
    if (stage < 2) return
    const open = stage === 4 || (stage === 3 && R() < 0.52)
    const b = petals[idx],
      s = (open ? 0.056 : 0.018) * (0.75 + R() * 0.46)
    let n = open ? 7 : 4
    const A = R() * tau,
      leanX = (R() - 0.5) * 0.061,
      leanZ = (R() - 0.35) * 0.056
    let f = v(X, Y, Z, open ? purple : stem, 0.82)
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n + A,
        rad = s * 0.54,
        dy = open ? 0.029 : 0.021
      v(X + rad * cos(a) + leanX * 0.5, Y + dy, Z + rad * sin(a) + leanZ * 0.5, open ? b : stem, 0.87)
    }
    for (let j = 0; j < n; j++) {
      const a = ((j + 0.5) * tau) / n + A
      let cur = f + 1 + j,
        next = f + 1 + ((j + 1) % n)
      I.push(f, cur, next)
      if (open) {
        const y1 = Y + 0.053 + 0.017 * R()
        let e = v(X + s * cos(a - 0.57) + leanX, y1 - 0.014, Z + s * sin(a - 0.57) + leanZ, b, 1.12)
        v(X + s * cos(a) + leanX, y1, Z + s * sin(a) + leanZ, b, 1.49)
        v(X + s * cos(a + 0.57) + leanX, y1 - 0.018, Z + s * sin(a + 0.57) + leanZ, b, 1.28)
        I.push(cur, e, e + 1, cur, e + 1, next, next, e + 1, e + 2)
      } else {
        let e = v(X + leanX, Y + 0.052, Z + leanZ, stage === 2 ? gr[2] : b, 1.14)
        I.push(cur, next, e)
      }
    }
    if (open) {
      const px = X + 0.047 * cos(A),
        pz = Z + 0.047 * sin(A),
        py = Y - 0.074
      let t = v(X, Y - 0.24, Z, stem)
      v(X + 0.004, Y - 0.24, Z, stem)
      v(px + 0.004, py, pz, stem)
      v(px, py, pz, stem)
      quad(t, t + 1, t + 2, t + 3)
      for (let j = 0; j < 5; j++)
        v(px + 0.016 * cos((j * tau) / 5), py + 0.037, pz + 0.016 * sin((j * tau) / 5), b, 1.16)
      v(px + 0.006, py + 0.061, pz + 0.006, b, 1.1)
      for (let j = 0; j < 5; j++) {
        let a = t + 4 + j,
          k = t + 4 + ((j + 1) % 5)
        I.push(t + 3, a, k, k, a, t + 9)
      }
      const a = v(X + leanX * 0.5, Y + 0.034, Z + leanZ * 0.5, pollen)
      for (let l = 0; l < n; l++) I.push(a, f + 1 + l, f + 1 + ((l + 1) % n))
    }
  }
  const stages = [
      [0, 2, 4],
      [2, 4, 1],
      [4, 1, 3],
    ],
    xlist = [-2.48, 0, 2.48]
  // Posts, rear X ties and anchor plates
  for (let x of [-3.72, -1.24, 1.24, 3.72])
    for (let z of [-1.33, -0.17]) {
      box(rig, x, 2.736, z, 0.088, 5.47, 0.094, ink)
      box(rig, x, 0.038, z, 0.24, 0.076, 0.206, muted)
      box(rig, x, 0.244, z, 0.114, 0.29, 0.126, gold)
      box(rig, x, 5.49, z, 0.114, 0.057, 0.124, steel)
      box(rig, x, 2.885, z + 0.05, 0.025, 5.015, 0.012, muted)
      for (let y = 0.46; y < 5.28; y += 0.205) box(rig, x, y, z + 0.058, 0.014, 0.056, 0.006, dk)
    }
  for (let i = 0; i < 4; i++) {
    const y = 0.252 + 1.65 * i
    for (let z of [-1.34, -0.16]) {
      box(rig, 0, y, z, 7.56, 0.127, 0.093, ink)
      box(rig, 0, y + 0.064, z, 7.56, 0.019, 0.109, steel)
    }
    for (let x of [-3.72, -1.24, 1.24, 3.72]) box(rig, x, y, -0.75, 0.082, 0.121, 1.28, steel)
    if (i === 3) break
    for (let j = 0; j < 3; j++) {
      const x = xlist[j],
        stage = stages[i][j],
        u = y + 0.165
      const tray = group(rig, x, u, -0.75)
      for (let sign of [-1, 1])
        beam(tray, [sign * 1.19, -0.1, -0.622], [-sign * 1.19, 1.39, -0.622], 0.022, 0.019, muted)
      box(tray, 0, -0.08, 0, 2.4, 0.144, 1.04, fog)
      box(tray, 0, -0.014, 0, 2.38, 0.03, 0.983, '#624938')
      box(tray, 0, -0.019, 0.528, 2.404, 0.048, 0.035, steel)
      for (let l = 0; l < 5; l++) {
        let z = -0.4 + l * 0.2
        rod(tray, [-1.19, 0.013, z], [1.19, 0.013, z], 0.007, dk)
        rod(tray, [1.19, 0.013, z], [1.19, 0.013, z + 0.016], 0.013, blue)
        const lamp = group(tray, 0, 1.317, z)
        box(lamp, 0, 0, 0, 2.321, 0.06, 0.067, steel)
        box(lamp, 0, -0.017, 0.033, 2.302, 0.033, 0.015, cream)
        box(lamp, 0, -0.035, 0, 2.29, 0.015, 0.064, '#fffef7')
        for (let d of [-1, 1]) {
          box(lamp, d * 1.169, 0, 0, 0.042, 0.067, 0.071, dk)
          box(lamp, d * 0.897, 0.077, 0, 0.026, 0.117, 0.034, muted)
        }
      }
      for (let d of [-0.895, 0.895]) box(tray, d, 1.411, 0, 0.042, 0.046, 1.17, steel)
      for (let ix = 0; ix < 16; ix++)
        for (let iz = 0; iz < 10; iz++)
          plant(
            x - 1.125 + 0.15 * ix,
            u,
            -1.2 + 0.1 * iz,
            stage,
            stage > 2 ? (i * 2 + j + Math.floor(R() * 2)) % 6 : 2,
          )
      const ny = [0.058, 0.184, 0.419, 0.537, 0.602][stage]
      for (let sign of [-1, 1]) {
        box(tray, 0, ny, sign * 0.5, 2.4, 0.013, 0.013, steel)
        for (let d of [-1, 1]) {
          box(tray, d * 1.19, 0.473, sign * 0.5, 0.016, 0.946, 0.016, steel)
          box(tray, d * 1.19, ny, sign * 0.5, 0.039, 0.045, 0.036, gold)
        }
      }
      for (let ix = 0; ix < 17; ix++) box(tray, -1.2 + 0.15 * ix, ny, 0, 0.003, 0.003, 1, '#c8ddd6')
      for (let iz = 1; iz < 10; iz++) box(tray, 0, ny, -0.5 + 0.1 * iz, 2.4, 0.003, 0.003, '#c8ddd6')
      const ctag = [green, green, lav, lav, coral][stage]
      box(tray, -0.817, -0.109, 0.647, 0.67, 0.148, 0.04, dk)
      box(tray, -1.131, -0.109, 0.672, 0.035, 0.14, 0.007, ctag)
      label(
        tray,
        ['PLUGS', 'LEAF', 'BUD', 'OPEN', 'CUT'][stage] + '   /  ' + (i + 1) + (j + 1),
        -0.81,
        -0.109,
        0.671,
        0.56,
        0.117,
        ink,
        cream,
      )
      box(tray, 0.891, -0.11, 0.643, 0.29, 0.142, 0.023, dk)
      label(tray, 'Q–0' + (3 * i + j + 1), 0.89, -0.109, 0.661, 0.276, 0.122, fog, dk)
      for (let d = 0; d < 3; d++)
        box(tray, 0.568 + d * 0.046, -0.11, 0.644, 0.023, 0.07, 0.018, [green, green, ctag][d])
      box(tray, 1.157, 0.422, 0.546, 0.061, 0.14, 0.043, fog)
      box(tray, 1.157, 0.456, 0.576, 0.036, 0.029, 0.022, green)
    }
  }
  let geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(K, 3))
  geo.setIndex(I)
  geo.computeVertexNormals()
  const beds = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.81, side: T.DoubleSide }),
  )
  beds.name = 'Nine staggered lots'
  root.add(beds)
  // Distribution ducts and perforated outlet faces
  box(rig, 0.125, 5.685, -1.72, 8.65, 0.403, 0.456, steel)
  for (let h = -3.9; h < 4.39; h += 0.66) box(rig, h, 5.685, -1.72, 0.033, 0.45, 0.5, muted)
  box(rig, 4.398, 3.503, -1.72, 0.477, 4.767, 0.456, steel)
  for (let y = 1.565; y < 5.5; y += 1.65) {
    box(rig, 0, y, -1.723, 8.593, 0.253, 0.285, steel)
    glass(rig, 0, y - 0.37, -1.919, 7.48, 1.45, 0.014, 0.19, '#b4cad6')
    box(rig, -4.111, y, -1.723, 0.091, 0.289, 0.296, muted)
    for (let x of xlist) {
      box(rig, x, y, -1.566, 1.955, 0.165, 0.052, dk)
      for (let j = -2; j <= 2; j++) box(rig, x, y + 0.032 * j, -1.528, 1.963, 0.017, 0.023, fog)
    }
    box(rig, 4.398, y, -1.72, 0.54, 0.069, 0.505, muted)
  }
  // Heat rejection/return service cabinet
  const ac = group(deck, 4.534, 0, -1.16)
  box(ac, 0, 1.02, 0, 1.155, 2.04, 1.73, fog)
  box(ac, 0, 0.125, 0, 1.21, 0.232, 1.759, ink)
  box(ac, 0, 1.943, 0, 1.167, 0.144, 1.752, muted)
  box(ac, 0, 0.715, 0.883, 0.925, 0.775, 0.052, dk)
  for (let j = 0; j < 12; j++) box(ac, 0, 0.374 + 0.061 * j, 0.921, 0.881, 0.026, 0.055, steel)
  const fan = group(ac, 0, 1.517, 0.91)
  rod(fan, [0, 0, -0.057], [0, 0, 0.013], 0.354, ink)
  const rot = group(fan)
  for (let i = 0; i < 6; i++) {
    let a = (i * pi) / 3
    const blade = box(rot, 0.17 * cos(a), 0.17 * sin(a), 0.041, 0.244, 0.103, 0.028, steel)
    blade.rotation.z = a + 0.32
  }
  rod(fan, [0, 0, 0.039], [0, 0, 0.069], 0.093, dk)
  for (let i = -3; i <= 3; i++) {
    let x = i * 0.078,
      y = Math.sqrt(0.103 - x * x)
    rod(fan, [x, -y, 0.083], [x, y, 0.083], 0.007, steel)
  }
  tick(rot, (t) => {
    rot.rotation.z = t * 3.1
  })
  // Independent supply, drain, service isolation and return sump
  for (let j = 0; j < 2; j++) {
    let x = 3.805 + 0.167 * j,
      z = 0.092,
      ymax = 3.809 + 0.124 * j
    cyl(rig, x, ymax / 2, z, 0.038 + 0.014 * j, ymax, j ? muted : blue)
    for (let i = 0; i < 3; i++) {
      let y = 0.326 + 0.088 * (1 - j) + i * 1.65
      rod(rig, [x, y, z], [x, y, -0.68], j ? 0.039 : 0.024, j ? muted : blue)
      rod(rig, [x, y, -0.68], [3.615, y, -0.68], j ? 0.039 : 0.024, j ? muted : blue)
      cyl(rig, x, y + 0.04, z, 0.061, 0.045, ink)
      cyl(rig, x, y - 0.071, z, 0.062, 0.046, fog)
      if (j === 0) {
        box(rig, x, y + 0.037, z + 0.077, 0.101, 0.061, 0.111, dk)
        box(rig, x, y + 0.037, z + 0.142, 0.173, 0.023, 0.036, gold)
      }
    }
  }
  box(deck, 4.081, 0.171, 0.369, 0.881, 0.33, 0.772, aqua)
  box(deck, 4.081, 0.347, 0.417, 0.935, 0.044, 0.652, steel)
  box(deck, 4.078, 0.203, 0.762, 0.321, 0.131, 0.022, ink)
  label(deck, 'RETURN', 4.078, 0.203, 0.779, 0.296, 0.112, ink, fog)
  // Access tower on the service face. Lift cannot reach behind the tray.
  const lift = group(deck, -2.55, 0, 0.656)
  box(lift, 0, 0.18, 0, 1.44, 0.233, 1.15, ink)
  for (let x of [-0.55, 0.55])
    for (let z of [-0.465, 0.465]) {
      rod(lift, [x - 0.061, 0.118, z], [x + 0.061, 0.118, z], 0.108, dk)
      rod(lift, [x - 0.066, 0.118, z], [x + 0.066, 0.118, z], 0.06, steel)
    }
  for (let x of [-0.612, 0.612]) {
    box(lift, x, 1.825, 0.188, 0.098, 3.3, 0.14, ink)
    box(lift, x, 1.825, 0.27, 0.038, 3.28, 0.041, steel)
    box(lift, x, 3.474, 0.188, 0.114, 0.103, 0.17, gold)
  }
  const basket = group(lift)
  box(basket, 0, 0, 0, 1.146, 0.105, 0.991, gold)
  box(basket, 0, 0.059, 0, 1.136, 0.024, 0.961, muted)
  for (let x of [-0.538, 0.538])
    for (let z of [-0.458, 0.458]) {
      box(basket, x, 0.602, z, 0.036, 1.123, 0.036, gold)
      if (z > 0.1) box(basket, x, 0.267, z, 0.034, 0.234, 0.041, dk)
    }
  for (let y of [0.177, 0.611, 1.16]) {
    for (let x of [-0.538, 0.538]) box(basket, x, y, 0, 0.036, y < 0.18 ? 0.161 : 0.037, 0.933, gold)
    for (let z of [-0.458, 0.458]) box(basket, 0, y, z, 1.114, y < 0.18 ? 0.161 : 0.037, 0.036, gold)
  }
  box(basket, 0.36, 1.2, -0.38, 0.258, 0.115, 0.217, ink)
  box(basket, 0.36, 1.26, -0.373, 0.151, 0.017, 0.117, green)
  person(basket, 0, 0.078, -0.039, pi - 0.21, '#2c5060')
  tick(basket, (t) => {
    basket.position.y = 0.431 + 1.251 * (1 - cos(0.293 * t + 0.56))
  })
  // Headland and trench gratings
  box(deck, 0, 0.003, 1.648, 10.38, 0.006, 0.041, gold)
  box(deck, 0, 0.003, 2.35, 10.38, 0.006, 0.041, gold)
  for (let i = 0; i < 18; i++) box(deck, -4.9 + i * 0.57, 0.004, 1.982, 0.298, 0.006, 0.034, cream)
  for (let x of [-4.111, 3.992]) {
    box(deck, x, 0.007, 1.038, 0.32, 0.012, 1.482, steel)
    for (let i = 0; i < 22; i++) box(deck, x, 0.015, 0.365 + i * 0.063, 0.243, 0.008, 0.027, dk)
  }
  label(deck, 'Q U E E N S    /    L I S I A N T H U S', 0.143, 0.024, 1.981, 2.64, 0.397, ink, fog, true)
  tag(-3.5, 5.31, -0.22, 'Three-tier rack')
  tag(2.48, 5.006, -0.35, 'Dimmable bars')
  tag(0.616, 2.704, -0.15, 'Lift net')
  tag(3.95, 0.936, 0.168, 'Drain riser')
  tag(4.38, 4.37, -1.65, 'Air loop')
  tag(-2.54, 1.63, 1.13, 'Access lift')
  return { target: [0, 2.51, 0], pos: [6.6, 5.69, 14.07], span: 11 }
}
