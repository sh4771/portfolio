import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Vector3 } from 'three'
import { Anchor } from './Anchor'
import {
  ANCHORS, DESTS, MOODS, NEXT_STAGE, QUESTS, SCENES, TIME_OPTIONS, TRAITS, anchorWorld,
  type AnchorId, type DestId, type QuestId, type Trait,
} from '../scenes'
import { allowedEvents, nextStop, offered, type Ctx, type Phase } from '../machine'
import { command, getState, rig, setState, useUI } from '../store'
import { startVoice } from '../input'
import { sfx } from '../audio'
import { RATIONALE } from './rationale'
import { Icon, LoloGlyph, TraitIcon } from './icons'

const V = () => new Vector3()
const PANO = `${'/along-xr/'}env/venice-san-giuseppe-2k.jpg`
/** a crop of the panorama around an anchor, used as the “photo” you took there */
const photoOf = (a: AnchorId) => {
  const { u, py } = ANCHORS[a]
  const w = 1 / 11, h = 1 / 3.2
  return { backgroundImage: `url(${PANO})`, backgroundSize: '1100% 320%', backgroundPosition: `${((u - w / 2) / (1 - w)) * 100}% ${((py - 0.03 - h / 2) / (1 - h)) * 100}%` }
}
const today = () => new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const minLabel = (m: number | null) => (m === null ? '' : Number.isFinite(m) ? `+${m} min` : 'No rush')

/* ================= Along components (from the app's design system) ================= */
const Eyebrow = ({ children, violet = false }: { children: ReactNode; violet?: boolean }) => <p className={`eyebrow ${violet ? 'v' : ''}`}>{children}</p>
const Kbd = ({ k }: { k: string }) => <kbd>{k}</kbd>
function Btn({ id, kind = 'primary', icon, children, k, disabled = false }: { id: string; kind?: 'primary' | 'secondary'; icon?: string; children: ReactNode; k?: string; disabled?: boolean }) {
  const gaze = useUI((s) => s.gazeId)
  return (
    <span className={`btn ${kind} ${gaze === id ? 'gazed' : ''} ${disabled ? 'disabled' : ''}`} data-target={disabled ? undefined : id} role="button">
      {icon && <Icon name={icon} size={20} />}{children}{k && <Kbd k={k} />}
    </span>
  )
}
function Chip({ id, sel, children, k }: { id: string; sel: boolean; children: ReactNode; k?: string }) {
  const gaze = useUI((s) => s.gazeId)
  return (
    <span className={`chip ${sel ? 'sel' : ''} ${gaze === id ? 'gazed' : ''}`} data-target={id} role="button" aria-pressed={sel}>
      {children}{sel && <Icon name="check" size={14} sw={2.2} />}{k && <Kbd k={k} />}
    </span>
  )
}
const Badge = ({ children, kind = 'canvas' }: { children: ReactNode; kind?: 'canvas' | 'subtle' | 'violet' | 'solid' }) => <span className={`badge ${kind}`}>{children}</span>
const Progress = ({ frac }: { frac: number }) => <span className="progress"><i style={{ width: `${Math.max(4, Math.min(100, frac * 100))}%` }} /></span>
const Tile = ({ icon, kind = 'subtle' }: { icon: string; kind?: 'subtle' | 'canvas' | 'violet' | 'brand' }) => <span className={`tile ${kind}`}><Icon name={icon} size={22} /></span>

/** Spatial panel: one Along screen, world-locked where you were looking when it opened. */
function Panel({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  const w = useMemo(() => () => {
    const y = rig.panelYaw - 0.05
    return V().set(rig.pos.x + Math.cos(y) * 2.4, rig.pos.y - 0.12, rig.pos.z + Math.sin(y) * 2.4)
  }, [])
  return (
    <Anchor world={w} refDist={2.4} minScale={0.78} maxScale={1} edge edgeLabel={label} className="panel-anchor">
      <div className={`panel ${wide ? 'wide' : ''}`}>{children}</div>
    </Anchor>
  )
}
const Actions = ({ children }: { children: ReactNode }) => <div className="actions">{children}</div>

/* ================= Lolo ================= */
function loloLine(phase: Phase, ctx: Ctx, beat: string): string | null {
  const n = nextStop(ctx)
  switch (phase) {
    case 'checkin': return 'Two vintage stops so far. One more and I think I’ll find my glasses.'
    case 'destination': return 'Where are we headed?'
    case 'route': return 'That’s the direct way. Want to see what’s along it?'
    case 'sidequests': return 'I found three. They’re pinned right where they are, look around.'
    case 'navigating':
      if (beat === 'grew') return 'My glasses! I can see everything!'
      if (beat === 'saved') return 'That one’s going in the collection.'
      if (ctx.scene === 'berlin') return null
      return n ? QUESTS[n].lolo : `On to ${DESTS[ctx.dest ?? 'home'].name}.`
    case 'atStop': return 'We’re here!'
    case 'arrival': return 'We made it!'
    default: return null
  }
}

function LoloLayer() {
  const phase = useUI((s) => s.phase)
  const ctx = useUI((s) => s.ctx)
  const beat = useUI((s) => s.beat)
  const gaze = useUI((s) => s.gazeId)
  const [awake, setAwake] = useState(false)
  useEffect(() => {
    if (phase !== 'activating') { setAwake(true); return }
    setAwake(false)
    const t = setTimeout(() => setAwake(true), getState().reduced ? 2200 : 4300)
    return () => clearTimeout(t)
  }, [phase])
  const line = phase === 'activating' ? (awake ? '…mm? Oh! Good morning.' : null) : loloLine(phase, ctx, beat)
  const hidden = phase === 'crossing' || phase === 'tutorial' || phase === 'summary' || phase === 'capture'
  const bubbleW = useMemo(() => () => rig.loloVisible ? V().copy(rig.loloPos).add(new Vector3(0, 0.6, 0)) : null, [])
  const bodyW = useMemo(() => () => rig.loloVisible ? V().copy(rig.loloPos).add(new Vector3(0, 0.22, 0)) : null, [])
  if (hidden) return null
  return (
    <>
      <Anchor world={bodyW} refDist={2.4} target="lolo" className="lolo-hit" minScale={0.5} maxScale={1.6}><span /></Anchor>
      {line && (
        <Anchor world={bubbleW} refDist={2.6} minScale={0.85} maxScale={1.05} className="nonessential">
          <div className={`bubble ${gaze === 'lolo' ? 'lit' : ''}`} key={line}><span className="who">Lolo</span>{line}</div>
        </Anchor>
      )}
    </>
  )
}

/* ================= 01 Daily check-in ================= */
function CheckinPanel() {
  const ctx = useUI((s) => s.ctx)
  return (
    <Panel label="Daily check-in">
      <Eyebrow>Today · {today()}</Eyebrow>
      <h1>What do you want to explore today?</h1>
      <p className="body">Pick a few. We’ll tuck 3+ sidequests into wherever you’re already going.</p>
      <p className="label">I’m in the mood for</p>
      <div className="chips">{MOODS.map((m, i) => <Chip key={m.id} id={`mood:${m.id}`} sel={ctx.moods.includes(m.id)} k={String(i + 1)}>{m.label}</Chip>)}</div>
      <p className="label">How much extra time?</p>
      <div className="chips">{TIME_OPTIONS.map((o) => <Chip key={o.label} id={`time:${Number.isFinite(o.min) ? o.min : 'inf'}`} sel={ctx.extra === o.min}>{o.label}</Chip>)}</div>
      <Actions>
        <Btn id="vibe:set" k="Y">Set today’s vibe</Btn>
        <Btn id="vibe:skip" kind="secondary" k="N">Skip for today</Btn>
      </Actions>
    </Panel>
  )
}

/* ================= 02 Search destination ================= */
function DestinationPanel() {
  const gaze = useUI((s) => s.gazeId)
  return (
    <Panel label="Where to?">
      <Eyebrow>Wayfinding · Canal-side</Eyebrow>
      <h1>Where are you headed?</h1>
      <div className="search"><Icon name="search" size={20} /><span>Search a place</span></div>
      <p className="label">Results</p>
      <div className="rows">
        {(Object.keys(DESTS) as DestId[]).map((id, i) => {
          const d = DESTS[id]
          return (
            <div key={id} className={`row ${gaze === `dest:${id}` ? 'gazed' : ''}`} data-target={`dest:${id}`} role="button">
              <Tile icon={d.saved ? 'home' : 'coffee'} />
              <span className="info"><b>{d.name}</b><small>{d.meta} · {d.walk} min walk</small></span>
              <Kbd k={String(i + 1)} /><Icon name="chevron-right" size={20} />
            </div>
          )
        })}
      </div>
      <p className="meta">Or look at a pin in the street and tap.</p>
    </Panel>
  )
}
function DestPin({ id }: { id: DestId }) {
  const d = DESTS[id]
  const phase = useUI((s) => s.phase)
  const ctx = useUI((s) => s.ctx)
  const gaze = useUI((s) => s.gazeId)
  const w = useMemo(() => () => anchorWorld(d.anchor, V()), [d.anchor])
  const tid = phase === 'destination' ? `dest:${id}` : undefined
  const chosen = ctx.dest === id
  const arrived = phase === 'arrival'
  return (
    <Anchor world={w} refDist={9} target={tid} minScale={0.8} maxScale={1.1} edge={phase !== 'arrival'} edgeLabel={d.name} className={phase === 'destination' ? '' : 'nonessential'}>
      <div className={`dpin ${gaze === tid ? 'gazed' : ''} ${chosen ? 'sel' : ''}`}>
        <div className="dpin-card"><Icon name={d.saved ? 'home' : 'coffee'} size={16} /><span>{arrived ? `You made it · ${d.name}` : d.name}</span>{phase === 'destination' && <small>{d.walk} min</small>}</div>
        <div className="dpin-stem" /><div className="dpin-dot" />
      </div>
    </Anchor>
  )
}

/* ================= 03 Route preview ================= */
function RoutePanel() {
  const ctx = useUI((s) => s.ctx)
  const d = DESTS[ctx.dest ?? 'home']
  return (
    <Panel label="Route preview">
      <Eyebrow>Route preview</Eyebrow>
      <h1>{d.name} · {d.walk} min</h1>
      <div className="badges"><Badge kind="subtle">Direct route</Badge><Badge kind="subtle">Walking</Badge><Badge kind="subtle">No stops</Badge></div>
      <div className="stats">
        <div><small>Walk</small><b>{d.walk} min</b></div>
        <div><small>Extra time</small><b>{minLabel(ctx.extra)}</b></div>
        <div><small>Sidequests</small><b>3 nearby</b></div>
      </div>
      <p className="meta">The direct way is drawn on the ground in yellow.</p>
      <Actions>
        <Btn id="route:sidequests" icon="sparkles" k="Y">See sidequests</Btn>
        <Btn id="route:direct" kind="secondary" k="N">Start direct walk</Btn>
      </Actions>
    </Panel>
  )
}

/* ================= 04 Sidequests (3+) ================= */
function questTag(ctx: Ctx, id: QuestId) {
  const q = QUESTS[id]
  const match = q.mood && ctx.moods.includes(q.mood)
  const head = match ? `Matches ${q.kind.toLowerCase()}` : q.trait ? q.kind : 'Wildcard · nearby'
  if (!q.trait) return head
  const n = ctx.traitCount[q.trait]
  return n >= 3 ? `${head} · Lolo has his ${TRAITS[q.trait].name.toLowerCase()}` : `${head} · Lolo’s ${TRAITS[q.trait].name.toLowerCase()} ${n}/3`
}
function SidequestsPanel() {
  const ctx = useUI((s) => s.ctx)
  const gaze = useUI((s) => s.gazeId)
  const list = offered(ctx)
  const extra = ctx.stops.reduce((a, q) => a + QUESTS[q].extra, 0)
  const over = Number.isFinite(ctx.extra ?? 0) ? extra - (ctx.extra ?? 0) : -1
  const vibe = ctx.moods.map((m) => MOODS.find((x) => x.id === m)!.label).join(', ')
  const d = DESTS[ctx.dest ?? 'home']
  return (
    <Panel label="Sidequests" wide>
      <Eyebrow violet>{vibe ? `Based on today’s vibe · ${vibe}` : 'Wildcards for today'}</Eyebrow>
      <h1>Sidequests</h1>
      <p className="body">Add the ones that sound fun. {d.name} stays your destination either way.</p>
      <div className="rows">
        {list.map((id, i) => {
          const q = QUESTS[id]
          const added = ctx.stops.includes(id), skipped = ctx.skipped.includes(id)
          return (
            <div key={id} className={`row q ${added ? 'added' : ''} ${skipped ? 'skipped' : ''}`}>
              <Tile icon={q.icon} kind={added ? 'canvas' : 'violet'} />
              <span className="info"><b>{q.title}</b><small>{q.kind} · +{q.extra} min</small><Badge kind="violet">{questTag(ctx, id)}</Badge></span>
              <span className={`round add ${gaze === `add:${id}` ? 'gazed' : ''} ${added ? 'on' : ''}`} data-target={`add:${id}`} role="button" aria-label={added ? 'Added' : 'Add stop'}><Icon name={added ? 'check' : 'plus'} size={18} /></span>
              <span className={`round skip ${gaze === `skipq:${id}` ? 'gazed' : ''} ${skipped ? 'on' : ''}`} data-target={`skipq:${id}`} role="button" aria-label="Skip"><Icon name="x" size={18} /></span>
              <Kbd k={String(i + 1)} />
            </div>
          )
        })}
      </div>
      <p className="meta">Tap + to add a stop, × to skip it. Each one is also pinned in the street, so look around.</p>
      <div className="stats">
        <div><small>Stops</small><b>{ctx.stops.length} of 3</b></div>
        <div><small>Adds</small><b>+{extra} min</b></div>
        <div><small>Extra time</small><b>{minLabel(ctx.extra)}</b></div>
      </div>
      {over > 0 && <p className="meta warn">That’s {over} min over your extra time. Fine by Lolo, just so you know.</p>}
      <Actions>
        <Btn id="walk:start" icon="navigation" k="Y" disabled={!ctx.stops.length}>Start walking</Btn>
        <Btn id="walk:nostops" kind="secondary" k="N">Continue without stops</Btn>
      </Actions>
    </Panel>
  )
}

/** a sidequest pinned to the real place in the street */
function QuestPin({ id }: { id: QuestId }) {
  const q = QUESTS[id]
  const phase = useUI((s) => s.phase)
  const ctx = useUI((s) => s.ctx)
  const gaze = useUI((s) => s.gazeId)
  const w = useMemo(() => () => anchorWorld(q.anchor, V()), [q.anchor])
  const planning = phase === 'sidequests'
  const next = nextStop(ctx) === id
  const visited = ctx.visited.includes(id)
  const walking = phase === 'navigating' && ctx.scene === 'venice'
  if (!(planning || (walking && (next || visited)) || ((phase === 'atStop' || phase === 'capture') && next))) return null
  const added = ctx.stops.includes(id)
  const tid = planning ? `sq:${id}` : undefined
  return (
    <Anchor world={w} refDist={10} target={tid} minScale={0.78} maxScale={1.1} edge={planning || next} edgeLabel={q.title} className={planning || next ? '' : 'nonessential'}>
      <div className={`qpin ${gaze === tid ? 'gazed' : ''} ${added ? 'added' : ''} ${visited ? 'done' : ''} ${next ? 'next' : ''}`}>
        <span className="qpin-orb"><Icon name={visited ? 'check' : planning && added ? 'check' : q.icon} size={16} /></span>
        <span className="qpin-card">
          <small>{visited ? 'Collected' : next ? 'Next sidequest' : added ? 'Added' : `Sidequest · +${q.extra} min`}</small>
          <b>{q.title}</b>
          {planning && <em>{added ? 'Tap to remove' : 'Look + tap to add'}</em>}
        </span>
      </div>
    </Anchor>
  )
}

/* ================= 06 Active journey (peripheral card) ================= */
function JourneyCard() {
  const phase = useUI((s) => s.phase)
  const ctx = useUI((s) => s.ctx)
  const [, force] = useState(0)
  useEffect(() => { const i = setInterval(() => force((x) => x + 1), 500); return () => clearInterval(i) }, [])
  if (!(phase === 'navigating' || phase === 'atStop' || phase === 'capture')) return null
  const n = nextStop(ctx)
  const d = DESTS[ctx.dest ?? 'home']
  const idx = n ? ctx.stops.indexOf(n) + 1 : 0
  const left = Math.max(1, Math.round(d.walk * (1 - rig.walkT)))
  const q = n ? QUESTS[n] : null
  return (
    <div className="journey nonessential" aria-live="polite">
      {q ? (
        <>
          <Eyebrow violet>Next sidequest · {idx} of {ctx.stops.length}</Eyebrow>
          <b>{q.title}</b>
          <small>{q.kind} · +{q.extra} min</small>
          {q.trait && ctx.traitCount[q.trait] < 3 && (
            <span className="earn"><TraitIcon t={q.trait} size={22} />A {q.kind.toLowerCase()} stop adds to Lolo’s {TRAITS[q.trait].name.toLowerCase()} ({ctx.traitCount[q.trait] + 1} of 3)</span>
          )}
        </>
      ) : (
        <>
          <Eyebrow>On your way</Eyebrow>
          <b>{d.name} · {left} min</b>
          <small>{ctx.visited.length ? `${ctx.visited.length} sidequest${ctx.visited.length > 1 ? 's' : ''} collected` : 'Direct walk'}</small>
        </>
      )}
      <Progress frac={rig.walkT} />
    </div>
  )
}

/* ================= I’m here / Skip stop ================= */
function AtStopPanel() {
  const ctx = useUI((s) => s.ctx)
  const n = nextStop(ctx)
  if (!n) return null
  const q = QUESTS[n]
  const idx = ctx.stops.indexOf(n) + 1
  return (
    <Panel label={q.title}>
      <Eyebrow violet>Sidequest {idx} of {ctx.stops.length} · {q.kind}</Eyebrow>
      <h1>You’re at {q.title.replace(/^The /, 'the ')}</h1>
      <div className="photo" style={photoOf(q.anchor)} aria-hidden />
      {q.trait && ctx.traitCount[q.trait] < 3 && (
        <div className="card violet row-flat">
          <TraitIcon t={q.trait} size={44} />
          <span className="info"><b>{ctx.traitCount[q.trait] === 2 ? `Lolo might find his ${TRAITS[q.trait].name.toLowerCase()} here` : `A step toward Lolo’s ${TRAITS[q.trait].name.toLowerCase()}`}</b><small className="v">{TRAITS[q.trait].from} spots · {ctx.traitCount[q.trait]} of 3 visited</small></span>
        </div>
      )}
      <Actions>
        <Btn id="stop:here" icon="camera" k="Y">I’m here</Btn>
        <Btn id="stop:skip" kind="secondary" k="N">Skip stop</Btn>
      </Actions>
    </Panel>
  )
}

/* ================= 07 Capture a moment ================= */
function CapturePanel() {
  const ctx = useUI((s) => s.ctx)
  const n = nextStop(ctx)
  if (!n) return null
  const q = QUESTS[n]
  const idx = ctx.stops.indexOf(n) + 1
  const k = ctx.captureKind
  return (
    <Panel label="Capture a moment">
      <Eyebrow violet>Sidequest {idx} of {ctx.stops.length} · {q.title}</Eyebrow>
      <h1>Capture a moment</h1>
      <p className="label">Add a moment</p>
      <div className="chips seg">
        {(['place', 'photo', 'note'] as const).map((c, i) => <Chip key={c} id={`cap:${c}`} sel={k === c} k={String(i + 1)}>{c[0].toUpperCase() + c.slice(1)}</Chip>)}
      </div>
      {k === 'photo' && <div className="photo big" style={photoOf(q.anchor)}><span className="viewfinder" /></div>}
      {k === 'note' && <div className="note"><small>{q.title} · just now</small><p>{q.note}</p></div>}
      {k === 'place' && (
        <div className="card row-flat"><Tile icon="pin" kind="brand" /><span className="info"><b>{q.title}</b><small>{q.kind} · pinned to today’s journey</small></span></div>
      )}
      <Actions><Btn id="save:" k="Y">Save moment</Btn></Actions>
    </Panel>
  )
}

/** feedback right after Save moment: shutter for photos, then what it meant for Lolo */
function SavedToast() {
  const saved = useUI((s) => s.saved)
  const ctx = useUI((s) => s.ctx)
  const [show, setShow] = useState<typeof saved>(null)
  useEffect(() => {
    if (!saved || !saved.id) return
    const q = QUESTS[saved.id as QuestId]
    const grew = !!q.trait && getState().ctx.earned.includes(q.trait)
    sfx(saved.kind === 'photo' ? 'shutter' : 'collect')
    if (saved.kind === 'photo') setTimeout(() => sfx('collect'), 320)
    if (grew) setTimeout(() => sfx('celebrate'), 500)
    setState({ beat: grew ? 'grew' : 'saved' })
    setShow(saved)
    const t = setTimeout(() => { setShow(null); if (['grew', 'saved'].includes(getState().beat)) setState({ beat: '' }) }, 4200)
    return () => clearTimeout(t)
  }, [saved])
  if (!show) return null
  const q = QUESTS[show.id as QuestId]
  const grew = !!q.trait && ctx.earned.includes(q.trait)
  const n = ctx.memories.length
  return (
    <>
      {show.kind === 'photo' && <div className="shutter-flash" key={`f${show.at}`} aria-hidden />}
      <div className="toast" key={show.at} role="status">
        {show.kind === 'photo' ? <span className="thumb" style={photoOf(q.anchor)} /> : <Tile icon={show.kind === 'note' ? 'edit' : 'pin'} kind="violet" />}
        <span className="info">
          <Eyebrow violet>Collected #{String(n).padStart(3, '0')}</Eyebrow>
          <b>{q.title}</b>
          {q.trait && (grew
            ? <small className="v">Lolo found his {TRAITS[q.trait].name.toLowerCase()}.</small>
            : <span className="toast-progress"><small>{TRAITS[q.trait].name} · {ctx.traitCount[q.trait]} of 3 {TRAITS[q.trait].unit}</small><Progress frac={ctx.traitCount[q.trait] / 3} /></span>)}
        </span>
      </div>
    </>
  )
}

/* ================= 07b Lolo grew (Adventure complete) ================= */
function ArrivalPanel() {
  const ctx = useUI((s) => s.ctx)
  const d = DESTS[ctx.dest ?? 'home']
  const grew = ctx.earned[0]
  const touched = ctx.visited.map((q) => QUESTS[q].trait).filter((t): t is Trait => !!t && !ctx.earned.includes(t))
  const left = NEXT_STAGE.at - ctx.adventures
  return (
    <Panel label="Adventure complete" wide>
      <p className="screen-title">Adventure complete</p>
      <Eyebrow violet>Journey complete · {d.name}</Eyebrow>
      <div className="card violet growth">
        <Badge kind="solid">{ctx.visited.length ? 'You did it, Lolo’s celebrating' : 'Lolo’s happy you’re home'}</Badge>
        <h1 className="c">{grew ? `Lolo found his ${TRAITS[grew].name.toLowerCase()}.` : ctx.visited.length ? 'Lolo’s a little more Explorer today.' : 'A good walk, start to finish.'}</h1>
        <p className="body c">{grew ? 'Three vintage stops in, and he’s finally seeing things your way.' : ctx.visited.length ? 'Every stop you took today left a mark on him.' : 'No sidequests this time. They’re saved for another walk.'}</p>
        {grew && <span className="pill"><TraitIcon t={grew} size={28} />{TRAITS[grew].name} · from {QUESTS[ctx.visited.find((q) => QUESTS[q].trait === grew)!].title}</span>}
      </div>
      <div className="card">
        <p className="label">Lolo’s growth</p>
        <div className="evo">
          <span className="info"><b>+1 adventure · {ctx.adventures} of {NEXT_STAGE.at} to {NEXT_STAGE.name}</b><Progress frac={ctx.adventures / NEXT_STAGE.at} /><small>{left > 0 ? `${left === 1 ? 'One more adventure' : 'Two more adventures'} and Lolo evolves.` : 'Lolo is ready to evolve.'}</small></span>
          <span className="next"><LoloGlyph size={52} ghost /><small className="mono">{NEXT_STAGE.name}</small></span>
        </div>
        {touched.map((t) => (
          <div className="evo" key={t}><TraitIcon t={t} size={36} /><span className="info"><b>{TRAITS[t].name} · {ctx.traitCount[t]} of 3 {TRAITS[t].unit}</b><Progress frac={ctx.traitCount[t] / 3} /></span></div>
        ))}
      </div>
      <Actions>
        <Btn id="journey:" k="Y">Save this journey</Btn>
        <Btn id="tab:lolo" kind="secondary" k="N">See Lolo</Btn>
      </Actions>
    </Panel>
  )
}

/* ================= 08 Journey memory saved + Lolo ================= */
function Summary() {
  const phase = useUI((s) => s.phase)
  const ctx = useUI((s) => s.ctx)
  const tab = useUI((s) => s.summaryTab)
  const gaze = useUI((s) => s.gazeId)
  if (phase !== 'summary') return null
  const d = DESTS[ctx.dest ?? 'home']
  const photos = ctx.memories.filter((m) => m.capture === 'photo').length
  const notes = ctx.memories.filter((m) => m.capture === 'note').length
  const worn = (Object.keys(TRAITS) as Trait[]).filter((t) => ctx.traitCount[t] >= 3)
  return (
    <div className="summary" role="dialog" aria-label="Journey memory saved">
      <div className="sheet">
        <div className="tabs">
          <span className={`tab ${tab === 'journey' ? 'on' : ''} ${gaze === 'tab:journey' ? 'gazed' : ''}`} data-target="tab:journey" role="tab">Journeys</span>
          <span className={`tab ${tab === 'lolo' ? 'on' : ''} ${gaze === 'tab:lolo' ? 'gazed' : ''}`} data-target="tab:lolo" role="tab">Lolo</span>
        </div>
        {tab === 'journey' ? (
          <>
            <Eyebrow>Added to your collection</Eyebrow>
            <h1>A new journey memory.</h1>
            <p className="body">{ctx.memories.length ? 'Your photo, places, and note from today are saved in Journeys. Come back to them anytime.' : 'You went straight there. Today’s sidequests stay saved for another walk.'}</p>
            <div className="card memory">
              <Eyebrow>Journey memory · {today()}</Eyebrow>
              <b className="h18">Canal-side Day</b>
              <small>{ctx.memories.length} place{ctx.memories.length === 1 ? '' : 's'} · {photos} photo{photos === 1 ? '' : 's'} · {notes} note{notes === 1 ? '' : 's'} · Bridge → {d.name}</small>
              {ctx.memories.length > 0 && (
                <div className="strip">
                  {ctx.memories.map((m) => m.capture === 'note'
                    ? <span key={m.id} className="note sm"><p>{m.note}</p></span>
                    : <span key={m.id} className="thumb lg" style={photoOf(QUESTS[m.id].anchor)} />)}
                </div>
              )}
              {ctx.memories.map((m) => (
                <div className="row flat" key={m.id}><Tile icon={QUESTS[m.id].icon} kind="violet" /><span className="info"><b>{m.title}</b><small>{m.kind} · {m.capture}</small></span></div>
              ))}
            </div>
            <div className="card violet row-flat">
              <LoloGlyph size={56} traits={worn} />
              <span className="info"><b>How this shaped Lolo</b><small className="v">{ctx.earned.length ? ctx.earned.map((t) => `Found his ${TRAITS[t].name.toLowerCase()}`).join(' · ') : 'Another adventure'} · {ctx.adventures} of {NEXT_STAGE.at} to {NEXT_STAGE.name}</small></span>
              <span data-target="tab:lolo" role="button"><Icon name="chevron-right" size={20} /></span>
            </div>
          </>
        ) : (
          <>
            <p className="body">Who you’ve become through exploring. Lolo changes with the kinds of places you discover.</p>
            <div className="hero">
              <LoloGlyph size={120} traits={worn} />
              <h1 className="c">Lolo</h1>
              <Eyebrow>Explorer · {ctx.adventures} adventures</Eyebrow>
              <p className="meta c">“{ctx.earned.includes('glasses') ? 'Now I can actually read the shop signs. Gallery next?' : 'That was a good one. Can we find a gallery next?'}”</p>
            </div>
            <p className="section">Traits</p>
            <div className="list">
              {(Object.keys(TRAITS) as Trait[]).map((t) => {
                const n = ctx.traitCount[t], on = n >= 3
                return (
                  <div className="row flat" key={t}>
                    <TraitIcon t={t} size={44} dim={n === 0} />
                    <span className="info"><b className={on ? '' : 'muted'}>{TRAITS[t].name}</b><small>{on ? `${TRAITS[t].from}${ctx.earned.includes(t) ? ' · today' : ''}` : `${n} of 3 ${TRAITS[t].unit}`}</small>{!on && <Progress frac={n / 3} />}</span>
                    {on && <span className="chip sel static">Wearing</span>}
                  </div>
                )
              })}
            </div>
          </>
        )}
        <Actions>
          <Btn id="again:" k="Y">Walk again</Btn>
          <Btn id="again:" kind="secondary" icon="sparkles">Set tomorrow’s vibe</Btn>
        </Actions>
      </div>
    </div>
  )
}

/* ================= Walk pad (arrow keys, also tappable) ================= */
function WalkPad() {
  const phase = useUI((s) => s.phase)
  const auto = useUI((s) => s.autoWalk)
  const sound = useUI((s) => s.sound)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const el = ref.current; if (!el) return
      el.dataset.up = rig.keys.up ? '1' : '0'; el.dataset.down = rig.keys.down ? '1' : '0'
      el.dataset.left = rig.keyLook.x < 0 ? '1' : '0'; el.dataset.right = rig.keyLook.x > 0 ? '1' : '0'
      el.style.setProperty('--spd', String(Math.min(1, rig.speed / 1.25)))
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  if (phase === 'tutorial' || phase === 'summary' || phase === 'arrival') return null
  const hold = (on: () => void, off: () => void) => ({
    onPointerDown: (e: React.PointerEvent) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); on() },
    onPointerUp: off, onPointerCancel: off, onPointerLeave: off,
  })
  const walkable = phase === 'navigating' || phase === 'crossing'
  return (
    <div className={`walkpad ${walkable && !auto ? 'live' : ''}`} ref={ref} data-ui aria-label="Walk controls: arrow keys">
      <div className="pad">
        <button className="k up" aria-label="Walk forward (Up arrow)" {...hold(() => { rig.keys.up = true; rig.lastDriveAt = performance.now() }, () => { rig.keys.up = false })}>↑</button>
        <button className="k left" aria-label="Turn left (Left arrow)" {...hold(() => { rig.keyLook.x = -1 }, () => { rig.keyLook.x = 0 })}>←</button>
        <button className="k down" aria-label="Step back (Down arrow)" {...hold(() => { rig.keys.down = true }, () => { rig.keys.down = false })}>↓</button>
        <button className="k right" aria-label="Turn right (Right arrow)" {...hold(() => { rig.keyLook.x = 1 }, () => { rig.keyLook.x = 0 })}>→</button>
      </div>
      <div className="pad-meta">
        <span className="pad-title">{walkable ? (auto ? 'Auto-walk on' : 'Hold ↑ to walk') : 'Look around ← →'}</span>
        <span className="pad-sub">Shift + ↑↓ look up and down</span>
        <div className="pad-toggles">
          <button aria-pressed={auto} onClick={() => setState({ autoWalk: !auto })}>Auto-walk <kbd>A</kbd></button>
          <button aria-pressed={sound} onClick={() => setState({ sound: !sound })}>Sound <kbd>S</kbd></button>
        </div>
        <span className="pace"><i /></span>
      </div>
    </div>
  )
}

/* ================= Chrome ================= */
function Chrome() {
  const reduced = useUI((s) => s.reduced)
  const rationale = useUI((s) => s.rationale)
  const phase = useUI((s) => s.phase)
  return (
    <div className="chrome nonessential" data-ui>
      <button onClick={() => setState({ guide: true })} aria-label="Open guide">Guide <kbd>?</kbd></button>
      <button aria-pressed={rationale} onClick={() => setState({ rationale: !rationale })}>Rationale <kbd>R</kbd></button>
      <button aria-pressed={reduced} onClick={() => setState({ reduced: !reduced })}>Reduce motion <kbd>M</kbd></button>
      {phase !== 'tutorial' && <button onClick={() => import('../store').then((m) => m.dispatch({ type: 'RESTART' }))}>Restart</button>}
    </div>
  )
}

function Legend() {
  const tapAt = useUI((s) => s.tapAt)
  const mode = useUI((s) => s.inputMode)
  const gaze = useUI((s) => s.gazeId)
  const [pulse, setPulse] = useState(false)
  useEffect(() => { if (!tapAt) return; setPulse(true); const t = setTimeout(() => setPulse(false), 380); return () => clearTimeout(t) }, [tapAt])
  return (
    <div className="legend nonessential" data-ui aria-label="Simulated inputs">
      <span className="legend-title">Simulated input</span>
      <span className={`lg ${gaze ? 'on' : ''}`}><b>Gaze</b> {mode === 'touch' ? 'touch point' : 'pointer'}</span>
      <span className={`lg ${pulse ? 'on' : ''}`}><b>Tap</b> click · Space</span>
      <span className="lg"><b>Buttons</b> Y · N</span>
      <span className="lg"><b>Walk</b> ↑ ↓</span>
      <span className="lg"><b>Turn</b> ← →</span>
    </div>
  )
}

function CommandBar() {
  const [val, setVal] = useState('')
  const [ack, setAck] = useState('')
  const [mic, setMic] = useState<'idle' | 'listening' | 'unavailable'>('idle')
  const run = (t: string) => { const r = command(t); setAck(r); setTimeout(() => setAck(''), 3200) }
  return (
    <form className="cmd nonessential" data-ui onSubmit={(e) => { e.preventDefault(); run(val); setVal('') }}>
      <button type="button" className={`mic ${mic}`} aria-label="Voice command (simulated, optional)"
        onClick={() => startVoice((t) => { setVal(''); run(t) }, (s) => { setMic(s); if (s === 'unavailable') setAck('Mic not available here. Type instead') })}>
        <Icon name="mic" size={16} />
      </button>
      <input id="cmd-input" value={val} onChange={(e) => setVal(e.target.value)} placeholder={mic === 'listening' ? 'Listening…' : 'Say or type: “yes”, “skip”…'} aria-label="Voice or text command" />
      {ack && <span className="ack" role="status">{ack}</span>}
    </form>
  )
}

function Hint() {
  const hint = useUI((s) => s.hint)
  const at = useUI((s) => s.hintAt)
  const [show, setShow] = useState(false)
  useEffect(() => { if (!hint) return; setShow(true); const t = setTimeout(() => setShow(false), 2600); return () => clearTimeout(t) }, [hint, at])
  return <div className={`hint ${show ? 'on' : ''}`} role="status">{hint}</div>
}

function QuietPill() {
  const quiet = useUI((s) => s.quiet)
  const [on, setOn] = useState(false)
  useEffect(() => { if (!quiet) { setOn(false); return } setOn(true); const t = setTimeout(() => setOn(false), 2800); return () => clearTimeout(t) }, [quiet])
  return <div className={`quiet-pill ${on ? 'on' : ''}`} role="status">Crossing ahead · Along goes quiet. Watch the street{getState().autoWalk ? '.' : ', then hold ↑ to cross.'}</div>
}

function Beats() {
  const beat = useUI((s) => s.beat)
  useEffect(() => {
    if (beat !== 'boot') return
    const t = setTimeout(() => { if (getState().beat === 'boot') setState({ beat: '' }) }, 2600)
    return () => clearTimeout(t)
  }, [beat])
  return beat === 'boot' ? <div className="boot" aria-hidden><LoloGlyph size={44} /><span className="boot-mark">Along</span></div> : null
}

/* ================= Tutorial / guide (mirrors onboarding “How it works”) ================= */
function Guide() {
  const phase = useUI((s) => s.phase)
  const guide = useUI((s) => s.guide)
  const reduced = useUI((s) => s.reduced)
  const env = useUI((s) => s.envStatus)
  const gaze = useUI((s) => s.gazeId)
  const open = phase === 'tutorial' || guide
  if (!open) return null
  const first = phase === 'tutorial'
  return (
    <div className="guide" role="dialog" aria-modal="true" aria-label="Along XR">
      <div className="sheet">
        <div className="guide-hero"><LoloGlyph size={92} traits={['leaf', 'backpack']} /></div>
        <Eyebrow>Along XR · Interactive concept</Eyebrow>
        <h1>Explore. Lolo grows with you.</h1>
        <div className="steps">
          {[
            ['sparkles', '1  Discover', 'Tell Along what you’re in the mood for. Lolo points out a few places he’s curious about.'],
            ['navigation', '2  Go on a sidequest', 'Head somewhere. Sidequests are pinned right where they are in the street, and you walk to them.'],
            ['camera', '3  Grow together', 'Capture a moment at each stop. Kinds of places shape Lolo: three vintage stops, round glasses.'],
          ].map(([ic, h, b]) => (
            <div className="row flat card" key={h}><Tile icon={ic} kind="brand" /><span className="info"><b>{h}</b><small>{b}</small></span></div>
          ))}
        </div>
        <div className="keys">
          {[['↑ ↓', 'Walk'], ['← →', 'Turn'], ['Pointer', 'Gaze'], ['Click · Space', 'Tap'], ['Y · N', 'Buttons'], ['A', 'Auto-walk']].map(([k, v]) => <span key={v}><kbd>{k}</kbd>{v}</span>)}
        </div>
        <p className="meta">Everything here is simulated in a browser. Panoramas are anchored by hand, not tracked; cameras and sensors are concept elements, and quiet mode at the crossing is a scripted moment, not a safety system.</p>
        <Actions>
          {first
            ? <span className={`btn primary ${gaze === 'start:' ? 'gazed' : ''}`} data-target="start:" role="button" data-ui-click>Put on Along <kbd>Space</kbd></span>
            : <button className="btn primary" data-ui onClick={() => setState({ guide: false })}>Back to the walk <kbd>Esc</kbd></button>}
        </Actions>
        <div className="guide-foot" data-ui>
          <label className="toggle"><input type="checkbox" checked={reduced} onChange={(e) => setState({ reduced: e.target.checked })} /> Reduce motion</label>
          <FootageInput />
        </div>
        <p className="credits">Environments: {SCENES.venice.credit}; {SCENES.berlin.credit}. {Object.entries(env).map(([k, v]) => `${k}: ${v}`).join(' · ')}.</p>
      </div>
    </div>
  )
}

function FootageInput() {
  const [msg, setMsg] = useState('')
  return (
    <label className="file">
      <input type="file" accept="image/*,video/mp4,video/webm" onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f) return
        const { loadCustomFootage } = await import('../footage')
        setMsg(await loadCustomFootage(f))
      }} />
      <span>Use your own 360° footage</span>{msg && <em> {msg}</em>}
    </label>
  )
}

/* ================= Rationale ================= */
function Rationale() {
  const on = useUI((s) => s.rationale)
  const phase = useUI((s) => s.phase)
  const ctx = useUI((s) => s.ctx)
  const last = useUI((s) => s.lastEvent)
  const ignored = useUI((s) => s.ignored)
  if (!on) return null
  return (
    <aside className="rationale" data-ui aria-label="Design rationale">
      <div className="r-head"><Eyebrow>Design rationale</Eyebrow><button onClick={() => setState({ rationale: false })} aria-label="Close rationale">×</button></div>
      <div className="r-state">
        <span>State <b>{phase}</b></span>
        <span>Stops <b>{ctx.stops.length ? ctx.stops.join(', ') : 'none'}</b> · visited <b>{ctx.visited.length}</b></span>
        <span>Last event <b>{last || 'none'}</b>{ignored && <> · ignored <b>{ignored}</b></>}</span>
        <span className="r-ev">Accepts {allowedEvents(phase).map((e) => <code key={e}>{e}</code>)}</span>
      </div>
      <ul>{RATIONALE[phase].map((n) => <li key={n.t}><b>{n.t}</b> {n.d}</li>)}</ul>
    </aside>
  )
}

export function HUD() {
  const phase = useUI((s) => s.phase)
  const quiet = useUI((s) => s.quiet)
  const ctx = useUI((s) => s.ctx)
  const showDest = (id: DestId) => phase === 'destination' || (ctx.dest === id && ['route', 'sidequests', 'arrival'].includes(phase)) || (ctx.dest === id && phase === 'navigating' && ctx.scene === 'venice' && !nextStop(ctx))
  return (
    <div className={`hud phase-${phase} ${quiet ? 'quiet' : ''}`}>
      {(Object.keys(DESTS) as DestId[]).filter(showDest).map((id) => <DestPin key={id} id={id} />)}
      {(Object.keys(QUESTS) as QuestId[]).map((id) => <QuestPin key={id} id={id} />)}
      <LoloLayer />
      {phase === 'checkin' && <CheckinPanel />}
      {phase === 'destination' && <DestinationPanel />}
      {phase === 'route' && <RoutePanel />}
      {phase === 'sidequests' && <SidequestsPanel />}
      {phase === 'atStop' && <AtStopPanel />}
      {phase === 'capture' && <CapturePanel />}
      {phase === 'arrival' && <ArrivalPanel />}
      <JourneyCard />
      <SavedToast />
      <Beats />
      <QuietPill />
      <Hint />
      {phase !== 'tutorial' && <><Legend /><CommandBar /></>}
      <WalkPad />
      <Chrome />
      <Rationale />
      <Summary />
      <Guide />
    </div>
  )
}
export const _a = ANCHORS
