import type { DetectionSignal, RiskFlag } from "../../../domain/device-trust-types";
import { isLikelyForcedMobileViewportContext } from './responsive-design-mode'

function pushUnique(flags: RiskFlag[], flag: RiskFlag) {
  if (!flags.includes(flag)) flags.push(flag)
}

export function detectDevTools(): DetectionSignal {
  const flags: RiskFlag[] = []

  try {
    const widthGap = Math.abs(window.outerWidth - window.innerWidth)
    const heightGap = Math.abs(window.outerHeight - window.innerHeight)
    const threshold = 160
    // Painel encaixado à direita estreita o viewport: a diferença outer−inner em largura
    // costuma ser pequena sem DevTools e sobe bastante com o painel (às vezes < threshold total).
    const dockedRightLikely = widthGap > 78
    const largeGap = widthGap > threshold || heightGap > threshold
    const openByDimension = dockedRightLikely || largeGap

    if (openByDimension) pushUnique(flags, 'devtools_open')
    if (isLikelyForcedMobileViewportContext()) pushUnique(flags, 'devtools_open')
  } catch {
    return { riskFlags: [], scorePenalty: 0 }
  }

  const scorePenalty = flags.includes('devtools_open') ? 10 : 0
  return { riskFlags: flags, scorePenalty }
}
