// NJ grading and short-hold cutaway. Equipment envelopes are illustrative.
export function build(c) {
  const {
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
  const steel = '#a3b5ba',
    silver = '#d3dedd',
    porcelain = '#e9eee9',
    graphite = '#283c44',
    petrol = '#244953',
    aqua = '#1a938f',
    jade = '#39877b',
    black = '#182831',
    yellow = '#f6b748',
    brick = '#b64c3d',
    leaf = '#376949',
    ice = '#cadae0',
    navy = '#345776'
  const petals = ['#d84154', '#faab8d', '#f9dab5', '#e192ae', '#bc3459', '#e77956', '#f5eee4', '#f9be5d']
  const pi = Math.PI,
    tau = 2 * pi
  floor(36, 22)
  const plane = (x, z, w, d, col, y = 0.008) => box(root, x, y, z, w, 0.009, d, col)
  const stripe = (x, z, w, d, col = porcelain) => plane(x, z, w, d, col, 0.018)
  const stencil = (s, x, z, w, h = 0.43, bg = petrol) =>
    label(root, s, x, 0.034, z, w, h, bg, '#ffffff', true)
  const pin = (p, x, y, z, r, h, col) => {
    const n = cyl(p, x, y, z, r, h, col)
    n.rotation.x = pi / 2
    return n
  }
  const across = (p, x, y, z, r, h, col) => {
    const n = cyl(p, x, y, z, r, h, col)
    n.rotation.z = pi / 2
    return n
  }
  function post(x, z) {
    box(root, x, 0.032, z, 0.33, 0.06, 0.33, graphite)
    cyl(root, x, 0.45, z, 0.096, 0.85, yellow)
    for (const y of [0.57, 0.74]) cyl(root, x, y, z, 0.097, 0.065, graphite)
  }
  function panel(x, y, z, w = 0.37) {
    box(root, x, y, z, w, 0.32, 0.12, graphite)
    box(root, x, y + 0.027, z + 0.066, w * 0.87, 0.206, 0.018, '#648d96')
    for (let i = 0; i < 3; i++)
      pin(root, x + w * (i - 1) * 0.25, y - 0.118, z + 0.07, 0.018, 0.018, [jade, yellow, brick][i])
  }
  function table(x, z, w, d = 1.05, h = 0.93) {
    for (const side of [-1, 1]) {
      for (const end of [-1, 1])
        box(root, x + end * (w * 0.5 - 0.09), h / 2, z + side * (d * 0.5 - 0.09), 0.059, h, 0.059, steel)
      box(root, x, 0.22, z + side * (d * 0.5 - 0.09), w - 0.15, 0.055, 0.055, steel)
    }
    box(root, x, h - 0.066, z, w - 0.08, 0.085, d - 0.07, petrol)
    box(root, x, h, z, w, 0.055, d, silver)
  }
  function bucket(p, x, y, z, col = graphite) {
    cyl(p, x, y + 0.154, z, 0.084, 0.304, col, 0.109, 12)
    cyl(p, x, y + 0.3, z, 0.114, 0.021, steel, 0.114, 12)
    cyl(p, x, y + 0.313, z, 0.103, 0.008, black, 0.103, 12)
  }
  // CC nominal 1350 x 565 x 1900 mm. Crop counts here depict color and fill, not inventory.
  function cart(x, z, yaw = 0, kind = 0, seed = 0) {
    const p = group(root, x, 0, z)
    p.rotation.y = yaw
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const u = a * 0.63,
          v = b * 0.24
        box(p, u, 1.02, v, 0.037, 1.76, 0.037, steel)
        pin(p, u * 0.92, 0.069, v * 0.83, 0.066, 0.042, black)
        pin(p, u * 0.92, 0.069, v * 0.83, 0.028, 0.05, silver)
      }
    for (let j = 0; j < 2; j++) {
      const y = 0.17 + j * 0.854
      box(p, 0, y, 0, 1.35, 0.06, 0.565, steel)
      box(p, 0, y + 0.035, 0, 1.29, 0.013, 0.532, '#85745f')
      box(p, -0.42, y, 0.288, 0.19, 0.044, 0.012, jade)
      if (kind === 1) {
        // vented cartons
        for (let n = 0; n < 3; n++) {
          const a = y + 0.146 + n * 0.215
          box(p, 0, a, 0, 1.18, 0.2, 0.504, n === 2 ? '#ceb897' : '#b79a74')
          for (const k of [-1, 1]) {
            box(p, k * 0.384, a, 0, 0.022, 0.206, 0.509, porcelain)
            box(p, k * 0.598, a, 0, 0.018, 0.061, 0.228, black)
          }
          box(p, -0.17, a, 0.255, 0.21, 0.104, 0.012, porcelain)
        }
      } else if (kind !== -1) {
        for (let u = 0; u < 4; u++)
          for (let v = 0; v < 2; v++) {
            const xx = (u - 1.5) * 0.304,
              zz = (v - 0.5) * 0.251
            bucket(p, xx, y + 0.044, zz, kind === 3 ? '#557479' : petrol)
            if (kind === 2) continue
            const top = y + 0.635 + ((seed + u + v * 2) % 4) * 0.021,
              col = petals[(seed + u + 2 * j) % 8]
            cyl(p, xx, (top + y + 0.34) / 2, zz, 0.051, top - y - 0.34, leaf, 0.103, 8)
            sphere(p, xx, top, zz, 0.124, 0.082, 0.112, leaf)
            for (let j = 0; j < 3; j++)
              sphere(
                p,
                xx + 0.064 * Math.cos(j * 2.1),
                top + 0.067 + 0.03 * (j % 2),
                zz + 0.056 * Math.sin(j * 2.1),
                0.054,
                0.059,
                0.052,
                col,
              )
          }
      }
    }
    return p
  }
  // The walk-in rooms are exposed from the front. The roof and most front panels are omitted.
  const rooms = [
    [-17.65, -6.1, '01   DRY  /  0–1°C', navy, '#bbcdd5'],
    [-6.1, 5.9, '02   WET  /  2–5°C', aqua, '#bbd5d4'],
    [5.9, 17.65, '03   QA  /  VASE STUDY', petrol, '#dcded6'],
  ]
  function fan(x, y, z, r, spin = false) {
    pin(root, x, y, z, r, 0.11, graphite)
    const rotor = group(root, x, y, z + 0.061)
    for (let k = 0; k < 5; k++) {
      const a = (k * tau) / 5
      const blade = box(
        rotor,
        r * 0.51 * Math.cos(a),
        r * 0.51 * Math.sin(a),
        0,
        0.77 * r,
        0.23 * r,
        0.021,
        steel,
      )
      blade.rotation.z = a + 0.28
    }
    if (spin)
      tick(rotor, (t) => {
        rotor.rotation.z = -t * 6
      })
    pin(root, x, y, z + 0.092, r * 0.18, 0.084, black)
    for (let k = -2; k <= 2; k++)
      box(root, x, y + r * k * 0.33, z + 0.144, 1.87 * r, 0.012, 0.009, graphite)
  }
  function cooler(x) {
    box(root, x, 3.33, -9.914, 3.58, 0.96, 0.89, silver)
    box(root, x, 2.805, -9.92, 3.66, 0.095, 0.93, steel)
    for (let j = -1; j <= 1; j++) fan(x + 1.09 * j, 3.32, -9.445, 0.426, j === 0)
    for (const a of [-1, 1])
      rod(root, [x + a * 1.53, 3.69, -9.725], [x + a * 1.53, 4.24, -9.725], 0.025, steel)
  }
  for (const [a, b, name, col, ground] of rooms) {
    const mid = (a + b) / 2,
      w = b - a
    plane(mid, -6.79, w, 7.35, ground)
    box(root, mid, 2.12, -10.535, w, 4.24, 0.159, porcelain)
    for (let k = a + 0.3; k < b; k += 1.1) box(root, k, 2.12, -10.448, 0.017, 4.22, 0.018, steel)
    for (const x of [a, b]) box(root, x, 2.12, -6.83, 0.128, 4.24, 7.5, porcelain)
    for (const s of [-1, 1])
      box(root, mid + s * (w / 4 + 0.83), 0.41, -3.143, w / 2 - 1.62, 0.813, 0.13, silver)
    for (const s of [-1, 1])
      glass(root, mid + s * (w / 4 + 0.83), 1.33, -3.143, w / 2 - 1.73, 1.022, 0.046, 0.148, '#8ec5ca')
    for (const s of [-1, 1]) {
      box(root, mid + s * 1.62, 1.413, -3.14, 0.106, 2.826, 0.21, col)
      box(root, mid + s * (w / 4 + 0.83), 1.88, -3.14, w / 2 - 1.62, 0.065, 0.136, col)
      post(mid + s * 1.89, -2.79)
    }
    box(root, mid, 2.821, -3.14, 3.365, 0.23, 0.242, col)
    for (let i = 0; i < 3; i++)
      glass(root, mid - 1.414 + 0.22 * i, 1.377, -3.121, 0.232, 2.691, 0.027, 0.205)
    box(root, a + 0.012, 2.11, -3.14, 0.19, 4.22, 0.21, col)
    box(root, mid, 4.22, -10.46, w, 0.098, 0.304, col)
    label(root, name, mid, 2.867, -3.011, 3.288, 0.27, col)
    for (const j of [-1, 1]) {
      box(root, mid + j * 3.39, 4.153, -7.43, 0.127, 0.071, 5.144, silver)
      box(root, mid + j * 3.39, 4.113, -7.43, 0.097, 0.017, 5.053, '#fffde4')
    }
    panel(mid + 2.75, 1.205, -3.038, 0.475)
    box(root, mid + 2.75, 0.663, -3.087, 0.044, 1.05, 0.063, steel)
    if (a < 5) cooler(mid)
  }
  // Circulation pipes, risers, service brackets and floor markings.
  for (let k = 0; k < 3; k++) {
    const col = [petrol, aqua, steel][k],
      z = -10.31 + k * 0.193
    across(root, -6.52, 4.47, z, 0.056, 21.92, col)
    cyl(root, -17.463, 2.29, z, 0.056, 4.4, col)
    for (const x of [-16, -13, -10, -7, -4, -1, 2, 4])
      box(root, x, 4.375, z, 0.053, 0.035, 0.21, graphite)
  }
  for (let i = 0; i < 4; i++) {
    const x = -16.15 + i * 2.856
    box(root, x, 1.124, -8.987, 2.184, 2.21, 0.76, petrol)
    for (let j = 0; j < 14; j++) box(root, x, 0.16 + j * 0.146, -8.596, 1.986, 0.052, 0.064, steel)
    for (const s of [-1, 1]) box(root, x + s * 1.009, 1.135, -7.62, 0.096, 2.25, 2.093, steel)
    box(root, x, 2.278, -7.651, 2.117, 0.109, 2.18, navy)
    fan(x, 2.612, -8.705, 0.298)
    cart(x, -7.5, 0, 1)
  }
  for (const k of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = -0.1 + k * (2.163 + (j % 2) * 1.72),
        z = -8.025 + Math.floor(j / 2) * 2.24
      stripe(x, z, 1.55, 0.745, porcelain)
      cart(x, z, 0, 0, j + 2 * (k + 1))
    }
    for (let j = 0; j < 4; j++) stripe(-0.1 + k * 1.21, -8.96 + j * 1.44, 0.057, 0.81, aqua)
  }
  for (let k = 0; k < 8; k++) stripe(-15.2 + k * 4.3, -1.54, 2.154, 0.067, porcelain)
  for (const z of [-2.65, -0.38, 7.49, 9.713]) stripe(0, z, 34.6, 0.079, yellow)
  for (const x of [-12, -4, 4, 11]) {
    for (const s of [-1, 1]) {
      box(root, x, 0.023, 8.6 + s * 0.191, 0.721, 0.014, 0.091, porcelain, s * 0.55)
      box(root, x, 0.023, -1.582 + s * 0.191, 0.721, 0.014, 0.091, porcelain, -s * 0.55)
    }
  }
  // Controlled vase room. Daylight and humidity targets are test inputs only.
  for (let r = 0; r < 2; r++) {
    const z = -8.821 + r * 2.129
    table(11.53, z, 8.72, 1.0, 0.855)
    for (let j = 0; j < 13; j++) {
      const x = 7.69 + 0.651 * j
      cyl(root, x, 1.028, z, 0.079, 0.281, r ? '#b4d1d0' : '#c0cdd8', 0.06)
      cyl(root, x, 1.176, z, 0.067, 0.018, porcelain)
      bunch(root, x, 1.135, z, 0.405 + 0.044 * (j % 3), petals[(j + r * 2) % 8], 3, (j + r) % 4)
      box(root, x, 0.905, z + 0.273, 0.19, 0.02, 0.104, petrol)
    }
    for (const x of [7.415, 11.536, 15.611]) box(root, x, 1.641, z - 0.398, 0.043, 1.568, 0.043, steel)
    box(root, 11.53, 2.457, z - 0.015, 8.37, 0.084, 0.59, porcelain)
    for (let t = 0; t < 5; t++)
      box(root, 8.18 + t * 1.673, 2.401, z - 0.015, 1.546, 0.035, 0.375, '#fffee2')
  }
  table(8.49, -4.292, 3.564, 0.908, 0.886)
  for (const i of [-1, 1]) {
    const x = 8.49 + i * 0.728
    box(root, x, 0.958, -4.292, 0.54, 0.063, 0.28, graphite)
    box(root, x, 1.213, -4.435, 0.053, 0.432, 0.062, steel)
    box(root, x, 1.429, -4.435, 0.684, 0.413, 0.065, graphite)
    box(root, x, 1.429, -4.395, 0.631, 0.356, 0.015, '#6b98a5')
    for (let j = 0; j < 5; j++)
      box(root, x - 0.23 + j * 0.113, 1.283 + 0.019 * j, -4.381, 0.084, 0.057 + j * 0.042, 0.011, silver)
  }
  person(root, 14.25, 0, -5.515, pi, porcelain)
  for (const x of [13.88, 15.52]) {
    box(root, x, 0.503, -4.251, 1.572, 1.005, 0.814, porcelain)
    for (let j = 0; j < 3; j++) {
      box(root, x, 0.198 + j * 0.302, -3.824, 1.38, 0.27, 0.048, ice)
      box(root, x, 0.226 + j * 0.302, -3.793, 0.254, 0.047, 0.048, graphite)
    }
  }
  // Main belt feeds along X. Open covers reveal the four-camera inspection gate.
  function conveyor(x, z, w, d, y = 0.935) {
    box(root, x, y - 0.208, z, w, 0.26, d, petrol)
    box(root, x, y - 0.039, z, w, 0.076, d - 0.05, graphite)
    for (const sign of [-1, 1]) {
      box(root, x, y - 0.056, z + sign * d * 0.5, w, 0.109, 0.055, steel)
      for (let i = 0, n = Math.ceil(w / 1.7); i <= n; i++) {
        const xx = x - (w - 0.26) * 0.5 + (i * (w - 0.26)) / n,
          zz = z + sign * (d * 0.5 - 0.063)
        box(root, xx, (y - 0.179) / 2, zz, 0.068, y - 0.182, 0.068, steel)
        cyl(root, xx, 0.053, zz, 0.079, 0.082, black)
      }
    }
    for (let a = -w * 0.5 + 0.23; a < w * 0.5; a += 0.258)
      box(root, x + a, y + 0.004, z, 0.017, 0.013, d - 0.112, '#708489')
  }
  conveyor(-6.712, 2.039, 20.31, 1.488)
  const gateX = -10.08
  for (const x of [gateX - 1.095, gateX + 1.095]) {
    for (const z of [1.311, 2.774]) box(root, x, 1.606, z, 0.082, 1.421, 0.082, silver)
    box(root, x, 2.304, 2.039, 0.121, 0.123, 1.531, steel)
    box(root, x, 2.226, 2.039, 0.075, 0.034, 1.419, '#e5f6f6')
  }
  box(root, gateX, 2.393, 2.039, 2.391, 0.178, 1.621, porcelain)
  box(root, gateX, 2.355, 2.862, 2.397, 0.183, 0.072, petrol)
  glass(root, gateX, 1.651, 2.764, 2.064, 1.21, 0.036, 0.157)
  glass(root, gateX, 1.651, 1.351, 2.064, 1.21, 0.036, 0.18)
  label(root, 'RGB  /  IR     04', gateX, 2.35, 2.904, 1.52, 0.16, petrol)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const x = gateX + a * 0.535,
        z = 2.039 + b * 0.387
      box(root, x, 2.111, z, 0.218, 0.281, 0.264, graphite)
      cyl(root, x, 1.909, z, 0.081, 0.131, black)
      cyl(root, x, 1.833, z, 0.059, 0.025, b === 1 ? '#ba6568' : aqua)
      box(root, x, 1.005, z, 0.033, 0.008, 0.559, b === 1 ? '#c76659' : '#85ffff')
    }
  // Trim and reject module
  box(root, -7.828, 1.405, 2.038, 1.266, 0.617, 1.543, porcelain)
  for (const z of [1.324, 2.744]) box(root, -7.828, 1.005, z, 1.29, 0.225, 0.081, steel)
  box(root, -7.828, 1.552, 2.821, 1.25, 0.231, 0.071, aqua)
  panel(-7.828, 1.254, 2.844, 0.525)
  cyl(root, -8.294, 2.021, 1.515, 0.034, 0.574, graphite)
  for (let k = 0; k < 3; k++)
    cyl(root, -8.294, 2.191 + k * 0.107, 1.515, 0.069, 0.097, [aqua, yellow, brick][k])
  const interval = 1.2,
    cycle = 6 * interval,
    beltSpeed = 8.784 / cycle
  const ramp = (u) => 0.5 - 0.5 * Math.cos(pi * Math.max(0, Math.min(1, u)))
  const slide = (u) => ramp((u - 0.24) / 0.82)
  const stationColors = [0, 1, 4, 6, 3, 5]
  for (let j = 0; j < 6; j++) {
    const p = group(root, 0, 0.989, 2.478)
    p.rotation.x = -pi / 2
    flower(p, 0, 0, 0, 0.73, petals[stationColors[(6 - j) % 6]], 0)
    tick(p, (t) => {
      p.position.x = -16.584 + ((t + j * interval) % cycle) * beltSpeed
    })
  }
  for (let j = 0; j < 6; j++) {
    const x = -6.274 + 1.73 * j
    const col = [aqua, navy, petrol, aqua, navy, brick][j]
    for (const s of [-1, 1]) {
      box(root, x + s * 0.559, 0.41, 3.447, 0.061, 0.809, 1.061, steel)
      box(root, x + s * 0.557, 0.861, 3.262, 0.062, 0.209, 1.424, silver)
      box(root, x + s * 0.651, 1.491, 2.362, 0.071, 1.353, 0.071, steel)
    }
    box(root, x, 0.759, 3.448, 1.157, 0.09, 1.146, graphite)
    box(root, x, 2.148, 2.362, 1.394, 0.23, 0.216, porcelain)
    box(root, x, 0.626, 4.063, 1.187, 0.206, 0.105, col)
    label(root, j === 5 ? 'QC' : 'G0' + (j + 1), x, 0.629, 4.132, 0.612, 0.175, col)
    for (let i = 0; i < 4; i++) {
      const p = group(root, x + [-0.457, -0.297, 0.297, 0.457][i], 0.875, 3.778 - (i % 2) * 0.09)
      p.rotation.x = -pi * 0.5
      flower(p, 0, 0, 0, 0.645 + 0.066 * (i % 2), petals[stationColors[j]], 0)
    }
    const travel = (x + 7.8) / beltSpeed,
      launch = j * interval
    const n = travel + 2.3 > cycle ? 2 : 1
    // The moving conveyor singulates to a separate gripper per chute.
    for (let h = 0; h < n; h++) {
      const p = group(root, 0, 0.986, 2.478)
      p.rotation.x = -pi / 2
      flower(p, 0, 0, 0, 0.73, petals[stationColors[j]], 0)
      tick(p, (t) => {
        const age = (t + 4 * cycle - launch - h * cycle) % (n * cycle)
        const u = age - travel,
          out = slide(u),
          clear = ramp((u - 1.69) / 0.56)
        p.position.x = -7.8 + Math.min(travel, age) * beltSpeed
        p.position.y = 0.986 - 0.119 * out + 0.19 * Math.sin(pi * out) - 0.07 * clear
        p.position.z = 2.478 + 1.261 * out
        p.scale.setScalar(0.001 + 0.999 * (1 - clear))
      })
    }
    box(root, x, 2.112, 2.821, 0.103, 0.093, 1.582, steel)
    const push = group(root, x, 0, 2.133)
    box(push, 0, 1.732, 0, 0.068, 0.803, 0.08, graphite)
    box(push, 0, 1.332, 0, 0.225, 0.094, 0.148, yellow)
    const fingers = [-1, 1].map((s) => box(push, s * 0.082, 1.211, 0, 0.032, 0.181, 0.053, steel))
    tick(push, (t) => {
      const u = ((t + cycle * 5 - launch - travel + 0.44) % cycle) - 0.44
      const a = slide(u),
        back = ramp((u - 1.6) / 1.26),
        close = ramp((u + 0.014) / 0.22) - ramp((u - 1.07) / 0.208)
      const approach = ramp((u + 0.44) / 0.44),
        raise = ramp((u - 1.29) / 0.29)
      push.position.y = -0.171 * approach - 0.119 * a + 0.19 * Math.sin(pi * a) + 0.29 * raise
      push.position.z = 1.261 * (a - back)
      fingers.forEach((f, i) => (f.position.x = (i * 2 - 1) * (0.087 - 0.068 * close)))
    })
  }
  person(root, -13.178, 0, 3.451, pi, petrol)
  person(root, -15.298, 0, 0.632, 0, navy)
  person(root, -2.748, 0, 4.579, pi, petrol)
  cart(-16.412, 4.573, pi / 2, 0, 1)
  cart(-14.465, 4.884, pi / 2, 0, 4)
  table(-10.307, 5.696, 5.334, 1.099)
  for (let n = 0; n < 5; n++) {
    const x = -12.331 + n * 0.983
    bucket(root, x, 0.963, 5.648, petrol)
    bunch(root, x, 1.232, 5.648, 0.387, petals[(n + 2) % 8], 6, 2)
  }
  person(root, -9.615, 0, 6.731, pi, aqua)
  cart(-4.128, 6.243, 0, 0, 3)
  cart(0.043, 6.14, 0, 0, 4)
  stencil('MANUAL  /  LARGE HEADS', -10.341, 4.642, 4.778)
  stencil('01   /   VISION GRADING', -2.095, 5.337, 3.92)
  // Dirty inward returns, wash tunnel, clean buffer and metered filling run in a dedicated zone.
  plane(12.396, 3.508, 9.936, 7.436, '#bfcac9')
  for (const x of [7.484, 17.27]) stripe(x, 3.53, 0.082, 7.323, porcelain)
  for (const x of [7.68, 17.058]) for (const z of [0.179, 6.964]) post(x, z)
  for (const z of [3.078, 4.075]) {
    stripe(12.158, z, 8.492, 0.148, steel)
    for (let j = 0; j < 46; j++) stripe(8.045 + j * 0.181, z, 0.041, 0.124, graphite)
  }
  conveyor(12.38, 1.307, 8.282, 0.857, 0.757)
  box(root, 12.426, 1.346, 1.307, 4.17, 1.231, 1.154, silver)
  box(root, 12.426, 1.971, 1.307, 4.222, 0.109, 1.199, petrol)
  for (let j = 0; j < 3; j++) {
    const x = 10.999 + 1.443 * j
    box(root, x, 1.362, 1.903, 1.306, 0.986, 0.039, porcelain)
    box(root, x, 1.407, 1.931, 0.92, 0.515, 0.023, petrol)
    box(root, x, 1.407, 1.95, 0.771, 0.411, 0.025, '#61898e')
    box(root, x + 0.547, 1.433, 1.964, 0.038, 0.39, 0.049, graphite)
    cyl(root, x, 2.211, 1.307, 0.102, 0.397, steel)
  }
  across(root, 12.447, 2.442, 1.307, 0.107, 2.932, steel)
  panel(14.789, 1.418, 1.777, 0.455)
  for (let i = 0; i < 11; i++) {
    const p = group(root, 0, 1.086, 1.307)
    p.rotation.z = pi
    bucket(p, 0, 0, 0, graphite)
    tick(p, (t) => {
      p.position.x = 16.25 - ((t * 0.307 + i * 0.693) % 7.623)
    })
  }
  conveyor(12.293, 5.292, 8.237, 0.83, 0.754)
  for (let j = 0; j < 8; j++) bucket(root, 15.719, 1.444 + j * 0.092, 5.29, petrol)
  for (const x of [15.477, 15.95])
    for (const z of [4.999, 5.598]) box(root, x, 1.636, z, 0.044, 1.828, 0.044, steel)
  for (const y of [1.364, 2.543]) box(root, 15.712, y, 5.292, 0.615, 0.107, 0.703, aqua)
  for (let k = 0; k < 3; k++) {
    const x = 10.695 + k * 0.69
    cyl(root, x, 0.715, 4.547, 0.28, 1.338, porcelain)
    cyl(root, x, 1.377, 4.547, 0.284, 0.091, aqua)
    cyl(root, x, 1.611, 4.547, 0.038, 0.411, steel)
    rod(root, [x, 1.797, 4.547], [x, 1.812, 5.292], 0.035, steel)
    cyl(root, x, 1.516, 5.292, 0.046, 0.587, graphite)
    cyl(root, x, 1.236, 5.292, 0.057, 0.081, aqua)
  }
  for (const x of [10.196, 12.597]) box(root, x, 1.364, 5.646, 0.059, 1.219, 0.067, steel)
  box(root, 11.396, 1.958, 5.634, 2.496, 0.233, 0.178, petrol)
  label(root, 'FILL   /   CLEAN', 11.395, 1.959, 5.733, 1.98, 0.19, petrol)
  glass(root, 11.396, 1.298, 5.633, 2.334, 1.046, 0.022, 0.19)
  for (let j = 0; j < 11; j++) {
    const p = group(root, 0, 0.774, 5.29)
    bucket(p, 0, 0, 0, petrol)
    tick(p, (t) => {
      p.position.x = 15.759 - ((t * 0.298 + j * 0.663) % 7.293)
    })
  }
  person(root, 13.748, 0, 6.369, pi, navy)
  cart(16.4, 3.554, pi / 2, 2)
  cart(8.532, 3.413, pi / 2, -1)
  stencil('RETURNS  /  WASH', 12.371, 2.531, 3.459, 0.415, brick)
  stencil('02   /   CLEAN BUCKETS', 11.864, 6.522, 3.307)
  // Separated logistics lanes. A cycle loops when a trolley reaches the cutaway edge.
  for (let j = 0; j < 2; j++) {
    const p = cart(0, -1.578, 0, j === 0 ? 1 : 0, j + 2)
    tick(p, (t) => {
      const k = (t * 0.03125 + j * 0.5) % 1
      p.position.x = 16.562 - 33.124 * k
      p.position.y = 0
    })
  }
  const run = cart(0, 8.526, 0, 0, 1)
  tick(run, (t) => {
    const k = ((t + 15) % 34) / 34
    run.position.x = -16.618 + k * 33.236
  })
  stencil('CHILLED  TRANSFER', -0.395, 10.297, 4.616, 0.433, navy)
  for (const z of [1.889, 3.978, 6.222]) {
    for (const s of [-1, 1])
      box(root, 6.011 + s * 0.173, 0.024, z, 0.09, 0.016, 0.597, porcelain, -s * 0.636)
  }
  tag(-10.1, 2.77, 2.06, 'Rose grading')
  tag(-12.14, 3.23, -7.814, 'Cold pull-down')
  tag(-0.1, 3.365, -5.184, 'Wet hold')
  tag(11.616, 2.961, -7.597, 'Vase trials')
  tag(12.4, 2.725, 3.152, 'Bucket loop')
  tag(-0.15, 1.968, 7.819, 'Cart transfer')
  return { target: [0.65, 0.1, 1.7], pos: [17, 27, 36], span: 36 }
}
