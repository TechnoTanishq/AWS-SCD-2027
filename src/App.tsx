import { useEffect, useState, useRef } from 'react'
import { Ticket, Compass, ChevronDown, ScanLine, Mic2, Gamepad2, Coffee, Map } from 'lucide-react'
import { Header, Guide, Controls, type Quality } from './components/Controls'
import {
  Details,
  Timer,
  Modal,
  Status,
  Link,
  FAQ,
  Legal,
  Partners,
  Memories,
  Passes,
  Program,
  Speakers,
} from './components/Event'
import { event as info, identity, districts } from './config/event'
import { World } from './experience/World'

const symbols = [ScanLine, Mic2, Gamepad2, Coffee]
const pass = (
  <a className="btn" href="#passes">
    <Ticket />
    Claim Your Pass
  </a>
)
const explore = (
  <a className="btn secondary" href="#explore">
    <Compass />
    Explore Cloud City
  </a>
)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const eyebrow = (t: string) => <div className="eyebrow">{t}</div>
function initialMode(): Quality {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (n.connection?.saveData || (n.deviceMemory ?? 8) <= 2 || n.hardwareConcurrency < 3) return 'Lite'
  return (n.deviceMemory ?? 8) <= 4 ||
    n.hardwareConcurrency <= 6 ||
    matchMedia('(pointer:coarse)').matches
    ? 'Balanced'
    : 'High'
}
export default function App() {
  const [active, change] = useState(0),
    [quality, choose] = useState<Quality>('Auto'),
    [auto, adjust] = useState<Quality>(initialMode)
  const [motion, toggle] = useState(!reduced.matches),
    [hidden, hide] = useState(false),
    [legal, show] = useState(false)
  const [district, select] = useState(-1),
    [hover, highlight] = useState(-1)
  const [failed, fail] = useState(false)
  const mode = failed || !motion ? 'Lite' : quality === 'Auto' ? auto : quality
  const state = useRef({ progress: 0, hover: -1, district: -1, mode, motion, auto: true })
  Object.assign(state.current, { hover, district, mode, motion, auto: quality === 'Auto' })
  useEffect(() => {
    const update = () => toggle(!reduced.matches)
    reduced.addEventListener('change', update)
    return () => reduced.removeEventListener('change', update)
  }, [])
  const location = districts[district],
    meta = info.districtInfo[district]
  return (
    <div className={'app ' + (motion ? '' : 'still ') + (active ? 'scrolled' : '')}>
      <a className="skip" href="#passes">
        Skip to passes
      </a>
      <World
        state={state}
        mode={mode}
        adjust={adjust}
        fail={fail}
        change={change}
        select={select}
        highlight={highlight}
      />
      <Header active={active} />
      <main>
        <section id="home">
          <div className="hero">
            {eyebrow(identity.theme)}
            <h1 aria-label={info.officialTitle ?? identity.event}>
              {info.officialTitle ? (
                <span className="approved-title">{info.officialTitle}</span>
              ) : (
                <>
                  <span>AWS Student </span>
                  <span>Community </span>
                  <span>Day 2027</span>
                </>
              )}
            </h1>
            <div className="tagline">{info.approvedTagline ?? identity.line}</div>
            <p className="org">
              Organized by <strong>{info.officialChapter ?? identity.chapter}</strong>
            </p>
            <div className="actions">
              {pass}
              {explore}
            </div>
          </div>
          <a className="scroll" href="#gate">
            <i />
            Scroll to explore
            <ChevronDown />
          </a>
        </section>
        <section id="gate">
          <div className="copy">
            {eyebrow('Cloud City 2027')}
            <h2>Welcome Gate</h2>
            <p>
              AWS Student Community Day brings student developers together in Pune to explore cloud
              computing, share projects and meet other builders.
            </p>
            <Details />
            <Timer />
          </div>
        </section>
        <section id="passes">
          <div className="wide">
            {eyebrow('Registration')}
            <h2>Cloud City passes</h2>
            <Passes />
          </div>
        </section>
        <section id="explore">
          <div className="copy">
            {eyebrow('District map')}
            <h2>Explore Cloud City</h2>
            <div className="stops">
              {districts.map(({ name, copy }, i) => {
                const Icon = symbols[i]
                return (
                  <button
                    key={name}
                    className={hover === i ? 'hot' : ''}
                    onClick={() => select(i)}
                    onFocus={() => highlight(i)}
                    onBlur={() => highlight(-1)}
                    onPointerEnter={() => highlight(i)}
                    onPointerLeave={() => highlight(-1)}
                  >
                    <Icon />
                    {name}
                    <ChevronDown />
                    <span>{copy}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>
        {location && (
          <Modal
            title={location.name}
            side
            close={() => {
              select(-1)
              highlight(-1)
            }}
          >
            <img
              className="preview"
              src={district === 0 ? '/art/gate.webp' : '/art/zone' + district + '.webp'}
              alt={location.name + ' concept'}
            />
            <p>{location.copy}</p>
            <Status label={location.detail} value={meta.activities} />
            <Status label="Hours" value={meta.hours} />
            <Status label="Location" value={meta.location} />
            <div className="actions">
              <a
                className="btn"
                href={'#' + location.id}
                onClick={() => {
                  select(-1)
                  highlight(-1)
                }}
              >
                Visit district
              </a>
              <button
                className="btn secondary"
                onClick={() => {
                  select(-1)
                  highlight(-1)
                }}
              >
                <Map />
                Back to map
              </button>
            </div>
          </Modal>
        )}
        <section id="speakers">
          <div className="copy">
            {eyebrow('Main auditorium')}
            <h2>Speakers District</h2>
            <Speakers />
          </div>
        </section>
        <section id="agenda">
          <div className="copy">
            {eyebrow('Stage program')}
            <h2>Event agenda</h2>
            <Program />
          </div>
        </section>
        <section id="arcade">
          <div className="copy">
            {eyebrow('Innovation expo')}
            <h2>Arcade Alley</h2>
            <p>{districts[2].copy}</p>
            <Status label="Exhibits" value={info.districtInfo[2].activities} />
            <Status label="Challenges" value={info.challenge.format} />
            {info.challenge.format && (
              <>
                <Status label="Team size" value={info.challenge.teamSize} />
                <Status label="Rules" value={info.challenge.rules} />
                <Status label="Prizes" value={info.challenge.prizes} />
                <Link url={info.challenge.signup}>Sign up</Link>
              </>
            )}
          </div>
        </section>
        <section id="cafe">
          <div className="copy">
            {eyebrow('Community terrace')}
            <h2>Compute Cafe</h2>
            <p>{districts[3].copy}</p>
            <Status label="Networking" value={info.districtInfo[3].activities} />
            <Status label="Refreshments and amenities" value={info.districtInfo[3].amenities} />
          </div>
        </section>
        <section id="memories" aria-labelledby="flashback-title">
          <div className="wide">
            {eyebrow('Memories')}
            <h2 id="flashback-title">SCD 2026 Flashback</h2>
            <Memories />
          </div>
        </section>
        <section id="partners">
          <div className="copy">
            {eyebrow('Partners')}
            <h2>Build with us</h2>
            <Partners />
          </div>
        </section>
        <section id="venue">
          <div className="copy">
            {eyebrow('Getting there')}
            <h2>Venue</h2>
            {Object.entries(info.venue).map(([k, v]) => (
              <Status label={k} value={v} key={k} />
            ))}
            <Link url={info.maps}>Google Maps</Link>
            {info.mapEmbed && <iframe loading="lazy" src={info.mapEmbed} title="Venue map" />}
          </div>
        </section>
        <section id="faq">
          <div className="wide">
            {eyebrow('FAQ')}
            <h2>Questions</h2>
            <FAQ />
          </div>
        </section>
        <section id="final">
          <div className="copy">
            {eyebrow('Cloud City 2027')}
            <h2>The future is built by those who show up.</h2>
            <Status label="Date" value={info.date} />
            <Status label="Venue" value={info.venue.Name} />
            <Timer />
            {pass}
          </div>
          <footer>
            <span>{info.officialChapter ?? identity.chapter}</span>
            <button onClick={() => show(true)}>Contact & policies</button>
            <a href="#home">Back to top</a>
          </footer>
        </section>
      </main>
      {legal && (
        <Modal title="Contact & policies" close={() => show(false)}>
          <Legal />
        </Modal>
      )}
      <Controls
        mode={mode}
        quality={quality}
        set={(q) => {
          choose(q)
          if (q !== 'Lite') {
            toggle(true)
            fail(false)
          }
          if (q === 'Auto') adjust(initialMode())
        }}
        motion={motion}
        toggle={() => toggle(!motion)}
        active={active}
        restore={hidden ? () => hide(false) : null}
      />
      {!hidden && <Guide hide={() => hide(true)} active={active} />}
    </div>
  )
}
