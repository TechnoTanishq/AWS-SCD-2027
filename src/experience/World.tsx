import { useEffect, useRef, type RefObject } from 'react'
import { sections } from '../config/event'
import type { Quality } from '../components/Controls'
export type State = {
  progress: number
  hover: number
  district: number
  mode: Quality
  motion: boolean
  auto: boolean
}
type Props = {
  state: RefObject<State>
  mode: Quality
  adjust: (v: Quality) => void
  fail: (b: boolean) => void
  change: (i: number) => void
  select: (i: number) => void
  highlight: (i: number) => void
}
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (p: number) => clamp(p) ** 2 * (3 - 2 * clamp(p))
const frames = [
  'sky',
  'gate',
  'sky',
  'zone0',
  'zone1',
  'zone1',
  'zone2',
  'zone3',
  'sky',
  'zone0',
  'gate',
  'sky',
  'sky',
]
export function World({ state, mode, adjust, fail, change, select, highlight }: Props) {
  const bg = useRef<HTMLDivElement>(null),
    field = useRef<HTMLDivElement>(null)
  const lite = mode === 'Lite'
  useEffect(() => {
    const world = bg.current!,
      backdrops = Array.from(world.querySelectorAll<HTMLElement>('.view'))
    const nodes = sections.map((id) => document.getElementById(id)!)
    const root = document.documentElement
    let points: number[] = [],
      raf = 0,
      prev = -1,
      old = -1
    function render() {
      raf = 0
      const y = window.scrollY
      let i = points.length - 1
      while (i > 0 && points[i] > y) i--
      i = Math.max(0, i)
      const t = i === points.length - 1 ? 0 : clamp((y - points[i]) / (points[i + 1] - points[i]))
      const p = i + t,
        idx = i + (t > 0.55 ? 1 : 0)
      if (prev !== idx) {
        change(idx)
        prev = idx
      }
      state.current.progress = p
      root.style.setProperty('--progress', String(p / (nodes.length - 1)))
      const lite = state.current.mode === 'Lite',
        still = !state.current.motion
      const crossfade = smooth((t - 0.18) / 0.65)
      backdrops.forEach((el) => {
        const key = el.dataset.key!
        const used = frames[i] === key || frames[i + 1] === key
        if (used && !el.dataset.loaded && (i > 0 || t > 0 || key === 'sky')) {
          if (key !== 'sky') el.style.backgroundImage = 'url(/art/' + key + '.webp)'
          el.dataset.loaded = '1'
        }

        const next = key === frames[i + 1] && key !== frames[i]
        let opacity = next ? crossfade : key === frames[i] ? 1 : 0
        if (!lite && key === 'zone0' && Math.abs(p - 3) < 1) opacity *= smooth(Math.abs(p - 3) * 1.6)
        el.style.zIndex = next ? '2' : '1'
        el.style.opacity = String(opacity)
        if (!opacity) return
        const zoom = still
          ? 0
          : i === 0 && !next
            ? smooth(t) * 0.58
            : i === 1 && !next
              ? t * t * 1.85
              : i === 11
                ? (1 - t) * 0.33
                : next
                  ? 0
                  : 0.1 * t
        el.style.setProperty('--zoom', String(1 + zoom))
      })
      const dark = [0, 0.22, 0.88, lite ? 0.2 : 0.88, 0.1, 0.78, 0.09, 0.11, 0.74, 0.47, 0.56, 0.91, 0.28]
      world.style.setProperty(
        '--dark',
        String(dark[i] + ((dark[i + 1] ?? dark[i]) - dark[i]) * smooth(t)),
      )

      if (old !== i) {
        old = i
        world.dataset.scene = sections[i]
      }
    }
    function pointer(e: PointerEvent) {
      if (state.current.motion && e.pointerType === 'mouse') {
        world.style.setProperty('--pointer-x', (e.clientX / window.innerWidth - 0.5) * -14 + 'px')
        world.style.setProperty('--pointer-y', (e.clientY / window.innerHeight - 0.5) * -9 + 'px')
      }
    }
    window.addEventListener('pointermove', pointer)
    function schedule() {
      if (!raf) raf = requestAnimationFrame(render)
    }
    function measure() {
      points = nodes.map((n) => n.offsetTop)
      render()
    }
    measure()
    const observer = new ResizeObserver(measure)
    nodes.forEach((n) => observer.observe(n))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('pointermove', pointer)
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
    }
  }, [mode])
  useEffect(() => {
    if (lite) return
    let live = true,
      dispose: (() => void) | undefined
    const canvas = document.createElement('canvas')
    if (!canvas.getContext('webgl2', { alpha: true, antialias: mode === 'High' })) {
      fail(true)
      return
    }
    const start = window.setTimeout(
      () =>
        import('./scene')
          .then((m) => {
            if (live)
              dispose = m.setup(
                field.current!,
                canvas,
                state.current,
                adjust,
                () => fail(true),
                select,
                highlight,
              )
          })
          .catch((error) => {
            console.warn('3D unavailable', error)
            if (live) fail(true)
          }),
      400,
    )
    return () => {
      live = false
      clearTimeout(start)
      dispose?.()
    }
  }, [lite])
  return (
    <div className="world" ref={bg} aria-hidden="true">
      {[...new Set(frames)].map((key) => (
        <div key={key} className={'view ' + key} data-key={key} />
      ))}
      <div className="haze" />
      <div className="atmosphere">
        {Array.from({ length: 36 }, (_, i) => (
          <i
            className="spark"
            key={i}
            style={{
              left: ((i * 37) % 100) + '%',
              top: ((i * i * 3.2) % 84) + 8 + '%',
              animationDelay: -i * 0.68 + 's',
              animationDuration: 9 + (i % 8) + 's',
            }}
          />
        ))}
        <div className="transit">
          <i />
          <i />
        </div>
      </div>
      <div ref={field} className="field" />
      <div className="mist mist1" />
      <div className="mist mist2" />
      <div className="shade" />
    </div>
  )
}
