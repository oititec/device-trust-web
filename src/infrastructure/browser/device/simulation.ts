import { RISK_FLAGS, type RiskFlag } from "../../../domain/device-trust-types";

const STORAGE_KEY = 'dfp_trust_simulation_flags'

function isRiskFlag(value: string): value is RiskFlag {
  return (RISK_FLAGS as readonly string[]).includes(value)
}

function safeParse<T>(raw: string | null): T | null {
  try {
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function getSimulationFlags(): RiskFlag[] {
  const parsed = safeParse<string[]>(localStorage.getItem(STORAGE_KEY))
  if (!Array.isArray(parsed)) return []
  return parsed.filter(isRiskFlag)
}

export function setSimulationFlags(flags: RiskFlag[]) {
  const unique = Array.from(new Set(flags)).filter(isRiskFlag)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(unique))
}

export function clearSimulationFlags() {
  localStorage.removeItem(STORAGE_KEY)
}
