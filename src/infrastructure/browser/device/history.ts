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

export const TOKEN_HISTORY_STORAGE_KEY = "dfp_token_history" as const

const MAX_ITEMS = 7

function safeParse<T>(raw: string | null): T | null {
  try {
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function loadTokenHistory(): TokenHistoryEntry[] {
  const parsed = safeParse<TokenHistoryEntry[]>(localStorage.getItem(TOKEN_HISTORY_STORAGE_KEY))
  return Array.isArray(parsed) ? parsed : []
}

function saveTokenHistory(entries: TokenHistoryEntry[]) {
  localStorage.setItem(TOKEN_HISTORY_STORAGE_KEY, JSON.stringify(entries.slice(-MAX_ITEMS)))
}

export function clearTokenHistory() {
  localStorage.removeItem(TOKEN_HISTORY_STORAGE_KEY)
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
