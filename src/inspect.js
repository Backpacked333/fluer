import { Soft } from './soft.js'
import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { kit } from './kit.js'
import * as a from './campus.js'
import * as b from './rose.js'
import * as c from './tulip.js'
import * as d from './cold.js'
import * as e from './hub.js'
import * as f from './line.js'
import * as g from './recipe.js'
import { ids } from './facts.js'
import * as ind from './indoor.js'
import * as R from './cell.js'
import * as Signature from './signature.js'
const builds = [a, b, c, d, e, f, g, ind, R, Signature],
  $ = (id) => document.getElementById(id)
const PI = Math.PI,
  V = T.Vector3
export function viewer(p, select) {
  const div = $('stage'),
    hud = $('markers')
  let canvas = document.createElement('canvas')
  let renderer,
    gl,
    controls,
    scene,
    camera,
    root,
    K,
    cfg,
    id = 5,
    index = 0,
    show = true,
    staticMode = false,
    playing = !matchMedia('(prefers-reduced-motion: reduce)').matches,
    sec = 5.6,
    speed = 1,
    angle = null,
    fr = null,
    paused = 0,
    snap,
    fly,
    pose,
    last = 0,
    busy = 0,
    draw = true,
    pan = false,
    plan = false,
    zoom = 1,
    art = $('art')
  function resized() {
    if (!div.clientWidth || !div.clientHeight || !cfg || !renderer) return
    let w = div.clientWidth,
      h = div.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    home(true)
  }
  try {
    gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: false })
    if (gl) renderer = new T.WebGLRenderer({ alpha: true, canvas, context: gl, antialias: true })
  } catch (e) {
    canvas = document.createElement('canvas')
    console.warn('3D graphics unavailable', e)
  }
  if (!renderer) renderer = new Soft(canvas)
  if (renderer) {
    div.prepend(canvas)
    renderer.setPixelRatio(Math.min(1.7, window.devicePixelRatio))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault()
      staticMode = true
      switchMode()
    })
    canvas.addEventListener('webglcontextrestored', () => {
      staticMode = false
      load(id)
    })
    camera = new T.PerspectiveCamera(36, 1, 0.032, 5000)
    controls = new OrbitControls(camera, canvas)
    controls.maxPolarAngle = Math.PI * 0.494
    controls.minPolarAngle = 0.0001
    controls.enableDamping = false
    controls.zoomToCursor = true
    controls.screenSpacePanning = true
    controls.addEventListener('start', () => {
      fly = null
    })
    controls.addEventListener('change', () => (draw = true))
    new ResizeObserver(resized).observe(div)
  } else {
    staticMode = true
  }
  function clear() {
    if (!root) return
    let geometry = new Set(),
      materials = new Set()
    scene.traverse((o) => {
      if (o.isMesh) {
        geometry.add(o.geometry)
        materials.add(o.material)
        if (o.isInstancedMesh) o.dispose()
      }
      if (o.shadow) o.shadow.dispose()
    })
    for (let x of geometry) x.dispose()
    for (let m of materials) {
      m.map?.dispose()
      m.dispose()
    }
  }
  function load(i, keep = false) {
    clear()
    id = i
    if (!keep) {
      index = 0
      sec = i === 8 ? 5.25 : 5.6
      plan = false
      staticMode = !renderer
    }
    scene = new T.Scene()
    root = new T.Group()
    scene.add(root)
    K = kit(root, p.lines, p.recipe, id === 6)
    K.roseCount = p.roseCount
    K.wetLayout = id === 4 && p.lines === 2 && p.dwell > 0
    cfg = builds[id].build(K)
    if (renderer) {
      const span = cfg.span
      K.compile()
      K.animate(sec)
      scene.add(new T.HemisphereLight(0xf8fbff, 0xc6d1d2, 1.75))
      let sun = new T.DirectionalLight(0xfff6e7, 2.06)
      sun.position.set(-span * 0.51, span * 0.95, span * 0.41)
      sun.castShadow = true
      let s = sun.shadow,
        ext = span * 0.74
      Object.assign(s.camera, {
        left: -ext,
        right: ext,
        top: ext,
        bottom: -ext,
        near: 0.005 * span,
        far: 3 * span,
      })
      s.camera.updateProjectionMatrix()
      s.normalBias = span * 0.00045
      s.bias = -0.00014
      s.mapSize.set(2048, 2048)
      scene.add(sun)
      let rim = new T.DirectionalLight(0xe7f7ff, 0.76)
      rim.position.set(0.4, 0.45, -0.62)
      scene.add(rim)
      const drop = new T.Mesh(
        new T.PlaneGeometry(span * 10, span * 10),
        new T.ShadowMaterial({ opacity: 0.13 }),
      )
      drop.receiveShadow = true
      drop.rotation.x = -PI / 2
      drop.position.y = -span * 0.015
      scene.add(drop)
      renderer.shadowMap.needsUpdate = true
      camera.near = span * 0.0008
      camera.far = span * 10
      controls.maxDistance = span * 5
      controls.minDistance = span * 0.018
      camera.updateProjectionMatrix()
      if (!keep) resized()
    }
    hud.replaceChildren()
    for (let [j, t] of K.tags.entries()) {
      let el = document.createElement('button')
      el.className = 'marker'
      el.textContent = j + 1
      el.setAttribute('aria-label', t.s)
      el.title = t.s
      el.onclick = () => select(j)
      hud.append(el)
      t.el = el
    }
    switchMode()
    mark(index)
    draw = true
    return K.tags.map((t) => t.s)
  }
  function switchMode() {
    canvas.hidden = staticMode
    art.hidden = !staticMode
    hud.hidden = staticMode || !show
    $('playbar').hidden = staticMode
    $('tools').hidden = !renderer
    if (staticMode) {
      art.src =
        (K.wetLayout ? 'longday' : id === 9 && K.roseCount === 24 ? 'signature24' : ids[id]) + '.jpg'
      $('note').textContent =
        (renderer ? 'Studio render' : 'WebGL unavailable · Reference still') + ' · Default configuration'
      art.style.transform = 'none'
      zoom = 1
    } else {
      $('note').textContent = 'Drag to orbit · Pinch to zoom · Select a station to inspect'
      draw = true
    }
    for (const btn of $('tools').children)
      if (btn.tagName === 'BUTTON')
        btn.disabled = staticMode && !['picture', 'plus', 'minus', 'home'].includes(btn.id)
    $('picture')?.setAttribute('aria-pressed', staticMode + '')
  }
  function orient(eye, tar, now = false) {
    if (!renderer) return
    let q = camera.position.clone(),
      z = controls.target.clone()
    fly = { q, z, eye, tar, start: performance.now() }
    if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.position.copy(eye)
      controls.target.copy(tar)
      controls.update()
      fly = null
    }
    draw = true
  }
  function home(instant = false) {
    if (staticMode && instant !== true) {
      zoom = 1
      art.style.transform = 'none'
      return
    }
    if (!renderer) return
    plan = false
    let eye = new V(...cfg.pos),
      tar = new V(...cfg.target)
    if (id === 5) {
      tar = new V(-0.12, 0.75, 0.2)
      eye = new V(-10.1, 11.65, 18.4)
    }
    const aspect = camera.aspect
    const scale =
      (id === 5 ? 1.07 : id === 8 ? 0.88 : id === 9 ? 1.075 : 1.055) * Math.max(1, 1.53 / aspect)
    eye.sub(tar).multiplyScalar(scale).add(tar)
    orient(eye, tar, instant)
  }
  function mark(i) {
    index = i
    for (let [j, t] of K.tags.entries()) t.el.classList.toggle('hot', j === i)
  }
  function focus(i) {
    mark(i)
    if (!renderer || staticMode) return
    plan = false
    const t = K.tags[i].v.clone(),
      s =
        [0.61, 0.36, 0.37, 0.35, 0.36, 0.31, 0.78, 0.43, 0.52, 0.78][id] *
        cfg.span *
        Math.max(1, 1.12 / camera.aspect)
    let d = new V(-0.34, 0.52, 0.92).normalize()
    if (id === 0 || id === 3 || id === 4) d.set(0.23, 0.88, 0.39).normalize()
    if (id === 6 || id === 9) d.set(0, 0.72, 1).normalize()
    if (id === 8 && i === 3) {
      orient(new V(1.03, 1.93, 1.57), new V(0, 1.477, 0.44))
      return
    }
    if (id === 8 && i === 1) {
      orient(new V(-0.19, 1.22, 1.055), new V(-0.68, 1.015, 0.42))
      return
    }
    if (id === 8 && i === 4) {
      orient(new V(0.245, 1.23, 1.092), new V(0.68, 1.014, 0.42))
      return
    }
    if (id === 1 && i === 0) d.set(0.48, 0.43, 0.9).normalize()
    t.y = Math.max(0, t.y - s * 0.06)
    orient(t.clone().addScaledVector(d, s), t)
  }
  function action(k) {
    if (k === 'picture') {
      staticMode = !staticMode
      switchMode()
      return
    }
    if (k === 'home') {
      home()
      return
    }
    if (k === 'tags') {
      show = !show
      hud.hidden = !show
      $('tags').setAttribute('aria-pressed', show + '')
      return
    }
    if (k === 'pan') {
      pan = !pan
      controls.mouseButtons.LEFT = pan ? T.MOUSE.PAN : T.MOUSE.ROTATE
      controls.touches.ONE = pan ? T.TOUCH.PAN : T.TOUCH.ROTATE
      $('pan').setAttribute('aria-pressed', pan + '')
      return
    }
    if (k === 'plan') {
      if (plan) {
        home()
        return
      }
      plan = true
      let tar = new V(0, 0, 0),
        w = K.deck[0] || 0.65,
        h = K.deck[1] || 0.65
      let height = cfg.span * 0.22 + Math.max(h, w / camera.aspect) * 1.8
      orient(new V(0, height, 0.005), tar)
      return
    }
    if (k === 'plus' || k === 'minus') {
      let factor = k === 'plus' ? 0.76 : 1.31
      if (staticMode) {
        zoom = Math.min(3, Math.max(1, zoom / factor))
        art.style.transform = 'scale(' + zoom + ')'
        return
      }
      let tar = controls.target.clone()
      orient(camera.position.clone().sub(tar).multiplyScalar(factor).add(tar), tar)
    }
  }
  function step(now) {
    requestAnimationFrame(step)
    if (!cfg || !renderer || staticMode || document.hidden || $('modal').open || div.offsetWidth === 0) {
      last = now
      return
    }
    if (!draw && !fly && !playing) {
      last = now
      return
    }
    if (!draw && !fly && now - last < 31.5) return
    let delta = Math.min(0.16, (now - last) / 1000)
    last = now
    if (fly) {
      let r = Math.min(1, (now - fly.start) / 600)
      r = r * r * (3 - 2 * r)
      camera.position.lerpVectors(fly.q, fly.eye, r)
      controls.target.lerpVectors(fly.z, fly.tar, r)
      if (r >= 1) fly = null
    }
    if (playing) sec = (sec + delta * speed) % (id === 8 ? 12 : 90)
    if ((id === 6 || id === 9) && playing && !fly) controls.autoRotate = true
    else controls.autoRotate = false
    controls.autoRotateSpeed = 0.65
    controls.update(delta)
    K.animate(sec)
    if (playing && id !== 6 && id !== 9 && now - busy > 200) {
      renderer.shadowMap.needsUpdate = true
      busy = now
    }
    renderer.render(scene, camera)
    if (show) {
      let seen = []
      for (let t of [K.tags[index], ...K.tags.filter((x, j) => j !== index)].filter(Boolean)) {
        let v = t.v.clone().project(camera),
          x = ((v.x + 1) * div.clientWidth) / 2,
          y = ((1 - v.y) * div.clientHeight) / 2
        let hide =
          v.z > 1 ||
          v.z < -1 ||
          x < 12 ||
          y < 12 ||
          x > div.clientWidth - 12 ||
          y > div.clientHeight - 12 ||
          seen.some((z) => Math.hypot(x - z[0], y - z[1]) < 26)
        t.el.hidden = hide
        if (!hide) {
          seen.push([x, y])
          t.el.style.transform =
            'translate(-50%,-50%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'
        }
      }
    }
    $('scrub').value = sec
    $('time').textContent = id === 8 ? sec.toFixed(1) + ' / 12 s' : Math.floor(sec) + ' / 90 s'
    if (id === 8 && p.pose) p.pose(sec)
    draw = false
  }
  requestAnimationFrame(step)
  return {
    load,
    action,
    focus,
    mark,
    jump(t) {
      sec = +t
      draw = true
      if (renderer) renderer.shadowMap.needsUpdate = true
    },
    get playing() {
      return playing
    },
    set playing(v) {
      playing = v
    },
    set speed(v) {
      speed = v
    },
    get renderer() {
      return renderer
    },
  }
}
