// R&D test fixture. Units in metres. The arm solves a yaw + planar two-link
// inverse kinematic chain. Wrist pitch cancels elbow angle and the wrist flange
// de-rotates the base. The optional trim yaw rotates the stem during transfer.
const PI = Math.PI,
  TAU = PI * 2
const PX = 0.68,
  H = 0.986,
  GZ = 0.32,
  BZ = -0.501,
  SY = 1.025,
  A = 0.664,
  B = 0.604,
  W = 0.251,
  STEM = 0.0035
function ease(x) {
  x = Math.min(1, Math.max(0, x))
  return x * x * x * (10 + x * (6 * x - 15))
}
function gate(t, a, b) {
  return ease((t - a) / (b - a))
}
function remainder(x, a) {
  return ((x % a) + a) % a
}
// Exposed for independent FK, jaw-tip and cradle checks, with no renderer.
export function pose(time) {
  const t = remainder(time, 12),
    seek = gate(t, 0.35, 1.98),
    approach = gate(t, 1.5, 2.7),
    lift = gate(t, 3.1, 4.2),
    travel = gate(t, 4.2, 6.3),
    seat = gate(t, 6.3, 7.3),
    back = gate(t, 7.7, 8.9),
    recover = gate(t, 8.9, 11)
  const inRun = gate(t, 0, 1.22),
    outRun = gate(t, 8.93, 10.81)
  const bow = Math.sin(PI * travel),
    home = -0.126
  const x = home + (-PX - home) * seek + 2 * PX * travel + (home - PX) * recover
  const y = H + 0.304 * (1 - approach + lift - seat + back) + 0.107 * bow + 0.045 * Math.sin(recover * PI)
  const z = GZ - 0.127 * (1 - seek + recover) + 0.049 * bow
  const yaw = Math.atan2(x, z - BZ),
    r = Math.hypot(z - BZ, x),
    h = y + W - SY,
    d = Math.hypot(r, h)
  const a = Math.atan2(h, r) + Math.acos((d * d + A * A - B * B) / (2 * d * A))
  const b = a - Math.acos((d * d - A * A - B * B) / (2 * A * B)),
    spin = 0.174 * bow
  const closed = gate(t, 2.7, 3.1) - gate(t, 7.3, 7.7),
    gap = STEM + 0.026 * (1 - closed)
  const held = t >= 3.1 && t <= 7.3
  const stem = held
    ? [x, y, z, spin]
    : [t < 3.1 ? -PX - 0.96 * (1 - inRun) : PX + 0.96 * outRun, H, GZ, 0]
  return { t, x, y, z, yaw, a, b, spin, gap, closed, inRun, outRun, held, stem, d }
}
export function build(c) {
  const { T, root, group, box, cyl, beam, rod, sphere, tag, tick, floor, label, glass } = c
  const steel = '#a4b2b8',
    alu = '#d0d8d9',
    ivory = '#edece4',
    pearl = '#f6f6f1',
    graph = '#26303b',
    coal = '#121d24',
    black = '#09141d',
    grey = '#4e606a',
    cap = '#384958',
    yellow = '#ffb31e',
    bright = '#ffc442',
    amber = '#d87712',
    copper = '#bd6134',
    green = '#2bdfba',
    mint = '#93f0e5',
    blue = '#1174ac',
    belt = '#21676d',
    teal = '#13867e',
    red = '#cb3622',
    rubber = '#34494a'
  const V = T.Vector3,
    UP = new V(0, 1, 0)
  function ax(p, x, y, z, r, h, color, axis = 'x', n = 24) {
    const o = cyl(p, x, y, z, r, h, color, r, n)
    if (axis === 'x') o.rotation.z = PI / 2
    if (axis === 'z') o.rotation.x = PI / 2
    return o
  }
  const bolt = (p, x, y, z, r = 0.006, axis = 'x') => ax(p, x, y, z, r, r * 0.86, steel, axis, 6)
  function mesh(p, pts, idx, color, tint = null, metalness = 0.12) {
    const g = new T.BufferGeometry()
    g.setIndex(idx)
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    if (tint) g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
    g.computeVertexNormals()
    const o = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color,
        metalness,
        roughness: tint ? 0.82 : 0.48,
        side: T.DoubleSide,
        vertexColors: !!tint,
      }),
    )
    p.add(o)
    return o
  }
  // Castings lofted along Z. Every body narrows behind its bearing seats.
  function casting(p, crosses, col) {
    const pts = [],
      idx = [],
      N = 16
    for (let i = 0; i < crosses.length; i++) {
      const [z, w, h, cy = 0] = crosses[i]
      for (let j = 0; j < N; j++) {
        let a = ((j + 0.5) * TAU) / N,
          f = (v) => Math.sign(v) * Math.abs(v) ** 0.55
        pts.push(w * f(Math.cos(a)), h * f(Math.sin(a)) + cy, z)
        if (i) {
          let k = i * N + j,
            k1 = i * N + ((j + 1) % N)
          idx.push(k - N, k1 - N, k1, k - N, k1, k)
        }
      }
    }
    const l = pts.length / 3 - N
    for (let i = 1; i < N - 1; i++) idx.push(0, i + 1, i, l, l + i, l + i + 1)
    return mesh(p, pts, idx, col)
  }
  function wire(p, pts, r, col, n = 16) {
    const vs = new T.CatmullRomCurve3(pts.map((q) => new V(...q))).getPoints(n)
    for (let i = 1; i < vs.length; i++) rod(p, vs[i - 1].toArray(), vs[i].toArray(), r, col)
  }
  // Segmented hose with fixed endpoints in neighboring moving link frames.
  function flex(p, r, col, n = 20) {
    const parts = Array.from({ length: n }, (_, i) => {
      let k = group(p)
      cyl(k, 0, 0.5, 0, r, 1, i % 3 === 0 ? cap : col, r, 8)
      return k
    })
    return (a, b, d, e) => {
      let curve = new T.CubicBezierCurve3(a, b, d, e),
        s = a
      parts.forEach((o, i) => {
        const next = curve.getPoint((i + 1) / n),
          v = next.clone().sub(s)
        o.position.copy(s)
        o.scale.y = v.length() + r * 0.14
        o.quaternion.setFromUnitVectors(UP, v.normalize())
        s = next
      })
    }
  }
  function bearing(p, y, z, r, half, paint, side = 1) {
    ax(p, 0, y, z, r, half * 2, paint, 'x', 40)
    for (let s of [-1, 1]) {
      const f = s === side
      ax(p, s * (half + 0.004), y, z, r * 0.916, 0.012, graph, 'x', 36)
      ax(p, s * (half + 0.013), y, z, r * 0.862, 0.011, steel, 'x', 36)
      ax(p, s * (half + 0.021), y, z, r * 0.791, 0.013, cap, 'x', 36)
      ax(p, s * (half + 0.031), y, z, r * 0.584, 0.021, coal, 'x', 32)
      ax(p, s * (half + 0.045), y, z, r * 0.507, 0.012, f ? grey : paint, 'x', 32)
      ax(p, s * (half + 0.053), y, z, r * 0.267, 0.009, steel, 'x', 24)
      ax(p, s * (half + 0.061), y, z, r * 0.111, 0.01, graph, 'x', 10)
      for (let k = 0; k < 10; k++) {
        let a = (k * TAU) / 10
        bolt(p, s * (half + 0.0285), y + 0.694 * r * Math.sin(a), z + 0.694 * r * Math.cos(a), r * 0.044)
      }
    }
  }
  function leg(p, x, z, h) {
    cyl(p, x, 0.017, z, 0.052, 0.033, graph)
    cyl(p, x, 0.047, z, 0.014, 0.055, steel)
    cyl(p, x, 0.064, z, 0.024, 0.016, grey, 0.024, 6)
    box(p, x, (h + 0.083) / 2, z, 0.056, h - 0.083, 0.056, steel)
    box(p, x, 0.109, z, 0.062, 0.067, 0.062, graph)
    box(p, x, h - 0.087, z, 0.066, 0.085, 0.066, cap)
    box(p, x, (h + 0.083) / 2, z + 0.0283, 0.006, h - 0.205, 0.002, grey)
  }
  floor(4.62, 3.26)
  for (let s of [-1, 1]) {
    box(root, 0, 0.001, s * 1.42, 4.376, 0.003, 0.027, ivory)
    box(root, s * 2.178, 0.001, 0, 0.029, 0.003, 2.856, ivory)
  }
  label(root, 'S I N G L E   S T E M    /    R & D', 0, 0.006, 1.222, 1.552, 0.146, graph, ivory, true)
  for (let s of [-1, 1])
    for (let i = 0; i < 6; i++)
      box(root, s * (0.943 + i * 0.135), 0.004, 1.225, 0.067, 0.006, 0.127, yellow, 0.4)
  // Service-side enclosure. The camera-facing side is a cutaway.
  for (let i = 0; i < 5; i++) {
    let x = -2.02 + i * 1.01
    box(root, x, 0.947, -1.341, 0.048, 1.87, 0.047, graph)
    box(root, x, 0.067, -1.341, 0.097, 0.134, 0.12, grey)
    box(root, x, 1.88, -1.341, 0.054, 0.021, 0.051, cap)
    if (i) {
      glass(root, x - 0.505, 1.075, -1.342, 0.966, 1.545, 0.012, 0.105, '#abc9ce')
      for (let h of [0.276, 1.853]) box(root, x - 0.505, h, -1.342, 0.978, 0.043, 0.037, cap)
      for (let h of [0.414, 1.713])
        for (let s of [-1, 1]) box(root, x - 0.505 + s * 0.46, h, -1.325, 0.062, 0.094, 0.027, grey)
    }
  }
  for (let s of [-1, 1]) {
    box(root, s * 2.016, 0.932, 0.972, 0.048, 1.845, 0.048, graph)
    box(root, s * 2.016, 0.057, 0.972, 0.11, 0.114, 0.108, grey)
    box(root, s * 2.016, 1.847, 0.972, 0.054, 0.083, 0.052, yellow)
    glass(root, s * 2.018, 1.084, -0.177, 0.012, 1.516, 2.304, 0.085, '#a6cbd1')
    for (let h of [0.296, 1.847]) box(root, s * 2.017, h, -0.181, 0.046, 0.043, 2.28, graph)
  }
  // Rear utility island, isolation module, valve manifold and paired pipes.
  const cabinet = group(root, -1.386, 0, -0.969)
  box(cabinet, 0, 0.113, 0, 0.744, 0.195, 0.446, graph)
  box(cabinet, 0, 0.745, 0, 0.746, 1.16, 0.465, ivory)
  box(cabinet, 0, 1.333, 0, 0.773, 0.028, 0.494, alu)
  for (let i of [-1, 1]) {
    box(cabinet, i * 0.183, 0.748, 0.239, 0.355, 1.133, 0.023, alu)
    box(cabinet, i * 0.179, 0.785, 0.263, 0.039, 0.113, 0.026, graph)
    for (let k = 0; k < 10; k++)
      box(cabinet, 0.18 * i, 0.281 + k * 0.021, 0.255, 0.237, 0.008, 0.014, grey)
  }
  label(cabinet, 'DRIVES    /    01', -0.162, 1.169, 0.256, 0.287, 0.078, cap)
  const services = group(root, 1.368, 0, -0.996)
  for (let s of [-1, 1]) leg(services, 0.332 * s, 0, 1.33)
  box(services, 0, 0.992, 0, 0.741, 0.614, 0.039, alu)
  box(services, 0.014, 1.15, 0.065, 0.67, 0.135, 0.069, cap)
  for (let i = 0; i < 8; i++) {
    let x = (i - 3.5) * 0.073
    box(services, x, 1.137, 0.116, 0.054, 0.19, 0.054, i % 2 === 0 ? steel : grey)
    box(services, x, 1.201, 0.148, 0.027, 0.013, 0.013, i % 3 ? green : yellow)
    cyl(services, x, 1.035, 0.12, 0.017, 0.037, copper, 0.017, 10)
    wire(
      services,
      [
        [x, 1.034, 0.118],
        [x, 0.93, 0.157],
        [x, 0.84, 0.074],
        [x * 0.69, 0.664, 0.075],
        [x * 0.44, 0.652, 0.075],
      ],
      0.008,
      i % 2 ? blue : graph,
      8,
    )
  }
  for (let h of [0.142, 0.207]) rod(root, [-1.33, h, -0.849], [1.47, h, -0.849], 0.025, steel)
  for (let x of [-0.83, -0.55, 0.55, 0.83, 1.34]) box(root, x, 0.176, -0.849, 0.046, 0.139, 0.081, cap)
  // Welded plinth and robot pedestal.
  const plinth = group(root, 0, 0, BZ)
  box(plinth, 0, 0.061, 0, 0.611, 0.103, 0.609, graph)
  box(plinth, 0, 0.389, 0, 0.404, 0.594, 0.404, ivory)
  box(plinth, 0, 0.683, 0, 0.54, 0.037, 0.541, steel)
  for (let s of [-1, 1])
    for (let j of [-1, 1]) {
      bolt(plinth, 0.262 * s, 0.112, 0.261 * j, 0.017, 'y')
      beam(plinth, [0.188 * s, 0.491, 0.186 * j], [0.25 * s, 0.119, 0.25 * j], 0.053, 0.061, steel)
    }
  box(plinth, 0, 0.406, 0.21, 0.304, 0.307, 0.019, alu)
  for (let i = 0; i < 8; i++) box(plinth, 0, 0.331 + i * 0.018, 0.222, 0.24, 0.007, 0.005, grey)
  label(plinth, 'CELL   01', 0, 0.525, 0.224, 0.219, 0.051, graph)
  for (let [y, r, h, cl] of [
    [0.716, 0.234, 0.043, graph],
    [0.753, 0.193, 0.045, steel],
    [0.796, 0.181, 0.054, coal],
    [0.828, 0.172, 0.018, bright],
  ])
    cyl(plinth, 0, y, 0, r, h, cl, r, 48)
  for (let i = 0; i < 12; i++)
    bolt(plinth, 0.214 * Math.cos((i * TAU) / 12), 0.741, 0.214 * Math.sin((i * TAU) / 12), 0.011, 'y')
  // The serial chain is mechanically nested. Nothing moves the gripper
  // independently of the shoulder, elbow and wrist pivots.
  const base = group(root, 0, SY, BZ)
  base.name = 'J1 • base slew'
  const shoulder = group(base)
  shoulder.name = 'J2 • shoulder'
  const elbow = group(shoulder, 0, 0, A)
  elbow.name = 'J3 • elbow'
  const wrist = group(elbow, 0, 0, B)
  wrist.name = 'J4 • wrist pitch'
  const tool = group(wrist)
  tool.name = 'J5 • flange yaw'
  const tcp = group(tool, 0, -W, 0)
  tcp.name = 'Contact datum'
  cyl(base, 0, -0.166, 0, 0.175, 0.092, yellow, 0.15, 40)
  box(base, 0, -0.103, -0.023, 0.228, 0.147, 0.193, yellow)
  box(base, 0, -0.071, -0.121, 0.192, 0.172, 0.137, graph)
  for (let i = 0; i < 6; i++) box(base, 0, -0.116 + i * 0.02, -0.193, 0.156, 0.009, 0.015, grey)
  bearing(shoulder, 0, 0, 0.142, 0.105, yellow)
  casting(
    shoulder,
    [
      [-0.056, 0.074, 0.105],
      [0.017, 0.092, 0.13],
      [0.161, 0.091, 0.124],
      [0.484, 0.071, 0.086],
      [0.602, 0.074, 0.097],
      [A, 0.073, 0.082],
    ],
    yellow,
  )
  for (let s of [-1, 1]) {
    beam(shoulder, [0.082 * s, 0.019, 0.147], [0.066 * s, 0.015, 0.532], 0.007, 0.062, amber)
    beam(shoulder, [0.085 * s, 0.019, 0.158], [0.069 * s, 0.015, 0.508], 0.008, 0.049, bright)
    for (let j = 0; j < 3; j++)
      box(shoulder, s * 0.084, -0.045, 0.178 + j * 0.029, 0.014, 0.029, 0.009, graph)
  }
  let badge = group(shoulder, 0.086, 0.005, 0.362)
  badge.rotation.y = PI / 2
  badge.rotation.z = PI / 2
  label(badge, 'R & D   /   01', 0, 0, 0, 0.235, 0.048, graph, ivory)
  let badge2 = group(shoulder, -0.087, 0.005, 0.345)
  badge2.rotation.y = -PI / 2
  badge2.rotation.z = PI / 2
  label(badge2, 'R & D   /   01', 0, 0, 0, 0.213, 0.045, graph, ivory)
  ax(shoulder, 0, 0.005, A - 0.125, 0.056, 0.186, steel)
  bearing(elbow, 0, 0, 0.123, 0.087, bright, -1)
  // Servo motor and cooling fins behind elbow, tapered composite forearm.
  ax(elbow, 0, 0.031, -0.132, 0.075, 0.232, cap, 'z')
  ax(elbow, 0, 0.031, -0.254, 0.073, 0.021, graph, 'z')
  for (let j = 0; j < 7; j++) ax(elbow, 0, 0.031, -0.133 - j * 0.015, 0.079, 0.007, grey, 'z')
  casting(
    elbow,
    [
      [0, 0.085, 0.102],
      [0.14, 0.081, 0.099],
      [0.18, 0.07, 0.078],
      [0.42, 0.057, 0.064],
      [0.483, 0.062, 0.065],
      [B, 0.052, 0.051],
    ],
    yellow,
  )
  for (let s of [-1, 1]) {
    beam(elbow, [0.071 * s, 0, 0.17], [0.058 * s, 0, 0.422], 0.008, 0.071, graph)
    for (let j = 0; j < 6; j++)
      box(elbow, s * (0.0736 - 0.00153 * j), 0, 0.201 + j * 0.027, 0.009, 0.041, 0.008, grey)
  }
  ax(elbow, 0, 0, 0.462, 0.077, 0.037, graph, 'z')
  ax(elbow, 0, 0, 0.488, 0.073, 0.023, steel, 'z')
  bearing(wrist, 0, 0, 0.074, 0.061, bright)
  cyl(wrist, 0, -0.073, 0, 0.06, 0.061, graph, 0.059, 32)
  cyl(wrist, 0, -0.109, 0, 0.061, 0.014, steel, 0.061, 32)
  cyl(tool, 0, -0.123, 0, 0.056, 0.017, cap, 0.056, 32)
  cyl(tool, 0, -0.135, 0, 0.049, 0.009, amber, 0.049, 32)
  for (let j = 0; j < 8; j++)
    bolt(tool, 0.046 * Math.cos((TAU * j) / 8), -0.134, 0.046 * Math.sin((TAU * j) / 8), 0.004, 'y')
  // Three looms run down the upper casting. Flexible tails enter the motors
  // without jumping between world frames during transfer.
  for (let j = 0; j < 3; j++) {
    const x = 0.02 * (j - 1)
    wire(
      shoulder,
      [
        [x, 0.027, 0.084],
        [x, 0.18, 0.122],
        [x, 0.175, 0.224],
        [x, 0.134, 0.477],
        [x, 0.138, 0.546],
      ],
      j === 1 ? 0.011 : 0.008,
      j === 0 ? blue : graph,
    )
    wire(
      elbow,
      [
        [x, 0.151, 0.094],
        [x, 0.146, 0.141],
        [x, 0.098, 0.326],
        [x, 0.099, 0.438],
      ],
      j === 1 ? 0.012 : 0.008,
      j === 0 ? blue : coal,
    )
  }
  for (let i = 0; i < 3; i++) {
    let q = i * 0.106
    box(shoulder, 0, 0.165 - 0.017 * i, 0.234 + q, 0.083, 0.033, 0.021, grey)
    box(elbow, 0, 0.136 - 0.021 * i, 0.149 + q, 0.081, 0.033, 0.019, grey)
  }
  const elbows = flex(shoulder, 0.016, coal, 25),
    endLoom = flex(elbow, 0.012, coal, 23)
  // Parallel jaws. The lower arms straddle the stem without crossing either saddle.
  box(tool, 0, -0.161, 0, 0.132, 0.044, 0.071, graph)
  box(tool, 0, -0.147, 0.002, 0.143, 0.02, 0.074, steel)
  box(tool, 0, -0.167, 0.038, 0.067, 0.026, 0.006, cap)
  box(tool, 0.023, -0.167, 0.041, 0.009, 0.01, 0.003, green)
  for (let side of [-1, 1]) {
    ax(tool, 0, -0.184, side * 0.022, 0.004, 0.118, steel)
    for (let j of [-1, 1]) bolt(tool, j * 0.057, -0.149, 0.04 * side, 0.003, 'z')
  }
  const jaws = [-1, 1].map((s) => {
    const g = group(tool)
    g.name = s < 0 ? 'Left pad' : 'Right pad'
    box(g, s * 0.011, -0.185, 0, 0.023, 0.019, 0.059, alu)
    box(g, s * 0.01, -0.213, 0, 0.012, 0.058, 0.023, steel)
    box(g, s * 0.01, -0.216, 0.014, 0.009, 0.034, 0.006, amber)
    box(g, s * 0.007, -W, 0, 0.008, 0.023, 0.085, cap)
    for (let side of [-1, 1]) {
      let pad = box(g, s * 0.002, -W, side * 0.029, 0.004, 0.019, 0.021, rubber)
      pad.name = 'Silicone contact'
      bolt(g, s * 0.012, -W, side * 0.029, 0.0025)
    }
    return g
  })
  // Matched indexed carriers. The hood conceals the belt return, the flower
  // enters from under the left hood and leaves under the right.
  const carriers = [],
    marks = []
  for (let s of [-1, 1]) {
    const p = group(root, s * 1.192, 0, 0.404)
    for (let i of [-1, 1]) for (let j of [-1, 1]) leg(p, i * 0.643, j * 0.292, 0.809)
    for (let j of [-1, 1]) {
      box(p, 0, 0.277, j * 0.291, 1.27, 0.038, 0.038, steel)
      box(p, 0, 0.803, j * 0.346, 1.546, 0.128, 0.048, alu)
      box(p, 0, 0.754, j * 0.373, 1.556, 0.019, 0.012, graph)
      box(p, 0, 0.854, j * 0.374, 1.556, 0.013, 0.009, grey)
      for (let i = 0; i < 11; i++) bolt(p, -0.709 + i * 0.142, 0.791, j * 0.376, 0.007, 'z')
    }
    box(p, 0, 0.802, 0, 1.54, 0.079, 0.659, graph)
    box(p, 0, 0.859, 0, 1.471, 0.046, 0.646, belt)
    for (let i of [-1, 1]) {
      ax(p, i * 0.736, 0.82, 0, 0.062, 0.667, grey, 'z')
      ax(p, i * 0.735, 0.82, 0.375, 0.042, 0.024, cap, 'z')
      ax(p, i * 0.735, 0.82, 0.391, 0.019, 0.013, steel, 'z')
    }
    for (let j = 0; j < 5; j++) {
      let car = group(p)
      car.name = (s < 0 ? 'Feed' : 'Receiver') + ' nest ' + j
      carriers.push({ car, j, s })
      box(car, 0, 0.891, -0.085, 0.079, 0.018, 0.374, graph)
      for (let dz of [-0.128, 0.122]) {
        const z = GZ - 0.404 + dz
        box(car, 0, 0.924, z, 0.052, 0.057, 0.032, steel)
        box(car, 0, 0.967, z, 0.071, 0.031, 0.032, cap)
        for (let q of [-1, 1])
          beam(car, [q * 0.007, 0.981, z], [q * 0.03, 1.006, z], 0.009, 0.029, bright)
        box(car, 0, 0.982, z, 0.011, 0.001, 0.028, rubber)
      }
      box(car, 0, 0.891, 0.258, 0.037, 0.016, 0.079, s > 0 ? mint : bright)
      for (let j = 0; j < 3; j++) box(car, 0.011, 0.892, -0.304 + 0.031 * j, 0.029, 0.008, 0.012, alu)
    }
    // Discharge guard. The dark return throat is open on the loading side.
    let u = group(p, s * 0.495, 0, 0)
    box(u, 0, 1.179, 0, 0.574, 0.05, 0.733, ivory)
    for (let j of [-1, 1]) {
      box(u, 0, 1.004, j * 0.354, 0.573, 0.301, 0.024, ivory)
      box(u, 0, 1.073, j * 0.37, 0.577, 0.026, 0.012, graph)
      for (let k = 0; k < 4; k++)
        bolt(u, k % 2 === 0 ? -0.239 : 0.239, k < 2 ? 0.893 : 1.14, j * 0.369, 0.007, 'z')
    }
    box(u, 0.266 * s, 1.032, 0, 0.038, 0.272, 0.687, graph)
    label(u, s < 0 ? '01   /   FEED' : '02   /   OUT', 0, 1.005, 0.372, 0.36, 0.068, graph, ivory)
    label(p, s < 0 ? 'PICK   A' : 'PLACE   B', -0.39 * s, 0.811, 0.376, 0.283, 0.063, graph, ivory)
    for (let i of [-1, 1]) box(p, -0.508 * s + i * 0.043, 0.87, 0.33, 0.019, 0.008, 0.031, bright)
    // Angled paired optical heads give a clear vertical approach to the stem.
    const scan = group(p, 0.018 * s, 0, -0.362)
    box(scan, 0, 1.232, 0, 0.049, 0.808, 0.058, steel)
    box(scan, 0, 1.252, 0.033, 0.011, 0.75, 0.009, graph)
    box(scan, 0, 1.592, 0.152, 0.066, 0.064, 0.352, alu)
    for (let i of [-1, 1]) box(scan, i * 0.034, 1.594, 0.14, 0.006, 0.012, 0.303, graph)
    beam(scan, [0, 1.412, 0.012], [0, 1.571, 0.211], 0.03, 0.031, grey)
    const cam = group(scan, 0, 1.535, 0.31)
    cam.rotation.z = -s * 0.751
    box(cam, 0, 0, 0, 0.117, 0.081, 0.13, graph)
    box(cam, 0, 0.036, 0, 0.134, 0.023, 0.14, amber)
    cyl(cam, 0, -0.056, 0, 0.047, 0.046, grey, 0.05, 32)
    cyl(cam, 0, -0.081, 0, 0.048, 0.014, mint, 0.048, 32)
    cyl(cam, 0, -0.091, 0, 0.029, 0.017, black, 0.029, 32)
    cyl(cam, 0, -0.102, 0, 0.022, 0.008, blue, 0.022, 32)
    for (let j = 0; j < 4; j++) box(cam, 0, 0.022 - j * 0.012, 0.065, 0.086, 0.004, 0.005, steel)
    let LED = group(p, -s * 0.512, 0.892, 0.318)
    box(LED, 0, 0, 0, 0.147, 0.027, 0.038, graph)
    let status = box(LED, 0, 0.012, 0.018, 0.115, 0.012, 0.008, green)
    marks.push({ s, status })
    wire(
      scan,
      [
        [0, 1.555, 0.269],
        [0.064, 1.64, 0.218],
        [0.049, 1.632, 0.012],
        [0.044, 1.504, -0.046],
        [0.037, 0.78, -0.034],
      ],
      0.009,
      coal,
    )
  }
  // Drive panel, tactile controls, work order reader and isolated air pair.
  const hmi = group(root, 1.746, 1.412, 0.604)
  hmi.rotation.y = -0.282
  hmi.rotation.x = -0.174
  box(hmi, 0, -0.121, -0.116, 0.066, 0.341, 0.069, grey)
  box(hmi, 0, 0, 0, 0.382, 0.264, 0.072, cap)
  box(hmi, 0, 0.013, 0.04, 0.351, 0.216, 0.018, coal)
  label(hmi, 'R&D    /    STEM  01', 0, 0.086, 0.052, 0.329, 0.051, graph, ivory)
  label(hmi, 'R  016', -0.068, 0.022, 0.053, 0.185, 0.047, teal, pearl)
  for (let j = 0; j < 7; j++)
    box(hmi, -0.144 + j * 0.024, -0.046, 0.052, 0.015, 0.035 + Math.sin(j * 0.86) * 0.022, 0.004, mint)
  for (let j = 0; j < 3; j++)
    ax(hmi, 0.094 + j * 0.025, -0.029, 0.055, 0.007, 0.014, [green, steel, yellow][j], 'z', 12)
  const light = group(root, -1.77, 1.19, 0.245)
  cyl(light, 0, 0.15, 0, 0.014, 0.302, grey)
  for (let j = 0; j < 3; j++) {
    cyl(light, 0, 0.328 + 0.056 * j, 0, 0.03, 0.055, [green, amber, '#a9422e'][j])
    cyl(light, 0, 0.356 + 0.056 * j, 0, 0.031, 0.007, graph)
  }
  // A single transport object is used before pickup, during transfer and
  // after release. Calyx, leaflet venation and layered recurved petals.
  const rose = group(root)
  rose.name = 'Tracked rose R016'
  ax(rose, 0, 0, 0.084, STEM, 0.538, '#437440', 'z', 16)
  ax(rose, 0, 0, -0.186, 0.00342, 0.002, '#cee39c', 'z', 16)
  for (let j = 0; j < 3; j++) {
    const k = group(rose, 0, 0, 0.164 + j * 0.056)
    k.rotation.z = PI * 0.154 + j * 2.39
    rod(k, [0, 0, 0], [0.06, 0.004, 0.062], 0.00151, '#345c24')
    for (let m = 0; m < 3; m++) {
      const leaf = group(k, m ? 0.035 : 0.054, 0, m ? 0.037 : 0.056)
      leaf.rotation.y = m ? 1.63 : 0.65
      leaf.rotation.z = m === 2 ? 1.21 : m === 1 ? -1.28 : 0
      let pts = [],
        idx = [],
        len = m ? 0.057 : 0.079
      for (let i = 0; i <= 16; i++) {
        let u = i / 16,
          b = 0.018 * Math.sin(u * PI) ** 0.84 * (i % 2 ? 1.07 : 0.96)
        for (let q of [-1, 0, 1]) pts.push(b * q, 0.012 * u * u + Math.abs(q) * b * 0.29, len * u)
        if (i > 0)
          for (let q = 0; q < 2; q++) {
            let l = i * 3 + q
            idx.push(l - 3, l - 2, l + 1, l - 3, l + 1, l)
          }
      }
      mesh(leaf, pts, idx, m ? '#28572d' : '#386834', null, 0)
      rod(leaf, [0, 0.0004, 0], [0, 0.005, len * 0.64], 0.00062, '#779949')
    }
  }
  const head = group(rose, 0, 0, 0.345)
  head.rotation.x = -0.129
  sphere(head, 0, 0, 0.006, 0.013, 0.013, 0.019, '#60814a')
  for (let j = 0; j < 7; j++) {
    let sp = group(head)
    sp.rotation.z = (j * TAU) / 7
    let calyx = sphere(sp, 0.016, 0, 0.009, 0.004, 0.006, 0.027, '#406837')
    calyx.rotation.y = 0.818
  }
  const petals = [],
    index = [],
    colors = []
  for (let i = 0; i < 38; i++) {
    const start = petals.length / 3,
      v = i / 37,
      r = 0.007 + 0.05 * v,
      angle = i * 2.39996
    const N = 13,
      M = 10
    for (let j = 0; j <= M; j++)
      for (let q = 0; q <= N; q++) {
        const f = j / M,
          u = (q / N) * 2 - 1,
          w = 1 - u * u,
          phi = angle + u * (0.88 - 0.245 * v) * (0.55 + 0.49 * f) + f * 0.33
        const radial =
          (0.003 + r * Math.sin(f * (2.34 - v * 0.91))) * (1 + 0.095 * w) -
          r * 0.18 * f ** 5 * (1 - v) +
          0.004 * f * f * Math.sin(2.5 * phi)
        const d =
          0.008 +
          0.072 * f * (1 - 0.32 * v) +
          0.01 * f * w -
          0.01 * v * f ** 6 +
          0.0021 * f * Math.cos(phi * 8)
        petals.push(radial * Math.cos(phi), radial * Math.sin(phi), d)
        let hi = 0.6 + 0.38 * f + 0.03 * Math.sin(i * 3.76)
        colors.push(
          0.96 * hi,
          0.015 + 0.062 * f + 0.095 * v * f ** 5,
          0.042 + 0.055 * f + 0.133 * v * f ** 5,
        )
        if (j && q) {
          const a = start + j * (N + 1) + q
          index.push(a - N - 2, a - N - 1, a, a - N - 2, a, a - 1)
        }
      }
  }
  const petal = mesh(head, petals, index, '#ffffff', colors, 0)
  petal.geometry.userData.petal = 1
  // All joint angles come from the same continuous trajectory as the tracked
  // bloom. Each finger has a numerical closed offset equal to the stem radius.
  const turn = (x, y, z, q) => new V(x, y, z).applyAxisAngle(new V(1, 0, 0), q)
  function animate(time) {
    const q = pose(time)
    base.rotation.y = q.yaw
    shoulder.rotation.x = -q.a
    elbow.rotation.x = q.a - q.b
    wrist.rotation.x = q.b
    tool.rotation.y = q.spin - q.yaw
    jaws[0].position.x = -q.gap
    jaws[1].position.x = q.gap
    elbows(
      new V(0, 0.138, 0.546),
      new V(0, 0.239, A + 0.057),
      turn(0, 0.314, 0.043, q.a - q.b).add(new V(0, 0, A)),
      turn(0, 0.151, 0.094, q.a - q.b).add(new V(0, 0, A)),
    )
    endLoom(
      new V(0, 0.099, 0.438),
      new V(0.09, 0.141, 0.555),
      turn(0.139, 0.078, -0.019, q.b).add(new V(0, 0, B)),
      turn(0.102, 0.015, 0, q.b).add(new V(0, 0, B)),
    )
    rose.position.set(...q.stem.slice(0, 3))
    rose.rotation.y = q.stem[3]
    for (const { car, j, s } of carriers) {
      const d = s === -1 ? q.inRun : q.outRun
      car.position.x = remainder(-s * 0.512 + j * 0.32 + 0.96 * d + 0.8, 1.6) - 0.8
      const ratio = Math.abs(car.position.x)
      car.position.y = ratio > 0.719 ? -0.08 * ease((ratio - 0.719) / 0.075) : 0
      car.scale.setScalar(1 - 0.9999 * ease((ratio - 0.711) / 0.073))
    }
    for (const { status, s } of marks)
      status.scale.x = (s === -1 ? q.t >= 1.23 && q.t <= 3.36 : q.t > 7.22 && q.t < 8.94) ? 0.115 : 0.012
  }
  animate(0)
  tick(base, animate)
  tick(rose, () => {})
  for (const { car } of carriers) tick(car, () => {})
  for (const { status } of marks) tick(status, () => {})
  tag(-1.23, 1.652, 0.316, 'Vision gate')
  tag(-0.679, 1.016, 0.678, 'Stem cradle')
  tag(0.077, 1.767, -0.444, 'Joint drive')
  tag(0.012, 1.428, 0.512, 'Compliant grip')
  tag(0.681, 1.016, 0.678, 'Release check')
  return { target: [0.09, 0.88, 0.04], pos: [3.07, 2.66, 4.85], span: 4.62 }
}
