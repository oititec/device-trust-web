import { PREFIX_STABLE_KEY_ORDER } from "./token"
import type { SegmentGlossaryRow } from "./segment-glossary-row"

type Pk = (typeof PREFIX_STABLE_KEY_ORDER)[number]

const META: Record<Pk, Omit<SegmentGlossaryRow, "key">> = {
  plat: {
    titulo: "Plataforma de execução",
    resumo: "Fixo em `web` neste módulo.",
    fonte: "`captureSnapshot().platform` → `'web'`.",
  },
  browser: {
    titulo: "Nome do navegador",
    resumo: "Família detectada no UA (Chrome, Edge, Firefox, Safari, Other).",
    fonte: "`detectBrowser(navigator.userAgent).name`.",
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
  cpu: {
    titulo: "Threads de CPU (bucket)",
    resumo: "Núcleos lógicos quantizados (2, 4, 8, 16, 32); valor = teto da faixa. Muito estável no mesmo equipamento.",
    fonte: "`navigator.hardwareConcurrency` + `bucket()` → `hc` no bucket; `buildPrefixStable()` via `capFromBucket`.",
  },
  mem: {
    titulo: "RAM (bucket, GB)",
    resumo: "`deviceMemory` quando existir; faixas 1–16 GB. Estável no mesmo aparelho.",
    fonte: "`navigator.deviceMemory` + `bucket()` → `dm`; `buildPrefixStable()`.",
  },
  arch: {
    titulo: "Arquitetura (UA-CH)",
    resumo: "Ex.: x86, arm — quando o navegador expõe via Client Hints; estável no mesmo hardware.",
    fonte: "`getUaChSnapshot().architecture` em `buildPrefixStable()`.",
  },
  bits: {
    titulo: "Bitness (UA-CH)",
    resumo: "32 ou 64 quando UA-CH informa; pouco muda no mesmo SO instalado.",
    fonte: "`getUaChSnapshot().bitness`.",
  },
}

export function getPrefixStableSegmentKeyHelpRows(): SegmentGlossaryRow[] {
  return PREFIX_STABLE_KEY_ORDER.map((key) => ({
    key,
    ...META[key],
  }))
}
