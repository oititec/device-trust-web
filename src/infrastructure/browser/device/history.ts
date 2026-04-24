import type { DeviceSnapshot } from "./snapshot"
import { analyzeChange, type TokenChangeReason, type ChangeField, type ChangeEntry } from "./reason"
import type { TokenResult, TokenSegments } from "./token"

export type TokenHistoryEntry = {
  token: string
  segments: TokenSegments
  seedId?: string

  prefixCanonical?: string
  suffixCanonical?: string
  volatileCanonical?: string

  ts: number
  reason: TokenChangeReason
  changedFields: ChangeField[]
  changes: ChangeEntry[]
  snapshot: DeviceSnapshot
}

const STORAGE_KEY = "dfp_token_history_v9"
const MAX_ITEMS = 7

function safeParse<T>(raw: string | null): T | null {
  try {
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function loadTokenHistory(): TokenHistoryEntry[] {
  const parsed = safeParse<TokenHistoryEntry[]>(localStorage.getItem(STORAGE_KEY))
  return Array.isArray(parsed) ? parsed : []
}

function saveTokenHistory(entries: TokenHistoryEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-MAX_ITEMS)))
}

export function clearTokenHistory() {
  localStorage.removeItem(STORAGE_KEY)
}

export function upsertTokenHistory(res: TokenResult, snapshot: DeviceSnapshot): TokenHistoryEntry[] {
  const history = loadTokenHistory()
  const last = history.at(-1) ?? null

  if (last?.token === res.publicToken) return history

  const analysis = analyzeChange(last?.snapshot ?? null, snapshot, last, res)

  const next: TokenHistoryEntry[] = [
    ...history,
    {
      token: res.publicToken,
      segments: res.segments,
      seedId: res.seedId,
      prefixCanonical: res.prefixCanonical,
      suffixCanonical: res.suffixCanonical,
      volatileCanonical: res.volatileCanonical,
      ts: Date.now(),
      reason: analysis.reason,
      changedFields: analysis.changedFields,
      changes: analysis.changes,
      snapshot,
    },
  ]

  saveTokenHistory(next)
  return next
}
