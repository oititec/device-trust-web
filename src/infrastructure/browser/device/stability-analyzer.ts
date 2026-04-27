import type { DetectionSignal, RiskFlag } from "../../../domain/device-trust-types";

const LAST_ENV_KEY = 'dfp_last_environment_id'
const ENV_HISTORY_KEY = 'dfp_environment_history'
const SESSION_ENV_KEY = 'dfp_session_environment_id'
const MAX_HISTORY = 10
const STABILITY_WINDOW_MS = 24 * 60 * 60 * 1000

type EnvironmentHistoryEntry = {
  id: string
  ts: number
}

function pushUnique(flags: RiskFlag[], flag: RiskFlag) {
  if (!flags.includes(flag)) flags.push(flag)
}

function safeParse<T>(raw: string | null): T | null {
  try {
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function clearEnvironmentStabilityPersistence(): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(LAST_ENV_KEY)
    localStorage.removeItem(ENV_HISTORY_KEY)
    sessionStorage.removeItem(SESSION_ENV_KEY)
  } catch {
    /* storage bloqueado */
  }
}

export function analyzeEnvironmentStability(
  environmentId: string,
  options?: { frozen?: boolean }
): DetectionSignal {
  if (options?.frozen) {
    return { riskFlags: [], scorePenalty: 0 }
  }

  const flags: RiskFlag[] = []

  try {
    const lastId = localStorage.getItem(LAST_ENV_KEY)
    if (lastId && lastId !== environmentId) pushUnique(flags, 'environment_instability')

    const now = Date.now()
    const existing = safeParse<EnvironmentHistoryEntry[]>(localStorage.getItem(ENV_HISTORY_KEY))
    const history = Array.isArray(existing) ? existing : []
    const next = [...history, { id: environmentId, ts: now }]
      .filter((entry) => now - entry.ts <= STABILITY_WINDOW_MS)
      .slice(-MAX_HISTORY)

    const distinctCount = new Set(next.map((entry) => entry.id)).size
    if (distinctCount >= 3) pushUnique(flags, 'environment_instability')

    localStorage.setItem(LAST_ENV_KEY, environmentId)
    localStorage.setItem(ENV_HISTORY_KEY, JSON.stringify(next))

    const sessionId = sessionStorage.getItem(SESSION_ENV_KEY)
    if (sessionId && sessionId !== environmentId) {
      pushUnique(flags, 'session_environment_change')
    }
    sessionStorage.setItem(SESSION_ENV_KEY, environmentId)
  } catch {
    return { riskFlags: [], scorePenalty: 0 }
  }

  let scorePenalty = 0
  if (flags.includes('environment_instability')) scorePenalty += 10
  if (flags.includes('session_environment_change')) scorePenalty += 10
  return { riskFlags: flags, scorePenalty }
}
