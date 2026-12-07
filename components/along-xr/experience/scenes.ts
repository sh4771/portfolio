import { Vector3 } from 'three'

/**
 * Authored scene data. Photographic environments are equirectangular panoramas;
 * every spatial anchor is an authored coordinate in the image (u = 0..1 across,
 * py = 0..1 from the top), plus an authored distance in metres used for
 * perspective scaling. Nothing here is tracked: it is hand-placed.
 */
export type SceneId = 'venice' | 'berlin'

export interface SceneDef {
  id: SceneId
  label: string
  credit: string
  /** bundled fallback; public/env/manifest.json can point to higher-resolution files */
  sources: string[]
  startU: number
  exposure: number
  /** authored distance (m) to the surrounding facades; drives walking parallax */
  radius: number
  /** how far (m) you can really move from the capture point before walking becomes a treadmill */
  walkRange: number
  /** per-channel grade applied to the photo */
  grade: [number, number, number]
  light: { sky: string; ground: string; sun: string; sunU: number; sunPy: number; intensity: number }
}

const B = '/along-xr/'

export const SCENES: Record<SceneId, SceneDef> = {
  venice: {
    id: 'venice',
    label: 'Canal-side street',
    credit: 'San Giuseppe Bridge panorama by Poly Haven, CC0',
    sources: [`${B}env/venice-san-giuseppe-2k.jpg`],
    startU: 0.84,
    exposure: 1.14,
    radius: 13,
    walkRange: 1.7,
    grade: [1.0, 0.985, 0.95],
    light: { sky: '#ffe9c7', ground: '#6d5a44', sun: '#ffd9a0', sunU: 0.6, sunPy: 0.18, intensity: 1.15 },
  },
  berlin: {
    id: 'berlin',
    label: 'Wide avenue crossing',
    credit: 'Potsdamer Platz panorama by Poly Haven, CC0',
    sources: [`${B}env/berlin-potsdamer-1k.jpg`],
    startU: 0.655,
    exposure: 2.0,
    radius: 26,
    walkRange: 4.5,
    grade: [0.98, 1.0, 1.02],
    light: { sky: '#f3f1ea', ground: '#8a6a60', sun: '#fff8ea', sunU: 0.62, sunPy: 0.25, intensity: 1.35 },
  },
}

export const lonOf = (u: number) => (u - 0.5) * Math.PI * 2
export const latOf = (py: number) => (0.5 - py) * Math.PI
export function dirOf(u: number, py: number, out = new Vector3()) {
  const lon = lonOf(u), lat = latOf(py)
  return out.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon))
}

export interface AnchorDef { scene: SceneId; u: number; py: number; dist: number }

export const ANCHORS = {
  destCafe: { scene: 'venice', u: 0.838, py: 0.53, dist: 16 },
  destPark: { scene: 'venice', u: 0.705, py: 0.545, dist: 11 },
  bookstore: { scene: 'venice', u: 0.966, py: 0.566, dist: 7.5 },
  loloDiscovery: { scene: 'venice', u: 0.912, py: 0.6, dist: 3.0 },
  laundry: { scene: 'venice', u: 0.302, py: 0.445, dist: 22 },
  campo: { scene: 'venice', u: 0.452, py: 0.47, dist: 17 },
  crossing: { scene: 'berlin', u: 0.655, py: 0.535, dist: 8 },
  arrival: { scene: 'berlin', u: 0.66, py: 0.505, dist: 20 },
} satisfies Record<string, AnchorDef>

export type AnchorId = keyof typeof ANCHORS

export const EYE = 1.6

/**
 * Where a photo pixel lands in the ground-projected world (see Pano.tsx):
 * the nearer of the ground plane and the scene's facade sphere. Anchors use
 * the nearer of that and their authored distance, so labels stay glued to
 * the photographed thing while you walk.
 */
export function anchorWorld(id: AnchorId, out = new Vector3()) {
  const a = ANCHORS[id]
  dirOf(a.u, a.py, out)
  const R = SCENES[a.scene].radius
  const tModel = out.y < -1e-4 ? Math.min(R, EYE / -out.y) : R
  return out.multiplyScalar(Math.min(a.dist, tModel))
}

/* ------------------------------------------------------------------ */
/* Along app concepts, as in the Figma prototype (Companion v2)        */
/* ------------------------------------------------------------------ */

/** Daily check-in: “I’m in the mood for” chips */
export type MoodId = 'cafes' | 'vintage' | 'exhibits' | 'popups' | 'parks' | 'markets'
export const MOODS: { id: MoodId; label: string }[] = [
  { id: 'cafes', label: 'Cafés' }, { id: 'vintage', label: 'Vintage' }, { id: 'exhibits', label: 'Exhibits' },
  { id: 'popups', label: 'Pop-ups' }, { id: 'parks', label: 'Parks' }, { id: 'markets', label: 'Markets' },
]
/** “How much extra time?” (minutes; Infinity = No rush) */
export const TIME_OPTIONS: { min: number; label: string }[] = [
  { min: 10, label: '+10 min' }, { min: 20, label: '+20 min' }, { min: 45, label: '+45 min' }, { min: Infinity, label: 'No rush' },
]

/**
 * Lolo’s traits. Each kind of place leaves a mark after three visits, exactly
 * like the app: a leaf from parks, a beret from galleries, round glasses from
 * vintage, a coffee cup from cafés, headphones from live music, a backpack
 * from new neighborhoods.
 */
export type Trait = 'leaf' | 'beret' | 'glasses' | 'cup' | 'headphones' | 'backpack'
export const TRAITS: Record<Trait, { name: string; from: string; unit: string }> = {
  leaf: { name: 'Leaf', from: 'Parks', unit: 'parks' },
  beret: { name: 'Beret', from: 'Galleries', unit: 'galleries' },
  glasses: { name: 'Round glasses', from: 'Vintage', unit: 'vintage stops' },
  cup: { name: 'Coffee cup', from: 'Cafés', unit: 'cafés' },
  headphones: { name: 'Headphones', from: 'Live music', unit: 'music spots' },
  backpack: { name: 'Backpack', from: 'New neighborhoods', unit: 'neighborhoods' },
}
/** Where Lolo stands before this walk (the app’s Explorer Lolo) */
export const START_TRAITS: Record<Trait, number> = { leaf: 3, backpack: 3, glasses: 2, cup: 2, beret: 1, headphones: 0 }
export const ADVENTURES_BEFORE = 5
export const NEXT_STAGE = { name: 'Wanderer', at: 8 }

export type DestId = 'home' | 'cafe'
export const DESTS: Record<DestId, { name: string; meta: string; walk: number; anchor: AnchorId; saved?: boolean }> = {
  home: { name: 'Home', meta: 'Saved · across the canal', walk: 11, anchor: 'destCafe', saved: true },
  cafe: { name: 'Café Mira', meta: 'Recent · by the water', walk: 8, anchor: 'destPark' },
}

/** Sidequests along today’s route (3+, as the app promises) */
export type QuestId = 'bookshop' | 'campo' | 'laundry'
export interface QuestDef {
  title: string; kind: string; icon: 'store' | 'image' | 'sparkles'; extra: number; anchor: AnchorId
  mood?: MoodId; trait?: Trait; capture: 'place' | 'photo' | 'note'
  note: string; lolo: string
}
export const QUESTS: Record<QuestId, QuestDef> = {
  bookshop: { title: 'The corner bookshop', kind: 'Vintage', icon: 'store', extra: 3, anchor: 'bookstore', mood: 'vintage', trait: 'glasses', capture: 'note',
    note: 'Found a 70s paperback with someone’s notes in the margins.', lolo: 'Old paper smell. This way!' },
  campo: { title: 'The quiet campo', kind: 'Church square', icon: 'image', extra: 4, anchor: 'campo', mood: 'exhibits', trait: 'beret', capture: 'place',
    note: 'A carved facade and nobody else around.', lolo: 'There’s a carved facade I want to see.' },
  laundry: { title: 'Laundry over the canal', kind: 'Photo spot', icon: 'sparkles', extra: 2, anchor: 'laundry', capture: 'photo',
    note: 'Washing strung between two houses, right over the water.', lolo: 'Look up when we get there.' },
}
export const QUEST_ORDER: QuestId[] = ['bookshop', 'laundry', 'campo']
