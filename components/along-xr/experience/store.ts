import { useSyncExternalStore } from 'react'
import { Vector3 } from 'three'
import { initialCtx, nextStop, transition, type CaptureKind, type Ctx, type Ev, type Phase } from './machine'
import { DESTS, MOODS, QUESTS, TIME_OPTIONS, type DestId, type MoodId, type QuestId } from './scenes'

/* ------------------------------------------------------------------ */
/* Reactive UI store (low-frequency state; React re-renders on change) */
/* ------------------------------------------------------------------ */
export interface UIState {
  phase: Phase
  ctx: Ctx
  gazeId: string | null
  revealed: string | null
  hint: string
  hintAt: number
  rationale: boolean
  guide: boolean
  reduced: boolean
  quiet: boolean
  tapAt: number
  heard: string
  lastEvent: string
  ignored: string
  beat: string // short-lived director beats ("found-it", "over-budget", "boot")
  envStatus: Record<string, string>
  inputMode: 'pointer' | 'touch' | 'keyboard' | 'voice'
  /** off = you walk with the arrow keys (or the on-screen pad); on = the scripted walk */
  autoWalk: boolean
  sound: boolean
  /** most recent sidequest collected, for the stamp/flash */
  /** last moment saved, for the shutter / stamp feedback */
  saved: { id: string; kind: string; at: number } | null
  summaryTab: 'journey' | 'lolo'
}

const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

let state: UIState = {
  phase: 'tutorial', ctx: initialCtx(), gazeId: null, revealed: null, hint: '', hintAt: 0,
  rationale: false, guide: false, reduced: !!prefersReduced, quiet: false, tapAt: 0, heard: '',
  lastEvent: '', ignored: '', beat: '', envStatus: {}, inputMode: 'pointer',
  autoWalk: false, sound: true, saved: null, summaryTab: 'journey',
}
const listeners = new Set<() => void>()
export const getState = () => state
export function setState(p: Partial<UIState>) {
  state = { ...state, ...p }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export function useUI<T>(sel: (s: UIState) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state))
}

/* ------------------------------------------------------------------ */
/* Mutable per-frame rig (camera, gaze, director values)               */
/* ------------------------------------------------------------------ */
export const rig = {
  yaw: 0, pitch: -0.04, dragging: false,
  gx: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
  gy: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  pointerInside: false,
  keyLook: { x: 0, y: 0 },
  /** held movement keys (arrow keys or the on-screen pad) */
  keys: { up: false, down: false },
  lastDriveAt: 0,
  /** unbounded walked position; `pos` is its compressed, photo-safe version */
  vpos: new Vector3(),
  pos: new Vector3(),
  /** yaw the current panel was placed at (world-locked when the phase starts) */
  panelYaw: 0,
  /** 0..1 progress on the current walking leg */
  legT: 0,
  stepPhase: 0,
  stepAt: -1,
  speed: 0,
  routeYaw: 0,
  loloPos: new Vector3(2, -0.3, 0),
  loloVisible: false,
  loloLook: null as Vector3 | null,
  introT: 0,
  blur: 1,
  exposure: 0,
  walkT: 0,
  moving: 0,
  celebrateAt: -1,
  hopAt: -1,
  fade: 0,
}

/* ------------------------------------------------------------------ */
/* Spatial anchor registry (DOM elements positioned by the projector)  */
/* ------------------------------------------------------------------ */
export interface AnchorReg {
  el: HTMLElement
  world: () => Vector3 | null
  refDist: number
  edge: boolean
  minScale: number
  maxScale: number
}
export const anchors = new Map<string, AnchorReg>()

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */
export function dispatch(e: Ev): boolean {
  const r = transition({ phase: state.phase, ctx: state.ctx }, e)
  if (!r) { setState({ ignored: e.type }); return false }
  setState({ phase: r.phase, ctx: r.ctx, lastEvent: e.type, revealed: null, ignored: '', hint: '' })
  return true
}

export function hint(msg: string) { setState({ hint: msg, hintAt: performance.now() }) }

/**
 * Every actionable thing in view has a gaze-target id. A temple tap (click,
 * Space, Enter, touch) on it runs the same action as Y/N, number keys or voice.
 */
export function act(id: string): boolean {
  const [k, v] = id.split(':') as [string, string | undefined]
  switch (k) {
    case 'start': return dispatch({ type: 'START' })
    case 'mood': return dispatch({ type: 'TOGGLE_MOOD', mood: v as MoodId })
    case 'time': return dispatch({ type: 'PICK_TIME', min: v === 'inf' ? Infinity : Number(v) })
    case 'vibe': return dispatch({ type: v === 'set' ? 'SET_VIBE' : 'SKIP_VIBE' })
    case 'dest': return dispatch({ type: 'PICK_DEST', dest: v as DestId })
    case 'route': return dispatch({ type: v === 'sidequests' ? 'SEE_SIDEQUESTS' : 'DIRECT' })
    case 'add': case 'sq': return dispatch({ type: 'ADD_STOP', id: v as QuestId })
    case 'skipq': return dispatch({ type: 'SKIP_STOP_PLAN', id: v as QuestId })
    case 'walk':
      if (v === 'start') { if (!state.ctx.stops.length) { hint('Add at least one sidequest, or continue without stops'); return false } return dispatch({ type: 'START_WALK' }) }
      return dispatch({ type: 'NO_STOPS' })
    case 'stop': return dispatch({ type: v === 'here' ? 'HERE' : 'SKIP_STOP' })
    case 'cap': return dispatch({ type: 'CAPTURE_KIND', kind: v as CaptureKind })
    case 'save': {
      const id = nextStop(state.ctx), kind = state.ctx.captureKind
      if (!dispatch({ type: 'SAVE_MOMENT' })) return false
      setState({ saved: { id: id ?? '', kind, at: performance.now() } }); rig.hopAt = performance.now(); return true
    }
    case 'journey': return dispatch({ type: 'SAVE_JOURNEY' })
    case 'tab':
      if (state.phase === 'arrival' && !dispatch({ type: 'SAVE_JOURNEY' })) return false
      setState({ summaryTab: v as 'journey' | 'lolo' }); return true
    case 'again': return dispatch({ type: 'RESTART' })
    case 'back': return dispatch({ type: 'BACK' })
    case 'lolo': rig.hopAt = performance.now(); return true
  }
  return false
}

/** the two actions every screen has, as in the app: primary (filled) and secondary (outlined) */
export function primaryAction(): string | null {
  const { phase, ctx } = state
  switch (phase) {
    case 'tutorial': return 'start:'
    case 'checkin': return 'vibe:set'
    case 'destination': return 'dest:home'
    case 'route': return 'route:sidequests'
    case 'sidequests': return ctx.stops.length ? 'walk:start' : null
    case 'atStop': return 'stop:here'
    case 'capture': return 'save:'
    case 'arrival': return 'journey:'
    case 'summary': return 'again:'
  }
  return null
}
export function secondaryAction(): string | null {
  switch (state.phase) {
    case 'checkin': return 'vibe:skip'
    case 'destination': return 'back:'
    case 'route': return 'route:direct'
    case 'sidequests': return 'walk:nostops'
    case 'atStop': return 'stop:skip'
    case 'arrival': return 'tab:lolo'
  }
  return null
}

/** Temple tap (click / Space / Enter / touch tap / voice "yes"), resolved against the current gaze target. */
export function templeTap() {
  setState({ tapAt: performance.now() })
  const { phase, gazeId, quiet } = state
  if (quiet) return
  if (phase === 'tutorial') { dispatch({ type: 'START' }); return }
  if (phase === 'activating') { dispatch({ type: 'ACTIVATED' }); return }
  if (gazeId) {
    if (gazeId === 'lolo') { rig.hopAt = performance.now(); return }
    if (act(gazeId)) return
  }
  const tips: Partial<Record<Phase, string>> = {
    checkin: 'Look at a chip or a button, then tap',
    destination: 'Look at where you’re headed, then tap',
    route: 'Look at “See sidequests” or “Start direct walk”',
    sidequests: 'Look at a sidequest in the street or in the list, then tap to add it',
    atStop: 'Look at “I’m here” or “Skip stop”',
    capture: 'Look at “Save moment”, then tap',
    arrival: 'Look at “Save this journey”',
  }
  const t = tips[phase]
  if (t) hint(t)
}

export function escape() {
  const { phase, revealed, guide, rationale } = state
  if (guide) { setState({ guide: false }); return }
  if (rationale) { setState({ rationale: false }); return }
  if (revealed) { setState({ revealed: null }); return }
  if (phase === 'atStop') { act('stop:skip'); return }
  dispatch({ type: 'BACK' })
}

/** Voice / typed commands. Returns a short acknowledgement. */
export function command(raw: string): string {
  const t = raw.toLowerCase().trim()
  if (!t) return ''
  const has = (...w: string[]) => w.some((x) => t.includes(x))
  const { phase } = state
  setState({ heard: raw, inputMode: 'voice' })
  if (has('restart', 'start over')) { dispatch({ type: 'RESTART' }); return 'Restarting the walk' }
  if (has('rationale', 'why')) { setState({ rationale: !state.rationale }); return 'Toggled design rationale' }
  if (has('help', 'guide', 'tutorial')) { setState({ guide: true }); return 'Opened the guide' }
  if (phase === 'activating') { dispatch({ type: 'ACTIVATED' }); return 'Skipping intro' }
  if (phase === 'checkin') {
    const m = MOODS.find((x) => t.includes(x.label.toLowerCase().replace('é', 'e')) || t.includes(x.label.toLowerCase()))
    if (m) { act(`mood:${m.id}`); return `${m.label} ${state.ctx.moods.includes(m.id) ? 'added' : 'removed'}` }
    if (has('no rush')) { act('time:inf'); return 'No rush' }
    const n = TIME_OPTIONS.find((o) => Number.isFinite(o.min) && new RegExp(`\\b${o.min}\\b`).test(t))
    if (n) { act(`time:${n.min}`); return n.label }
  }
  if (phase === 'destination') {
    if (has('home')) { act('dest:home'); return 'Heading home' }
    if (has('cafe', 'café', 'mira', 'coffee')) { act('dest:cafe'); return `Heading to ${DESTS.cafe.name}` }
  }
  if (phase === 'sidequests') {
    const q = (Object.keys(QUESTS) as QuestId[]).find((id) => t.includes(QUESTS[id].title.toLowerCase().split(' ').pop()!))
    if (q) { act(`add:${q}`); return `${QUESTS[q].title} ${state.ctx.stops.includes(q) ? 'added' : 'removed'}` }
  }
  if (phase === 'capture') {
    for (const k of ['place', 'photo', 'note'] as CaptureKind[]) if (has(k)) { act(`cap:${k}`); return `Capture: ${k}` }
  }
  if (has('yes', 'sure', 'ok', 'okay', 'go', 'start', 'save', 'here', 'next', 'confirm')) { const a = primaryAction(); if (a && act(a)) return 'Done'; templeTap(); return 'Temple tap' }
  if (has('no', 'skip', 'not today', 'later', 'direct')) { const a = secondaryAction(); if (a && act(a)) return 'Skipped'; return 'Nothing to skip here' }
  return 'Not a command here. Try “yes”, “skip”, or “help”'
}
