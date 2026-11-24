/** Shared by the middleware (edge) and the auth route (node): one password unlocks the Vendelux case studies. */

export const SITE_COOKIE = "site_access"

// VENDELUX_PASSWORD is the shared password (logged as "General").
// VENDELUX_CODES adds one code per person or company, so the visit log shows who
// opened the Vendelux work: "Palantir:palantir-26, Google Maps:gmaps-26"
export function accessCodes() {
  const codes = new Map<string, string>()
  const shared = process.env.VENDELUX_PASSWORD?.trim()
  if (shared) codes.set(shared, "General")
  for (const pair of (process.env.VENDELUX_CODES ?? "").split(",")) {
    const i = pair.lastIndexOf(":")
    if (i <= 0) continue
    const label = pair.slice(0, i).trim()
    const code = pair.slice(i + 1).trim()
    if (label && code) codes.set(code, label)
  }
  return codes
}

/**
 * The cookie value is a hash of the current passwords, so it can't be typed in by hand,
 * and changing the passwords signs everyone out.
 */
export async function accessToken() {
  const secret = [...accessCodes().keys()].sort().join("\n") + "\nsite-access-v1"
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("")
}
