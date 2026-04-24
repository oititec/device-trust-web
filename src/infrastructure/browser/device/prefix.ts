import { type DeviceSnapshot } from "./snapshot"

export function capFromBucket(bucket: string, key: string): string {
  const part = bucket.split("|").find((p) => p.startsWith(`${key}:`))
  return part?.slice(key.length + 1) ?? "unknown"
}

export function buildPrefixStable(snapshot: DeviceSnapshot): Record<string, string> {
  const b = snapshot.capabilitiesBucket
  return {
    plat: snapshot.platform,
    browser: snapshot.browserName,
    eng: snapshot.engine,
    os: snapshot.osFamily,
    cpu: capFromBucket(b, "hc"),
    mem: capFromBucket(b, "dm"),
    arch: snapshot.architecture ?? "na",
    bits: snapshot.bitness ?? "na",
  }
}
