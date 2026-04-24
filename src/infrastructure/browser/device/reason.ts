import type { DeviceSnapshot } from "./snapshot"
import type { TokenHistoryEntry } from "./history"
import type { TokenResult } from "./token"

export type TokenChangeReason =
  | "FIRST_SEEN"
  | "SEED_RESET"
  | "BROWSER_UPDATE"
  | "OS_UPDATE"
  | "LOCALE_CHANGE"
  | "TIMEZONE_CHANGE"
  | "CAPABILITIES_CHANGE"
  | "PREFIX_CHANGED"
  | "SUFFIX_CHANGED"
  | "VOLATILE_CHANGED"
  | "UNKNOWN"

export type ChangeField =
  | "browserMajorVersion"
  | "osMajorVersion"
  | "locale"
  | "timezone"
  | "capabilitiesBucket"
  | "seedId"
  | "prefixCanonical"
  | "suffixCanonical"
  | "volatileCanonical"

export type ChangeEntry = { field: ChangeField; before: string; after: string }

export type ChangeAnalysis = {
  reason: TokenChangeReason
  changedFields: ChangeField[]
  changes: ChangeEntry[]
}

function asStr(v: unknown): string {
  if (v === null || v === undefined) return "-"
  return String(v)
}

export function analyzeChange(
  prevSnap: DeviceSnapshot | null,
  currSnap: DeviceSnapshot,
  prevEntry: TokenHistoryEntry | null,
  currRes: TokenResult
): ChangeAnalysis {
  if (!prevEntry || !prevSnap) {
    return { reason: "FIRST_SEEN", changedFields: [], changes: [] }
  }

  const changes: ChangeEntry[] = []

  const checkSnap = (field: ChangeField) => {
    const before = asStr((prevSnap as any)[field])
    const after = asStr((currSnap as any)[field])
    if (before !== after) changes.push({ field, before, after })
  }

  const checkMeta = (field: ChangeField, beforeVal: unknown, afterVal: unknown) => {
    const before = asStr(beforeVal)
    const after = asStr(afterVal)
    if (before !== after) changes.push({ field, before, after })
  }

  checkSnap("browserMajorVersion")
  checkSnap("osMajorVersion")
  checkSnap("locale")
  checkSnap("timezone")
  checkSnap("capabilitiesBucket")

  checkMeta("seedId", prevEntry.seedId, currRes.seedId)
  checkMeta("prefixCanonical", prevEntry.prefixCanonical, currRes.prefixCanonical)
  checkMeta("suffixCanonical", prevEntry.suffixCanonical, currRes.suffixCanonical)
  checkMeta("volatileCanonical", prevEntry.volatileCanonical, currRes.volatileCanonical)

  const changedFields = changes.map((c) => c.field)

  const reason: TokenChangeReason =
    changedFields.includes("seedId") ? "SEED_RESET" :
    changedFields.includes("prefixCanonical") ? "PREFIX_CHANGED" :
    changedFields.includes("suffixCanonical") ? "SUFFIX_CHANGED" :
    changedFields.includes("browserMajorVersion") ? "BROWSER_UPDATE" :
    changedFields.includes("osMajorVersion") ? "OS_UPDATE" :
    changedFields.includes("locale") ? "LOCALE_CHANGE" :
    changedFields.includes("timezone") ? "TIMEZONE_CHANGE" :
    changedFields.includes("capabilitiesBucket") ? "CAPABILITIES_CHANGE" :
    changedFields.includes("volatileCanonical") ? "VOLATILE_CHANGED" :
    "UNKNOWN"

  return { reason, changedFields, changes }
}
