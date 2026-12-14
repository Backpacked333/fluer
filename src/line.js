// One 17.10 m three-table spiral assembly lane. World units m. Indexed motion
// illustrates material flow, not OEM servo geometry or certified clearances.
// Split the selected recipe across the 3 loaders and 9 pockets.
// Prioritize the dominant species, use spare feeder capacity for filler and
// spread overflow only after every station has taken its primary stems.
function allocate(recipe) {
  const n = recipe.reduce((a, b) => a + b, 0)
  if (recipe.join(',') === '4,5,4,3')
    return [[0], [1, 1], [2, 2], [0, 3], [1, 3], [3], [0, 0], [1, 1], [2, 2]]
  const left = recipe.slice(),
    cuts = Array.from({ length: 9 }, () => [])
  const capacities = [0, 1, 2].map((i) => Math.floor(n / 3) + (i < n % 3 ? 1 : 0))
  const bins = capacities.map((limit, i) => {
    let take = Math.min(limit, left[i])
    left[i] -= take
    return Array(take).fill(i)
  })
  bins.forEach((bin, i) => {
    let short = capacities[i] - bin.length
    for (let k of [3, 0, 1, 2]) {
      let load = Math.min(short, left[k])
      short -= load
      left[k] -= load
      for (let q = 0; q < load; q++) bin.push(k)
    }
    // The center compartment is last in this distribution order.
    bin.forEach((k, q) => cuts[i + ((q + 1) % 3) * 3].push(k))
  })
  return cuts
}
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
  const steel = '#afbfc2',
    silver = '#d5dedd',
    chalk = '#f1f0ea',
    frame = '#244953',
    deep = '#19343d',
    ink = '#112c35',
    blue = '#296f9d',
    deck = '#348fc2',
    sun = '#f6b748',
    ochre = '#d58b31',
    teal = '#008f87',
    fern = '#527443',
    leaf = '#738e51',
    green = '#44e9a8',
    red = '#d44228',
    kraft = '#d4ab72'
  const pi = Math.PI,
    tau = pi * 2,
    mod = (a, b) => ((a % b) + b) % b,
    sm = (i, j, x) => {
      const y = Math.min(1, Math.max(0, (x - i) / (j - i)))
      return y * y * (3 - 2 * y)
    }
  const Z = -0.65,
    Y = 0.935,
    X = 0.31,
    P = 0.223,
    L = -0.34 - P * 35,
    tableZ = 1.91
  const recipe = Array.isArray(c.recipe) ? c.recipe : [4, 5, 4, 3],
    count = recipe.reduce((a, b) => a + b, 0)
  const pitch = (t) => (t * (8500 / 2 / Math.max(21, count)) * 9) / 3600 + 5.32
  const cuts = allocate(recipe),
    station = [0, 1, 2].map((j) => [...cuts[j], ...cuts[j + 3], ...cuts[j + 6]])
  const heavy = count >= 21,
    full = count >= 17
  const sku = ['ROSE', 'TULIP', 'LISI', 'FILL']
  const trayKinds = station.map((b, i) => {
    let f = b.filter((k) => k !== 3),
      unique = new Set(f)
    return unique.size > 1 ? 'MIX' : sku[f[0] ?? 3]
  })
  const slots = ['01    ', '02    ', '03    '].map((s, i) => s + trayKinds[i])
  const hues = [
    ['#bd2447', '#e94d64', '#ff7381'],
    ['#ffa664', '#ffbb70', '#ffd189'],
    ['#c188cf', '#f3bcd7', '#a382be'],
    ['#fff6de', '#f9f2d6', '#fffef0'],
  ]
  const col = (k, j) => hues[k][mod(j, 3)]
  const at = (j) => L + j * P
  const level = (obj, f) => obj.scale.setScalar(f ? 1 : 0.00001)
  const zroller = (p, x, y, z, r, l, h) => {
    let a = cyl(p, x, y, z, r, l, h, r, 24)
    a.rotation.x = pi / 2
    return a
  }
  const post = (p, x, z, h, w = 0.062) => {
    box(p, x, h / 2 + 0.04, z, w, h - 0.08, w, steel)
    cyl(p, x, 0.066, z, 0.018, 0.095, ink)
    cyl(p, x, 0.022, z, 0.067, 0.044, deep)
    box(p, x, h - 0.035, z, w + 0.021, 0.056, w + 0.021, frame)
  }
  const panel = (p, x, y, z, n, w = 0.48) => {
    box(p, x, y, z, w, 0.31, 0.063, deep)
    label(p, n, x, y + 0.055, z + 0.034, w - 0.045, 0.14, '#275c66', '#f7faf6')
    for (let i = 0; i < 4; i++)
      box(
        p,
        x - w * 0.35 + i * w * 0.23,
        y - 0.073,
        z + 0.035,
        w * 0.17,
        0.04,
        0.006,
        [green, deck, sun, steel][i],
      )
  }
  const pole = (p, x, y, z) => {
    cyl(p, x, y + 0.14, z, 0.015, 0.28, deep)
    for (let j = 0; j < 3; j++) {
      cyl(p, x, y + 0.31 + j * 0.062, z, 0.045, 0.058, [green, ochre, '#9a3838'][j])
      cyl(p, x, y + 0.345 + j * 0.062, z, 0.047, 0.012, ink)
    }
  }
  function motor(p, x, y, z) {
    zroller(p, x, y, z, 0.095, 0.22, frame)
    for (let i = -3; i <= 3; i++) zroller(p, x, y, z + i * 0.025, 0.111, 0.009, steel)
    zroller(p, x, y, z + 0.141, 0.069, 0.053, blue)
    box(p, x, y + 0.094, z, 0.115, 0.069, 0.109, deep)
  }
  function wheels(p, x, z) {
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        let a = i * x,
          b = j * z
        box(p, a, 0.117, b, 0.062, 0.102, 0.05, steel)
        zroller(p, a, 0.066, b, 0.066, 0.049, ink)
        zroller(p, a, 0.066, b + j * 0.026, 0.028, 0.007, steel)
      }
  }
  function table(p, x, z, w, d, h = Y) {
    box(p, x, h - 0.055, z, w, 0.11, d, steel)
    box(p, x, h + 0.003, z, w - 0.035, 0.012, d - 0.02, silver)
    for (let j of [-1, 1])
      for (let i of [-1, 1]) post(p, x + i * (w / 2 - 0.09), z + j * (d / 2 - 0.09), h - 0.084)
    box(p, x, 0.31, z, w - 0.08, 0.042, d - 0.13, steel)
  }
  function load(p, x, z, n) {
    const a = group(p, x, 0, z)
    wheels(a, 0.53, 0.24)
    box(a, 0, 0.176, 0, 1.22, 0.059, 0.65, frame)
    for (let i of [-1, 1]) for (let j of [-1, 1]) cyl(a, i * 0.59, 0.65, j * 0.29, 0.022, 0.98, steel)
    for (let h of [0.26, 0.54, 0.82]) box(a, 0, h, 0, 1.19, 0.035, 0.61, silver)
    box(a, 0, 1.106, -0.29, 1.21, 0.04, 0.04, steel)
    for (let k = 0; k < 3; k++) {
      cyl(a, (k - 1) * 0.37, 0.992, 0, 0.115, 0.32, deep, 0.169)
      cyl(a, (k - 1) * 0.37, 1.15, 0, 0.173, 0.034, frame)
      const kind = station[n][k % station[n].length]
      bunch(a, (k - 1) * 0.37, 1.129, 0, 0.36, col(kind, k), heavy ? 2 : full ? 3 : 5, kind)
    }
    label(a, 'LOT  0' + (n + 1), 0, 0.68, 0.318, 0.38, 0.13, deep, chalk)
  }
  floor(21, 8)
  // Painted work cells and service lane
  for (const z of [-3.44, 3.44])
    for (let i = 0; i < 20; i++) box(root, i - 9.5, 0.003, z, 0.72, 0.005, 0.044, '#e9d191')
  for (let x of [-9.87, 9.87]) box(root, x, 0.003, 0, 0.043, 0.005, 6.96, '#efcc7f')
  for (const x of [-7.65, -4.97, -2.29, 0.39, 3.07, 5.75, 8.43]) {
    for (let j of [-1, 1]) box(root, x, 0.005, 3.06 + j * 0.093, 0.283, 0.006, 0.054, '#fffaf1', j * 0.72)
  }
  label(root, 'M I X E D   S T E M S     /     0 1', -6.15, 0.009, -2.07, 3.37, 0.34, frame, chalk, true)
  label(root, 'F I N I S H     /     0 2', 5.81, 0.009, -2.07, 2.7, 0.34, frame, chalk, true)
  for (const x of [-8.65, -5.88, -3.11]) load(root, x, -2.86, Math.round((x + 8.65) / 2.77))
  // Shared infeed spine and slotted transfer belt.
  function spine(a, b, z, series) {
    let x = (a + b) / 2,
      w = b - a
    box(root, x, 0.77, z, w, 0.138, 0.848, deep)
    box(root, x, 0.881, z, w, 0.073, 0.834, series ? deck : teal)
    for (const s of [-1, 1]) {
      box(root, x, 0.796, z + s * 0.447, w, 0.124, 0.05, steel)
      box(root, x, 0.721, z + s * 0.461, w, 0.032, 0.035, frame)
      box(root, x, 0.861, z + s * 0.46, w, 0.026, 0.035, silver)
      box(root, x, 0.313, z + s * 0.392, w - 0.13, 0.044, 0.04, steel)
    }
    let N = Math.ceil(w / 1.4)
    for (let j = 0; j <= N; j++) {
      let u = a + 0.137 + ((w - 0.274) * j) / N
      for (const s of [-1, 1]) {
        post(root, u, z + s * 0.397, 0.78)
        beam(
          root,
          [u, 0.45, z + s * 0.397],
          [u + (j === N ? -0.28 : 0.28), 0.704, z + s * 0.397],
          0.034,
          0.034,
          steel,
        )
      }
      box(root, u, 0.315, z, 0.042, 0.043, 0.79, steel)
      for (let i of [-1, 1]) zroller(root, u + i * 0.056, 0.805, z + 0.478, 0.016, 0.019, deep)
    }
    for (const u of [a + 0.05, b - 0.05]) zroller(root, u, 0.84, z, 0.078, 0.879, frame)
    motor(root, b - 0.43, 0.6, z + 0.347)
  }
  spine(-8.55, -0.19, Z, true)
  spine(0.86, 7.16, Z, false)
  for (let j = 0; j < 3; j++) {
    const x = at(3 + j * 12)
    box(root, x, 0.94, Z - 0.395, 2.54, 0.056, 0.067, teal)
    for (let s of [-1, 1]) box(root, x + s * 0.48, 1.165, Z - 0.47, 0.035, 0.63, 0.035, steel)
    box(root, x, 1.459, Z - 0.455, 1.24, 0.059, 0.057, frame)
    panel(root, x, 1.51, Z - 0.39, slots[j])
  }
  // Tables are 2.0 m diameter. Radial pockets contain the recipe's replenishment stock.
  const pitchIdx = [3, 15, 27]
  for (let j = 0; j < 3; j++) {
    let x = at(pitchIdx[j])
    let base = group(root, x, 0, tableZ)
    cyl(base, 0, 0.271, 0, 0.27, 0.493, frame, 0.203, 28)
    cyl(base, 0, 0.652, 0, 0.13, 0.36, steel)
    for (let i = 0; i < 5; i++) {
      let r = group(base)
      r.rotation.y = (i * tau) / 5
      box(r, 0, 0.106, 0.406, 0.095, 0.119, 0.764, steel)
      cyl(r, 0, 0.031, 0.785, 0.084, 0.062, deep)
      beam(r, [0, 0.16, 0.71], [0, 0.696, 0.13], 0.042, 0.042, steel)
    }
    cyl(base, 0, 0.774, 0, 1, 0.107, deep, 1, 48)
    cyl(base, 0, 0.81, 0, 1.004, 0.019, sun, 1.004, 48)
    let tray = group(base, 0, 0.85, 0)
    cyl(tray, 0, -0.004, 0, 0.987, 0.063, frame, 0.987, 48)
    cyl(tray, 0, 0.09, 0, 0.259, 0.164, steel, 0.217, 24)
    cyl(tray, 0, 0.186, 0, 0.228, 0.037, deep, 0.228, 24)
    for (let i = 0; i < 12; i++) {
      let r = group(tray)
      r.rotation.y = (i * tau) / 12
      box(r, 0, 0.12, 0.599, 0.022, 0.184, 0.758, steel)
      box(r, 0, 0.217, 0.6, 0.029, 0.013, 0.758, silver)
      const wedge = group(r)
      wedge.rotation.y = pi / 12
      box(wedge, 0, 0.112, 0.945, 0.445, 0.168, 0.025, deep)
      box(wedge, 0, 0.191, 0.955, 0.435, 0.017, 0.031, i % 3 ? steel : sun)
      const blooms = (heavy ? 3 : 4) - (full && i % 3 === 0 ? 1 : 0)
      for (let k = 0; k < blooms; k++) {
        const seed = j * 7 + i * 3 + k,
          kind = station[j][(i * 3 + k) % station[j].length]
        const f = group(
          wedge,
          ((k % 2) - 0.5) * 0.139,
          0.048,
          0.517 + Math.floor(k / 2) * 0.213 + 0.04 * Math.sin(seed * 2),
        )
        f.rotation.z = ((k % 2) - 0.5) * 0.29 + 0.06 * Math.sin(seed)
        f.rotation.x = 0.06 * Math.cos(seed) + 0.136
        flower(f, 0, 0, 0, 0.43 + 0.047 * Math.sin(seed * 5.1), col(kind, seed), kind)
        if (k < 2) {
          const a = sphere(f, 0.05, 0.295, 0.044, 0.026, 0.103, 0.019, i % 2 ? leaf : fern)
          a.rotation.z = -0.52
        }
      }
    }
    tick(tray, (t) => {
      const n = (pitch(t) + j * 6) / 18
      tray.rotation.y = (pi / 6) * (Math.floor(n) + sm(0.1, 0.31, n % 1))
    })
    label(base, '0' + (j + 1), 0, 0.104 + 0.95, 0, 0.28, 0.18, deep, chalk, true)
  }
  // Distinct articulated upper bodies for the human loading operation.
  function feeder(j) {
    const x = at(pitchIdx[j]),
      a = group(root, x, 0, 0.377),
      shirt = [frame, teal, frame][j],
      skin = ['#aa7253', '#d69b77', '#754a3c'][j]
    for (let s of [-1, 1]) {
      sphere(a, 0.125 * s, 0.065, -0.02, 0.079, 0.068, 0.142, ink)
      rod(a, [s * 0.12, 0.13, 0], [s * 0.083, 0.87, 0], 0.083, deep)
    }
    let b = group(a, 0, 0.828, 0)
    sphere(b, 0, 0.132, 0, 0.196, 0.216, 0.134, shirt)
    cyl(b, 0, 0.347, 0, 0.163, 0.407, shirt, 0.21, 16)
    sphere(b, 0, 0.542, 0, 0.239, 0.095, 0.153, shirt)
    box(b, 0, 0.274, 0.156, 0.308, 0.432, 0.064, '#e2d6be')
    for (let i of [-1, 1])
      beam(b, [0.125 * i, 0.473, 0.177], [0.156 * i, 0.587, 0.044], 0.037, 0.022, '#ccb992')
    box(b, 0, 0.294, 0.192, 0.174, 0.092, 0.013, '#c4ae85')
    cyl(b, 0, 0.635, 0, 0.069, 0.11, skin)
    sphere(b, 0, 0.774, 0, 0.108, 0.14, 0.115, skin)
    sphere(b, 0, 0.851, -0.019, 0.127, 0.087, 0.127, deep)
    box(b, 0, 0.848, 0.094, 0.214, 0.02, 0.166, deep)
    const arms = []
    for (const s of [-1, 1]) {
      let arm = group(b)
      cyl(arm, 0, 0.5, 0, 0.062, 1, shirt, 0.066)
      let low = group(b)
      cyl(low, 0, 0.5, 0, 0.044, 1, skin, 0.055)
      let hand = sphere(b, 0, 0, 0, 0.056, 0.046, 0.079, '#7ebac4')
      let elbow = sphere(b, 0, 0, 0, 0.069, 0.067, 0.066, shirt)
      arms.push({ s, arm, low, hand, elbow })
    }
    let spray = group(b)
    let handsets = [0, 1, 2].map((q) => {
      let hold = group(spray)
      cuts[j + q * 3].forEach((kind, m) =>
        flower(hold, (m - 0.5) * 0.052, 0, 0, 0.492 - 0.017 * m, col(kind, j + m), kind),
      )
      return hold
    })
    const up = new T.Vector3(0, 1, 0)
    function limb(g, o, v) {
      let dir = v.clone().sub(o)
      g.position.copy(o)
      g.scale.y = dir.length()
      g.quaternion.setFromUnitVectors(up, dir.normalize())
    }
    tick(b, (t) => {
      let load = pitch(t) - j - 1 + 2.43,
        r = mod(load, 3) / 3
      const selected = mod(35 - pitchIdx[j] + 1 + j + 3 * Math.floor(load / 3), 9)
      handsets.forEach((o, i) => level(o, selected === j + 3 * i))
      let place = sm(0.12, 0.57, r) - sm(0.72, 0.98, r)
      b.rotation.y = (0.06 + place * 0.94) * pi
      const lift = sm(0.04, 0.25, r) - sm(0.52, 0.704, r),
        down = sm(0.51, 0.69, r) - sm(0.7, 0.81, r)
      const py = 0.304 + 0.135 * lift - 0.094 * down,
        pz = 0.465 + 0.14 * down
      b.rotation.x = 0.08 + 0.115 * down
      for (const { s, arm, low, hand, elbow } of arms) {
        let start = new T.Vector3(s * 0.183, 0.533, 0.022),
          mid = new T.Vector3(s * 0.235, 0.316, 0.219),
          tip = new T.Vector3(s * 0.071, py, pz)
        limb(arm, start, mid)
        limb(low, mid, tip)
        hand.position.copy(tip)
        elbow.position.copy(mid)
      }
      level(spray, r > 0.065 && r < 0.7)
      spray.position.set(0, py + 0.018, pz + 0.414 * place - 0.14 * (1 - place))
      spray.rotation.x = (-place * pi) / 2 + 0.36 * (1 - place)
    })
  }
  for (let j = 0; j < 3; j++) feeder(j)
  // 36 pockets, indexed so every ninth slot starts a new sixteen-stem recipe.
  for (let j = 0; j < 36; j++) {
    let pocket = group(root, at(j), Y, Z)
    box(pocket, -0.098, 0.008, 0, 0.014, 0.071, 0.72, blue)
    for (let s of [-1, 1]) box(pocket, -0.098, 0.057, s * 0.244, 0.018, 0.127, 0.086, silver)
    let k = mod(35 - j, 9),
      f = group(pocket)
    f.rotation.x = pi / 2
    for (let n = 0; n < cuts[k].length; n++)
      flower(
        f,
        (n - (cuts[k].length - 1) / 2) * 0.065,
        -0.258,
        -0.012,
        0.539 + Math.sin(j + n) * 0.023,
        col(cuts[k][n], j + n),
        cuts[k][n],
      )
    tick(pocket, (t) => {
      let u = pitch(t),
        s = mod(j + Math.floor(u) + sm(0.52, 0.94, u % 1), 36)
      pocket.position.x = at(s)
      level(f, s >= pitchIdx[k % 3] - 0.26 && s < 35.75)
    })
  }
  // Recutter and side discharge. Concealed working head, removable offcut bins.
  const trim = group(root, -1.028, 0, Z)
  box(trim, 0, 1.086, -0.36, 0.612, 0.334, 0.29, chalk)
  box(trim, 0, 1.282, -0.36, 0.583, 0.062, 0.279, frame)
  glass(trim, 0, 1.121, 0.03, 0.544, 0.309, 0.555, 0.22)
  for (let s of [-1, 1]) box(trim, 0.282 * s, 1.088, 0.27, 0.026, 0.367, 0.04, sun)
  label(trim, 'TRIM', 0, 1.263, 0.182, 0.48, 0.117, deep, chalk)
  const waste = group(trim, -0.05, 0.02, -1.051)
  waste.rotation.x = 0.286
  box(waste, 0, 0.51, -0.32, 0.436, 0.059, 1.48, teal)
  for (let i of [-1, 1]) box(waste, 0.207 * i, 0.54, -0.32, 0.044, 0.16, 1.52, steel)
  for (let j = 0; j < 8; j++) box(waste, 0, 0.556, 0.298 - j * 0.175, 0.37, 0.041, 0.024, leaf)
  const bin = group(root, -1.077, 0, -2.802)
  wheels(bin, 0.305, 0.291)
  box(bin, 0, 0.405, 0, 0.759, 0.517, 0.698, teal)
  box(bin, 0, 0.672, 0, 0.816, 0.042, 0.751, frame)
  for (let k = 0; k < 19; k++) {
    let s = sphere(
      bin,
      0.29 * Math.sin(k * 1.1),
      0.701 + 0.018 * Math.cos(k),
      0.269 * Math.sin(k * 4),
      0.061,
      0.024,
      0.107,
      k % 2 ? fern : leaf,
    )
    s.rotation.y = k * 2
  }
  label(bin, 'ORGANICS', 0, 0.49, 0.353, 0.51, 0.139, frame)
  // Clad machine vaults, inclined controls and transparent front access doors
  function enclosure(x, w, h, depth, front, n, colr = frame) {
    let p = group(root, x, 0, Z)
    for (let s of [-1, 1])
      for (let q of [-1, 1]) post(p, s * (w / 2 - 0.11), q * (depth / 2 - 0.11), 0.345, 0.093)
    box(p, 0, 0.222, 0, w - 0.04, 0.128, depth - 0.04, frame)
    box(p, 0, 0.515, 0, w, 0.483, depth, chalk)
    for (let i = 0; i < 3; i++) {
      let u = ((i - 1) * (w - 0.02)) / 3
      box(p, u, 0.505, depth / 2 + 0.011, (w - 0.055) / 3, 0.423, 0.032, silver)
      box(p, u, 0.609, depth / 2 + 0.032, 0.114, 0.028, 0.014, ink)
      if (i === 0)
        for (let q = 0; q < 4; q++)
          box(p, u, 0.361 + q * 0.033, depth / 2 + 0.033, w * 0.192, 0.011, 0.008, frame)
    }
    box(p, 0, 0.79, 0, w + 0.018, 0.073, depth + 0.014, deep)
    box(p, 0, h - 0.063, 0, w, 0.121, depth, chalk)
    box(p, 0, h - 0.147, 0, w, 0.054, depth, colr)
    box(p, 0, h * 0.5 + 0.323, -depth / 2 + 0.03, w, h - 0.794, 0.055, deep)
    for (let i of [-1, 1])
      for (let s of [-1, 1])
        box(p, (w / 2 - 0.03) * i, (h + 0.738) / 2, s * (depth / 2 - 0.03), 0.047, h - 0.74, 0.047, steel)
    if (front)
      glass(p, 0, (h + 0.672) / 2, depth / 2 - 0.027, w - 0.06, h - 0.978, 0.013, 0.115, '#96c5da')
    for (let i of [-1, 1])
      for (let q of [0.905, h - 0.269])
        box(p, (w / 2 - 0.056) * i, q, depth / 2, 0.021, 0.098, 0.029, frame)
    for (let i = 0; i < 3; i++)
      box(p, w * 0.378 - i * 0.054, h - 0.063, depth / 2 + 0.004, 0.03, 0.081, 0.018, i ? colr : sun)
    label(p, n, -w * 0.168, h - 0.058, depth / 2 + 0.006, Math.min(w * 0.616, 1.13), 0.098, chalk, deep)
    return p
  }
  const twist = enclosure(X, 1.665, 2.146, 1.388, true, 'SPIRAL   /   09')
  box(twist, 0.874, 1.54, 0.461, 0.156, 0.072, 0.35, frame)
  panel(twist, 0.991, 1.537, 0.688, count + '    /    50 CM', 0.465)
  pole(twist, -0.531, 2.139, -0.314)
  const WY = 1.359
  let wheel = group(twist, 0, WY, 0)
  zroller(wheel, 0, 0, -0.451, 0.538, 0.222, steel)
  zroller(wheel, 0, 0, -0.317, 0.498, 0.074, ink)
  zroller(wheel, 0, 0, -0.262, 0.121, 0.093, ochre)
  for (let i = 0; i < 8; i++) {
    let s = group(wheel)
    s.rotation.z = (i * pi) / 4
    box(s, 0, 0.337, -0.248, 0.216, 0.31, 0.092, frame)
    box(s, 0, 0.416, -0.175, 0.231, 0.173, 0.075, sun)
    for (let side of [-1, 1]) {
      zroller(s, 0.083 * side, 0.449, -0.129, 0.014, 0.014, ink)
      box(s, 0.074 * side, 0.346, -0.038, 0.018, 0.125, 0.229, silver)
    }
  }
  tick(wheel, (t) => {
    let r = pitch(t),
      h = Math.floor(r) + sm(0.06, 0.512, r % 1)
    wheel.rotation.z = (h * pi) / 4
  })
  // Spiral group in local +Y, bases converge at tie. Each sub-pocket is
  // indexed from the knee of the transfer belt to the active wheel sector.
  function spiral(p, moving) {
    const zparts = []
    let n = 0
    for (let k = 0; k < 9; k++) {
      const sector = group(p),
        a = ((k - 1) * pi) / 4
      zparts.push({ sector, a })
      for (let i = 0; i < cuts[k].length; i++) {
        const kind = cuts[k][i]
        let fl = group(sector)
        fl.rotation.y = k === 0 ? (i * tau) / cuts[k].length : a + [0.08, -0.17, 0.245][i]
        const stem = group(fl, k === 0 ? 0 : -0.027, 0, k === 0 ? 0 : i ? -0.058 : -0.026)
        stem.rotation.x = k === 0 ? (cuts[k].length === 1 ? 0 : 0.107) : [0.27, 0.473, 0.473][i]
        stem.rotation.z = k ? -0.154 : 0
        flower(stem, 0, 0, 0, 0.558 - 0.026 * (i + Math.sin(n * 4.11)), col(kind, n), kind)
        n++
      }
    }
    if (moving)
      tick(p, (t) => {
        const u = mod(pitch(t), 9)
        p.rotation.y = sm(7.3, 8.87, u) * 0.84
        for (let i = 0; i < 9; i++) {
          let { sector, a } = zparts[i]
          const r = u - i,
            fold = sm(7.73, 8.93, u)
          level(sector, r >= 0)
          const progress = sm(0, 0.43, r),
            angle = pi - 0.172 + (mod(i - 1, 8) * pi) / 4 + pi + sm(0.2, 7.85, u) * 0.39
          const s = (i === 0 ? 0 : 0.264) * (1 - fold)
          sector.position.set(
            -0.58 * (1 - progress) + progress * s * Math.sin(angle),
            0,
            0.311 * (1 - progress) + progress * s * Math.cos(angle),
          )
        }
      })
  }
  const carousel = group(twist, 0, WY, -0.195)
  carousel.rotation.x = pi / 2
  spiral(carousel, true)
  // Elastic winding and paper infeed. Wrist rotates around a bunch's long axis.
  let binder = enclosure(2.22, 1.038, 1.716, 1.121, true, 'BIND   /   B', teal)
  let spin = group(binder, 0, 1.105, -0.157)
  zroller(spin, 0, 0, -0.281, 0.089, 0.131, steel)
  box(spin, 0, 0.134, -0.24, 0.053, 0.311, 0.046, sun)
  zroller(spin, 0, 0.267, -0.06, 0.021, 0.366, silver)
  zroller(spin, 0, 0.267, 0.116, 0.051, 0.068, sun)
  for (let i = 0; i < 20; i++) {
    let r = group(binder, 0, 1.102, -0.383)
    r.rotation.z = (i * pi) / 10
    box(r, 0, 0.244, 0, 0.081, 0.047, 0.082, steel)
  }
  tick(spin, (t) => {
    spin.rotation.z = -tau * 3 * sm(0.464, 0.723, mod(pitch(t) / 9, 1))
  })
  let sleeve = enclosure(4.39, 1.713, 1.93, 1.343, true, 'PAPER   /   SL', teal)
  box(sleeve, 0.819, 1.612, 0.495, 0.12, 0.067, 0.171, frame)
  panel(sleeve, 0.884, 1.612, 0.568, 'PAPER  04', 0.442)
  pole(sleeve, -0.57, 1.93, -0.34)
  for (let i of [-1, 1]) {
    box(sleeve, 0, 1.66, i * 0.34, 1.541, 0.107, 0.062, steel)
    for (let k = 0; k < 2; k++) {
      let g = group(sleeve, 0.408 * i, 1.422, -0.12 + k * 0.293)
      cyl(g, 0, 0, 0, 0.106, 0.294, k ? kraft : frame)
      for (let j = 0; j < 4; j++) cyl(g, 0, 0.119 - j * 0.086, 0, 0.109, 0.017, k ? '#edcb9c' : steel)
    }
  }
  const gripper = group(sleeve, 0, 1.527, 0)
  box(gripper, 0, 0, 0, 0.287, 0.112, 0.62, sun)
  for (let s of [-1, 1]) box(gripper, s * 0.116, -0.094, 0, 0.043, 0.183, 0.183, frame)
  tick(gripper, (t) => {
    const r = mod(pitch(t) / 9, 1)
    gripper.position.y = 1.503 - (sm(0.696, 0.78, r) - sm(0.832, 0.968, r)) * 0.181
  })
  for (let j = 0; j < 22; j++) {
    let g = group(root, 0, 0.931, Z)
    for (let s of [-1, 1]) box(g, 0, 0.018, s * 0.231, 0.047, 0.039, 0.22, steel)
    tick(g, (t) => {
      g.position.x = 1.01 + mod(j * 0.278 + pitch(t) * 0.19, 6.11)
    })
  }
  // Four equally timed workpieces move from twist to bind, sleeve and collection
  for (let j = 0; j < 4; j++) {
    const p = group(root, 0, 1.1, Z - 0.239),
      flowers = group(p)
    spiral(flowers, false)
    let tie = group(p)
    cyl(tie, 0, 0.151, 0, 0.048, 0.021, ochre)
    let paper = group(p)
    cyl(paper, 0, 0.268, 0, 0.057, 0.301, kraft, 0.174, 16)
    cyl(paper, 0, 0.417, 0, 0.175, 0.014, '#ecd2a5', 0.179, 16)
    cyl(paper, 0, 0.232, 0, 0.11, 0.022, teal, 0.118, 16)
    tick(p, (t) => {
      let n = mod(j + pitch(t) / 9, 4)
      const blend = sm(0, 0.176, n),
        end = sm(3.412, 3.628, n),
        handoff = sm(3.565, 3.856, n),
        lower = sm(3.846, 3.966, n)
      p.position.set(
        X + 0.89 * blend + 1.733 * Math.min(3.57, n) + 0.773 * handoff,
        WY - 0.278 * blend + 0.374 * end - 0.424 * lower,
        Z - 0.239 + 0.17 * blend + 1.441 * handoff,
      )
      p.rotation.x = (pi / 2) * (1 - end)
      level(tie, n > 0.637)
      level(paper, n > 1.91)
    })
  }
  // Packout with hand finishing and dedicated QR/card verification.
  table(root, 7.856, -0.678, 1.399, 1.254, 0.954)
  table(root, 7.772, 0.574, 1.55, 1.221, 0.95)
  box(root, 7.882, 0.978, 0.747, 1.313, 0.022, 0.612, frame)
  panel(root, 8.228, 1.399, -1.163, 'ROUTE   08')
  box(root, 8.229, 1.1, -1.163, 0.057, 0.322, 0.069, steel)
  const print = group(root, 7.202, 0.984, 0.951)
  box(print, 0, 0.079, 0, 0.268, 0.17, 0.265, deep)
  box(print, 0, 0.097, 0.136, 0.217, 0.016, 0.044, ink)
  box(print, 0, 0.094, 0.202, 0.168, 0.004, 0.124, chalk)
  for (let k = 0; k < 13; k++)
    box(print, -0.071 + k * 0.012, 0.099, 0.196, 0.002 + (k % 3) * 0.002, 0.003, 0.052, deep)
  person(root, 8.973, 0, 0.567, -pi / 2, teal)
  person(root, 6.466, 0, 0.338, pi * 0.712, frame)
  function carton(p, x, h, z, num) {
    let g = group(p, x, h, z)
    box(g, 0, 0.008, 0, 0.431, 0.016, 0.414, kraft)
    for (let i of [-1, 1]) {
      box(g, i * 0.211, 0.179, 0, 0.016, 0.356, 0.414, kraft)
      box(g, 0, 0.176, i * 0.206, 0.433, 0.348, 0.013, kraft)
    }
    box(g, 0, 0.183, 0.214, 0.275, 0.139, 0.006, chalk)
    for (let j = 0; j < 14; j++)
      box(g, -0.104 + 0.014 * j, 0.188, 0.219, 0.003 + 0.003 * (j % 3), 0.066, 0.004, ink)
    if (num >= 0) {
      cyl(g, 0, 0.201, 0, 0.058, 0.388, '#edc896', 0.155)
      cyl(g, 0, 0.391, 0, 0.154, 0.017, teal)
      for (let i = 0; i < (heavy ? 6 : full ? 8 : 10); i++) {
        let a = i * 2.4,
          r = 0.037 * Math.sqrt(i)
        const choices = cuts[(i + num) % 9],
          kind = choices[(i + num) % choices.length]
        flower(
          g,
          r * Math.cos(a),
          0.289,
          r * Math.sin(a),
          0.22 + 0.061 * Math.cos(i * 2),
          col(kind, i),
          kind,
        )
      }
    }
  }
  carton(root, 8.16, 1, 0.722, -1)
  const cart = group(root, 6.891, 0, 2.344)
  wheels(cart, 0.89, 0.381)
  box(cart, 0, 0.202, 0, 1.979, 0.076, 1.006, frame)
  for (let s of [-1, 1]) box(cart, -0.967, 0.624, s * 0.416, 0.036, 0.981, 0.041, steel)
  box(cart, -0.967, 1.105, 0, 0.052, 0.065, 0.899, deep)
  for (let i = 0; i < 4; i++)
    for (let s of [-1, 1]) carton(cart, -0.683 + 0.46 * i, 0.242, 0.235 * s, i + 2 * s > 0 ? i : -1)
  // Utility service rack, maintenance side of the lane
  const racks = group(root, 3.079, 0, -2.871)
  for (let j = 0; j < 3; j++) {
    box(racks, j * 0.751, 0.833, 0, 0.742, 1.581, 0.517, silver)
    box(racks, j * 0.751, 0.826, 0.271, 0.682, 1.412, 0.029, chalk)
    box(racks, j * 0.751 - 0.23, 0.918, 0.299, 0.034, 0.174, 0.026, deep)
    box(racks, j * 0.751, 1.122, 0.302, 0.237, 0.107, 0.024, frame)
    for (let i = 0; i < 6; i++)
      box(racks, j * 0.751, 0.313 + i * 0.039, 0.296, 0.411, 0.014, 0.016, steel)
  }
  const rolls = group(root, 6.81, 0, -2.788)
  wheels(rolls, 0.537, 0.271)
  box(rolls, 0, 0.166, 0, 1.241, 0.081, 0.721, frame)
  for (let i = -1; i <= 1; i++)
    for (let j of [-1, 1]) {
      cyl(rolls, 0.391 * i, 0.582, j * 0.169, 0.153, 0.761, kraft)
      cyl(rolls, 0.391 * i, 0.967, j * 0.169, 0.057, 0.014, frame)
    }
  tag(-4.91, 1.655, 1.904, 'Recipe feed')
  tag(-1.021, 1.44, -1.285, 'Trim & recover')
  tag(0.328, 2.217, -0.412, 'Twist carousel')
  tag(2.211, 1.882, -0.061, 'Elastic bind')
  tag(7.777, 1.616, 0.729, 'Gift finish')
  return { target: [0, 0.692, 0], pos: [8.72, 11.15, 19.79], span: 21 }
}
