// Small CPU triangle renderer for the flower-model primitives. Static color and
// depth caches leave only the animated parts to reproject at a fixed viewpoint.
import { Matrix4, OrthographicCamera, Color } from 'three'
const pow = Math.pow,
  ceil = Math.ceil,
  min = Math.min,
  max = Math.max,
  abs = Math.abs,
  round = Math.round
const white = new Color(0xffffff)
const shade = (x) => (x <= 0.0031308 ? 3294.6 * x : 269.025 * pow(x, 1 / 2.4) - 14.025)
function faces(g) {
  const a = g.attributes.position.array,
    idx = g.index?.array || Uint32Array.from({ length: a.length / 3 }, (_, i) => i)
  const norms = new Float32Array(idx.length),
    c = g.attributes.color?.array,
    rgb = c ? new Float32Array(idx.length) : null
  for (let k = 0; k < idx.length; k += 3) {
    let i = idx[k] * 3,
      j = idx[k + 1] * 3,
      l = idx[k + 2] * 3
    const u = a[j] - a[i],
      v = a[j + 1] - a[i + 1],
      w = a[j + 2] - a[i + 2],
      x = a[l] - a[i],
      y = a[l + 1] - a[i + 1],
      z = a[l + 2] - a[i + 2]
    const A = v * z - w * y,
      B = w * x - u * z,
      C = u * y - v * x,
      q = 1 / (Math.sqrt(A * A + B * B + C * C) || 1)
    norms[k] = A * q
    norms[k + 1] = B * q
    norms[k + 2] = C * q
    if (rgb) for (let s = 0; s < 3; s++) rgb[k + s] = shade((c[i + s] + c[j + s] + c[l + s]) / 3) / 255
  }
  if (!g.boundingSphere) g.computeBoundingSphere()
  return {
    a,
    idx,
    norms,
    rgb,
    uv: g.attributes.uv?.array || null,
    pet: !!g.userData.petal,
    rad: g.boundingSphere.radius,
    center: g.boundingSphere.center,
  }
}
function readImage(m) {
  const im = m.map?.image
  if (!im?.getContext) return null
  try {
    const w = im.width,
      h = im.height,
      d = im.getContext('2d').getImageData(0, 0, w, h).data
    return {
      w,
      h,
      data: new Uint32Array(d.buffer),
      label: !!m.isMeshBasicMaterial,
      rx: m.map.repeat.x,
      ry: m.map.repeat.y,
    }
  } catch (_) {
    return null
  }
}
function mul(c, k) {
  return (
    (0xff000000 |
      (((c & 255) * k) & 255) |
      (((((c >>> 8) & 255) * k) & 255) << 8) |
      (((((c >>> 16) & 255) * k) & 255) << 16)) >>>
    0
  )
}
function over(a, b, k) {
  const j = 256 - k
  return (
    (0xff000000 |
      ((((a & 0xff00ff) * j + (b & 0xff00ff) * k) >>> 8) & 0xff00ff) |
      ((((a & 0xff00) * j + (b & 0xff00) * k) >>> 8) & 0xff00)) >>>
    0
  )
}
export class Soft {
  constructor(canvas) {
    this.canvas = canvas
    this.domElement = canvas
    this.ctx = canvas.getContext('2d', { alpha: true })
    this.shadowMap = { enabled: true, needsUpdate: true }
    this.vp = new Matrix4()
    this.mvp = new Matrix4()
    this.cam = new Matrix4()
    this.sm = new Matrix4()
    this.last = new Matrix4()
    this.proj = new Float64Array(0)
    this.scene = null
    this.ready = false
    this.ratio = 1
    this.sunSize = 1152
    this.sunZ = new Float32Array(this.sunSize * this.sunSize)
  }
  setPixelRatio(v) {
    this.ratio = Math.max(1.2, Math.min(v, 1.5))
  }
  setSize(w, h, style = true) {
    const k = min(this.ratio, Math.sqrt(810000 / max(1, w * h)))
    this.w = this.canvas.width = max(1, round(w * k))
    this.h = this.canvas.height = max(1, round(h * k))
    if (style && this.canvas.style) {
      this.canvas.style.width = w + 'px'
      this.canvas.style.height = h + 'px'
    }
    this.img = this.ctx.createImageData(this.w, this.h)
    this.rgba = new Uint32Array(this.img.data.buffer)
    this.mainZ = new Float32Array(this.w * this.h)
    this.solidZ = new Float32Array(this.mainZ.length)
    this.solidRGB = new Uint32Array(this.mainZ.length)
    this.ready = false
  }
  prepare(scene) {
    this.scene = scene
    this.still = []
    this.moving = []
    this.glass = []
    this.ready = false
    const geos = new Map(),
      tex = new Map()
    scene.updateMatrixWorld(true)
    let span = 0
    scene.traverseVisible((o) => {
      if (
        !o.isMesh ||
        o.isInstancedMesh ||
        o.material.isShadowMaterial ||
        !o.geometry?.attributes.position
      )
        return
      let m = o.material,
        g = o.geometry,
        f = geos.get(g)
      if (!f) {
        f = faces(g)
        geos.set(g, f)
      }
      if (this.proj.length < f.a.length) this.proj = new Float64Array(f.a.length + 256)
      if (m.map && !tex.has(m)) tex.set(m, readImage(m))
      const col = m.color || white,
        entry = {
          o,
          f,
          tex: tex.get(m) || null,
          r: shade(col.r),
          g: shade(col.g),
          b: shade(col.b),
          alpha: m.transparent ? max(1, round(m.opacity * 204)) : 0,
          two: m.side === 2 || f.pet,
        }
      let d = false
      for (let u = o; u; u = u.parent) if (u.userData.mov) d = true
      if (entry.alpha) this.glass.push(entry)
      else (d ? this.moving : this.still).push(entry)
      const e = o.matrixWorld.elements
      span = max(span, abs(e[12]) * 2, abs(e[14]) * 2, Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]))
    })
    span = max(0.01, span)
    const S = this.sunSize,
      h = span * 0.75
    const light = new OrthographicCamera(-h, h, h, -h, 0.01 * span, 4 * span)
    light.position.set(-0.51, 0.95, 0.41).multiplyScalar(1.7 * span)
    light.lookAt(0, 0, 0)
    light.updateMatrixWorld(true)
    this.sm.multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse)
    this.vp.copy(this.sm)
    this.shadows = true
    this.W = this.H = S
    this.depth = this.sunZ
    this.sunZ.fill(0)
    this.pixels = this.rgba
    this.draw(this.still)
    this.shadows = false
  }
  render(scene, camera) {
    if (!this.img) this.setSize(this.canvas.clientWidth || 800, this.canvas.clientHeight || 600, false)
    if (scene !== this.scene) this.prepare(scene)
    camera.updateMatrixWorld()
    this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    this.W = this.w
    this.H = this.h
    this.near = camera.near
    if (!this.ready || !this.last.equals(this.vp)) {
      this.ready = true
      this.last.copy(this.vp)
      this.pixels = this.solidRGB
      this.depth = this.solidZ
      this.pixels.fill(0)
      this.depth.fill(0)
      this.draw(this.still)
    }
    this.depth = this.mainZ
    this.depth.set(this.solidZ)
    this.pixels = this.rgba
    this.pixels.set(this.solidRGB)
    this.draw(this.moving)
    this.light(camera)
    this.draw(this.glass)
    this.ctx.putImageData(this.img, 0, 0)
  }
  draw(list) {
    const W = this.W,
      H = this.H,
      X = W * 0.5,
      Y = H * 0.5,
      ox = X - 0.5,
      oy = Y - 0.5,
      P = this.proj
    const shadow = this.shadows,
      cut = shadow ? -Infinity : this.near
    for (let j = 0; j < list.length; j++) {
      const item = list[j],
        o = item.o
      if (!o.visible) continue
      const { a, idx, norms, rgb, uv, rad, center } = item.f
      const mat = o.matrixWorld,
        e = mat.elements
      const sx = e[0] * e[0] + e[1] * e[1] + e[2] * e[2],
        sy = e[4] * e[4] + e[5] * e[5] + e[6] * e[6],
        sz = e[8] * e[8] + e[9] * e[9] + e[10] * e[10]
      if (sx * sy * sz < 1e-32) continue
      const m = this.mvp.multiplyMatrices(this.vp, mat).elements
      const r = rad * Math.sqrt(max(sx, sy, sz))
      const cx = center.x,
        cy = center.y,
        cz = center.z
      const zc = m[3] * cx + m[7] * cy + m[11] * cz + m[15]
      if (!shadow && zc + r < cut) continue
      if (!shadow && zc > r) {
        const x = m[0] * cx + m[4] * cy + m[8] * cz + m[12],
          y = m[1] * cx + m[5] * cy + m[9] * cz + m[13]
        if (abs(x) > zc + 4 * r || abs(y) > zc + 4.5 * r || (r * H) / zc < 0.094) continue
      }
      let anyNear = false
      for (let i = 0; i < a.length; i += 3) {
        const x = a[i],
          y = a[i + 1],
          z = a[i + 2],
          w = m[3] * x + m[7] * y + m[11] * z + m[15]
        let D = 1 / (w || 1e-11)
        P[i] = (m[0] * x + m[4] * y + m[8] * z + m[12]) * D * X + ox
        P[i + 1] = oy - (m[1] * x + m[5] * y + m[9] * z + m[13]) * D * Y
        P[i + 2] = shadow ? 1 - (m[2] * x + m[6] * y + m[10] * z + m[14]) : D
        if (w < cut) anyNear = true
      }
      const tex = item.tex,
        alpha = item.alpha,
        twoside = item.two
      this.tx = tex
      this.opacity = alpha
      const count = min(idx.length, o.geometry.drawRange.count)
      for (let f = 0; f < count; f += 3) {
        const ia = idx[f] * 3,
          ib = idx[f + 1] * 3,
          ic = idx[f + 2] * 3
        let az = P[ia + 2],
          bz = P[ib + 2],
          cz = P[ic + 2]
        const clipped = anyNear && (az < 0 || bz < 0 || cz < 0 || max(az, bz, cz) > 1 / cut)
        if (clipped && az < 0 && bz < 0 && cz < 0) continue
        const ax = P[ia],
          ay = P[ia + 1],
          bx = P[ib],
          by = P[ib + 1],
          cx = P[ic],
          cy = P[ic + 1]
        const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if (!clipped) {
          if (area >= 0 && (!twoside || alpha)) continue
          if (
            abs(area) < 0.006 ||
            max(ax, bx, cx) < 0 ||
            min(ax, bx, cx) >= W ||
            max(ay, by, cy) < 0 ||
            min(ay, by, cy) >= H
          )
            continue
          if (
            ceil(min(ay, by, cy)) === ceil(max(ay, by, cy)) ||
            ceil(min(ax, bx, cx)) === ceil(max(ax, bx, cx))
          )
            continue
        }
        let color = 0
        if (!shadow) {
          const lx = norms[f] / sx,
            ly = norms[f + 1] / sy,
            lz = norms[f + 2] / sz
          const nx = e[0] * lx + e[4] * ly + e[8] * lz,
            ny = e[1] * lx + e[5] * ly + e[9] * lz,
            nz = e[2] * lx + e[6] * ly + e[10] * lz
          const rr = (area > 0 ? -1 : 1) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
          const d = max(0, (-0.441 * nx + 0.82 * ny + 0.355 * nz) * rr),
            rim = max(0, (0.483 * nx + 0.493 * ny - 0.724 * nz) * rr)
          const k = 0.691 + 0.101 * ny * rr + 0.276 * d + 0.103 * rim
          const rc = min(255, item.r * k * (rgb ? rgb[f] : 1) + d * 3)
          const gc = min(255, item.g * k * (rgb ? rgb[f + 1] : 1) + 1.7)
          const bc = min(255, item.b * k * (rgb ? rgb[f + 2] : 1) + 4.5 - d * 4)
          color = (0xff000000 | (bc << 16) | (gc << 8) | rc) >>> 0
        }
        if (tex) {
          const i = (ia / 3) * 2,
            j = (ib / 3) * 2,
            k = (ic / 3) * 2
          this.u0 = uv[i] * az
          this.v0 = uv[i + 1] * az
          this.u1 = uv[j] * bz
          this.v1 = uv[j + 1] * bz
          this.u2 = uv[k] * cz
          this.v2 = uv[k + 1] * cz
        }
        if (clipped) this.clip(ax, ay, az, bx, by, bz, cx, cy, cz, color)
        else this.scan(ax, ay, az, bx, by, bz, cx, cy, cz, color)
      }
    }
  }
  // Clip the few triangles crossing the camera near plane in homogeneous space.
  clip(ax, ay, az, bx, by, bz, cx, cy, cz, color) {
    let prev = [cx / cz, cy / cz, 1 / cz, this.u2 / cz, this.v2 / cz],
      points = [
        [ax / az, ay / az, 1 / az, this.u0 / az, this.v0 / az],
        [bx / bz, by / bz, 1 / bz, this.u1 / bz, this.v1 / bz],
        prev,
      ],
      poly = []
    for (const cur of points) {
      if (prev[2] >= this.near !== cur[2] >= this.near) {
        const t = (this.near - prev[2]) / (cur[2] - prev[2])
        poly.push(prev.map((v, i) => v + (cur[i] - v) * t))
      }
      if (cur[2] >= this.near) poly.push(cur)
      prev = cur
    }
    for (const v of poly) {
      v[2] = 1 / v[2]
      v[0] *= v[2]
      v[1] *= v[2]
      v[3] *= v[2]
      v[4] *= v[2]
    }
    for (let j = 2; j < poly.length; j++) {
      let a = poly[0],
        b = poly[j - 1],
        c = poly[j]
      this.u0 = a[3]
      this.v0 = a[4]
      this.u1 = b[3]
      this.v1 = b[4]
      this.u2 = c[3]
      this.v2 = c[4]
      this.scan(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], color)
    }
  }
  scan(ax, ay, az, bx, by, bz, cx, cy, cz, color) {
    const W = this.W,
      H = this.H,
      D = this.depth,
      C = this.pixels,
      tx = this.tx,
      alpha = this.opacity
    const q = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
    if (abs(q) < 0.0001) return
    const iz = 1 / q,
      dx = ((bz - az) * (cy - ay) - (cz - az) * (by - ay)) * iz,
      dy = ((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) * iz
    const z0 = az - dx * ax - dy * ay
    let du = 0,
      dv = 0,
      eu = 0,
      ev = 0,
      u = 0,
      v = 0
    if (tx) {
      du = ((this.u1 - this.u0) * (cy - ay) - (this.u2 - this.u0) * (by - ay)) * iz
      dv = ((this.v1 - this.v0) * (cy - ay) - (this.v2 - this.v0) * (by - ay)) * iz
      eu = ((bx - ax) * (this.u2 - this.u0) - (cx - ax) * (this.u1 - this.u0)) * iz
      ev = ((bx - ax) * (this.v2 - this.v0) - (cx - ax) * (this.v1 - this.v0)) * iz
      u = this.u0 - du * ax - eu * ay
      v = this.v0 - dv * ax - ev * ay
    }
    if (ay > by) {
      let a = ax
      ax = bx
      bx = a
      a = ay
      ay = by
      by = a
    }
    if (by > cy) {
      let a = bx
      bx = cx
      cx = a
      a = by
      by = cy
      cy = a
    }
    if (ay > by) {
      let a = ax
      ax = bx
      bx = a
      a = ay
      ay = by
      by = a
    }
    const step = (cx - ax) / (cy - ay),
      first = by === ay ? 0 : (bx - ax) / (by - ay),
      second = by === cy ? 0 : (cx - bx) / (cy - by)
    const end = min(H, ceil(cy))
    for (let y = max(0, ceil(ay)); y < end; y++) {
      const l = ax + step * (y - ay),
        r = y < by ? ax + first * (y - ay) : bx + second * (y - by)
      const start = max(0, ceil(min(l, r))),
        stop = min(W, ceil(max(l, r)))
      if (start >= stop) continue
      const e = y * W + stop
      let i = y * W + start,
        z = z0 + dy * y + dx * start
      if (this.shadows) {
        for (; i < e; i++, z += dx) if (z > D[i]) D[i] = z
      } else if (tx) {
        let a = u + eu * y + du * start,
          b = v + ev * y + dv * start
        for (; i < e; i++, z += dx, a += du, b += dv)
          if (z > D[i]) {
            D[i] = z
            const ix = min(tx.w - 1, ((((a * tx.rx) / z) % 1) * tx.w) | 0),
              iy = min(tx.h - 1, ((((1 - b / z) * tx.ry) % 1) * tx.h) | 0)
            const t = tx.data[max(0, ix) + max(0, iy) * tx.w]
            C[i] = tx.label ? t : over(color, t, 94)
          }
      } else if (alpha) {
        for (; i < e; i++, z += dx)
          if (z > D[i] + 1e-9) {
            C[i] = C[i] ? over(C[i], color, alpha) : (alpha << 24) | (color & 0xffffff)
          }
      } else
        for (; i < e; i++, z += dx)
          if (z > D[i]) {
            D[i] = z
            C[i] = color
          }
    }
  }
  // World-fixed directional shadows, four visibility samples, then local creases.
  light(camera) {
    const m = this.cam.multiplyMatrices(this.sm, camera.matrixWorld).elements,
      p = camera.projectionMatrix.elements
    const W = this.W,
      H = this.H,
      C = this.pixels,
      D = this.depth,
      S = this.sunSize,
      Z = this.sunZ,
      h = S * 0.5
    const X = 2 / (W * p[0]),
      Y = 2 / (H * p[5]),
      dx = X * h * m[0],
      dy = -X * h * m[1],
      dz = -X * m[2]
    const ox = h * (1 + m[12]) - 0.5,
      oy = h * (1 - m[13]) - 0.5,
      oz = 1 - m[14] + 0.00137
    const xs = (0.5 - W * 0.5) * X
    for (let y = 0; y < H; y++) {
      const ys = (H * 0.5 - y - 0.5) * Y
      let ax = h * (xs * m[0] + ys * m[4] - m[8]),
        ay = h * (m[9] - xs * m[1] - ys * m[5]),
        az = m[10] - xs * m[2] - ys * m[6]
      for (let x = 0, i = y * W; x < W; x++, i++, ax += dx, ay += dy, az += dz) {
        const d = D[i]
        if (d <= 0) continue
        const z = 1 / d,
          px = ax * z + ox,
          py = ay * z + oy,
          sz = az * z + oz
        let shade = 0
        if (px >= 0 && px < S - 1 && py >= 0 && py < S - 1) {
          const a = px | 0,
            b = py | 0,
            j = a + b * S,
            fx = px - a,
            fy = py - b
          shade =
            0.245 *
            ((1 - fy) * ((Z[j] > sz) * (1 - fx) + (Z[j + 1] > sz) * fx) +
              fy * ((Z[j + S] > sz) * (1 - fx) + (Z[j + S + 1] > sz) * fx))
        }
        if (x >= 4 && y >= 4 && x < W - 4 && y < H - 4) {
          const t = Y * 4 * d,
            u = d + t * 1.5,
            v = d + t * 13
          let n = 0,
            a = D[i - 4],
            b = D[i + 4],
            c = D[i - 4 * W],
            e = D[i + 4 * W]
          if (a > u && a < v && b >= d - t) n++
          if (b > u && b < v && a >= d - t) n++
          if (c > u && c < v && e >= d - t) n++
          if (e > u && e < v && c >= d - t) n++
          shade += n * 0.044
        }
        if (shade > 0.003) C[i] = mul(C[i], 1 - shade)
      }
    }
  }
}
