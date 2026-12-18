// Real Three.js scene graph, geometry, animation and camera. No browser or GPU required.
// The stub below replaces only the display backend and the animation clock.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { transform } from 'esbuild'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

test('3D geometry, reverse travel, district camera, resize and cleanup', async () => {
  const source = await readFile(new URL('../src/experience/scene.ts', import.meta.url), 'utf8')
  const { code } = await transform(source, { loader: 'ts', format: 'cjs', target: 'node22' })
  let render,
    scene,
    camera,
    disposed = false,
    frame,
    now = 0
  const events = new Map()
  const stub = {
    addEventListener: (k, v) => events.set(k, v),
    removeEventListener: (k) => events.delete(k),
  }
  const doc = {
    ...stub,
    createElement: () => ({
      getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
    body: { style: {} },
  }
  const renderer = class {
    setSize() {}
    setPixelRatio() {}
    forceContextLoss() {}
    dispose() {
      disposed = true
    }
    render(s, c) {
      scene = s
      camera = c
      s.updateMatrixWorld(true)
      c.updateMatrixWorld(true)
    }
  }
  const mod = { exports: {} }
  const compile = new Function(
    'require',
    'module',
    'window',
    'document',
    'devicePixelRatio',
    'requestAnimationFrame',
    'cancelAnimationFrame',
    code,
  )
  compile(
    (k) => (k === 'three' ? { ...THREE, WebGLRenderer: renderer } : { mergeGeometries }),
    mod,
    stub,
    doc,
    1,
    (f) => {
      frame = f
      return 1
    },
    () => {},
  )
  const state = { mode: 'High', auto: false, progress: 0, hover: -1, district: -1 }
  const holder = { clientWidth: 1366, clientHeight: 768, appendChild() {} }
  const canvas = { ...stub, getContext: () => ({}), remove() {} }
  const stop = mod.exports.setup(
    holder,
    canvas,
    state,
    () => {},
    () => assert.fail('Unexpected loss'),
    () => {},
    () => {},
  )
  function run(target, n = 110) {
    state.progress = target
    for (let i = 0; i < n; i++) {
      now += 17
      frame(now)
    }
  }
  run(0, 2)
  const start = camera.position.clone()
  let instances = 0
  scene.traverse((obj) => {
    if (obj.isInstancedMesh) instances += obj.count
    if (obj.geometry) {
      obj.geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(obj.geometry.boundingSphere.radius))
    }
  })
  assert.ok(instances > 200)
  for (let i = 1; i <= 12; i++) {
    run(i)
    assert.ok(camera.matrixWorld.elements.every(Number.isFinite))
  }
  run(3, 160)
  assert.ok(scene.children[0].visible)
  for (const size of [
    [1366, 768],
    [390, 844],
    [768, 1024],
  ]) {
    ;[holder.clientWidth, holder.clientHeight] = size
    events.get('resize')()
    run(3, 4)
    const points = scene.children[0].children
      .slice(0, 4)
      .map((g) => g.getWorldPosition(new THREE.Vector3()).project(camera))
    for (const p of points) assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1, JSON.stringify(p))
  }
  const overview = camera.position.clone()
  for (let d = 0; d < 4; d++) {
    state.district = d
    run(3)
    assert.ok(camera.position.distanceTo(overview) > 4)
  }
  state.district = -1
  run(3, 160)
  assert.ok(camera.position.distanceTo(overview) < 0.02)
  run(0, 170)
  assert.ok(camera.position.distanceTo(start) < 0.02)
  stop()
  assert.ok(disposed)
  assert.equal(events.size, 0)
})
