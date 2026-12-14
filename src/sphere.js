// Tangent-plane projection from a full equirectangular Cycles frame.
// A short lookup mesh plus bilinear sampling works without WebGL on iOS.
const D = Math.PI / 180,
  clamp = (x, l, h) => Math.min(h, Math.max(l, x))
export function roomView(el, marks, onPick) {
  let ctx = el.getContext('2d', { alpha: false }),
    tex,
    w,
    h,
    pic,
    out,
    frame = 0,
    ticket = 0,
    pointers = new Map(),
    fov = 75,
    yaw = 0,
    pitch = 0,
    shift = 0,
    pts = [],
    home,
    stop = false,
    hide = false,
    face,
    dragged = false,
    spin = false,
    origin
  let draw = (fast) => {
    if (!tex || !el.offsetWidth) return
    let W = el.clientWidth,
      H = el.clientHeight,
      s = Math.min(devicePixelRatio, Math.sqrt((fast ? 390000 : 2720000) / (W * H))),
      ww = Math.ceil(W * s),
      hh = Math.ceil(H * s)
    if (el.width !== ww || el.height !== hh) {
      el.width = ww
      el.height = hh
      pic = ctx.createImageData(ww, hh)
      out = new Uint32Array(pic.data.buffer)
    }
    let plane = (ww * 0.5) / Math.tan((fov * D) / 2)
    if (H > W) plane = (hh * 0.5) / Math.tan((Math.min(105, fov * 1.16) * D) / 2)
    const sn = Math.sin(pitch * D),
      cs = Math.cos(pitch * D)
    const step = fast ? 10 : 6,
      n = Math.ceil(ww / step) + 1,
      ys = [new Float64Array(n * 2), new Float64Array(n * 2)]
    function sweep(line, j) {
      let y = (0.5 * hh - j) / plane,
        Y = cs - y * sn,
        Z = sn + y * cs
      for (let i = 0; i < n; i++) {
        let x = (i * step - ww * 0.5) / plane
        line[2 * i] = (0.5 + (Math.atan2(x, Y) / D + yaw) / 360) * w
        line[2 * i + 1] = (0.5 - Math.atan2(Z, Math.sqrt(x * x + Y * Y)) / Math.PI) * h
      }
    }
    sweep(ys[0], 0)
    for (let by = 0; by < hh; by += step) {
      let a = ys[0],
        b = ys[1]
      sweep(b, by + step)
      for (let i = 0; i < n - 1; i++) {
        let t = i * 2,
          x0 = i * step
        let u0 = a[t],
          v0 = a[t + 1],
          u1 = a[t + 2],
          v1 = a[t + 3],
          u2 = b[t],
          v2 = b[t + 1],
          u3 = b[t + 2],
          v3 = b[t + 3]
        if (u1 - u0 > w / 2) u1 -= w
        if (u0 - u1 > w / 2) u1 += w
        if (u2 - u0 > w / 2) u2 -= w
        if (u0 - u2 > w / 2) u2 += w
        if (u3 - u2 > w / 2) u3 -= w
        if (u2 - u3 > w / 2) u3 += w
        for (let j = 0; j < step && by + j < hh; j++) {
          let m = j / step,
            u = u0 + (u2 - u0) * m,
            v = v0 + (v2 - v0) * m,
            du = (u1 + (u3 - u1) * m - u) / step,
            dv = (v1 + (v3 - v1) * m - v) / step
          u += w * 3
          let off = (by + j) * ww + x0
          for (let k = 0; k < step && k + x0 < ww; k++, u += du, v += dv) {
            let iu = u | 0,
              iv = Math.min(h - 2, v | 0),
              l = iv * w + (iu % w),
              r = (iu % w === w - 1 ? l - w : l) + 1
            if (fast) {
              out[off + k] = tex[l]
              continue
            }
            let A = tex[l],
              B = tex[r],
              C = tex[l + w],
              F = tex[r + w],
              f = u - iu,
              g = v - iv,
              e = 1 - f,
              o = 1 - g
            let e0 = e * o,
              e1 = f * o,
              e2 = e * g,
              e3 = f * g
            let rr = ((A & 255) * e0 + (B & 255) * e1 + (C & 255) * e2 + (F & 255) * e3) | 0,
              gg =
                (((A >> 8) & 255) * e0 +
                  ((B >> 8) & 255) * e1 +
                  ((C >> 8) & 255) * e2 +
                  ((F >> 8) & 255) * e3) |
                0,
              bb =
                (((A >> 16) & 255) * e0 +
                  ((B >> 16) & 255) * e1 +
                  ((C >> 16) & 255) * e2 +
                  ((F >> 16) & 255) * e3) |
                0
            out[off + k] = 0xff000000 | (bb << 16) | (gg << 8) | rr
          }
        }
      }
      ys.reverse()
    }
    ctx.putImageData(pic, 0, 0)
    let visible = []
    for (let item of pts) {
      let [a, b] = item.point,
        dx = Math.sin((a - yaw) * D) * Math.cos(b * D),
        dy = Math.cos((a - yaw) * D) * Math.cos(b * D),
        dz = Math.sin(b * D),
        depth = dy * cs + dz * sn
      let x = W * 0.5 + (dx * plane) / s / depth,
        y = H * 0.5 - ((dz * cs - dy * sn) * plane) / s / depth
      item.btn.hidden =
        hide ||
        depth <= 0 ||
        x < 36 ||
        x > W - 36 ||
        y < 47 ||
        y > H - 62 ||
        visible.some(([i, j]) => Math.hypot(i - x, j - y) < 87)
      if (!item.btn.hidden) {
        visible.push([x, y])
        item.btn.style.left = x + 'px'
        item.btn.style.top = y + 'px'
        item.btn.classList.toggle('flip', x > W - 175)
        item.btn.classList.toggle('tiny', W < 580 || x < 40 || y < 89 || y > H - 230)
      }
    }
  }
  let pending = 0,
    refine
  function update(fast = true) {
    cancelAnimationFrame(pending)
    clearTimeout(refine)
    pending = requestAnimationFrame(() => draw(fast))
    if (fast) refine = setTimeout(() => draw(false), 155)
  }
  function reset() {
    if (!home) return
    ;[yaw, pitch, fov] = home
    if (el.clientWidth < 650) {
      fov = 87
      if (home[2] === 96) yaw = 18
    }
    update(false)
  }
  async function show(src, pose, spots) {
    let id = ++ticket
    stop = true
    el.parentElement.classList.add('loading')
    marks.innerHTML = ''
    let im = new Image()
    im.src = src + '.jpg'
    await im.decode()
    if (id !== ticket) return
    let c = document.createElement('canvas')
    w = c.width = im.naturalWidth
    h = c.height = im.naturalHeight
    let g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(im, 0, 0)
    tex = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer)
    c.width = 1
    c.height = 1
    im.src = ''
    home = pose
    pts = spots.map((point, i) => {
      let btn = document.createElement('button')
      btn.setAttribute('aria-label', point[2])
      btn.className = 'pin'
      btn.innerHTML = '<b>+</b><span>' + point[2] + '</span>'
      btn.onclick = () => onPick(point)
      marks.append(btn)
      return { point, btn }
    })
    reset()
    el.parentElement.classList.remove('loading')
  }
  const dist = () => {
    let p = Array.from(pointers.values())
    return p.length === 2 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 1
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    stop = true
  }
  el.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return
    let [x, y] = pointers.get(e.pointerId),
      d = dist()
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    if (pointers.size === 1) {
      yaw = (yaw - ((e.clientX - x) * fov) / Math.max(470, el.clientWidth) + 360) % 360
      pitch = clamp(pitch + ((e.clientY - y) * fov) / Math.max(470, el.clientWidth), -72, 72)
    } else if (pointers.size === 2) fov = clamp((fov * d) / Math.max(4, dist()), 24, 112)
    update()
  }
  el.onlostpointercapture = el.onpointercancel = el.onpointerup = (e) => pointers.delete(e.pointerId)
  el.onwheel = (e) => {
    e.preventDefault()
    fov = clamp(fov * Math.exp(e.deltaY * 0.001), 24, 112)
    update()
  }
  el.ondblclick = reset
  el.onkeydown = (e) => {
    let k = e.key
    if (k.startsWith('Arrow')) e.preventDefault()
    yaw = (yaw + ({ ArrowLeft: -8, ArrowRight: 8 }[k] || 0) + 360) % 360
    pitch = clamp(pitch + ({ ArrowUp: 7, ArrowDown: -7 }[k] || 0), -72, 72)
    update()
  }
  new ResizeObserver(() => update(false)).observe(el)
  return {
    show,
    reset,
    action(k) {
      if (k === 'home') return reset()
      if (k === 'tags') {
        hide = !hide
        document.getElementById('ptags').setAttribute('aria-pressed', !hide)
      }
      if (k === 'plus' || k === 'minus') fov = clamp(fov * (k === 'plus' ? 0.8 : 1.25), 24, 112)
      update(false)
    },
  }
}
