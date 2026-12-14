// Eighteen long-stem garden roses. Units m, up Y, paper and petals are thin surfaces.
export function build(c) {
  const { root, T, group, rod, cyl, sphere, tag } = c
  const { sin, cos, PI, sqrt } = Math,
    TAU = PI * 2,
    V = (x, y, z) => new T.Vector3(x, y, z),
    Y = V(0, 1, 0),
    R = (a, h, r) => V(sin(a) * r, h, cos(a) * r)
  const deluxe = c.roseCount === 24,
    count = deluxe ? 24 : 18
  const bunch = group(root),
    stems = group(bunch),
    greens = group(bunch),
    collar = group(bunch),
    tie = group(bunch)
  stems.name = count + ' crimson roses'
  greens.name = '4 eucalyptus stems'
  collar.name = 'Folded collar'
  tie.name = 'Satin binding'
  const cache = new Map()
  // A Cartesian product surface with interpolated albedo.
  function surface(parent, N, M, sampler, col, rough = 0.8, metal = 0) {
    let p = [],
      k = [],
      rgb = []
    for (let i = 0; i <= M; i++)
      for (let j = 0; j <= N; j++) {
        const [q, clr] = sampler(j / N, i / M, j, i)
        p.push(...q.toArray())
        if (clr) rgb.push(...clr)
        if (i && j) {
          let b = i * (N + 1) + j
          k.push(b - N - 2, b - 1, b, b - N - 2, b, b - N - 1)
        }
      }
    let material = col + ',' + rough + ',' + metal + ',' + !!rgb.length
    if (!cache.has(material))
      cache.set(
        material,
        new T.MeshStandardMaterial({
          color: col,
          side: T.DoubleSide,
          vertexColors: !!rgb.length,
          roughness: rough,
          metalness: metal,
        }),
      )
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    if (rgb.length) g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    g.setIndex(k)
    g.computeVertexNormals()
    let a = new T.Mesh(g, cache.get(material))
    parent.add(a)
    return a
  }
  function path(p, pts, r, col) {
    for (let i = 1; i < pts.length; i++) rod(p, pts[i - 1].toArray(), pts[i].toArray(), r, col)
  }
  function plantLeaf(p, origin, dir, width, rot, clr, coin = false) {
    let a = group(p, ...origin.toArray())
    a.quaternion.setFromUnitVectors(Y, dir.clone().normalize())
    a.rotateY(rot)
    const l = dir.length()
    surface(
      a,
      4,
      14,
      (u, v, i, j) => {
        let w = (u - 0.5) * 2,
          d =
            width *
            (0.025 + Math.pow(Math.max(0, sin(v * PI)), coin ? 0.43 : 0.82)) *
            (coin ? 1 : j % 2 ? 1.05 : 0.97)
        let q = V(
          w * d + 0.08 * width * sin(v * PI),
          l * v,
          0.21 * d * Math.abs(w) + 0.11 * l * v * v - 0.085 * l * sin(PI * v) + 0.15 * w * d * v,
        )
        let s = 0.68 + 0.29 * v + 0.08 * Math.abs(w) + 0.036 * sin(v * 7)
        return [q, [s, s, s]]
      },
      clr,
    )
    let pts = []
    for (let j = 0; j <= 5; j++) {
      let v = j / 6
      pts.push(V(0.08 * width * sin(v * PI), l * v, 0.11 * l * v * v - 0.085 * l * sin(PI * v) + 0.00044))
    }
    path(a, pts, 0.00038, coin ? '#b9c4a4' : '#869451')
  }
  // Curled guard petals surround a raised, folded heart. Reuse three bloom meshes.
  const roseCache = []
  function rose(parent, id) {
    const variety = id % 3
    if (roseCache[variety]) {
      parent.add(roseCache[variety].clone())
      return
    }
    const bloom = group(parent)
    roseCache[variety] = bloom
    const positions = [],
      idx = [],
      rgb = [],
      N = 12,
      M = 8
    for (let i = 0; i < 39; i++) {
      const j0 = positions.length / 3,
        v = i / 38,
        theta = i * 2.399963 + variety * 0.18 + 0.036 * sin(i * 15.71)
      const base = 0.003 + 0.037 * v ** 0.92,
        wc = 0.94 - 0.238 * v
      for (let j = 0; j <= M; j++)
        for (let k = 0; k <= N; k++) {
          const f = j / M,
            u = (k / N) * 2 - 1,
            b = 1 - u * u
          const phi =
            theta +
            wc * u * (0.38 + 0.68 * f) +
            f * (0.55 - 0.2 * v) -
            0.21 * u * u * f +
            0.11 * f * f * sin(i * 5)
          const r =
            0.0028 +
            base * (0.13 + 0.9 * sin(f * (2.07 - 0.83 * v))) * (1 + 0.083 * b) +
            0.004 * v * f ** 6 * b -
            0.0024 * (1 - v) * f ** 3 +
            0.0013 * f * f * sin(phi * 6 + v * 8)
          const y =
            0.002 +
            f * (0.061 - 0.024 * v ** 1.65) +
            0.006 * f * b -
            0.007 * v * f ** 7 +
            0.002 * f * sin(phi * 5 + i * 1.7) +
            0.0023 * (1 - v) * f ** 5 * Math.abs(u)
          positions.push(r * sin(phi), y, r * cos(phi))
          let edge = f ** 6,
            light =
              0.091 +
              0.53 * f ** 1.65 +
              0.019 * sin(i * 8.5) +
              0.095 * b * f +
              0.038 * variety -
              0.079 * (1 - v) +
              edge * 0.068
          rgb.push(
            Math.max(0.014, light),
            0.0018 + 0.005 * f + 0.025 * edge,
            0.009 + 0.019 * f + 0.045 * edge,
          )
          if (j && k) {
            let a = j0 + j * (N + 1) + k
            idx.push(a - N - 2, a - 1, a, a - N - 2, a, a - N - 1)
          }
        }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    let o = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: '#ffffff',
        vertexColors: true,
        side: T.DoubleSide,
        roughness: 0.87,
        metalness: 0,
      }),
    )
    bloom.add(o)
    sphere(bloom, 0, 0.005, 0, 0.009, 0.014, 0.009, '#536e30')
    for (let j = 0; j < 5; j++) {
      const sp = group(bloom)
      sp.rotation.y = (j * TAU) / 5
      const leaf = sphere(sp, 0, 0.006, 0.015, 0.0044, 0.004, 0.019, '#4c6729')
      leaf.rotation.x = -0.61
    }
  }
  const t0 = 0.229
  function flower(index, ang, r, loc, len, pitch) {
    let p = group(stems)
    p.name = 'Rose ' + String(index + 1).padStart(2, '0')
    const knot = R(ang + 0.92, t0, loc),
      d = R(ang, cos(pitch), sin(pitch)),
      end = knot.clone().addScaledVector(d, -(t0 - 0.004) / d.y),
      top = end.clone().addScaledVector(d, len)
    let tube = rod(p, end.toArray(), top.toArray(), 0.00333, index % 2 ? '#517334' : '#416531')
    const cap = group(p, ...end.toArray())
    cap.quaternion.setFromUnitVectors(Y, d)
    cyl(cap, 0, -0.0003, 0, 0.0032, 0.00065, '#ceda8d')
    const head = group(p, ...top.toArray())
    head.quaternion.setFromUnitVectors(Y, d)
    head.rotateY(index * 10.936)
    head.rotateZ(0.07 * cos(index * 3.76))
    head.rotateX(0.052 * sin(index * 7.83))
    head.scale.setScalar(0.965 + 0.067 * sin(index * 17.7))
    rose(head, index)
    for (let j = 0; j < 2; j++) {
      const node = top.clone().addScaledVector(d, -0.103 - 0.052 * j),
        a = ang + 0.93 * (j ? 1 : -1),
        q = R(a, 0.042, 0.041),
        tip = node.clone().add(q)
      rod(p, node.toArray(), tip.toArray(), 0.00145, '#3c6833')
      for (let k = -1; k <= 1; k++) {
        const start = node.clone().addScaledVector(q, k === 0 ? 1 : 0.55)
        plantLeaf(
          p,
          start,
          R(a + k * 0.77, k ? 0.027 : 0.035, k ? 0.052 : 0.063),
          k ? 0.015 : 0.019,
          -a + k * 0.6 - 0.29,
          k ? '#275435' : '#345f36',
        )
      }
    }
  }
  flower(0, 0.29, 0, 0, 0.603, 0.014)
  for (let j = 0; j < (deluxe ? 8 : 6); j++)
    flower(
      j + 1,
      (j * TAU) / (deluxe ? 8 : 6) + 0.25,
      0.078,
      deluxe ? 0.01 : 0.0085,
      0.596 + 0.006 * sin(j * 8),
      (deluxe ? 0.241 : 0.207) + 0.01 * cos(j * 3),
    )
  for (let j = 0; j < (deluxe ? 15 : 11); j++)
    flower(
      j + (deluxe ? 9 : 7),
      (j * TAU) / (deluxe ? 15 : 11) + 0.012,
      0.146,
      deluxe ? 0.02 : 0.017,
      0.591 + 0.006 * cos(j * 4.43),
      (deluxe ? 0.469 : 0.401) + 0.014 * sin(j * 5),
    )
  // Four independent branching sprays of silver dollar eucalyptus.
  for (let j = 0; j < 4; j++) {
    const a = (TAU * j) / 4 + 0.59,
      p = group(greens)
    p.name = 'Eucalyptus ' + (j + 1)
    let start = R(a + 1, t0, 0.0216),
      p1 = R(a, 0.451, deluxe ? 0.158 : 0.148),
      p2 = R(a, 0.548 + 0.014 * cos(a) - (deluxe ? 0.021 : 0), deluxe ? 0.233 : 0.211)
    const base = R(a + 2.65, 0.012, 0.071)
    rod(p, base.toArray(), start.toArray(), 0.0029, '#7e6842')
    rod(p, start.toArray(), p1.toArray(), 0.0027, '#715837')
    for (let s = -1; s <= 1; s++) {
      let src = p1.clone().lerp(start, s ? 0.18 : 0),
        dest = s ? R(a + 0.5 * s, 0.539 + 0.014 * s - (deluxe ? 0.014 : 0), deluxe ? 0.215 : 0.191) : p2
      rod(p, src.toArray(), dest.toArray(), 0.0016, '#8e653c')
      let w = 0
      for (let i = 0; i < 4; i++)
        for (let k of [-1, 1]) {
          const b = a + s * 0.35 + k * (0.84 + 1.05 * (i % 2)),
            cen = src.clone().lerp(dest, 0.12 + i * 0.242)
          const size = 0.054 - 0.0055 * i
          plantLeaf(
            p,
            cen,
            R(b, size * (0.3 + Math.abs(cos(a + w)) * 0.39), size * 0.91),
            size * 0.404,
            -b + 0.5 * sin(w * 2),
            ['#6b9781', '#87ad99', '#5e8b77'][w % 3],
            true,
          )
          w++
        }
    }
  }
  // Hand-folded cream wrapping. The outer collar has an open, asymmetric front.
  const paper = ['#ded0b5', '#fff0d3', '#f3dfbd', '#ffefd7', '#eed3ad', '#f6e6c8', '#fff0d9']
  for (let j = 0; j < 7; j++) {
    let a = (TAU * j) / 7 - 0.17,
      depth = j === 0 ? 0.119 : 0.154 + 0.047 * (1 - cos(a)),
      r = (deluxe ? 0.181 : 0.155) + 0.014 * (j % 2)
    function pt(u, v) {
      let b = a + (u - 0.5) * 1.34 + 0.37 * (v - 1) + 0.047 * sin(PI * v)
      const peak = 1 - 0.68 * Math.abs(u - 0.67) * 1.5
      let y = t0 + 0.014 + v * (depth + 0.068 * peak) + 0.003 * sin(19 * u) * v
      let radius =
        0.035 +
        v * (r - 0.012) +
        (0.0041 + 0.009 * v) * sin(2.2 * PI * u + j * 0.47) * v +
        0.0024 * sin(8.63 * PI * u) * v ** 0.74 +
        0.012 * u * v
      return R(b, y, radius)
    }
    surface(collar, 33, 15, (u, v) => [pt(u, v)], paper[j], 0.94)
    const pts = Array.from({ length: 34 }, (_, i) => pt(i / 33, 1))
    path(collar, pts, 0.00076, '#be995f')
  }
  surface(
    collar,
    112,
    12,
    (u, v) => {
      let a = TAU * u,
        h = t0 - v * (0.115 + 0.013 * cos(a * 3) + 0.018 * sin(a))
      return [
        R(a, h, 0.033 + 0.033 * v + v * 0.0032 * sin(a * 15)),
        [1 - 0.23 * (1 - v), 1 - 0.23 * (1 - v), 1 - 0.23 * (1 - v)],
      ]
    },
    '#f6e7cf',
  )
  // Burgundy satin bow, turned loops and fishtail ends.
  const silk = '#682033',
    trim = '#ceaa76'
  cyl(tie, 0, t0, 0, 0.041, 0.042, silk, 0.05, 80)
  for (let k of [-1, 1])
    cyl(tie, 0, t0 + k * 0.018, 0, 0.0455 + k * 0.004, 0.0011, trim, 0.0455 + k * 0.004, 80)
  const clasp = sphere(tie, 0, t0, 0.052, 0.022, 0.016, 0.014, silk)
  clasp.rotation.z = 0.3
  for (let s of [-1, 1]) {
    function loop(u, t) {
      let v = u * 2 - 1,
        d = sin(t * PI),
        phi = t * TAU
      return V(
        s * (0.009 + 0.087 * d + 0.012 * v * sin(phi)),
        t0 + 0.029 * d + 0.023 * sin(phi) + 0.011 * v * cos(phi),
        0.051 + 0.025 * d + 0.015 * sin(phi) + 0.009 * v * sin(phi),
      )
    }
    function tail(u, t) {
      let v = 2 * u - 1
      return V(
        s * (0.004 + 0.075 * t + 0.011 * v + 0.015 * sin(t * 4.14)),
        t0 - t * (0.152 + 0.017 * s + 0.015 * Math.abs(v)),
        0.056 + 0.016 * t + 0.007 * sin(t * 8) + v * 0.006 * sin(t * 6),
      )
    }
    for (let fn of [loop, tail]) {
      surface(tie, 6, 46, (u, t) => [fn(u, t)], silk, 0.32, 0.14)
      for (let side of [0.015, 0.985])
        path(
          tie,
          Array.from({ length: 42 }, (_, i) => fn(side, i / 41)),
          0.00062,
          trim,
        )
    }
  }
  tag(0, 0.666, 0, 'Rose crown')
  tag(0.151, 0.541, 0.181, 'Greenery')
  tag(0, 0.244, 0.073, 'Gift finish')
  tag(-0.044, 0.019, 0.073, 'Cut ends')
  return { pos: [0.221, 1.185, 0.929], target: [0, 0.393, 0], span: 0.8 }
}
