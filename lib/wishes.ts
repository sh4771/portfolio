/** Shared 2027 wishes: one short line each, cleaned before saving and before showing. */
export type Wish = { t: string; at: string }

export const WISH_MAX = 48
export const WISHES_PREFIX = "wishes/"

/** Last day the holiday sky shows (New York time). */
export const HOLIDAY_END = Date.UTC(2027, 0, 3, 5) // Jan 3, 2027 00:00 ET
export const NEW_YEAR = Date.UTC(2027, 0, 1, 5) // Jan 1, 2027 00:00 ET

const BLOCK = [
  "fuck", "shit", "bitch", "cunt", "dick", "pussy", "nigg", "fag", "slut", "whore", "rape", "kill yourself", "kys", "porn", "sex", "nazi", "hitler",
]

export function cleanWish(input: unknown): string | null {
  if (typeof input !== "string") return null
  let t = input.normalize("NFKC").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim()
  if (!t) return null
  if (/https?:|www\.|\.(com|net|org|io|xyz|ru)\b|@\w/i.test(t)) return null
  const flat = t.toLowerCase().replace(/[^a-z]/g, "")
  if (BLOCK.some((w) => flat.includes(w.replace(/\s/g, "")))) return null
  if (t.length > WISH_MAX) t = t.slice(0, WISH_MAX).trim()
  return t
}
