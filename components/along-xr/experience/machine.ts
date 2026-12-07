import {
  ADVENTURES_BEFORE, QUESTS, QUEST_ORDER, START_TRAITS,
  type DestId, type MoodId, type QuestId, type SceneId, type Trait,
} from './scenes'

/**
 * Explicit interaction state machine. It follows the Along app's screens
 * (Figma: Companion prototype v2), translated into space:
 *
 *   01 Daily check-in      → checkin
 *   02 Search destination  → destination
 *   03 Route preview       → route
 *   04 Sidequests (3+)     → sidequests      (add / skip each stop)
 *   06 Active journey      → navigating      (walk; “Next sidequest · 1 of 2”)
 *        I’m here / Skip   → atStop
 *   07 Capture a moment    → capture         (Place / Photo / Note → Save moment)
 *   07b Lolo grew          → arrival         (Adventure complete)
 *   08 Journey memory saved→ summary
 *
 * XR-only beats: putting the glasses on (tutorial, activating) and a quiet
 * street crossing where Along hides everything (crossing).
 * Every user or director event goes through `transition`; an event that is
 * not in the table for the current phase is ignored (and shown in Rationale).
 */
export type Phase =
  | 'tutorial' | 'activating' | 'checkin' | 'destination' | 'route' | 'sidequests'
  | 'navigating' | 'atStop' | 'capture' | 'crossing' | 'arrival' | 'summary'

export type CaptureKind = 'place' | 'photo' | 'note'

export interface Memory { id: QuestId; title: string; kind: string; capture: CaptureKind; note: string }

export interface Ctx {
  moods: MoodId[]
  extra: number | null
  vibeSkipped: boolean
  dest: DestId | null
  /** sidequests the wearer added, in walking order */
  stops: QuestId[]
  skipped: QuestId[]
  visited: QuestId[]
  scene: SceneId
  captureKind: CaptureKind
  memories: Memory[]
  /** visits per kind of place, including this walk */
  traitCount: Record<Trait, number>
  /** traits completed on this walk (the “Lolo grew” moment) */
  earned: Trait[]
  adventures: number
  startedAt: number
  log: { phase: Phase; event: string; at: number }[]
}

export type Ev =
  | { type: 'START' }
  | { type: 'ACTIVATED' }
  | { type: 'TOGGLE_MOOD'; mood: MoodId }
  | { type: 'PICK_TIME'; min: number }
  | { type: 'SET_VIBE' }
  | { type: 'SKIP_VIBE' }
  | { type: 'PICK_DEST'; dest: DestId }
  | { type: 'SEE_SIDEQUESTS' }
  | { type: 'DIRECT' }
  | { type: 'ADD_STOP'; id: QuestId }
  | { type: 'SKIP_STOP_PLAN'; id: QuestId }
  | { type: 'START_WALK' }
  | { type: 'NO_STOPS' }
  | { type: 'REACH_STOP' }
  | { type: 'HERE' }
  | { type: 'SKIP_STOP' }
  | { type: 'CAPTURE_KIND'; kind: CaptureKind }
  | { type: 'SAVE_MOMENT' }
  | { type: 'ENTER_BERLIN' }
  | { type: 'REACH_CROSSING' }
  | { type: 'CROSSED' }
  | { type: 'SAVE_JOURNEY' }
  | { type: 'RESTART' }
  | { type: 'BACK' }

export type EvType = Ev['type']
type Handler = (c: Ctx, e: any) => [Phase, Ctx] | null

export const initialCtx = (): Ctx => ({
  moods: [], extra: 20, vibeSkipped: false, dest: null, stops: [], skipped: [], visited: [],
  scene: 'venice', captureKind: 'photo', memories: [], traitCount: { ...START_TRAITS }, earned: [],
  adventures: ADVENTURES_BEFORE, startedAt: performance.now(), log: [],
})

/** the sidequest you are walking to next, if any */
export const nextStop = (c: Ctx): QuestId | null => c.stops.find((s) => !c.visited.includes(s) && !c.skipped.includes(s)) ?? null
/** sidequests offered today: ones matching the vibe first, then wildcards */
export const offered = (c: Ctx): QuestId[] => [...QUEST_ORDER].sort((a, b) => Number(!!QUESTS[b].mood && c.moods.includes(QUESTS[b].mood!)) - Number(!!QUESTS[a].mood && c.moods.includes(QUESTS[a].mood!)))

const ordered = (ids: QuestId[]) => QUEST_ORDER.filter((q) => ids.includes(q))

export const TABLE: Record<Phase, Partial<Record<EvType, Handler>>> = {
  tutorial: { START: (c) => ['activating', c] },
  activating: { ACTIVATED: (c) => ['checkin', c] },
  checkin: {
    TOGGLE_MOOD: (c, e) => ['checkin', { ...c, moods: c.moods.includes(e.mood) ? c.moods.filter((m) => m !== e.mood) : [...c.moods, e.mood] }],
    PICK_TIME: (c, e) => ['checkin', { ...c, extra: e.min }],
    SET_VIBE: (c) => ['destination', { ...c, vibeSkipped: false }],
    SKIP_VIBE: (c) => ['destination', { ...c, moods: [], vibeSkipped: true }],
  },
  destination: {
    PICK_DEST: (c, e) => ['route', { ...c, dest: e.dest }],
    BACK: (c) => ['checkin', c],
  },
  route: {
    SEE_SIDEQUESTS: (c) => ['sidequests', c],
    DIRECT: (c) => ['navigating', { ...c, stops: [], skipped: [...QUEST_ORDER] }],
    BACK: (c) => ['destination', c],
  },
  sidequests: {
    ADD_STOP: (c, e) => ['sidequests', { ...c, stops: ordered(c.stops.includes(e.id) ? c.stops.filter((s) => s !== e.id) : [...c.stops, e.id]), skipped: c.skipped.filter((s) => s !== e.id) }],
    SKIP_STOP_PLAN: (c, e) => ['sidequests', { ...c, skipped: c.skipped.includes(e.id) ? c.skipped.filter((s) => s !== e.id) : [...c.skipped, e.id], stops: c.stops.filter((s) => s !== e.id) }],
    START_WALK: (c) => (c.stops.length ? ['navigating', { ...c, skipped: QUEST_ORDER.filter((q) => !c.stops.includes(q)) }] : null),
    NO_STOPS: (c) => ['navigating', { ...c, stops: [], skipped: [...QUEST_ORDER] }],
    BACK: (c) => ['route', c],
  },
  navigating: {
    REACH_STOP: (c) => (nextStop(c) ? ['atStop', c] : null),
    ENTER_BERLIN: (c) => ['navigating', { ...c, scene: 'berlin' }],
    REACH_CROSSING: (c) => (c.scene === 'berlin' ? ['crossing', c] : null),
  },
  atStop: {
    HERE: (c) => ['capture', { ...c, captureKind: QUESTS[nextStop(c)!].capture }],
    SKIP_STOP: (c) => ['navigating', { ...c, skipped: [...c.skipped, nextStop(c)!] }],
  },
  capture: {
    CAPTURE_KIND: (c, e) => ['capture', { ...c, captureKind: e.kind }],
    SAVE_MOMENT: (c) => {
      const id = nextStop(c)!
      const q = QUESTS[id]
      const traitCount = { ...c.traitCount }
      const earned = [...c.earned]
      if (q.trait) {
        traitCount[q.trait] += 1
        if (traitCount[q.trait] === 3) earned.push(q.trait)
      }
      const memories = [...c.memories, { id, title: q.title, kind: q.kind, capture: c.captureKind, note: q.note }]
      return ['navigating', { ...c, visited: [...c.visited, id], traitCount, earned, memories }]
    },
  },
  crossing: { CROSSED: (c) => ['arrival', { ...c, adventures: c.adventures + 1 }] },
  arrival: { SAVE_JOURNEY: (c) => ['summary', c] },
  summary: {},
}

export interface MState { phase: Phase; ctx: Ctx }

export function transition(s: MState, e: Ev): MState | null {
  if (e.type === 'RESTART') {
    const ctx = initialCtx()
    ctx.log.push({ phase: 'checkin', event: 'RESTART', at: performance.now() })
    return { phase: 'activating', ctx }
  }
  const h = TABLE[s.phase][e.type]
  if (!h) return null
  const r = h(s.ctx, e)
  if (!r) return null
  const [phase, ctx] = r
  return { phase, ctx: { ...ctx, log: [...ctx.log, { phase, event: e.type, at: performance.now() }] } }
}

export const allowedEvents = (p: Phase): EvType[] => [...(Object.keys(TABLE[p]) as EvType[]), 'RESTART']
