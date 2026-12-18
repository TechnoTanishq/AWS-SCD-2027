import { useState, useEffect, useRef, type ReactNode } from 'react'
import {
  Ticket,
  LockKeyhole,
  CalendarDays,
  MapPin,
  Clock,
  Users,
  X,
  ImageIcon,
  ChevronLeft,
  ChevronRight,
  Expand,
  Mic2,
  Handshake,
  Download,
  ChevronDown,
} from 'lucide-react'
import {
  calendar,
  bookable,
  passes,
  event as info,
  identity,
  display,
  questions,
  unconfirmed as U,
} from '../config/event'

export function Modal({
  title,
  children,
  close,
  side = false,
  className = '',
}: {
  title: string
  children: ReactNode
  close: () => void
  side?: boolean
  className?: string
}) {
  const d = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = d.current!
    const previous = document.activeElement
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      className={side ? 'side' : className}
      ref={d}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === d.current) close()
      }}
    >
      <div className="inside">
        <button className="circle close" onClick={close} aria-label="Close">
          <X />
        </button>
        <h3>{title}</h3>
        {children}
      </div>
    </dialog>
  )
}
export function Status({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="status">
      <span>{label}</span>
      <strong>{display(value)}</strong>
    </div>
  )
}
export function Link({ url, children }: { url: string | null; children: ReactNode }) {
  return url ? (
    <a className="btn secondary" href={url} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <Status label={String(children)} />
  )
}
export function Timer() {
  const [now, tick] = useState(Date.now)
  useEffect(() => {
    if (info.start) {
      const id = setInterval(() => tick(Date.now()), 1000)
      return () => clearInterval(id)
    }
  }, [])
  if (!info.start) return <Status label="Countdown" />
  const left = Math.max(0, Math.floor((Date.parse(info.start) - now) / 1000))
  return (
    <div role="timer">
      {Math.floor(left / 86400)}d {Math.floor(left / 3600) % 24}h {Math.floor(left / 60) % 60}m{' '}
      {left % 60}s
    </div>
  )
}
export function Details() {
  return (
    <div className="facts">
      {[
        [CalendarDays, 'Date', info.date],
        [
          Clock,
          'Start time',
          info.start
            ? new Date(info.start).toLocaleTimeString('en-IN', {
                timeZone: info.timezone,
                timeStyle: 'short',
              }) + ' IST'
            : null,
        ],
        [MapPin, 'Venue', info.venue.Name],
        [Users, 'Attendance', info.capacity],
      ].map(([Icon, label, val]: any) => (
        <div key={label}>
          <Icon />
          <span>
            {label}
            <b>{display(val)}</b>
          </span>
        </div>
      ))}
    </div>
  )
}
export function Passes() {
  const [pass, choose] = useState<(typeof passes)[number] | null>(null)
  const [error, setError] = useState(''),
    [pending, busy] = useState(false)
  const ready = pass && bookable(pass)
  return (
    <>
      <div className="tickets">
        {passes.map((p, i) => (
          <button
            key={p.name}
            className="pass"
            onClick={() => {
              choose(p)
              setError('')
            }}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') {
                const r = e.currentTarget.getBoundingClientRect()
                e.currentTarget.style.transform =
                  'perspective(700px) rotateY(' +
                  ((e.clientX - r.left) / r.width - 0.5) * 12 +
                  'deg) rotateX(' +
                  (0.5 - (e.clientY - r.top) / r.height) * 10 +
                  'deg)'
              }
            }}
            onPointerLeave={(e) => (e.currentTarget.style.transform = '')}
          >
            <span className="passhead">
              <Ticket /> Cloud City <small>{bookable(p) ? 'Open' : <LockKeyhole />}</small>
            </span>
            <b>{p.name}</b>
            <span>Price</span>
            <strong>{p.price !== null ? '₹' + p.price : U}</strong>
            <span className="stub">
              View pass <i />
            </span>
          </button>
        ))}
      </div>
      {pass && (
        <Modal title={pass.name + ' Pass'} close={() => choose(null)}>
          <Status label="Price" value={pass.price !== null ? '₹' + pass.price : null} />
          <Status label="Registration" value={pass.status} />
          <Status label="Inclusions" value={pass.inclusions} />
          {pass === passes[2] && <Status label="Minimum group size" value={pass.minimumGroup} />}
          {ready ? (
            info.booking.provider === 'konfhub' ? (
              <Link url={info.booking.url}>Book on KonfHub</Link>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  const form = new FormData(e.currentTarget)
                  form.set('pass', pass.name)
                  busy(true)
                  try {
                    const r = await fetch(info.booking.endpoint!, { method: 'POST', body: form })
                    if (!r.ok) throw Error()
                    const result = await r.json()
                    if (!result.receipt) throw Error()
                    setError('Booking receipt ' + result.receipt)
                  } catch {
                    setError('Unable to verify this booking. Check with the organizer.')
                  } finally {
                    busy(false)
                  }
                }}
              >
                <input
                  name="email"
                  type="email"
                  placeholder="Your email"
                  aria-label="Email address"
                  required
                />
                <button className="btn" disabled={pending || error.startsWith('Booking receipt')}>
                  Request pass
                </button>
                <p role="status">{error}</p>
              </form>
            )
          ) : (
            <p>Booking is unavailable. Check back here for updates.</p>
          )}
        </Modal>
      )}
    </>
  )
}
export function Program() {
  const [filter, set] = useState('All')
  const slots = info.agenda
  return (
    <>
      {slots?.length ? (
        <>
          <div className="choices">
            {['All', ...new Set(slots.map((s) => s.track).filter(Boolean))].map((t) => (
              <button key={t} className={filter === t ? 'selected' : ''} onClick={() => set(t!)}>
                {t}
              </button>
            ))}
          </div>
          {slots
            .filter((s) => filter === 'All' || s.track === filter)
            .map((s) => (
              <article key={s.start + s.title}>
                <strong>
                  {[s.start, s.end]
                    .map((n) =>
                      new Date(n).toLocaleTimeString('en-IN', {
                        timeZone: info.timezone,
                        timeStyle: 'short',
                      }),
                    )
                    .join(' – ')}{' '}
                  IST • {display(s.track)}
                </strong>
                <h3>{s.title}</h3>
                {display(s.speaker)}
                <p>{display(s.description)}</p>
              </article>
            ))}
          <a
            className="btn"
            download="Cloud-City.ics"
            href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar(slots))}
          >
            <Download /> Add to calendar
          </a>
        </>
      ) : (
        <div className="route">
          {['Session times', 'Talks and workshops', 'Track schedule'].map((t) => (
            <Status label={t} key={t} />
          ))}
        </div>
      )}
    </>
  )
}
export function Speakers() {
  const [open, set] = useState(false)
  return (
    <>
      {info.speakers?.length ? (
        info.speakers.map((s) => (
          <article key={s.name}>
            {s.photo && <img src={s.photo} alt={s.name} loading="lazy" />}
            <h3>{s.name}</h3>
            {display(s.role)} · {display(s.company)}
            <p>{display(s.bio)}</p>
            <Status label="Talk" value={s.talk} />
            <Link url={s.link}>Profile</Link>
          </article>
        ))
      ) : (
        <Status label="Speaker lineup" />
      )}
      <button className="btn secondary" onClick={() => set(true)}>
        <Mic2 />
        Call for speakers
      </button>
      {open && (
        <Modal title="Call for speakers" close={() => set(false)}>
          <Status label="Tracks" value={info.cfp.tracks?.join(', ')} />
          <Status label="Deadline" value={info.cfp.deadline} />
          <Link url={info.cfp.url}>Submission form</Link>
        </Modal>
      )}
    </>
  )
}
export function Memories() {
  const rows = info.memories
  const [index, set] = useState(0)
  const [open, show] = useState(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  if (!rows?.length)
    return (
      <div className="film">
        <ImageIcon />
        <span>Community photo archive</span>
        <strong>{U}</strong>
      </div>
    )
  const photo = rows[index]
  const step = (delta: number) => set((current) => (current + delta + rows.length) % rows.length)
  const keypress = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      step(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      const touch = e.touches[0]
      start.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const touch = e.changedTouches[0]
      if (!touch || !start.current) return
      const dx = touch.clientX - start.current.x,
        dy = touch.clientY - start.current.y
      start.current = null
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        step(dx > 0 ? -1 : 1)
      }
    },
  }
  const bar = (
    <div className="photo-caption">
      <div aria-live="polite" aria-atomic="true">
        <span>
          {index + 1} / {rows.length}
        </span>
        <b>{photo.title}</b>
      </div>
      <button className="circle" onClick={() => step(-1)} aria-label="Previous photo">
        <ChevronLeft />
      </button>
      <button className="circle" onClick={() => step(1)} aria-label="Next photo">
        <ChevronRight />
      </button>
    </div>
  )
  return (
    <div
      className="gallery"
      onKeyDown={keypress}
      role="group"
      aria-label="AWS Student Community Day 2026 photos"
    >
      <div className="featured">
        <button
          className="photo-view"
          aria-label={'Enlarge photo, ' + photo.title}
          onClick={() => show(true)}
          {...swipe}
        >
          <img loading="lazy" decoding="async" key={photo.src} src={photo.src} alt={photo.caption} />
          <span>
            <Expand />
          </span>
        </button>
        {bar}
      </div>
      <div className="thumbnails">
        {rows.map((m, i) => (
          <button
            key={m.src}
            aria-label={'Show photo ' + (i + 1) + ', ' + m.title}
            aria-pressed={index === i}
            onClick={() => set(i)}
          >
            <img loading="lazy" decoding="async" src={m.thumb} alt="" />
          </button>
        ))}
      </div>
      {open && (
        <Modal className="lightbox" title="SCD 2026 Flashback" close={() => show(false)}>
          <div className="full-photo" {...swipe}>
            <img key={photo.src} src={photo.src} alt={photo.caption} />
          </div>
          {bar}
        </Modal>
      )}
    </div>
  )
}

export function Partners() {
  const [open, set] = useState(false)
  return (
    <>
      {info.partners?.length ? (
        info.partners.map((p) => (
          <article key={p.name}>
            {p.logo && <img src={p.logo} alt={p.name} />}
            <Link url={p.url}>{p.name}</Link>
            <Status label="Tier" value={p.tier} />
          </article>
        ))
      ) : (
        <Status label="Sponsors and partners" />
      )}
      <button className="btn secondary" onClick={() => set(true)}>
        <Handshake />
        Become a partner
      </button>
      {open && (
        <Modal title="Become a partner" close={() => set(false)}>
          <Status label="Partner tiers" value={info.partnership.tiers?.join(', ')} />
          <Link url={info.partnership.deck}>Sponsorship prospectus</Link>
          <Link url={info.partnership.url}>Partnership inquiry</Link>
        </Modal>
      )}
    </>
  )
}
export function FAQ() {
  return (
    <div className="questions">
      {questions.map((q) => (
        <details key={q.question}>
          <summary>
            {q.question}
            <ChevronDown />
          </summary>
          <p>{display(q.answer)}</p>
        </details>
      ))}
    </div>
  )
}
export function Legal() {
  return (
    <>
      <Status label="Contact" value={info.support} />
      <Link url={info.code}>Code of conduct</Link>
      <Status label="Report a concern" value={info.conductEmail} />
      <Link url={info.privacy}>Privacy policy</Link>
      <Link url={info.terms}>Terms and conditions</Link>
      {Object.values(info.social).some(Boolean) ? (
        Object.entries(info.social).map(
          ([k, v]) =>
            v && (
              <Link key={k} url={v}>
                {k}
              </Link>
            ),
        )
      ) : (
        <Status label="Social links" />
      )}
      <p>{info.officialChapter ?? identity.chapter}</p>
    </>
  )
}
