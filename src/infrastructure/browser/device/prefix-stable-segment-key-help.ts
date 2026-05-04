import { PREFIX_STABLE_KEY_ORDER } from "./token"
import type { SegmentGlossaryRow } from "./segment-glossary-row"

type Pk = (typeof PREFIX_STABLE_KEY_ORDER)[number]

const META: Record<Pk, Omit<SegmentGlossaryRow, "key">> = {
  plat: {
    titulo: "Plataforma de execução",
    resumo: "Fixo em `web` neste módulo.",
    fonte: "`captureSnapshot().platform` → `'web'`.",
  },
  eng: {
    titulo: "Motor de renderização",
    resumo: "Blink, Gecko, WebKit ou Other.",
    fonte: "`detectBrowser(...).engine`.",
  },
  os: {
    titulo: "Família do SO",
    resumo: "Windows, macOS, Android, iOS ou Other a partir do UA.",
    fonte: "Heurística em `captureSnapshot()` sobre `navigator.userAgent`.",
  },
  hc: {
    titulo: "Threads de CPU (bucket)",
    resumo: "Núcleos lógicos quantizados (2, 4, 8, 16, 32).",
    fonte: "`navigator.hardwareConcurrency` + `bucket()` → `hc` no `capabilitiesBucket`; `capFromBucket` em `buildPrefixStable()`.",
  },
  dm: {
    titulo: "RAM (bucket, GB)",
    resumo: "`deviceMemory` quando existir; faixas 1–16 GB.",
    fonte: "`navigator.deviceMemory` + `bucket()` → `dm` no bucket.",
  },
}

export function getPrefixStableSegmentKeyHelpRows(): SegmentGlossaryRow[] {
  return PREFIX_STABLE_KEY_ORDER.map((key) => ({
    key,
    ...META[key],
  }))
}
