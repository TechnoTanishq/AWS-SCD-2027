import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { State } from './World'
import type { Quality } from '../components/Controls'

const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const tau = Math.PI * 2
const clamp = (x: number) => Math.min(1, Math.max(x, 0))
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const orange = 0xff9b34,
  cyan = 0x54eaff,
  steel = 0x627999,
  navy = 0x15273f,
  white = 0xcdeeff
export function setup(
  el: HTMLElement,
  canvas: HTMLCanvasElement,
  state: State,
  lower: (q: Quality) => void,
  lost: () => void,
  select: (i: number) => void,
  highlight: (i: number) => void,
) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: state.mode === 'High',
    powerPreference: 'default',
  })
  if (!gl) {
    console.info('WebGL2 unavailable')
    lost()
    return () => {}
  }
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true })
  el.appendChild(canvas)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(46, 1, 0.1, 150)
  const city = new T.Group()
  scene.add(city, camera)
  const ambient = new T.HemisphereLight(0xdbeaff, 0x334779, 1.8),
    sun = new T.DirectionalLight(0xffd1a3, 2.9)
  sun.position.set(12, 8, 3)
  scene.add(ambient, sun)
  const mats = new Map<number, T.Material>()
  function mat(color: number) {
    if (!mats.has(color))
      mats.set(
        color,
        [orange, white, cyan].includes(color)
          ? new T.MeshBasicMaterial({ color })
          : new T.MeshStandardMaterial({ color, metalness: 0.33, roughness: 0.47 }),
      )
    return mats.get(color)!
  }
  let seed = 72
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  // Merge static parts of each moving platform by material.
  function parts(parent: T.Object3D) {
    const batches = new Map<number, T.BufferGeometry[]>()
    function add(g: T.BufferGeometry, c: number, x: number, y: number, z: number) {
      g.translate(x, y, z)
      if (!batches.has(c)) batches.set(c, [])
      batches.get(c)!.push(g)
    }
    function disc(r: number, b: number, h: number, y: number, c: number, x = 0, z = 0) {
      add(new T.CylinderGeometry(r, b, h, 40), c, x, y, z)
    }
    function hoop(r: number, y: number, c: number, t = 0.026, vertical = false) {
      const g = new T.TorusGeometry(r, t, 6, 60)
      if (!vertical) g.rotateX(Math.PI / 2)
      add(g, c, 0, y, 0)
    }
    function finish() {
      batches.forEach((gs, c) => {
        const full = mergeGeometries(gs)
        gs.forEach((g) => g.dispose())
        parent.add(new T.Mesh(full, mat(c)))
      })
    }
    return { add, disc, hoop, finish }
  }
  function cluster(g: T.Group, count: number, r: number, scale: number) {
    const blocks = new T.InstancedMesh(new T.BoxGeometry(), mat(steel), count)
    const stripes = new T.InstancedMesh(new T.BoxGeometry(), mat(cyan), count)
    const tmp = new T.Object3D()
    for (let i = 0; i < count; i++) {
      const a = tau * random(),
        d = r * (0.52 + 0.43 * random()),
        w = 0.09 + random() * 0.24,
        h = (0.2 + random() ** 2 * 2.3) * scale
      tmp.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d)
      tmp.rotation.y = -a
      tmp.scale.set(w, h, w)
      tmp.updateMatrix()
      blocks.setMatrixAt(i, tmp.matrix)
      blocks.setColorAt(i, new T.Color().setScalar(0.12 + random() * 0.88))
      tmp.position.y = h * 0.85
      tmp.scale.set(w + 0.01, 0.03, w + 0.01)
      tmp.updateMatrix()
      stripes.setMatrixAt(i, tmp.matrix)
    }
    g.add(blocks, stripes)
  }
  const centers = [v(0, 0, 9), v(-9, 0, 0), v(0, 0, -9), v(9, 0, 0), v(0, 0, 0)]
  const rings: T.Mesh[] = [],
    extras: T.Group[] = [],
    islands = centers.map((pos, i) => {
      const g = new T.Group()
      g.position.copy(pos)
      city.add(g)
      const { add, disc, hoop, finish } = parts(g)
      disc(3.2, 2.6, 0.52, -0.33, navy)
      disc(3.25, 3.16, 0.12, -0.06, steel)
      disc(2.61, 0.85, 0.75, -0.94, steel)
      disc(0.94, 0.54, 0.7, -1.58, navy)
      hoop(3.23, 0.02, i % 2 ? cyan : orange)
      hoop(2.68, -0.57, orange, 0.055)
      hoop(0.7, -1.82, cyan, 0.07)
      hoop(2.2, 0.02, white, 0.016)
      for (let j = 0; j < 28; j++) {
        const a = (j * tau) / 28,
          x = Math.sin(a) * 2.9,
          z = Math.cos(a) * 2.9
        add(new T.BoxGeometry(0.045, 0.12, 0.045), j % 2 ? white : orange, x, 0.065, z)
        add(new T.CylinderGeometry(0.13, 0.02, random() * 1.9, 5), navy, x * 0.7, -1, z * 0.7)
      }
      if (i === 0) {
        hoop(1.73, 1.47, steel, 0.25, true)
        hoop(1.48, 1.47, orange, 0.09, true)
        hoop(1.97, 1.47, cyan, 0.032, true)
        for (const x of [-1.98, 1.98]) {
          disc(0.18, 0.42, 3.6, 1.8, steel, x)
          disc(0.07, 0.1, 3, 1.5, orange, x, 0.32)
        }
      } else if (i === 1) {
        disc(1.98, 2.18, 0.75, 0.4, navy)
        hoop(2.1, 0.36, orange, 0.06)
        add(
          new T.SphereGeometry(1.95, 32, 16, 0, tau, 0, Math.PI / 2).scale(1, 0.72, 1),
          0x426c94,
          0,
          0.75,
          0,
        )
        for (let j = 0; j < 5; j++)
          hoop(Math.sqrt(1 - (j * 0.2) ** 2) * 1.96, 0.765 + j * 0.28, j === 1 ? orange : cyan, 0.025)
      } else if (i === 2) {
        for (let j = 0; j < 3; j++)
          disc(1.35 - j * 0.19, 1.42 - j * 0.19, 0.24, 0.15 + j * 0.24, j === 1 ? cyan : navy)
        cluster(g, 26, 2.3, 0.6)
      } else if (i === 3) {
        disc(1.62, 1.8, 1, 0.52, 0x90543a)
        disc(2.25, 2, 0.18, 1.16, steel)
        hoop(2.2, 1.22, orange, 0.06)
        for (let j = 0; j < 14; j++) {
          const a = (tau * j) / 14
          add(
            new T.CylinderGeometry(0.07, 0.085, 1, 6),
            orange,
            Math.cos(a) * 1.7,
            0.5,
            Math.sin(a) * 1.7,
          )
          add(new T.SphereGeometry(0.38, 8, 6), 0x276751, Math.cos(a) * 2.37, 0.43, Math.sin(a) * 2.37)
        }
      } else {
        cluster(g, 56, 2.7, 1.3)
        for (let n = 0; n < 6; n++) {
          const x = Math.cos((tau * n) / 6),
            z = Math.sin((tau * n) / 6),
            h = 3.5 + n * 0.6
          disc(0.14, 0.46, h, h / 2, steel, x, z)
          disc(0.04, 0.11, h + 0.25, h / 2, orange, x * 1.25, z * 1.25)
        }
        disc(0.055, 0.5, 8.6, 4.3, orange)
        hoop(2.15, 3.6, orange, 0.043)
        hoop(1.73, 5.2, cyan)
      }
      finish()
      const detail = new T.Group()
      g.add(detail)
      extras.push(detail)
      cluster(detail, 40, 2.9, 0.22)
      const ring = new T.Mesh(
        new T.TorusGeometry(3.38, 0.055, 5, 64),
        new T.MeshBasicMaterial({ color: cyan, transparent: true }),
      )
      ring.rotation.x = Math.PI / 2
      g.add(ring)
      rings.push(ring)
      return g
    })
  const cube = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(1.68, 1.68, 1.68)),
    new T.LineBasicMaterial({ color: cyan }),
  )
  islands[2].add(cube)
  const rails = centers.slice(0, 4).map((end, i) => {
    const bridge = new T.Group()
    city.add(bridge)
    bridge.lookAt(end)
    const road = new T.Mesh(new T.BoxGeometry(1, 0.18, 3), mat(navy))
    road.position.set(0, -0.07, 4.5)
    bridge.add(road)
    for (const x of [-0.47, 0.47]) {
      const line = new T.Mesh(new T.BoxGeometry(0.036, 0.05, 3), mat(white))
      line.position.set(x, 0.06, 4.5)
      bridge.add(line)
    }
    const light = new T.Mesh(new T.BoxGeometry(0.94, 0.03, 0.21), mat(orange))
    bridge.add(light)
    return { light, road }
  })
  // Local glow texture for the energy cores and distant running lights.
  const tex = document.createElement('canvas')
  tex.width = tex.height = 96
  const ctx = tex.getContext('2d')!,
    gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  gradient.addColorStop(0, 'white')
  gradient.addColorStop(0.15, '#ffffff88')
  gradient.addColorStop(0.55, '#ffffff21')
  gradient.addColorStop(1, '#fff0')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 96, 96)
  const glow = new T.CanvasTexture(tex)
  function flare(parent: T.Object3D, color: number, x: number, y: number, z: number, s: number) {
    const f = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        color,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    f.position.set(x, y, z)
    f.scale.setScalar(s)
    parent.add(f)
    return f
  }
  islands.forEach((g) => flare(g, orange, 0, -1.98, 0, 2.6))
  flare(islands[0], orange, 0, 1.6, 0, 4)
  flare(islands[4], orange, 0, 5, 0, 6)
  const nebula = new T.Group()
  city.add(nebula)
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14,
      g = new T.Group()
    g.position.set(28 * Math.cos(a), random() * 8 - 7, 28 * Math.sin(a))
    nebula.add(g)
    const { disc, hoop, finish } = parts(g)
    disc(2.5, 0.48, 1.1, -0.6, navy)
    hoop(2.45, 0, orange, 0.06)
    finish()
    cluster(g, 22, 1.95, 1.55)
  }
  // A pair of distant city platforms in the opening and closing skyline.
  const satellites = [0, 1].map((i) => {
    const g = new T.Group(),
      { disc, hoop, finish } = parts(g)
    disc(1.27, 0.7, 0.16, -0.08, navy)
    disc(0.7, 0.13, 0.22, -0.26, steel)
    hoop(1.25, 0, orange, 0.017)
    hoop(0.56, -0.2, cyan, 0.025)
    disc(0.036, 0.09, 0.78, 0.39, steel)
    disc(0.009, 0.022, 0.26, 0.88, orange)
    finish()
    cluster(g, 21, 1, 0.2)
    flare(g, orange, 0, -0.38, 0, 0.92)
    camera.add(g)
    return g
  })
  const tunnel = new T.Group()
  camera.add(tunnel)
  for (let i = 0; i < 3; i++) {
    const hoop = new T.Mesh(
      new T.TorusGeometry(1.7, 0.012, 6, 80),
      new T.MeshBasicMaterial({ color: i === 1 ? cyan : orange, transparent: true, depthWrite: false }),
    )
    hoop.position.z = -i * 0.33
    tunnel.add(hoop)
  }
  const stars = new Float32Array(650 * 3)
  for (let i = 0; i < stars.length; i += 3) {
    stars[i] = random() * 52 - 26
    stars[i + 1] = random() * 22 - 11
    stars[i + 2] = -random() * 24 - 3
  }
  const dust = new T.BufferGeometry()
  dust.setAttribute('position', new T.BufferAttribute(stars, 3))
  const particles = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xffe2ab,
      transparent: true,
      map: glow,
      opacity: 0.82,
      size: 0.085,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  camera.add(particles)
  const ships = [0, 1, 2].map((i) => {
    const g = new T.Group(),
      { add, finish } = parts(g)
    add(new T.SphereGeometry(0.11, 12, 6).scale(3, 0.42, 1), steel, 0, 0, 0)
    add(new T.ConeGeometry(0.12, 0.48, 4).rotateZ(Math.PI / 2), navy, 0, 0.02, 0.04)
    add(new T.BoxGeometry(0.44, 0.02, 0.03), i % 2 ? cyan : orange, 0, 0, 0.11)
    finish()
    flare(g, i % 2 ? cyan : orange, -0.3, 0, 0, 0.26)
    camera.add(g)
    return g
  })
  const positions = [
    [0, 5, 40],
    [0, 2.2, 16],
    [0, 2.4, 6],
    [16, 21, 21],
    [-2, 4, 8],
    [-8, 2, 10],
    [6, 4, 0],
    [16, 4, 8],
    [20, 11, 5],
    [13, 6, -12],
    [8, 5, 18],
    [14, 8, 23],
    [2, 10, 38],
  ]
  const targets = [
    [0, 2, 0],
    [0, 1.4, 9],
    [0, 2, -2],
    [0, 1, 0],
    [-9, 1, 0],
    [-9, 1, 0],
    [0, 1, -9],
    [9, 1, 0],
    [0, 2, 0],
    [0, 2, 0],
    [0, 1, 9],
    [0, 1, 0],
    [0, 2, 0],
  ]
  const spline = (pts: number[][]) => new T.CatmullRomCurve3(pts.map(([x, y, z]) => v(x, y, z)))
  const path = spline(positions),
    aim = spline(targets),
    focus = v(0, 0, 0),
    ray = new T.Raycaster(),
    cursor = new T.Vector2()
  let width = 0,
    height = 0,
    high = false,
    raf = 0,
    last = 0,
    time = 0,
    progress = state.progress,
    slow = 0,
    frames = 0,
    px = 0,
    py = 0,
    hit = -1
  function resize() {
    width = el.clientWidth
    height = el.clientHeight
    high = state.mode === 'High'
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        high ? 1.45 : 1,
        Math.sqrt((high ? 3000000 : 1200000) / (width * height)),
      ),
    )
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    dust.setDrawRange(0, high ? 650 : 250)
    nebula.visible = high
  }
  function pick(x: number, y: number) {
    if (Math.abs(progress - 3) > 0.38 || state.district >= 0) return -1
    cursor.set((x / width) * 2 - 1, 1 - (y / height) * 2)
    ray.setFromCamera(cursor, camera)
    const hits = ray.intersectObjects(islands.slice(0, 4), true)
    if (!hits.length) return -1
    let obj = hits[0].object
    while (obj.parent && obj.parent !== city) obj = obj.parent
    return islands.indexOf(obj as T.Group)
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return
    px = e.clientX / width - 0.5
    py = e.clientY / height - 0.5
    const i = (e.target as Element).closest('button,dialog,a,header') ? -1 : pick(e.clientX, e.clientY)
    if (hit !== i) {
      hit = i
      highlight(i)
      document.body.style.cursor = i < 0 ? '' : 'pointer'
    }
  }
  function click(e: MouseEvent) {
    if ((e.target as Element).closest('button,dialog,a,header')) return
    const i = pick(e.clientX, e.clientY)
    if (i >= 0) select(i)
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (!high && now - last < 30) return
    const diff = last ? now - last : 16
    last = now
    const dt = Math.min(0.07, diff / 1000)
    time += dt
    if (state.auto && time > 2) {
      frames++
      if (diff > (high ? 39 : 55)) slow++
      if (frames > 75) {
        if (slow > 55) lower(high ? 'Balanced' : 'Lite')
        frames = slow = 0
      }
    }
    if (high !== (state.mode === 'High')) resize()
    progress += (state.progress - progress) * (1 - Math.exp(-dt * 9))
    const p = progress,
      u = p / (positions.length - 1),
      d = state.district,
      portrait = height > width
    const overview = 1 - smooth(Math.max(0, Math.abs(p - 3) - 0.22) * 1.4),
      weight = Math.max(overview, 1 - smooth(Math.abs(p - 9)))
    const visibility = Math.max(
      weight,
      1 - smooth(Math.abs(p - 1.65) * 1.9),
      ...[3.6, 5.65, 6.6, 9.6].map((k) => 1 - smooth(Math.abs(p - k) * 2.5)),
    )
    city.visible = visibility > 0.005
    const target = aim.getPoint(u),
      pos = path.getPoint(u)
    if (d >= 0) {
      target.copy(centers[d]).y += 1
      pos.copy(centers[d]).add(v(d === 0 ? 1 : 5, 3.5, 9))
    }
    const lerp = 1 - Math.exp(-dt * 7.2)
    if (time <= 0.02) {
      camera.position.copy(pos)
      focus.copy(target)
    }
    camera.position.lerp(pos, lerp)
    focus.lerp(target, lerp)
    camera.lookAt(focus.x + px * 0.56, focus.y - py * 0.32, focus.z)
    camera.fov = 42 + overview * (portrait ? 37 : 11) + 6 * Math.sin(p * Math.PI)
    camera.setViewOffset(
      width,
      height,
      portrait ? 0 : width * (d >= 0 ? 0.19 : -0.21),
      portrait && d < 0 ? height * 0.16 : 0,
      width,
      height,
    )
    city.position.y = -28 * (1 - visibility)
    islands.forEach((g, i) => {
      g.position.y = 0.08 * Math.sin(time + i)
      const on = state.hover === i || d === i
      g.scale.lerp(v(1, 1, 1).multiplyScalar(on ? 1.12 : 1), 0.12)
      rings[i].material instanceof T.Material &&
        (rings[i].material.opacity = on ? 0.95 : 0.17 + 0.09 * Math.sin(time + i))
      extras[i].visible = high || camera.position.distanceTo(centers[i]) < 14
    })
    rails.forEach(({ road, light }, i) => {
      road.material = mat(state.hover === i ? cyan : navy)
      light.position.set(0, 0.05, 3 + 3 * ((time * 0.45 + i * 0.32) % 1))
    })
    cube.rotation.set(0.35, time * 0.45, 0.6)
    cube.position.y = 2.3 + 0.22 * Math.cos(time * 1.4)
    particles.position.set(px * 0.53, Math.sin(time * 0.22) - py * 0.27, (p % 1) * 0.7)
    particles.rotation.z = time * 0.004
    satellites.forEach((g, i) => {
      const dist = 23 + i * 5 - 2.5 * Math.min(p, 1)
      const half = dist * Math.tan((camera.fov * Math.PI) / 360)
      const retreat = smooth((p - 0.04) / 0.6) * (1 - smooth(p - 11))
      g.visible = retreat < 1
      const place = portrait ? [0.17, 0.85] : [0.566, 0.92]
      const height = portrait ? [0.385, 0.44] : [0.245, 0.292]
      g.position.set(
        (place[i] * 2 - 1 + (portrait ? 0 : 0.42) + px * 0.045) * camera.aspect * half,
        (1 - 2 * height[i] + (portrait ? 0.32 : 0) + retreat * 1.3) * half +
          Math.sin(time * 0.58 + i) * 0.13,
        -dist,
      )
      g.scale.setScalar((portrait ? 0.4 : 1) * (i ? 0.43 : 0.85) * (1 + retreat))
      g.rotation.set(-0.11, time * 0.053, 0.03)
    })
    tunnel.visible = p > 1 && p < 1.72
    if (tunnel.visible) {
      const t = (p - 1) / 0.72
      tunnel.position.set(portrait ? 0 : -0.9, portrait ? -0.57 : 0, -6.2 + 6.8 * t)
      tunnel.children.forEach((o) => {
        ;(o as T.Mesh<T.TorusGeometry, T.MeshBasicMaterial>).material.opacity =
          0.64 * Math.sin(Math.PI * t)
      })
    }
    ships.forEach((g, i) => {
      const z = 10 + i * 4,
        half = z * Math.tan((camera.fov * Math.PI) / 360)
      g.position.set(
        (((time * 0.019 + i * 0.36 + 0.58) % 1) * 2 - 1 + 0.42) * half * camera.aspect,
        half * [0.44, 0.23, -0.24][i] + 0.12 * Math.sin(time + i),
        -z,
      )
      g.scale.setScalar(portrait ? 0.38 : 0.65)
      g.rotation.x = 0.13 * Math.sin(time)
    })
    renderer.render(scene, camera)
  }
  function pause() {
    cancelAnimationFrame(raf)
    if (!document.hidden) {
      last = 0
      raf = requestAnimationFrame(frame)
    }
  }
  function context(e: Event) {
    e.preventDefault()
    lost()
  }
  resize()
  pause()
  canvas.addEventListener('webglcontextlost', context)
  document.addEventListener('visibilitychange', pause)
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move)
  window.addEventListener('click', click)
  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', pause)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('click', click)
    canvas.removeEventListener('webglcontextlost', context)
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line || o instanceof T.Sprite) {
        o.geometry.dispose()
        o.material.dispose()
      }
      if (o instanceof T.InstancedMesh) o.dispose()
    })
    glow.dispose()
    mats.forEach((m) => m.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
    document.body.style.cursor = ''
  }
}
