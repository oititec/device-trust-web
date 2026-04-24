export type CapabilityItem = {
  key: string
  label: string
  value: string
  desc?: string
}

const CAP_ORDER = [
  'hc','dm','tp','dpr','cd','pd',
  'cs','rm','pf','hv',
  'lang','tz','tzo','v','p','net',
  'cal','nums','hcyc','ori','aw','ah',
  'sdl','dlnk','rtt','pdfv','ck','vps',
]

const CAP_LABELS: Record<string, { label: string; desc?: string }> = {
  hc: { label: 'CPU (threads)', desc: 'hardwareConcurrency (bucket)' },
  dm: { label: 'Memória (GB)', desc: 'deviceMemory (bucket)' },
  tp: { label: 'Toque', desc: 'maxTouchPoints (bucket)' },
  dpr: { label: 'DPR', desc: 'devicePixelRatio (bucket)' },
  cd: { label: 'Cor', desc: 'screen.colorDepth (bucket)' },
  cs: { label: 'Tema', desc: 'prefers-color-scheme' },
  rm: { label: 'Motion', desc: 'prefers-reduced-motion' },
  pf: { label: 'Pointer fino', desc: '(pointer: fine)' },
  hv: { label: 'Hover', desc: '(hover: hover)' },
  lang: { label: 'Idiomas', desc: 'navigator.languages' },
  tz: { label: 'Timezone', desc: 'IANA time zone' },
  tzo: { label: 'UTC offset', desc: 'getTimezoneOffset (min)' },
  v: { label: 'Vendor', desc: 'navigator.vendor' },
  p: { label: 'Platform', desc: 'navigator.platform' },
  net: { label: 'Rede', desc: 'connection.effectiveType' },
  cal: { label: 'Calendário', desc: 'Intl calendar' },
  nums: { label: 'Numeração', desc: 'Intl numberingSystem' },
  hcyc: { label: 'Hora', desc: 'Intl hourCycle' },
  ori: { label: 'Orientação', desc: 'screen.orientation.type' },
  aw: { label: 'Largura útil', desc: 'screen.availWidth (bucket)' },
  ah: { label: 'Altura útil', desc: 'screen.availHeight (bucket)' },
  pd: { label: 'Pixel depth', desc: 'screen.pixelDepth (bucket)' },
  sdl: { label: 'Save-Data', desc: 'connection.saveData' },
  dlnk: { label: 'Downlink', desc: 'connection.downlink (bucket Mbps)' },
  rtt: { label: 'RTT', desc: 'connection.rtt (bucket ms)' },
  pdfv: { label: 'PDF viewer', desc: 'navigator.pdfViewerEnabled' },
  ck: { label: 'Cookies', desc: 'navigator.cookieEnabled' },
  vps: { label: 'Zoom viewport', desc: 'visualViewport.scale (bucket)' },
}

export function parseCapabilities(bucket: string): CapabilityItem[] {
  if (!bucket.includes(':')) {
    return [{ key: 'cap', label: 'Capabilities', value: bucket }]
  }

  return bucket
    .split('|')
    .map((p) => p.split(':'))
    .filter(([k]) => Boolean(k))
    .map(([k, ...rest]) => {
      const raw = rest.join(':')
      const meta = CAP_LABELS[k] ?? { label: k }

      const value = (() => {
        if (k === 'pf' || k === 'hv') return raw === '1' ? 'sim' : raw === '0' ? 'não' : raw
        if (k === 'tzo') return `${raw} min`
        if (k === 'dm' && raw !== 'na') return `${raw} GB`
        if (k === 'dpr' && raw !== 'na') return `${raw}x`
        if (k === 'cd' && raw !== 'na') return `${raw}-bit`
        if (k === 'lang') return raw.length > 28 ? `${raw.slice(0, 28)}…` : raw
        if (k === 'pdfv' || k === 'ck' || k === 'sdl') return raw === '1' ? 'sim' : raw === '0' ? 'não' : raw
        if (k === 'dlnk' && raw !== 'na') return `${raw} Mbps`
        if (k === 'rtt' && raw !== 'na') return `${raw} ms`
        return raw
      })()

      return { key: k, label: meta.label, desc: meta.desc, value }
    })
    .sort((a, b) => {
      const ai = CAP_ORDER.indexOf(a.key)
      const bi = CAP_ORDER.indexOf(b.key)
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi)
    })
}
