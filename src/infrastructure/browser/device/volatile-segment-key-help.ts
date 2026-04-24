import type { SegmentGlossaryRow } from "./segment-glossary-row"
import { SUFFIX_VOLATILE_KEY_ORDER } from "./token"

type Vk = (typeof SUFFIX_VOLATILE_KEY_ORDER)[number]

const META: Record<Vk, Omit<SegmentGlossaryRow, "key">> = {
  locale: {
    titulo: "Locale principal",
    resumo: "Idioma/região principal (`navigator.language`). Lista completa de idiomas foi removida do token para reduzir ruído.",
    fonte: "`captureSnapshot().locale`.",
  },
  tz: {
    titulo: "Fuso IANA",
    resumo: "Identificador de fuso (ex.: America/Sao_Paulo). O offset em minutos não entra no token (redundante e sensível a DST).",
    fonte: "`Intl.DateTimeFormat().resolvedOptions().timeZone`.",
  },
  umob: {
    titulo: "Mobile (UA-CH)",
    resumo: "`true`/`false` conforme `navigator.userAgentData.mobile`.",
    fonte: "`getUaChSnapshot().uaChMobile`.",
  },
  bmaj: {
    titulo: "Versão major do browser",
    resumo: "Major do UA; muda a cada atualização de linha do navegador.",
    fonte: "`detectBrowser(...).version` → `snapshot.browserMajorVersion`.",
  },
  tp: {
    titulo: "Pontos de toque",
    resumo: "Máximo de toques simultâneos, bucketizado.",
    fonte: "`navigator.maxTouchPoints` + `bucket()` → chave `tp` no bucket.",
  },
  dpr: {
    titulo: "DPR",
    resumo: "Razão de pixels físicos/CSS, bucketizado.",
    fonte: "`window.devicePixelRatio` + `bucket()`.",
  },
  cd: {
    titulo: "Profundidade de cor",
    resumo: "Bits de cor da tela, bucketizado.",
    fonte: "`screen.colorDepth` + `bucket()`.",
  },
  cv: {
    titulo: "Hash de canvas",
    resumo: "Sinal de superfície 2D (hash truncado), não a imagem.",
    fonte: "`generateFingerprintData().canvasHash`.",
  },
  mdl: {
    titulo: "Modelo (UA-CH)",
    resumo: "Modelo do dispositivo ou vazio conforme privacidade.",
    fonte: "`getUaChSnapshot().model`.",
  },
  wdrv: {
    titulo: "WebDriver",
    resumo: "`1` se automação típica (`navigator.webdriver`).",
    fonte: "`captureSnapshotEnriched()`.",
  },
}

export function getVolatileSegmentKeyHelpRows(): SegmentGlossaryRow[] {
  return SUFFIX_VOLATILE_KEY_ORDER.map((key) => ({
    key,
    ...META[key],
  }))
}
