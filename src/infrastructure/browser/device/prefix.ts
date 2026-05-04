import { type DeviceSnapshot } from "./snapshot"

export function capFromBucket(bucket: string, key: string): string {
  const part = bucket.split("|").find((p) => p.startsWith(`${key}:`))
  return part?.slice(key.length + 1) ?? "unknown"
}

export function buildPrefixStable(snapshot: DeviceSnapshot): Record<string, string> {
  const b = snapshot.capabilitiesBucket
  return {
    plat: snapshot.platform,
    eng: snapshot.engine,
    os: snapshot.osFamily,
    hc: capFromBucket(b, "hc"),
    dm: capFromBucket(b, "dm"),
  }
}
