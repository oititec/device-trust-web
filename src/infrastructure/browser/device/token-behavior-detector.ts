import { loadTokenHistory } from './history'
import type { DetectionSignal, RiskFlag } from "../../../domain/device-trust-types";

const WINDOW_SIZE = 7
const HIGH_VELOCITY_WINDOW_MS = 10 * 60 * 1000

function pushUnique(flags: RiskFlag[], flag: RiskFlag) {
  if (!flags.includes(flag)) flags.push(flag)
}

export function detectTokenBehavior(): DetectionSignal {
  const flags: RiskFlag[] = []

  try {
    const history = loadTokenHistory()
    if (history.length < 2) return { riskFlags: [], scorePenalty: 0 }

    const recent = history.slice(-WINDOW_SIZE)
    const distinctTokens = new Set(recent.map((entry) => entry.token)).size
    const seedResetCount = recent.filter((entry) => entry.reason === 'SEED_RESET').length
    const prefixChangedCount = recent.filter((entry) => entry.reason === 'PREFIX_CHANGED').length
    const suffixChangedCount = recent.filter((entry) => entry.reason === 'SUFFIX_CHANGED').length
    const volatileChangedCount = recent.filter((entry) => entry.reason === "VOLATILE_CHANGED").length
    const unknownCount = recent.filter((entry) => entry.reason === 'UNKNOWN').length
    const now = Date.now()
    const highVelocityChanges = recent.filter((entry) => now - entry.ts <= HIGH_VELOCITY_WINDOW_MS).length

    if (distinctTokens >= 5 || highVelocityChanges >= 4) {
      pushUnique(flags, 'token_churn_detected')
    }

    if (seedResetCount >= 1) {
      pushUnique(flags, 'seed_reset_detected')
    }

    if (prefixChangedCount >= 2) {
      pushUnique(flags, 'prefix_instability_detected')
    }

    if (suffixChangedCount >= 3 || volatileChangedCount >= 4) {
      pushUnique(flags, 'suffix_churn_detected')
    }

    if (
      (highVelocityChanges >= 3 &&
        (suffixChangedCount + volatileChangedCount >= 2 || prefixChangedCount >= 1)) ||
      (unknownCount >= 1 && highVelocityChanges >= 2)
    ) {
      pushUnique(flags, 'abnormal_change_pattern')
    }
  } catch {
    return { riskFlags: [], scorePenalty: 0 }
  }

  let scorePenalty = 0
  if (flags.includes('token_churn_detected')) scorePenalty += 8
  if (flags.includes('seed_reset_detected')) scorePenalty += 12
  if (flags.includes('prefix_instability_detected')) scorePenalty += 10
  if (flags.includes('suffix_churn_detected')) scorePenalty += 6
  if (flags.includes('abnormal_change_pattern')) scorePenalty += 12
  return { riskFlags: flags, scorePenalty }
}
