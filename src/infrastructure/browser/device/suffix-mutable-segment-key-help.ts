import type { SegmentGlossaryRow } from "./segment-glossary-row"
import { SUFFIX_MUTABLE_KEY_ORDER } from "./token"

type Sk = (typeof SUFFIX_MUTABLE_KEY_ORDER)[number]

const META: Record<Sk, Omit<SegmentGlossaryRow, "key">> = {
  browser: {
    titulo: "Nome do navegador",
    resumo: "Família detectada no UA (Chrome, Edge, Firefox, Safari, Other).",
    fonte: "`detectBrowser(navigator.userAgent).name` em `buildSuffixStable()`.",
  },
  arch: {
    titulo: "Arquitetura (UA-CH)",
    resumo: "Ex.: x86, arm — quando o navegador expõe via Client Hints.",
    fonte: "`getUaChSnapshot().architecture`.",
  },
  bits: {
    titulo: "Bitness (UA-CH)",
    resumo: "32 ou 64 quando UA-CH informa.",
    fonte: "`getUaChSnapshot().bitness`.",
  },
  omaj: {
    titulo: "Versão major do SO (UA)",
    resumo: "Major parseado do UA; muda em upgrades tipo Windows 10→11.",
    fonte: "`captureSnapshot()` — regex sobre `navigator.userAgent`.",
  },
  uplat: {
    titulo: "Plataforma declarada (UA-CH)",
    resumo: "Ex.: Windows, macOS — vem de `userAgentData.platform` quando disponível.",
    fonte: "`getUaChSnapshot().uaChPlatform` (string ou `na`).",
  },
  wow64: {
    titulo: "WOW64 (UA-CH)",
    resumo: "`1`/`0` quando o hint existe; indica processo 32 bits em host 64 bits no Windows.",
    fonte: "`getUaChSnapshot().wow64` ou `na`.",
  },
  mdl: {
    titulo: "Modelo (UA-CH)",
    resumo: "Modelo do dispositivo ou vazio conforme privacidade.",
    fonte: "`getUaChSnapshot().model`.",
  },
}

export function getSuffixMutableSegmentKeyHelpRows(): SegmentGlossaryRow[] {
  return SUFFIX_MUTABLE_KEY_ORDER.map((key) => ({
    key,
    ...META[key],
  }))
}
