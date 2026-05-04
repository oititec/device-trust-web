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

export function buildSuffixStable(snapshot: DeviceSnapshot): Record<string, string> {
  return {
    browser: snapshot.browserName,
    arch: snapshot.architecture ?? "na",
    bits: snapshot.bitness ?? "na",
    omaj: snapshot.osMajorVersion,
    uplat: snapshot.uaChPlatform ?? "na",
    wow64: snapshot.wow64 ?? "na",
    mdl: snapshot.model ?? "na",
  }
}

export function buildSuffixVolatile(snapshot: DeviceSnapshot): Record<string, string> {
  const c = parseCapabilitiesBucket(snapshot.capabilitiesBucket)
  const scr =
    typeof window !== "undefined"
      ? `${window.screen.width}x${window.screen.height}`
      : "unknown"

  return {
    locale: snapshot.locale,
    tz: snapshot.timezone,
    umob: snapshot.uaChMobile ?? "na",
    bmaj: snapshot.browserMajorVersion,
    bfull: snapshot.browserFullVersion ?? snapshot.browserMajorVersion,
    opver: snapshot.platformVersion ?? snapshot.osMajorVersion,
    tp: c.tp ?? "unknown",
    dpr: c.dpr ?? "unknown",
    cd: c.cd ?? "unknown",
    scr,
    gwv: snapshot.webglVendor ?? "na",
    gwr: snapshot.webglRenderer ?? "na",
    cv: snapshot.canvasHash ?? "na",
    wdrv: snapshot.webdriver ?? "na",
  }
}

export function buildSuffix(snapshot: DeviceSnapshot): Record<string, string> {
  return { ...buildSuffixStable(snapshot), ...buildSuffixVolatile(snapshot) }
}
