import { getOrCreateSeed, getSeedId } from "./seed"
import { norm } from "./canonical"

export const PUBLIC_HASH_LEN = 13
export const VOLATILE_HASH_LEN = 13

export const PREFIX_STABLE_KEY_ORDER = [
  "plat",
  "browser",
  "eng",
  "os",
  "cpu",
  "mem",
  "arch",
  "bits",
] as const

export const SUFFIX_MUTABLE_KEY_ORDER = [
  "omaj",
  "bfull",
  "opver",
  "uplat",
  "wow64",
  "scr",
  "gwv",
  "gwr",
] as const

export const SUFFIX_VOLATILE_KEY_ORDER = [
  "locale",
  "tz",
  "umob",
  "bmaj",
  "tp",
  "dpr",
  "cd",
  "cv",
  "mdl",
  "wdrv",
] as const

export const PREFIX_KEY_ORDER = [...PREFIX_STABLE_KEY_ORDER] as const

export const SUFFIX_KEY_ORDER = [...SUFFIX_MUTABLE_KEY_ORDER, ...SUFFIX_VOLATILE_KEY_ORDER] as const

function b64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
}

async function sha256Base64url(input: string) {
  const data = new TextEncoder().encode(input)
  const hash = await crypto.subtle.digest("SHA-256", data)
  return b64url(new Uint8Array(hash))
}

async function shortSha(input: string, len: number) {
  const full = await sha256Base64url(input)
  return full.slice(0, len)
}

function canonicalOrdered(keys: readonly string[], obj: Record<string, string>) {
  return keys.map((k) => `${k}=${norm(obj[k] ?? "unknown")}`).join("|")
}

export function canonicalPrefixStableV1(prefix: Record<string, string>) {
  return canonicalOrdered(PREFIX_STABLE_KEY_ORDER, prefix)
}

export function canonicalSuffixMutableV1(suffixMutable: Record<string, string>) {
  return canonicalOrdered(SUFFIX_MUTABLE_KEY_ORDER, suffixMutable)
}

export function canonicalVolatileSegmentV1(volatileTier: Record<string, string>) {
  return canonicalOrdered(SUFFIX_VOLATILE_KEY_ORDER, volatileTier)
}

export function canonicalPrefixV1(prefixStable: Record<string, string>) {
  return canonicalPrefixStableV1(prefixStable)
}

export function canonicalSuffixV1(
  suffixMutable: Record<string, string>,
  volatileTier: Record<string, string>
) {
  return `${canonicalSuffixMutableV1(suffixMutable)}||${canonicalVolatileSegmentV1(volatileTier)}`
}

export function canonicalPrefixAndroidLike(prefixObj: Record<string, string>) {
  return canonicalPrefixV1(prefixObj)
}

export function canonicalSuffixAndroidLike(
  suffixMutable: Record<string, string>,
  volatileTier: Record<string, string>
) {
  return canonicalSuffixV1(suffixMutable, volatileTier)
}

export type TokenSegments = {
  prefix: string
  suffix: string
  volatile: string
}

export function joinPublicToken(segments: TokenSegments): string {
  return `${segments.prefix}.${segments.suffix}.${segments.volatile}`
}

export function parsePublicToken(publicToken: string): TokenSegments | null {
  const parts = publicToken.split(".")
  if (parts.length !== 3) return null
  const [prefix, suffix, volatile] = parts
  if (prefix === undefined || suffix === undefined || volatile === undefined) return null
  if (prefix === "" || suffix === "" || volatile === "") return null
  return { prefix, suffix, volatile }
}

export type TokenResult = {
  seedId: string
  segments: TokenSegments
  publicToken: string
  prefixCanonical: string
  suffixCanonical: string
  volatileCanonical: string
}

export async function generateDeviceToken(
  prefixStableObj: Record<string, string>,
  suffixMutableObj: Record<string, string>,
  volatileTierObj: Record<string, string>
): Promise<TokenResult> {
  const prefixCanonical = canonicalPrefixStableV1(prefixStableObj)
  const suffixCanonical = canonicalSuffixMutableV1(suffixMutableObj)
  const volatileCanonical = canonicalVolatileSegmentV1(volatileTierObj)

  const prefixShaInput = `v1|p|${prefixCanonical}`
  const suffixShaInput = `v1|s|${suffixCanonical}`
  const volatileShaInput = `v1|v|${volatileCanonical}`

  const prefixHash = await shortSha(prefixShaInput, PUBLIC_HASH_LEN)
  const suffixHash = await shortSha(suffixShaInput, PUBLIC_HASH_LEN)
  const volatileHash = await shortSha(volatileShaInput, VOLATILE_HASH_LEN)

  const seed = getOrCreateSeed()
  const seedId = await getSeedId(seed)

  const segments: TokenSegments = {
    prefix: prefixHash,
    suffix: suffixHash,
    volatile: volatileHash,
  }
  const publicToken = joinPublicToken(segments)

  return {
    seedId,
    segments,
    publicToken,
    prefixCanonical,
    suffixCanonical,
    volatileCanonical,
  }
}
