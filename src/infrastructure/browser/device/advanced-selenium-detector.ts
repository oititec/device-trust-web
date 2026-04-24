import type { DetectionSignal, RiskFlag } from "../../../domain/device-trust-types";

type MaybeNavigator = Navigator & {
  webdriver?: boolean
  userAgentData?: { brands?: Array<{ brand: string; version: string }> }
}

function pushUnique(flags: RiskFlag[], flag: RiskFlag) {
  if (!flags.includes(flag)) flags.push(flag)
}

function hasSuspiciousStackTrace() {
  try {
    const stack = new Error('probe').stack ?? ''
    return /puppeteer|playwright|selenium|evaluate/i.test(stack)
  } catch {
    return false
  }
}

function hasOverriddenWebdriverGetter() {
  try {
    const proto = Object.getPrototypeOf(navigator)
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'webdriver')
    if (!descriptor?.get) return false
    return !/\[native code\]/.test(descriptor.get.toString())
  } catch {
    return false
  }
}

function hasChromiumInconsistency(ua: string) {
  const nav = navigator as MaybeNavigator
  if (!/Chrome|Chromium|Edg\//i.test(ua)) return false

  const missingChromeObject = typeof (window as Window & { chrome?: unknown }).chrome === 'undefined'
  const brands = nav.userAgentData?.brands?.map((b) => b.brand).join('|') ?? ''
  const hasGoogleBrand = /chrom|google/i.test(brands)
  return missingChromeObject && hasGoogleBrand
}

function hasPermissionMismatch() {
  if (!('permissions' in navigator) || typeof Notification === 'undefined') return false
  return false
}

export function detectAdvancedAutomation(): DetectionSignal {
  const flags: RiskFlag[] = []
  const ua = navigator.userAgent ?? ''
  let advancedSignals = 0

  try {
    if (hasSuspiciousStackTrace()) advancedSignals += 1
    if (hasOverriddenWebdriverGetter()) advancedSignals += 1
    if (hasChromiumInconsistency(ua)) advancedSignals += 1
    if (hasPermissionMismatch()) advancedSignals += 1
  } catch {
    return { riskFlags: [], scorePenalty: 0 }
  }

  if (advancedSignals >= 2) pushUnique(flags, 'advanced_automation_detected')

  const scorePenalty = flags.includes('advanced_automation_detected') ? 35 : 0
  return { riskFlags: flags, scorePenalty }
}
