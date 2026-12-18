import { useEffect, useRef, useState } from 'react'
import { SlidersHorizontal, ChevronDown, Check, Menu, X, Ticket, Send, Bot } from 'lucide-react'
import { navigation, sections, event, questions, display, districts } from '../config/event'
import { Modal } from './Event'
export type Quality = 'Auto' | 'High' | 'Balanced' | 'Lite'
export function Header({ active }: { active: number }) {
  const [menu, show] = useState(false)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    function away(e: Event) {
      if (!ref.current?.contains(e.target as Node)) show(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') show(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', escape)
    }
  }, [])
  const link = (i: number) => (
    <a
      key={i}
      aria-current={active === i ? 'location' : undefined}
      onClick={() => show(false)}
      href={'#' + sections[i]}
    >
      {navigation[i]}
    </a>
  )
  return (
    <header ref={ref} className={active || menu ? 'solid' : ''}>
      <a href="#home" className="brand" onClick={() => show(false)}>
        {event.officialLogo ? (
          <img src={event.officialLogo} alt="" />
        ) : (
          <span aria-hidden="true" className="brand-symbol" />
        )}
        <span className="chapter">
          AWS Student{' '}
          <span>
            Builder Group <b>PICT</b>
          </span>
        </span>
      </a>
      <nav aria-label="Main">{[0, 3, 2, 4, 5, 8, 9, 10, 11].map(link)}</nav>
      <a className="btn top" href="#passes" onClick={() => show(false)}>
        <Ticket />
        Claim Pass
      </a>
      <button
        className="mobile circle"
        aria-label="Toggle menu"
        aria-expanded={menu}
        onClick={() => show(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
      {menu && <div className="dropdown">{[0, 1, 3, 2, 4, 5, 6, 7, 8, 9, 10, 11].map(link)}</div>}
      <i className="progress" />
    </header>
  )
}
export function Controls({
  quality,
  set,
  mode,
  active,
  motion,
  toggle,
  restore,
}: {
  quality: Quality
  set: (q: Quality) => void
  mode: Quality
  active: number
  motion: boolean
  toggle: () => void
  restore: (() => void) | null
}) {
  const [open, show] = useState(false)
  return (
    <div className={'controls ' + (active ? 'compact' : '')}>
      <button onClick={() => show(true)} aria-label="Experience settings">
        <SlidersHorizontal />
        <span>{mode} mode</span>
        <ChevronDown className="down" />
      </button>
      {active > 0 && <small>{navigation[active]}</small>}
      {open && (
        <Modal title="Experience settings" close={() => show(false)}>
          <p>Visual quality</p>
          <div className="choices">
            {(['Auto', 'High', 'Balanced', 'Lite'] as Quality[]).map((q) => (
              <button key={q} className={q === quality ? 'selected' : ''} onClick={() => set(q)}>
                {quality === q && <Check />}
                {q}
              </button>
            ))}
          </div>
          <p>{mode} mode active. Lite uses illustrated views without 3D rendering.</p>
          <button className="setting" role="switch" aria-checked={!motion} onClick={toggle}>
            Reduce motion <b>{motion ? 'Off' : 'On'}</b>
          </button>
          {restore && (
            <button
              className="setting"
              onClick={() => {
                restore()
                show(false)
              }}
            >
              Show CLOUD-01
            </button>
          )}
        </Modal>
      )}
    </div>
  )
}
const topics = [
  'When is the event?',
  'Where is the venue?',
  'How do I get a pass?',
  'Explore the districts',
  'Who is speaking?',
  'View FAQs',
]
function answer(q: string): [string, string?, string?] {
  q = q.toLowerCase()
  if (/when|time|date/.test(q)) return ['Event date · ' + display(event.date), 'gate', 'Event details']
  if (/where|venue|location/.test(q))
    return ['Venue · ' + display(event.venue.Name), 'venue', 'Venue details']
  if (/pass|ticket|register|price|cost/.test(q))
    return ['Registration · ' + display(event.booking.provider), 'passes', 'View passes']
  if (/speaker|speaking/.test(q))
    return [
      'Speaker lineup · ' + display(event.speakers?.map((s) => s.name).join(', ')),
      'speakers',
      'Speakers District',
    ]
  if (/district|city|explore/.test(q))
    return [districts.map((d) => d.name).join(' • '), 'explore', 'Open the map']
  if (/agenda|schedule/.test(q))
    return ['Schedule · ' + display(event.agenda?.length), 'agenda', 'View agenda']
  const faq = questions.find((a) =>
    q.split(/\W+/).some((w) => w.length > 4 && a.question.toLowerCase().includes(w)),
  )
  return [
    faq ? faq.question + ' ' + display(faq.answer) : 'Choose a topic or check the event FAQs.',
    'faq',
    'View FAQs',
  ]
}
export function Guide({ hide, active }: { hide: () => void; active: number }) {
  const [open, show] = useState(false),
    [query, ask] = useState('')
  const [response, target, label] = answer(query)
  return (
    <div className={'guide ' + (active ? 'small' : '')}>
      <button className="bot" onClick={() => show(true)} aria-label="Ask CLOUD-01">
        <span>Ask CLOUD-01</span>
        <img src="/art/guide.webp" alt="" />
      </button>
      {open && (
        <Modal title="CLOUD-01" side close={() => show(false)}>
          <p>
            <Bot /> Hi! I’m your Cloud City guide.
          </p>
          <div className="choices">
            {topics.map((t) => (
              <button key={t} onClick={() => ask(t)}>
                {t}
              </button>
            ))}
          </div>
          {query && (
            <div className="answer" aria-live="polite">
              <strong>{query}</strong>
              <p>{response}</p>
              <a href={'#' + target} onClick={() => show(false)}>
                {label}
              </a>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              ask(String(new FormData(e.currentTarget).get('q')).trim())
              e.currentTarget.reset()
            }}
          >
            <input
              name="q"
              aria-label="Ask a question"
              placeholder="Ask about the event"
              required
              maxLength={180}
            />
            <button className="circle" aria-label="Ask">
              <Send />
            </button>
          </form>
          <button className="dismiss" onClick={hide}>
            Hide guide
          </button>
        </Modal>
      )}
    </div>
  )
}
