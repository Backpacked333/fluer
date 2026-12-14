export const beds = [
  [12, 10, 134.4, 104, 'Roses', 10720, '#c74b67'],
  [154, 10, 86.4, 104, 'Lisianthus', 6239, '#9771b1'],
  [248, 10, 57.6, 104, 'Accents', 2821, '#e0ba6e'],
  [12, 124, 134.4, 104, 'Staples', 10452, '#ddd9b8'],
  [154, 124, 76.8, 104, 'Woody & crowns', 6128, '#82b6d8'],
  [238.4, 124, 67.2, 104, 'Bulb stages', 3463, '#ed9270'],
]
export function build(c) {
  const { root, group, box, cyl, rod, glass, label, sphere, floor, tick, tag, T } = c
  floor(330, 300)
  const a = group(root, -165, 0, -150),
    green = '#94aa83',
    tar = '#747f86',
    wall = '#dce6e8',
    dark = '#284f53',
    steel = '#b0c2c9',
    roof = '#d1e1e2'
  box(a, 165, 0.04, 150, 329.9, 0.07, 299.9, green)
  for (let [x, z, w, d] of [
    [160, 119, 310, 9],
    [150, 119, 7, 226],
    [234.6, 175, 7, 107],
    [244, 59, 7, 110],
    [165, 233, 318, 9],
    [165, 291, 313, 8],
    [321, 150, 8, 291],
    [6, 150, 7, 291],
    [166, 259, 318, 48],
    [163, 5, 310, 7],
  ])
    box(a, x, 0.09, z, w, 0.05, d, tar)
  for (let i = 0; i < 38; i++)
    for (let z of [119, 233, 291]) box(a, i * 8 + 14, 0.13, z, 3.2, 0.035, 0.14, '#f8f8e8')
  for (let [x, z, w, d, title, g, color] of beds) {
    let b = group(a, x, 0, z)
    box(b, w / 2, 0.18, d / 2, w, 0.21, d, '#7e9b83')
    const stripes = Math.round(w / 4.8)
    for (let i = 0; i < stripes; i++) {
      let cx = i * 4.8 + 2.4
      box(b, cx, 0.9, d / 2, 4.48, 1.1, d - 3, '#426e49')
      for (let j = 0; j < 6; j++)
        box(b, cx, 1.56, 4 + 16 * j + 6, 3.9, 0.12, 13, (i + j) % 3 ? color : '#689153')
      for (let q of [-1, 1]) {
        let f = glass(b, cx + q * 1.2, 7.16, d / 2, 2.585, 0.1, d, 0.36, '#d8f7fe')
        f.rotation.z = -q * 0.382
      }
      box(b, cx, 7.65, d / 2, 0.115, 0.1, d, wall)
      box(b, cx - 2.4, 6.68, d / 2, 0.16, 0.19, d, steel)
      for (let j = 0; j <= d; j += 8) box(b, cx - 2.4, 3.32, j, 0.15, 6.64, 0.15, steel)
    }
    for (let j = 0; j <= d; j += 8) box(b, w / 2, 6.67, j, w, 0.125, 0.125, wall)
    for (let end of [0, d]) {
      glass(b, w / 2, 3.4, end, w, 6.5, 0.12, 0.48)
      box(b, w / 2, 3, end, 6, 6, 0.45, dark)
      for (let j = 0; j < 6; j++) box(b, w / 2, 1 + j * 0.7, end, 5.5, 0.6, 0.55, wall)
    }
    for (let edge of [0, w]) glass(b, edge, 3.39, d / 2, 0.15, 6.5, d, 0.43)
    label(
      b,
      title.toUpperCase(),
      w / 2,
      7.88,
      d * 0.76,
      Math.min(w * 0.81, 47),
      8.2,
      dark,
      '#ffffff',
      true,
    )
  }
  function block(x, z, w, d, h, s) {
    let b = group(a, x, 0, z)
    box(b, w / 2, h / 2, d / 2, w, h, d, wall)
    box(b, w / 2, h, d / 2, w + 0.5, 0.55, d + 0.5, '#bccacc')
    box(b, w / 2, h * 0.78, d / 2, w + 0.21, 1, d + 0.21, dark)
    for (let i = 3; i < w - 2; i += 4) box(b, i, h + 0.36, d / 2, 0.08, 0.18, d, wall)
    label(b, s, w / 2, h + 0.56, d / 2, Math.min(w * 0.85, 79), 9, dark, '#ffffff', true)
    return b
  }
  const pack = block(12, 238, 134.4, 40, 9, 'GRADE  /  COLD')
  block(155, 238, 57.6, 31, 7, 'STAFF')
  block(237, 238, 48, 28, 8, 'ENERGY')
  for (let i = 0; i < 6; i++) {
    box(pack, 67 + i * 11, 2.3, 40, 4.3, 4.6, 0.85, dark)
    box(pack, 67 + i * 11, 2.4, 40.5, 3.65, 4, 0.1, steel)
  }
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      let x = 8 + i * 7,
        z = 5 + j * 9
      box(pack, x, 10.14, z, 4.6, 1.83, 6.2, wall)
      for (let s of [-1, 1]) cyl(pack, x, 11.09, z + s * 1.5, 1.28, 0.13, dark)
    }
  for (let u = 0; u < 2; u++)
    for (let v = 0; v < 2; v++) {
      let x = 295 + u * 13,
        z = 248 + v * 16
      cyl(a, x, 6.5, z, 5.7, 13, '#e8ebea', 5.7, 28)
      for (let j = 0; j < 5; j++) cyl(a, x, 1 + j * 2.8, z, 5.8, 0.16, steel, 5.8, 28)
      cyl(a, x, 13.36, z, 5.8, 0.95, steel, 1, 28)
    }
  for (let i = 0; i < 115; i++) {
    let x = 3 + i * 2.85,
      z = 297
    let h = 2 + Math.sin(71 * i) * 0.5
    cyl(a, x, h * 0.65, z, 0.23, h * 1.3, '#885b47')
    sphere(a, x, h + 1.22, z, 1.5, h, 1.5, i % 2 ? '#3e6c45' : '#527f4f')
  }
  for (let i = 0; i < 7; i++) {
    let t = group(a)
    box(t, 0, 1.81, 0, 6.4, 2.85, 2.55, '#eaf2ed')
    box(t, 4.32, 1.5, 0, 2.25, 2.53, 2.53, dark)
    box(t, 4.78, 2.04, 0, 1.4, 0.9, 2.57, '#80bfc7')
    for (let x of [-2.1, 2.25, 4.31])
      for (let q of [-1, 1]) {
        let w = cyl(t, x, 0.63, q * 1.19, 0.52, 0.28, '#243043')
        w.rotation.x = Math.PI / 2
      }
    if (i < 4) {
      t.position.set(79 + 11 * i, 0, 282)
      t.rotation.y = -Math.PI / 2
    } else
      tick(t, (s) => {
        t.position.set(15 + ((s * 3.4 + i * 98) % 294), 0, i === 6 ? 120.8 : 292.6)
      })
  }
  tag(-86, 7.8, -89, 'Rose block')
  tag(32, 8.2, -85, 'Warm house')
  tag(-87, 7.9, 22, 'Staples')
  tag(27, 8, 21, 'Specialties')
  tag(106, 7.6, 24, 'Bulb handling')
  tag(-68, 9.5, 108, 'Packhouse')
  tag(129, 13, 103, 'Utilities')
  return { pos: [182, 420, 485], target: [0, 0, 0], span: 330 }
}
