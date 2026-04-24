export function norm(v: unknown, max = 64): string {
  if (v === null || v === undefined) return "-"
  return String(v)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .slice(0, max)
}

export function normKey(v: unknown, max = 32): string {
  if (v === null || v === undefined) return "-"
  return String(v)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_\-]/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, max)
}
