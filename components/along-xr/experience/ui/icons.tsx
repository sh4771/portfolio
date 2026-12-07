import type { Trait } from '../scenes'

/** Lucide icons, the same set the Along app screens use */
const P: Record<string, string> = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  navigation: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  store: '<path d="M2 7h20"/><path d="m2 7 2.4-4.2A1.6 1.6 0 0 1 5.8 2h12.4a1.6 1.6 0 0 1 1.4.8L22 7"/><path d="M4 11v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9"/><path d="M2 7v2a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0V7"/><path d="M9 22v-6h6v6"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  edit: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>',
  footprints: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
}

export function Icon({ name, size = 24, sw = 2 }: { name: string; size?: number; sw?: number }) {
  return (
    <svg className="ic" width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flex: 'none', fill: 'none', stroke: 'currentColor', strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round' }}
      dangerouslySetInnerHTML={{ __html: P[name] ?? '' }} />
  )
}

/** Trait items, drawn flat like the app's trait components */
const ITEM: Record<Trait, string> = {
  leaf: '<path d="M14 34c2-12 10-20 22-22-1 12-8 21-20 22" fill="#8DB360" stroke="#171717" stroke-width="2" stroke-linejoin="round"/><path d="M16 32c5-6 10-11 16-15" stroke="#171717" stroke-width="2" stroke-linecap="round" fill="none"/>',
  beret: '<ellipse cx="24" cy="27" rx="15" ry="8" fill="#5B3FE0" stroke="#171717" stroke-width="2"/><path d="M24 19v-4" stroke="#171717" stroke-width="2.4" stroke-linecap="round"/><path d="M12 29c6 3 18 3 24 0" stroke="#4528D9" stroke-width="2" fill="none"/>',
  glasses: '<circle cx="16" cy="25" r="7" fill="#fffcf3" stroke="#171717" stroke-width="2.4"/><circle cx="32" cy="25" r="7" fill="#fffcf3" stroke="#171717" stroke-width="2.4"/><path d="M23 24q1-2 2 0" stroke="#171717" stroke-width="2.4" fill="none"/><path d="M13 22l3-1" stroke="#c9c4b6" stroke-width="1.6" stroke-linecap="round"/>',
  cup: '<path d="M15 17h18l-2 19a2 2 0 0 1-2 2H19a2 2 0 0 1-2-2z" fill="#fffcf3" stroke="#171717" stroke-width="2" stroke-linejoin="round"/><rect x="14" y="13" width="20" height="5" rx="2" fill="#171717"/><path d="M16.4 24h15.2l-.6 7H17z" fill="#B88A5A"/>',
  headphones: '<path d="M12 30v-4a12 12 0 0 1 24 0v4" stroke="#171717" stroke-width="2.4" fill="none"/><rect x="9" y="27" width="7" height="10" rx="3" fill="#F4A896" stroke="#171717" stroke-width="2"/><rect x="32" y="27" width="7" height="10" rx="3" fill="#F4A896" stroke="#171717" stroke-width="2"/>',
  backpack: '<rect x="13" y="15" width="22" height="24" rx="7" fill="#E8774A" stroke="#171717" stroke-width="2"/><path d="M19 15v-2a5 5 0 0 1 10 0v2" stroke="#171717" stroke-width="2" fill="none"/><rect x="17" y="27" width="14" height="8" rx="3" fill="#B8512A" stroke="#171717" stroke-width="1.6"/>',
}

export function TraitIcon({ t, size = 44, dim = false }: { t: Trait; size?: number; dim?: boolean }) {
  return (
    <svg className="trait" width={size} height={size} viewBox="0 0 48 48" aria-hidden style={{ flex: 'none', opacity: dim ? 0.35 : 1 }}>
      <circle cx="24" cy="24" r="23" fill="#eae7de" />
      <g dangerouslySetInnerHTML={{ __html: ITEM[t] }} />
    </svg>
  )
}

/** 2D Lolo for cards (the 3D one lives in the street): floating ghost, scalloped hem, blush */
export function LoloGlyph({ size = 56, traits = [], ghost = false }: { size?: number; traits?: Trait[]; ghost?: boolean }) {
  const has = (t: Trait) => traits.includes(t)
  return (
    <svg className="lolo-glyph" width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ flex: 'none', opacity: ghost ? 0.22 : 1 }}>
      {has('backpack') && <rect x="18" y="44" width="16" height="24" rx="6" fill="#E8774A" stroke="#171717" strokeWidth="2.4" />}
      <path d="M22 86V48a28 28 0 0 1 56 0v38c-4.7 0-4.7-6-9.3-6s-4.7 6-9.4 6-4.6-6-9.3-6-4.7 6-9.3 6-4.7-6-9.4-6S26.7 86 22 86z" fill={ghost ? '#8b887f' : '#F8DC70'} stroke="#171717" strokeWidth="2.6" strokeLinejoin="round" />
      {!ghost && <>
        <ellipse cx="40" cy="50" rx="3.8" ry="6.2" fill="#171717" /><ellipse cx="60" cy="50" rx="3.8" ry="6.2" fill="#171717" />
        <circle cx="41.3" cy="47.4" r="1.3" fill="#fff" /><circle cx="61.3" cy="47.4" r="1.3" fill="#fff" />
        <ellipse cx="31" cy="60" rx="5" ry="3" fill="#F4A896" opacity=".8" /><ellipse cx="69" cy="60" rx="5" ry="3" fill="#F4A896" opacity=".8" />
        <path d="M46.5 60q3.5 3 7 0" stroke="#171717" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {has('glasses') && <g stroke="#171717" strokeWidth="2.6" fill="rgba(255,255,255,.25)"><circle cx="40" cy="50" r="9" /><circle cx="60" cy="50" r="9" /><path d="M49 49q1-2 2 0" fill="none" /></g>}
        {has('backpack') && <path d="M27 44c4 6 4 18 0 26M73 44c-4 6-4 18 0 26" stroke="#B8512A" strokeWidth="3" fill="none" strokeLinecap="round" />}
        {has('beret') && <g><ellipse cx="54" cy="22" rx="20" ry="7" fill="#5B3FE0" stroke="#171717" strokeWidth="2.4" transform="rotate(-10 54 22)" /><path d="M55 15v-4" stroke="#171717" strokeWidth="2.6" strokeLinecap="round" /></g>}
        {has('leaf') && <g transform={has('beret') ? 'translate(-18 4)' : ''}><path d="M50 20v-6" stroke="#6E8F4A" strokeWidth="2.6" strokeLinecap="round" /><path d="M50 14c2-7 8-10 14-9-1 6-6 10-14 9z" fill="#8DB360" stroke="#171717" strokeWidth="2" strokeLinejoin="round" /></g>}
      </>}
    </svg>
  )
}
