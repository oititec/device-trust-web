import { type DeviceSnapshot } from "./snapshot"

export function parseCapabilitiesBucket(bucket: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const part of bucket.split("|")) {
    const i = part.indexOf(":")
    if (i === -1) continue
    out[part.slice(0, i)] = part.slice(i + 1)
  }
  return out
}

/**
 * 2º segmento: UA-CH + tela física + WebGL. CPU/mem em bucket ficam no prefixo (mais estáveis). O major (`bmaj`) está no volátil.
 */
export function buildSuffixStable(snapshot: DeviceSnapshot): Record<string, string> {
  const scr =
    typeof window !== "undefined"
      ? `${window.screen.width}x${window.screen.height}`
      : "unknown"

  return {
    omaj: snapshot.osMajorVersion,
    bfull: snapshot.browserFullVersion ?? snapshot.browserMajorVersion,
    opver: snapshot.platformVersion ?? snapshot.osMajorVersion,
    uplat: snapshot.uaChPlatform ?? "na",
    wow64: snapshot.wow64 ?? "na",
    scr,
    gwv: snapshot.webglVendor ?? "na",
    gwr: snapshot.webglRenderer ?? "na",
  }
}

/**
 * 3º segmento: subconjunto estável para token probabilístico — sem rede, prefs de UI, Intl secundário nem duplicar tela (já há `scr` no sufixo).
 */
export function buildSuffixVolatile(snapshot: DeviceSnapshot): Record<string, string> {
  const c = parseCapabilitiesBucket(snapshot.capabilitiesBucket)
  return {
    locale: snapshot.locale,
    tz: snapshot.timezone,
    umob: snapshot.uaChMobile ?? "na",
    bmaj: snapshot.browserMajorVersion,
    tp: c.tp ?? "unknown",
    dpr: c.dpr ?? "unknown",
    cd: c.cd ?? "unknown",
    cv: snapshot.canvasHash ?? "na",
    mdl: snapshot.model ?? "na",
    wdrv: snapshot.webdriver ?? "na",
  }
}

export function buildSuffix(snapshot: DeviceSnapshot): Record<string, string> {
  return { ...buildSuffixStable(snapshot), ...buildSuffixVolatile(snapshot) }
}
