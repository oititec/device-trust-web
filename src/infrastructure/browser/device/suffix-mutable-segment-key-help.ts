import type { SegmentGlossaryRow } from "./segment-glossary-row"
import { SUFFIX_MUTABLE_KEY_ORDER } from "./token"

type Sk = (typeof SUFFIX_MUTABLE_KEY_ORDER)[number]

const META: Record<Sk, Omit<SegmentGlossaryRow, "key">> = {
  omaj: {
    titulo: "Versão major do SO",
    resumo: "Trecho de versão do SO parseado do UA (Windows NT / Mac OS X); pode ser `0` se o padrão não casar.",
    fonte: "`captureSnapshot()` — regex sobre `navigator.userAgent`.",
  },
  bfull: {
    titulo: "Versão completa do browser (UA-CH)",
    resumo: "Versão detalhada quando Client Hints permitem; senão cai no major do UA.",
    fonte: "`getUaChSnapshot().browserFullVersion` ou fallback `browserMajorVersion`.",
  },
  opver: {
    titulo: "Versão de plataforma / SO (UA-CH)",
    resumo: "Build ou versão fina do SO quando UA-CH expõe; senão usa a major inferida do UA.",
    fonte: "`getUaChSnapshot().platformVersion` ou fallback `osMajorVersion`.",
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
  scr: {
    titulo: "Resolução física da tela",
    resumo: "Largura × altura em pixels (`WxH`), sem bucket — valor exato de `screen.width` e `screen.height`.",
    fonte: "`\\`${screen.width}x${screen.height}\\`` em `buildSuffixStable()`.",
  },
  gwv: {
    titulo: "WebGL — vendor",
    resumo: "String reportada pelo driver/GPU via contexto WebGL de teste.",
    fonte: "`generateFingerprintData().webglVendor` em `captureSnapshotEnriched()`.",
  },
  gwr: {
    titulo: "WebGL — renderer",
    resumo: "Modelo aproximado da GPU / stack gráfico exposto ao canvas WebGL.",
    fonte: "`generateFingerprintData().webglRenderer`.",
  },
}

export function getSuffixMutableSegmentKeyHelpRows(): SegmentGlossaryRow[] {
  return SUFFIX_MUTABLE_KEY_ORDER.map((key) => ({
    key,
    ...META[key],
  }))
}
