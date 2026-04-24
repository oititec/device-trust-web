import type { DetectionSignal, RiskFlag } from "../../../domain/device-trust-types";

function pushUnique(flags: RiskFlag[], flag: RiskFlag) {
  if (!flags.includes(flag)) flags.push(flag)
}

export function detectBasicAutomation(): DetectionSignal {
  const flags: RiskFlag[] = []

  try {
    const ua = navigator.userAgent || ''
    const webdriver = Boolean((navigator as Navigator & { webdriver?: boolean }).webdriver)
    const pluginsCount = navigator.plugins?.length ?? 0
    const languagesCount = navigator.languages?.length ?? 0
    const isLikelyMobileUa =
      /Mobile|Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)

    if (webdriver) pushUnique(flags, 'automation_detected')
    if (/HeadlessChrome/i.test(ua)) pushUnique(flags, 'headless_browser')
    if (
      /Chrome|Chromium/i.test(ua) &&
      pluginsCount === 0 &&
      !isLikelyMobileUa
    ) {
      pushUnique(flags, 'automation_detected')
    }
    if (languagesCount === 0) pushUnique(flags, 'automation_detected')
  } catch {
    return { riskFlags: [], scorePenalty: 0 }
  }

  let scorePenalty = 0
  if (flags.includes('automation_detected')) scorePenalty += 30
  if (flags.includes('headless_browser')) scorePenalty += 25

  return { riskFlags: flags, scorePenalty }
}
