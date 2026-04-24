export type UaChSnapshotFields = {
  uaChPlatform?: string
  uaChMobile?: string
  uaChBrandsJson?: string
  browserFullVersion?: string
  platformVersion?: string
  architecture?: string
  bitness?: string
  model?: string
  wow64?: string
}

type NavigatorUAData = {
  brands?: { brand: string; version: string }[]
  platform: string
  mobile: boolean
  getHighEntropyValues: (hints: string[]) => Promise<Record<string, unknown>>
}

function pickBrowserFullVersion(
  brands: { brand: string; version: string }[] | undefined,
  fullList: Array<{ brand: string; version: string }> | undefined
): string | undefined {
  if (!fullList?.length) return undefined
  const primary = brands?.[0]?.brand
  if (primary) {
    const match = fullList.find(
      (b) => b.brand === primary || b.brand.includes(primary) || primary.includes(b.brand)
    )
    if (match?.version) return match.version
  }
  const chrome = fullList.find((b) => /Chrome/i.test(b.brand) && !/Chromium/i.test(b.brand))
  return chrome?.version ?? fullList[0]?.version
}

export async function getUaChSnapshot(): Promise<UaChSnapshotFields> {
  const nav = navigator as Navigator & { userAgentData?: NavigatorUAData }
  const ua = nav.userAgentData
  if (!ua?.getHighEntropyValues) {
    return {}
  }
  try {
    const h = await ua.getHighEntropyValues([
      "architecture",
      "bitness",
      "fullVersionList",
      "model",
      "platformVersion",
      "wow64",
    ])
    const brands = ua.brands ? JSON.stringify(ua.brands) : undefined
    const fullList = h.fullVersionList as Array<{ brand: string; version: string }> | undefined
    return {
      uaChBrandsJson: brands,
      uaChPlatform: ua.platform,
      uaChMobile: String(ua.mobile),
      browserFullVersion: pickBrowserFullVersion(ua.brands, fullList),
      platformVersion: typeof h.platformVersion === "string" ? h.platformVersion : undefined,
      architecture: typeof h.architecture === "string" ? h.architecture : undefined,
      bitness: typeof h.bitness === "string" ? h.bitness : undefined,
      model: typeof h.model === "string" ? h.model : undefined,
      wow64: typeof h.wow64 === "boolean" ? (h.wow64 ? "1" : "0") : undefined,
    }
  } catch {
    return {}
  }
}
