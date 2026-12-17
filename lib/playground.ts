/* Playground projects: each one has its own soundtrack and mood colors (from Violet's Playground file). */
export type Rgb = [number, number, number]
export type PlaygroundTrack = {
  key: string
  title: string
  subtitle?: string
  track: string
  genre: string
  bpm: number
  bar: number
  hits: number[]
  year: string
  read: string
  deep: Rgb
  mid: Rgb
  light: Rgb
  accent: Rgb
  glow: Rgb
  blob: Rgb
  secondary: Rgb
  shape: number
  activity: number
  /** Where the project opens, shown inside the playground window. */
  href?: string
  /** Key into COVERS for the card artwork. */
  cover?: string
}

export const HOME_TRACK: PlaygroundTrack = { key: "home", title: "Playground", track: "Pocket Disco", genre: "Disco house", bpm: 121, bar: 4, hits: [0, 1, 2, 3], year: "", read: "", deep: [16, 12, 30], mid: [43, 25, 68], light: [101, 58, 121], accent: [239, 192, 255], glow: [163, 95, 251], blob: [0.72, 0.39, 0.96], secondary: [1, 0.68, 0.48], shape: 0, activity: 1 }

export const PLAYGROUND: PlaygroundTrack[] = [
  {
    "key": "garden",
    "title": "Flower Garden",
    "subtitle": "Grow a flower and plant it for the next visitor",
    "track": "Garden air",
    "genre": "Wind, rain & chimes",
    "bpm": 70,
    "bar": 4,
    "hits": [
      0,
      2
    ],
    "year": "2026",
    "read": "Play",
    "deep": [
      12,
      26,
      22
    ],
    "mid": [
      30,
      70,
      54
    ],
    "light": [
      112,
      164,
      124
    ],
    "accent": [
      214,
      245,
      200
    ],
    "glow": [
      120,
      190,
      140
    ],
    "blob": [
      0.55,
      0.85,
      0.62
    ],
    "secondary": [
      1.0,
      0.82,
      0.9
    ],
    "shape": 1.2,
    "activity": 0.5,
    "href": "/playground/garden",
    "cover": "garden"
  },
  {
    "key": "restaurant",
    "title": "Restaurant Bot",
    "subtitle": "A chatbot that picks where to eat",
    "track": "Table for two",
    "genre": "Bossa lounge",
    "bpm": 108,
    "bar": 4,
    "hits": [
      0,
      1.5,
      2.5
    ],
    "year": "2026",
    "read": "1 min",
    "deep": [
      36,
      18,
      28
    ],
    "mid": [
      94,
      43,
      67
    ],
    "light": [
      173,
      96,
      123
    ],
    "accent": [
      255,
      210,
      223
    ],
    "glow": [
      173,
      96,
      123
    ],
    "blob": [
      0.925,
      0.525,
      0.682
    ],
    "secondary": [
      1.0,
      0.878,
      0.678
    ],
    "shape": 0.5,
    "activity": 0.78,
    "href": "/work/restaurant-bot",
    "cover": "restaurant-bot"
  },
  {
    "key": "dogs",
    "title": "Dating App for Dogs",
    "subtitle": "Sniffr, swipe-to-match for dogs",
    "track": "Puppy crush",
    "genre": "Playful synth-pop",
    "bpm": 126,
    "bar": 4,
    "hits": [
      0,
      1,
      2,
      3
    ],
    "year": "2026",
    "read": "1 min",
    "deep": [
      25,
      22,
      40
    ],
    "mid": [
      66,
      56,
      76
    ],
    "light": [
      139,
      113,
      138
    ],
    "accent": [
      255,
      225,
      232
    ],
    "glow": [
      139,
      113,
      138
    ],
    "blob": [
      0.918,
      0.663,
      0.82
    ],
    "secondary": [
      1.0,
      0.945,
      0.671
    ],
    "shape": 2.4,
    "activity": 1.35,
    "href": "/playground/sniffr",
    "cover": "dating-app-for-dogs"
  },
  {
    "key": "along",
    "title": "Along",
    "subtitle": "Sidequests on your everyday walk",
    "track": "Side quest",
    "genre": "Arcade funk",
    "bpm": 132,
    "bar": 4,
    "hits": [
      0,
      0.75,
      2,
      3.25
    ],
    "year": "2026",
    "read": "3 min",
    "deep": [
      36,
      28,
      11
    ],
    "mid": [
      88,
      71,
      19
    ],
    "light": [
      161,
      125,
      21
    ],
    "accent": [
      255,
      231,
      121
    ],
    "glow": [
      161,
      125,
      21
    ],
    "blob": [
      0.961,
      0.749,
      0.196
    ],
    "secondary": [
      0.831,
      0.965,
      0.545
    ],
    "shape": 3.3,
    "activity": 1.48,
    "href": "/work/along",
    "cover": "along"
  },
  {
    "key": "alongxr",
    "title": "Along XR",
    "subtitle": "Along, beyond the screen",
    "track": "City drift",
    "genre": "Atmospheric breakbeat",
    "bpm": 112,
    "bar": 4,
    "hits": [
      0,
      1.5,
      2.75
    ],
    "year": "2026",
    "read": "6 min",
    "deep": [
      8,
      21,
      37
    ],
    "mid": [
      23,
      60,
      88
    ],
    "light": [
      49,
      95,
      155
    ],
    "accent": [
      169,
      212,
      255
    ],
    "glow": [
      49,
      95,
      155
    ],
    "blob": [
      0.4,
      0.624,
      1.0
    ],
    "secondary": [
      0.937,
      0.745,
      0.451
    ],
    "shape": 2.1,
    "activity": 1.1,
    "href": "/work/along-xr",
    "cover": "along-xr"
  },
  {
    "key": "bloom",
    "title": "Bloom",
    "subtitle": "A phone case that grows when you look up",
    "track": "Petals",
    "genre": "Soft ambient waltz",
    "bpm": 82,
    "bar": 3,
    "hits": [
      0
    ],
    "year": "2026",
    "read": "5 min",
    "deep": [
      38,
      19,
      30
    ],
    "mid": [
      97,
      40,
      68
    ],
    "light": [
      170,
      89,
      110
    ],
    "accent": [
      255,
      193,
      207
    ],
    "glow": [
      170,
      89,
      110
    ],
    "blob": [
      0.949,
      0.541,
      0.686
    ],
    "secondary": [
      1.0,
      0.831,
      0.659
    ],
    "shape": 0.4,
    "activity": 0.46,
    "href": "/work/bloom",
    "cover": "bloom"
  },
  {
    "key": "reconcile",
    "title": "Reconcile",
    "subtitle": "Explaining seller payouts",
    "track": "Clean slate",
    "genre": "Minimal house",
    "bpm": 118,
    "bar": 4,
    "hits": [
      0,
      1,
      2,
      3
    ],
    "year": "2026",
    "read": "4 min",
    "deep": [
      24,
      21,
      41
    ],
    "mid": [
      53,
      43,
      96
    ],
    "light": [
      104,
      81,
      161
    ],
    "accent": [
      213,
      200,
      255
    ],
    "glow": [
      104,
      81,
      161
    ],
    "blob": [
      0.561,
      0.49,
      0.933
    ],
    "secondary": [
      0.722,
      0.925,
      0.984
    ],
    "shape": 3.2,
    "activity": 0.96,
    "href": "/work/reconcile",
    "cover": "reconcile"
  },
  {
    "key": "cast",
    "title": "C.A.S.T.",
    "subtitle": "A stabilizing torso for postural control",
    "track": "Grounded",
    "genre": "Warm downtempo soul",
    "bpm": 92,
    "bar": 4,
    "hits": [
      0,
      2.25
    ],
    "year": "2025",
    "read": "2 min",
    "deep": [
      21,
      29,
      40
    ],
    "mid": [
      49,
      69,
      83
    ],
    "light": [
      98,
      119,
      133
    ],
    "accent": [
      224,
      225,
      209
    ],
    "glow": [
      98,
      119,
      133
    ],
    "blob": [
      0.58,
      0.682,
      0.741
    ],
    "secondary": [
      0.957,
      0.765,
      0.627
    ],
    "shape": 0.8,
    "activity": 0.69,
    "href": "/work/cast",
    "cover": "cast"
  },
  {
    "key": "mini",
    "title": "Mini Violet",
    "subtitle": "An AI guide for this portfolio",
    "track": "Little things",
    "genre": "Quirky toy-pop",
    "bpm": 120,
    "bar": 6,
    "hits": [
      0,
      3
    ],
    "year": "2026",
    "read": "4 min",
    "deep": [
      31,
      20,
      40
    ],
    "mid": [
      84,
      44,
      96
    ],
    "light": [
      167,
      96,
      159
    ],
    "accent": [
      255,
      211,
      250
    ],
    "glow": [
      167,
      96,
      159
    ],
    "blob": [
      0.855,
      0.525,
      0.929
    ],
    "secondary": [
      1.0,
      0.796,
      0.608
    ],
    "shape": 2.7,
    "activity": 1.3,
    "href": "/work/mini-violet",
    "cover": "mini-violet"
  },
  {
    "key": "adhd",
    "title": "ADHD Planner",
    "subtitle": "From brain dump to a planned day",
    "track": "Clear a space",
    "genre": "Gentle lo-fi",
    "bpm": 96,
    "bar": 4,
    "hits": [
      0,
      1.75,
      2.75
    ],
    "year": "2026",
    "read": "6 min",
    "deep": [
      21,
      27,
      40
    ],
    "mid": [
      52,
      61,
      87
    ],
    "light": [
      108,
      121,
      157
    ],
    "accent": [
      220,
      226,
      255
    ],
    "glow": [
      108,
      121,
      157
    ],
    "blob": [
      0.643,
      0.686,
      0.871
    ],
    "secondary": [
      0.71,
      0.929,
      0.776
    ],
    "shape": 0.3,
    "activity": 0.55,
    "href": "/work/adhd-planner",
    "cover": "adhd-planner"
  },
  {
    "key": "games",
    "title": "Games4Peace",
    "subtitle": "Casual play for social impact",
    "track": "Together",
    "genre": "Percussive marimba groove",
    "bpm": 114,
    "bar": 4,
    "hits": [
      0,
      1.5,
      2.5
    ],
    "year": "2024\u20132025",
    "read": "4 min",
    "deep": [
      16,
      40,
      33
    ],
    "mid": [
      38,
      84,
      71
    ],
    "light": [
      77,
      153,
      132
    ],
    "accent": [
      196,
      248,
      217
    ],
    "glow": [
      77,
      153,
      132
    ],
    "blob": [
      0.494,
      0.847,
      0.71
    ],
    "secondary": [
      0.969,
      0.784,
      0.42
    ],
    "shape": 2.7,
    "activity": 1.1,
    "href": "/work/games4peace",
    "cover": "games4peace"
  },
  {
    "key": "schedulink",
    "title": "ScheduLink",
    "subtitle": "Real-time plans with friends",
    "track": "Meet me there",
    "genre": "Nu-disco",
    "bpm": 128,
    "bar": 4,
    "hits": [
      0,
      1,
      2,
      3
    ],
    "year": "2025",
    "read": "4 min",
    "deep": [
      16,
      28,
      32
    ],
    "mid": [
      24,
      74,
      71
    ],
    "light": [
      52,
      126,
      110
    ],
    "accent": [
      185,
      246,
      223
    ],
    "glow": [
      52,
      126,
      110
    ],
    "blob": [
      0.361,
      0.914,
      0.757
    ],
    "secondary": [
      0.773,
      0.941,
      0.631
    ],
    "shape": 2.5,
    "activity": 1.42,
    "href": "/work/schedulink",
    "cover": "schedulink"
  },
  {
    "key": "altrovia",
    "title": "Altrovia",
    "subtitle": "Trustworthy AI signals for clinical trials",
    "track": "Signal and trust",
    "genre": "Glass ambient electronica",
    "bpm": 104,
    "bar": 4,
    "hits": [
      0,
      2.75
    ],
    "year": "2026",
    "read": "5 min",
    "deep": [
      17,
      33,
      38
    ],
    "mid": [
      37,
      67,
      75
    ],
    "light": [
      75,
      122,
      127
    ],
    "accent": [
      192,
      238,
      237
    ],
    "glow": [
      75,
      122,
      127
    ],
    "blob": [
      0.463,
      0.8,
      0.8
    ],
    "secondary": [
      0.851,
      0.906,
      1.0
    ],
    "shape": 1.2,
    "activity": 0.63,
    "href": "/work/clinical-trials",
    "cover": "clinical-trials"
  },
  {
    "key": "ebud",
    "title": "E-Bud",
    "subtitle": "Ear protection that keeps the street audible",
    "track": "Hear the world",
    "genre": "Organic percussion",
    "bpm": 100,
    "bar": 4,
    "hits": [
      0,
      2.5
    ],
    "year": "2025",
    "read": "3 min",
    "deep": [
      21,
      24,
      44
    ],
    "mid": [
      51,
      57,
      99
    ],
    "light": [
      89,
      110,
      174
    ],
    "accent": [
      199,
      215,
      255
    ],
    "glow": [
      89,
      110,
      174
    ],
    "blob": [
      0.498,
      0.616,
      0.91
    ],
    "secondary": [
      0.965,
      0.788,
      0.682
    ],
    "shape": 1.9,
    "activity": 0.86,
    "href": "/work/ebud",
    "cover": "ebud"
  }
]
