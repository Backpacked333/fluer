// Five-borough finishing hub. Slab extents x = [-25,25], z = [-17,17].
// A process block model. Equipment internals and animated carriers are illustrative.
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
  const L = c.wetLayout ? 2 : Math.max(1, Math.min(4, Math.round(c.lines || 2)))
  const ink = '#244953',
    teal = '#17847f',
    metal = '#82999f',
    bright = '#cedddc',
    ivory = '#edf1ed',
    dark = '#283f48',
    mint = '#82cec3',
    amber = '#f6b748',
    kraft = '#c49462',
    rubber = '#27363a',
    waste = '#975b43'
  const petals = ['#db4565', '#f69769', '#e9b2d4', '#fff1d2', '#aa84bb', '#f6bd40'],
    pi = Math.PI
  const g = group(root)
  floor(50, 34)
  const zone = (x, z, w, d, col) => box(g, x, 0.008, z, w, 0.013, d, col)
  const tape = (x, z, w, d, col = ivory) => box(g, x, 0.021, z, w, 0.009, d, col)
  const wall = (x, z, w, d, h = 1.05) => {
    box(g, x, h / 2, z, w, h, d, '#e7edeb')
    box(g, x, h + 0.025, z, w + 0.015, 0.05, d + 0.015, metal)
  }
  const sign = (s, x, z, w, b = ink) => label(g, s, x, 0.035, z, w, 0.52, b, ivory, true)
  function post(p, x, z, h = 0.75) {
    cyl(p, x, h / 2, z, 0.065, h, amber)
    cyl(p, x, h * 0.73, z, 0.068, 0.12, dark)
    box(p, x, 0.05, z, 0.21, 0.1, 0.21, metal)
  }
  function pallet(p, x, z, scale = 1) {
    const a = group(p, x, 0, z)
    a.scale.setScalar(scale)
    box(a, 0, 0.09, 0, 1.14, 0.16, 0.86, '#93755c')
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 3; k++) {
        box(a, j * 0.54 - 0.27, 0.33 + 0.335 * k, 0, 0.52, 0.32, 0.8, k === 2 ? '#d4ac7c' : kraft)
      }
    for (const f of [-0.37, 0.37]) box(a, f, 0.685, 0, 0.04, 1.02, 0.815, '#f3ecdb')
    box(a, 0.12, 0.69, 0.408, 0.2, 0.115, 0.01, ivory)
  }
  function desk(p, x, z, w = 2.45, d = 0.88) {
    box(p, x, 0.9, z, w, 0.09, d, bright)
    box(p, x, 0.28, z, w - 0.18, 0.06, d - 0.15, metal)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        box(p, x + a * (w / 2 - 0.1), 0.45, z + b * (d / 2 - 0.085), 0.06, 0.9, 0.06, metal)
  }
  function screen(p, x, y, z, yaw = 0) {
    const k = group(p, x, y, z)
    k.rotation.y = yaw
    cyl(k, 0, 0.22, 0, 0.026, 0.44, metal)
    box(k, 0, 0.49, 0, 0.48, 0.33, 0.075, dark)
    box(k, 0, 0.49, 0.041, 0.425, 0.27, 0.01, '#385a68')
    box(k, -0.097, 0.49, 0.049, 0.17, 0.19, 0.01, mint)
    box(k, 0.087, 0.53, 0.049, 0.13, 0.036, 0.01, ivory)
    box(k, 0.087, 0.456, 0.049, 0.13, 0.034, 0.01, amber)
  }
  function bucket(p, x, y, z, i, full = true) {
    cyl(p, x, y + 0.222, z, 0.16, 0.438, '#365766', 0.231, 12)
    cyl(p, x, y + 0.437, z, 0.241, 0.033, metal, 0.241, 12)
    cyl(p, x, y + 0.455, z, 0.215, 0.013, '#235258', 0.215, 12)
    if (!full) return
    cyl(p, x, y + 0.555, z, 0.086, 0.28, '#45785c', 0.165, 7)
    for (let j = 0; j < 5; j++) {
      const a = j * 2.4,
        h = 0.78 + 0.045 * (j % 3)
      sphere(
        p,
        x + Math.cos(a) * 0.126,
        y + h,
        z + Math.sin(a) * 0.126,
        0.095,
        0.093,
        0.092,
        petals[(i + (j % 2)) % 6],
      )
    }
  }
  function rack(p, x, z, ang = 0, wide = 3.4) {
    const a = group(p, x, 0, z)
    a.rotation.y = ang
    for (const i of [-1, 1])
      for (const j of [-1, 1]) box(a, (i * wide) / 2, 1.38, j * 0.59, 0.087, 2.76, 0.087, ink)
    for (let k = 0; k < 2; k++) {
      for (const j of [-1, 1]) box(a, 0, 0.18 + 1.32 * k, j * 0.58, wide, 0.13, 0.08, amber)
      box(a, 0, 0.24 + 1.32 * k, 0, wide, 0.052, 1.15, metal)
      for (let j = 0; j < 2; j++) {
        const b = group(a, ((j - 0.5) * wide) / 2, 0.27 + 1.32 * k, 0)
        pallet(b, 0, 0, 1.06)
      }
    }
  }
  // Buildings are cut away along the viewing edges. All apertures remain unobstructed.
  wall(0, -16.95, 50, 0.1, 3.1)
  for (let i = -24; i <= 24; i += 3) box(g, i, 1.54, -16.864, 0.055, 3, 0.063, bright)
  for (const [z, d] of [
    [-15.875, 2.25],
    [0.29, 23.42],
    [12.65, 1.3],
    [16.6, 0.8],
  ])
    wall(-24.94, z, 0.12, d, 2.45)
  for (const z of [-13.2, 14.75]) {
    const a = group(g, -24.91, 0, z)
    a.rotation.y = pi / 2
    for (const f of [-1, 1]) box(a, f * 1.47, 1.49, 0, 0.145, 2.98, 0.28, dark)
    box(a, 0, 2.86, 0, 3.03, 0.3, 0.3, metal)
    for (let j = 0; j < 5; j++) box(a, 0, 2.64 - j * 0.11, 0, 2.9, 0.106, 0.1, ivory)
    box(a, 0, 2.135, 0, 2.9, 0.08, 0.15, amber)
  }
  // Recessed receiving & service returns
  zone(-20.25, -12.5, 9.38, 8.92, '#c9d4cf')
  zone(-20.25, -0.5, 9.38, 14.9, '#b8d5d9')
  zone(-20.25, 9.5, 9.38, 4.9, '#d6dfd9')
  zone(-20.25, 14.5, 9.38, 4.87, '#d9c5b6')
  for (const z of [-8, 7]) {
    wall(-22, z, 5.95, 0.13, 1.5)
    wall(-16.1, z, 1.2, 0.13, 1.5)
    glass(g, -22, 2.1, z, 5.94, 1.18, 0.06, 0.22)
  }
  wall(-20.25, 12, 9.45, 0.13, 1.3)
  wall(-15.5, 14.5, 0.12, 4.9, 1.3)
  for (const [a, b] of [
    [-17, -14.6],
    [-11.4, -10.5],
    [-8.7, -4.4],
    [-2.35, 2.2],
    [4.3, 8.4],
    [10.6, 12],
  ]) {
    wall(-15.5, (a + b) / 2, 0.11, b - a, 1.12)
    glass(g, -15.5, 1.69, (a + b) / 2, 0.07, 1.04, b - a, 0.16)
  }
  for (const z of [-14.6, -11.4, -4.38, -2.37, 2.21, 4.29, 8.4, 10.6]) post(g, -15.76, z)
  rack(g, -21.87, -15.92)
  rack(g, -17.85, -15.92)
  for (let i = 0; i < 3; i++) pallet(g, -23 + 1.45 * i, -9.36)
  desk(g, -17.54, -11.36, 2.86)
  screen(g, -16.55, 0.955, -11.68)
  box(g, -17.94, 1.02, -11.33, 1.35, 0.15, 0.59, ivory)
  person(g, -17.64, 0, -10.62, pi, teal)
  sign('01   /   INBOUND', -20.4, -12.68, 4.1)
  // Wet stage with separate varieties in indexed positions, no dry AMRs in cooler.
  for (let j = 0; j < 4; j++) {
    const z = -6.3 + j * 3.21
    box(g, -21, 0.12, z, 5.9, 0.23, 1.45, metal)
    box(g, -21, 0.253, z, 5.9, 0.055, 1.43, bright)
    for (let i = 0; i < 8; i++)
      for (let k = 0; k < 2; k++)
        bucket(g, -23.45 + i * 0.7, 0.28, z + 0.34 * (2 * k - 1), (j * 2 + Math.floor(i / 3)) % 6)
    box(g, -18.02, 0.2, z, 0.09, 0.38, 1.39, ink)
    label(g, 'C0' + (j + 1), -21, 0.17, z + 0.73, 0.66, 0.21, teal, ivory)
  }
  for (let j = 0; j < 3; j++) {
    const z = -5.46 + j * 4.87
    box(g, -24.46, 2.42, z, 0.81, 0.82, 2.56, ivory)
    for (let i of [-1, 1]) {
      const b = group(g, -24.026, 2.44, z + i * 0.632)
      cyl(b, 0, 0, 0, 0.315, 0.076, dark, 0.315, 24).rotation.z = pi / 2
      const r = group(b, 0.047, 0, 0)
      for (let k = 0; k < 3; k++) box(r, 0, 0, 0, 0.045, 0.53, 0.041, metal).rotation.x = (k * pi) / 3
      tick(r, (t) => (r.rotation.x = t * 2.9))
    }
  }
  desk(g, -21.43, 8.44, 5.23, 1.14)
  person(g, -21.32, 0, 9.4, pi, teal)
  for (let j = 0; j < 5; j++) bucket(g, -23.3 + j, 0.958, 8.49, j)
  sign('02   /   PREP', -18.03, 10.13, 3.55)
  box(g, -20.7, 0.61, 13.5, 4.28, 1.21, 1.15, metal)
  for (let j = 0; j < 3; j++) {
    box(g, -22.01 + j * 1.34, 1.212, 13.5, 1.12, 0.045, 0.86, dark)
    rod(g, [-22.01 + j * 1.34, 1.21, 13], [-22.01 + j * 1.34, 1.71, 13], 0.041, bright)
    rod(g, [-22.01 + j * 1.34, 1.71, 13], [-22.01 + j * 1.34, 1.71, 13.42], 0.041, bright)
  }
  for (let j = 0; j < 6; j++)
    bucket(g, -17.75 + (j % 3) * 0.62, 0, 13.34 + Math.floor(j / 3) * 0.66, 0, false)
  sign('RETURNS   /   WASH', -19.62, 15.84, 5.2, waste)
  // North workshop. Low broadcast wall at entrance of the work-cell line.
  zone(-3.5, -14.5, 23.88, 4.88, '#d8d6c8')
  for (const z of [-11.98, 12]) tape(-2, z, 20.93, 0.092, ivory)
  for (let j = 0; j < 4; j++) {
    const x = -12.44 + 5.95 * j
    desk(g, x, -14.04, 3.95, 1.11)
    box(g, x, 0.96, -14, 1.91, 0.026, 0.9, '#a7c4b4')
    cyl(g, x, 1.135, -14, 0.17, 0.36, ivory, 0.21)
    bunch(g, x, 1.32, -14, 0.64, petals[j], 5, j % 3)
    bucket(g, x + 1.57, 0.946, -14.06, (j + 3) % 6)
    box(g, x - 1.49, 1.006, -14, 0.62, 0.1, 0.61, '#e3c6a5')
    person(g, x - 0.47, 0, -13.04, pi, j % 2 ? teal : ink)
    box(g, x, 0.58, -16.34, 4.28, 1.16, 0.74, '#b3bfbb')
    box(g, x, 1.19, -16.34, 4.34, 0.08, 0.77, ivory)
    for (let j = 0; j < 4; j++) {
      box(g, x + (j - 1.5) * 1.06, 0.6, -15.95, 1.035, 1.08, 0.046, bright)
      box(g, x + (j - 1.5) * 1.06, 0.95, -15.92, 0.3, 0.035, 0.05, dark)
    }
    for (let j = 0; j < 5; j++)
      cyl(g, x + (j - 2) * 0.68, 1.41, -16.28, 0.11, 0.36, j % 2 ? ivory : teal, 0.14)
  }
  label(g, 'SPECIAL ORDERS     /     HAND FINISH', -3.65, 2.51, -16.78, 8.2, 0.66, ink, ivory)
  // Repetitive machine cells. Internal geometry references a three-table Twister-style process.
  function machine(z, index) {
    const a = group(g, -10.55, 0, z - 0.65),
      active = index < L
    zone(-2, z, 20.86, c.wetLayout ? 7.83 : 5.83, active ? '#d4dddd' : '#cdd3d0')
    if (!active) {
      for (const side of [-1, 1]) {
        tape(-2, z + side * 1.79, 17.1, 0.066, metal)
        tape(-2 + side * 8.55, z, 0.066, 3.64, metal)
      }
      for (let i = 0; i < 19; i++) box(a, 0.7 + i * 0.87, 0.024, 0, 0.037, 0.01, 3.87, '#b7c4bf', 0.39)
      for (const x of [-10.42, 6.42])
        for (const e of [-1, 1]) {
          post(g, x, z + e * 1.73, 0.5)
          box(g, x, 0.29, z + e * 1.73, 0.4, 0.54, 0.31, metal)
        }
      sign('0' + (index + 1) + '     /     RESERVE     •     17.1 m', -2, z, 5.98, '#607a7b')
      return
    }
    const m = ink
    for (const side of [-1, 1]) tape(-2, z + side * (c.wetLayout ? 3.9 : 2.9), 20.92, 0.044, metal)
    sign('T0' + (index + 1), -11.53, z, 1.57, teal)
    box(a, 8.55, 0.43, 0, 17.1, 0.7, 1.04, m)
    box(a, 8.55, 0.85, 0, 17.1, 0.14, 1.17, bright)
    for (let j = 0; j < 14; j++) {
      box(a, 0.65 + j * 1.22, 0.47, 0, 1.178, 0.53, 1.056, j % 2 ? '#aebfbe' : '#cad5d2')
      box(a, 0.98 + j * 1.22, 0.615, 0.541, 0.18, 0.024, 0.022, metal)
    }
    for (const z of [-0.558, 0.558]) box(a, 8.55, 1.01, z, 17.1, 0.13, 0.069, metal)
    box(a, 5.36, 0.955, 0, 10.71, 0.075, 1.04, '#348fc2')
    box(a, 5.36, 1.024, -0.242, 10.7, 0.066, 0.16, mint)
    // Rotary hand feeders. Operators turn between the stock tables and the guided infeed belt.
    for (let j = 0; j < 3; j++) {
      const x = 1.075 + j * 2.676,
        depth = 2.56
      cyl(a, x, 0.382, depth, 0.258, 0.73, metal, 0.172, 16)
      cyl(a, x, 0.784, depth, 1, 0.113, ink, 1, 40)
      cyl(a, x, 0.825, depth, 1.002, 0.023, amber, 1.002, 40)
      const r = group(a, x, 0.862, depth)
      cyl(r, 0, 0, 0, 0.99, 0.048, ink, 0.99, 36)
      for (let k = 0; k < 12; k++) {
        const d = group(r)
        d.rotation.y = (k * pi) / 6
        box(d, 0.596, 0.115, 0, 0.754, 0.179, 0.038, metal)
        const e = group(d)
        e.rotation.y = pi / 12
        box(e, 0.939, 0.117, 0, 0.031, 0.184, 0.462, metal)
        for (let m = 0; m < 2; m++) {
          const f = group(e, 0.49 + m * 0.251, 0.118, 0.101 * Math.sin(k))
          f.rotation.z = -0.12 + 0.14 * Math.sin(j + k)
          flower(f, 0, 0, 0, 0.504 + 0.053 * Math.cos(k), petals[(j + index + m) % 6], j)
        }
      }
      cyl(r, 0, 0.109, 0, 0.207, 0.193, bright)
      tick(r, (t) => {
        const p = t * 0.0281 + 0.231 * j
        r.rotation.y = ((Math.floor(p) + Math.min(1, (p % 1) * 7.3)) * pi) / 6
      })
      const driver = person(a, x, 0, 1.068, 0, j === 1 ? teal : ink)
      tick(driver, (t) => {
        driver.rotation.y = (0.5 - Math.cos(t * 1.065 - j * 2.094) * 0.5) * pi
      })
      bucket(a, x, 0, -1.487, (index + j) % 6)
      screen(a, x + 0.206, 0.924, -0.49)
    }
    // Individual flowers travel horizontally toward the protected trim and collection modules.
    const conveyor = group(a)
    for (let k = 0; k < 22; k++) {
      const fl = group(conveyor)
      rod(fl, [0, 1.09, -0.42], [0, 1.09, 0.365], 0.014, '#407657')
      sphere(fl, 0, 1.11, 0.38, 0.074, 0.078, 0.102, petals[(index + k) % 6])
      tick(fl, (t) => {
        fl.position.x = 0.29 + ((k * 0.459 + 0.231 * t) % 10.12)
      })
    }
    for (let j = 0; j < 2; j++) {
      const x = j === 0 ? 9.35 : 14.82
      for (const u of [-1, 1])
        for (const v of [-1, 1]) box(a, x + 0.648 * u, 1.515, 0.725 * v, 0.067, 1.31, 0.067, metal)
      for (const v of [-1, 1]) glass(a, x, 1.536, 0.732 * v, 1.24, 1.094, 0.028, 0.26)
      box(a, x, 2.154, 0, 1.429, 0.128, 1.52, ivory)
      box(a, x, 2.083, 0.76, 1.408, 0.117, 0.048, amber)
      cyl(a, x + 0.47, 2.383, 0.32, 0.05, 0.38, dark)
      cyl(a, x + 0.47, 2.595, 0.32, 0.081, 0.155, '#49ce96')
      cyl(a, x, 1.788, 0, 0.324, 0.304, teal)
    }
    beam(a, [9.35, 0.73, -0.56], [9.35, 1.02, -1.75], 0.53, 0.146, metal)
    box(a, 9.35, 0.38, -1.883, 0.76, 0.76, 0.748, waste)
    box(a, 9.35, 0.785, -1.883, 0.79, 0.07, 0.77, '#604941')
    for (let j = 0; j < 5; j++)
      rod(a, [9.1 + j * 0.094, 0.83, -2.09], [9.25 + j * 0.062, 0.836, -1.7], 0.02, '#638768')
    // Central carousel, rim and sectors.
    cyl(a, 12.03, 0.654, 0, 1.35, 1.101, ink, 1.35, 32)
    cyl(a, 12.03, 1.183, 0, 1.42, 0.117, bright, 1.42, 32)
    const ring = group(a, 12.03, 1.25, 0)
    cyl(ring, 0, 0.055, 0, 1.25, 0.11, metal, 1.25, 32)
    for (let i = 0; i < 8; i++) {
      const f = group(ring)
      f.rotation.y = (i * pi) / 4
      box(f, 0.88, 0.179, 0, 0.64, 0.15, 0.252, teal)
      box(f, 0.973, 0.311, 0, 0.106, 0.222, 0.397, ivory)
      rod(f, [0.856, 0.342, 0], [0.303, 0.628, 0.025], 0.024, '#436b47')
      sphere(f, 0.312, 0.644, 0, 0.123, 0.122, 0.115, petals[(i + index) % 6])
    }
    cyl(ring, 0, 0.35, 0, 0.213, 0.414, amber)
    tick(ring, (t) => (ring.rotation.y = -(t * 0.734 + index * 0.21)))
    for (let i = -1; i <= 1; i++)
      for (let s of [-1, 1]) box(a, 12.03 + 1.25 * i, 1.35, s * 1.398, 0.055, 1.37, 0.055, metal)
    for (const s of [-1, 1]) {
      glass(a, 12.03, 1.471, s * 1.39, 2.53, 1.09, 0.033, 0.237)
      box(a, 12.03, 2.04, s * 1.39, 2.55, 0.082, 0.082, amber)
    }
    box(a, 15.246, 1.003, 0, 3.706, 0.127, 1.01, rubber)
    for (let k = 0; k < 8; k++) box(a, 13.76 + k * 0.44, 1.102, -0.353, 0.18, 0.16, 0.15, mint)
    const out = group(a, 0, 1.185, -0.41)
    const flowers = group(out)
    flowers.rotation.x = pi / 2
    bunch(flowers, 0, 0, 0, 0.81, petals[(index + 2) % 6], 5, index % 3)
    cyl(flowers, 0, 0.361, 0, 0.091, 0.073, ivory)
    tick(out, (t) => (out.position.x = 13.65 + ((t * 0.183 + index * 0.6) % 3.25)))
    screen(a, 15.92, 1.06, 0.499)
    person(a, 16.41, 0, 1.39, pi, teal)
    person(a, 18.03, 0, 0.675, 0, ink)
    desk(a, 18.02, 1.54, 1.31, 0.819)
    box(a, 18.02, 1.035, 1.54, 1.11, 0.167, 0.67, kraft)
  }
  if (!c.wetLayout) {
    for (let i = 0; i < 4; i++) machine(-9 + 6 * i, i)
  } else {
    machine(-8, 0)
    machine(0, 1)
    zone(-2, 8, 20.92, 7.94, '#b7d6de')
    for (let z of [4, 12]) {
      wall(-2, z, 20.9, 0.09, 0.67)
      glass(g, -2, 1.06, z, 20.9, 0.7, 0.06, 0.18)
    }
    for (let [z, d] of [
      [4.35, 0.7],
      [7.625, 1.85],
      [11.275, 1.45],
    ])
      wall(8.46, z, 0.08, d, 1.08)
    wall(-12.46, 8, 0.08, 7.99, 1.2)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 15; i++) {
        let a = group(g, -9 + i, 0, 4.8 + 3.2 * j)
        for (let x of [-0.253, 0.253])
          for (let z of [-0.648, 0.648]) {
            box(a, x, 0.98, z, 0.027, 1.83, 0.027, ink)
            cyl(a, x, 0.088, z, 0.077, 0.048, rubber, 0.077, 6).rotation.z = pi / 2
          }
        for (let y of [0.18, 1.02]) {
          box(a, 0, y, 0, 0.565, 0.058, 1.35, metal)
          if (i > 12 && j === 1) continue
          for (let x of [-0.133, 0.133])
            for (let k = 0; k < 4; k++) {
              let z = -0.485 + 0.325 * k
              cyl(a, x, y + 0.15, z, 0.084, 0.215, teal, 0.118, 6)
              cyl(a, x, y + 0.356, z, 0.04, 0.215, '#557f4d', 0.114, 6)
              cyl(a, x, y + 0.481, z, 0.113, 0.095, petals[(i + k + j) % 6], 0.071, 7)
            }
        }
        box(a, 0, 1.872, 0.65, 0.558, 0.07, 0.04, j === 1 ? amber : teal)
      }
    sign('WET   /   45 CARTS', -1.97, 6.4, 5.4, ink)
    sign('120 MIN     /     720 POSITIONS', -2, 9.6, 7.81, teal)
    person(g, 7.1, 0, 9.54, pi * 0.5, teal)
    person(g, -10.98, 0, 6.4, pi * 0.5, ink)
  }
  // Packing cells, two finish stations per active line plus common spike capacity.
  zone(14.5, 0, 5.86, 23.86, '#c1d5cc')
  for (let j = 0; j < 8; j++) {
    const z = -10.5 + j * 3
    tape(14.5, z - 1.46, 5.88, 0.044)
    desk(g, 14.4, z - 0.349, 4.06, 1.065)
    box(g, 14.15, 0.966, z - 0.35, 1.93, 0.035, 0.924, teal)
    cyl(g, 12.748, 1.164, z - 0.35, 0.187, 0.94, kraft, 0.187, 20).rotation.x = pi / 2
    screen(g, 15.775, 0.956, z - 0.623)
    box(g, 16.69, 0.431, z - 0.319, 0.589, 0.84, 0.99, ink)
    box(g, 16.69, 0.906, z - 0.319, 0.629, 0.114, 1.027, ivory)
    box(g, 16.69, 1.089, z - 0.319, 0.497, 0.27, 0.719, dark)
    box(g, 16.69, 1.111, z + 0.064, 0.389, 0.107, 0.075, ivory)
    const f = group(g, 13.44, 1.104, z - 0.285)
    f.rotation.z = -pi / 2
    cyl(f, 0, 0.359, 0, 0.046, 0.68, j % 2 ? ivory : kraft, 0.23)
    bunch(f, 0, 0.415, 0, 0.461, petals[(2 * j + 1) % 6], 4, j % 3)
    if (j < 2 * L || j === 7) person(g, 14.46, 0, z + 0.635, pi, j % 2 ? ink : teal)
    sign('P0' + (j + 1), 12.234, z + 0.713, 1.17, '#527c76')
  }
  // North-east finished inventory cold stage.
  zone(18.25, -14.5, 13.38, 4.84, '#b9d5db')
  wall(11.5, -14.5, 0.11, 4.99, 1.36)
  glass(g, 11.5, 1.975, -14.5, 0.06, 1.18, 4.9)
  for (const [x, w] of [
    [14.62, 6.22],
    [22.8, 4.32],
  ]) {
    wall(x, -12, w, 0.12, 1.025)
    glass(g, x, 1.697, -12, w, 1.24, 0.065)
  }
  label(g, 'STAGED   /   CHILLED', 18.44, 2.52, -16.78, 5.4, 0.631, ink, ivory)
  function tote(p, x, y, z, q = 0) {
    box(p, x, y + 0.278, z, 0.612, 0.548, 0.478, q % 2 ? kraft : '#e1c598')
    box(p, x, y + 0.543, z, 0.62, 0.039, 0.488, '#e7cb9e')
    box(p, x, y + 0.29, z + 0.244, 0.19, 0.111, 0.011, ivory)
    box(p, x, y + 0.568, z, 0.235, 0.012, 0.146, ivory)
  }
  function dolly(x, z, k) {
    const a = group(g, x, 0, z)
    for (const f of [-1, 1])
      for (const i of [-1, 1])
        cyl(a, 0.57 * f, 0.116, 0.31 * i, 0.086, 0.06, rubber, 0.086, 8).rotation.x = pi / 2
    for (const j of [-1, 1]) box(a, 0.68 * j, 1.015, 0, 0.051, 1.702, 0.07, metal)
    for (const j of [0, 1]) {
      box(a, 0, 0.218 + 0.824 * j, 0, 1.393, 0.077, 0.828, metal)
      for (let r = 0; r < 2; r++) tote(a, (r - 0.5) * 0.683, 0.256 + 0.824 * j, 0, k + r + j)
    }
  }
  for (let i = 0; i < 6; i++) dolly(12.94 + 2.088 * i, -15.761, i)
  // East roller doors and route slots, modeled from inside.
  for (let j = 0; j < 4; j++) {
    const z = -9 + 6 * j
    zone(22.75, z, 4.4, 5.87, j % 2 ? '#cbbfae' : '#d4cabb')
    for (const b of [-1, 1]) {
      wall(24.92, z + 2.312 * b, 0.138, 1.343, 1.14)
      box(g, 24.86, 1.435, z + 1.576 * b, 0.22, 2.871, 0.243, dark)
      post(g, 24.21, z + 1.78 * b)
    }
    box(g, 24.86, 2.923, z, 0.29, 0.302, 3.44, metal)
    for (let i = 0; i < 4; i++) box(g, 24.86, 2.75 - 0.122 * i, z, 0.12, 0.118, 3.015, bright)
    box(g, 24.86, 2.28, z, 0.136, 0.076, 3.015, amber)
    box(g, 24.25, 0.053, z, 1.35, 0.074, 2.559, metal)
    sign(
      'D0' + (j + 1) + '  /  ' + ['NORTH', 'MIDTOWN', 'SOUTH', 'EAST'][j],
      22.12,
      z + 1.996,
      2.75,
      j % 2 ? ink : teal,
    )
    dolly(21.621, z - 1.265, j)
    if (j !== 1) dolly(22.723, z + 0.469, j)
  }
  wall(24.925, -14.53, 0.12, 4.87, 2)
  wall(24.925, 14.5, 0.12, 4.9, 1.168)
  // Dry stores, staff lockers, chargers and one cross-aisle.
  zone(4.74, 13.54, 40.38, 2.91, '#b2c2c1')
  rack(g, -12.65, 16.205)
  rack(g, -8.79, 16.205)
  for (let j = 0; j < 6; j++) {
    const x = -6.13 + j * 0.763
    box(g, x, 0.906, 16.146, 0.733, 1.806, 0.697, j % 2 ? bright : metal)
    box(g, x + 0.22, 0.969, 15.777, 0.063, 0.215, 0.04, dark)
    for (let i = 0; i < 3; i++) box(g, x, 1.661 - 0.059 * i, 15.785, 0.422, 0.022, 0.022, ink)
  }
  for (let i = 0; i < 3; i++) {
    const x = 0.264 + i * 1.7
    box(g, x, 0.591, 16.387, 1.19, 1.177, 0.475, ink)
    box(g, x, 0.824, 16.133, 0.817, 0.221, 0.049, mint)
    box(g, x, 0.139, 15.715, 1.199, 0.242, 0.856, metal)
  }
  sign('SUPPLIES', -10.478, 13.966, 3.66)
  sign('SERVICE', 2.04, 14.393, 3.09)
  for (let i = 0; i < 3; i++) rack(g, 13.478 + 4.21 * i, 16.181)
  // Keep each AMR in a distinct dry corridor, outside cold storage and wet prep.
  for (const x of [-14, 10, 19]) {
    zone(x, 0, 2.909, 23.94, '#b2c2c1')
    for (const side of [-1, 1]) tape(x + side * 1.44, 0.16, 0.079, 24.21, ivory)
    for (let j = 0; j < 15; j++) tape(x, -11.279 + j * 1.587, 0.055, 0.575, ivory)
    for (const side of [-1, 1]) {
      const k = group(g, x, 0.036, 10.65 * side)
      for (const b of [-1, 1]) box(k, b * 0.195, 0, 0, 0.542, 0.015, 0.088, ivory, b * side * 0.718)
    }
  }
  for (let f of [-1, 1]) tape(4.75, 13.5 + f * 1.441, 40.4, 0.059)
  function shuttle(x, z, phase, horizontal = false, load = 0) {
    const a = group(g, x, 0.039, z)
    a.rotation.y = horizontal ? pi / 2 : 0
    box(a, 0, 0.163, 0, 0.58, 0.255, 0.8, '#475962')
    box(a, 0, 0.285, 0, 0.579, 0.031, 0.793, metal)
    box(a, 0, 0.23, 0, 0.592, 0.029, 0.814, mint)
    for (let i of [-1, 1]) box(a, i * 0.179, 0.166, 0.4, 0.137, 0.051, 0.02, dark)
    if (load === 0) {
      box(a, 0, 0.516, 0, 0.516, 0.43, 0.73, kraft)
      box(a, 0, 0.748, 0, 0.541, 0.061, 0.731, '#deb787')
      box(a, 0.029, 0.787, 0.167, 0.268, 0.03, 0.189, ivory)
    } else if (load === 1) {
      box(a, 0, 0.621, 0, 0.544, 0.625, 0.747, metal)
      box(a, 0, 0.958, 0, 0.551, 0.061, 0.759, ink)
      box(a, 0, 1.103, 0, 0.524, 0.23, 0.739, '#aacfc9')
    } else {
      const b = group(a, 0, 0.303, 0)
      b.rotation.y = pi / 2
      tote(b, 0, 0, 0, 1)
    }
    tick(a, (t) => {
      const u = (phase + t * 0.8) % 44
      const p = Math.min(20, Math.min(u, 44 - u) - 1)
      const v = Math.max(0, p) - 10
      if (horizontal) a.position.x = x + v
      else a.position.z = z + v
    })
  }
  shuttle(-14, 0, 3, false, 0)
  shuttle(10, 0, 15, false, 1)
  shuttle(19, 0, 35, false, 2)
  shuttle(10, 13.45, 24, true, 0)
  tag(-19.31, 2.8, -2.9, 'Receiving + wet hold')
  tag(-2.47, 2.951, -8.95, 'Twister line')
  tag(
    -3.411,
    1.98,
    c.wetLayout ? 8 : 8.999,
    c.wetLayout ? 'Hydration room' : L === 4 ? 'Surge lines' : 'Expansion bays',
  )
  tag(-8.6, 2.971, -14.01, 'Specialty workshop')
  tag(14.25, 2.54, -3.88, 'Pack + verify')
  tag(22.225, 2.806, 6.882, 'Route dispatch')
  return { target: [0, 0.6, 0], pos: [27, 53, 56], span: 50 }
}
