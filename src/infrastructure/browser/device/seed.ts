const KEY = "dfp_seed"

function b64urlEncode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
}

function b64urlDecode(s: string) {
  const pad = "===".slice((s.length + 3) % 4)
  const b64 = (s + pad).replace(/-/g, "+").replace(/_/g, "/")
  const bin = atob(b64)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

export function getOrCreateSeed(): Uint8Array {
  const raw = localStorage.getItem(KEY)
  if (raw) return b64urlDecode(raw)

  const seed = crypto.getRandomValues(new Uint8Array(32))
  localStorage.setItem(KEY, b64urlEncode(seed))
  return seed
}

export function clearSeed() {
  localStorage.removeItem(KEY)
}

export async function getSeedId(seed: Uint8Array): Promise<string> {
  const data = new Uint8Array(seed)
  const hash = await crypto.subtle.digest("SHA-256", data.buffer)
  const b64 = b64urlEncode(new Uint8Array(hash))
  return b64.slice(0, 10)
}
