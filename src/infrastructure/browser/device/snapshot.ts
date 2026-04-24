import { generateFingerprintData } from "./fingerprint-generator"
import { getUaChSnapshot } from "./ua-ch"

export interface DeviceSnapshot {
  platform: string
  browserName: string
  browserMajorVersion: string
  engine: string
  osFamily: string
  osMajorVersion: string
  deviceClass: string
  locale: string
  timezone: string
  capabilitiesBucket: string
  canvasHash?: string
  webglVendor?: string
  webglRenderer?: string
  uaChPlatform?: string
  uaChMobile?: string
  uaChBrandsJson?: string
  browserFullVersion?: string
  platformVersion?: string
  architecture?: string
  bitness?: string
  model?: string
  webdriver?: string
  wow64?: string
}

function detectBrowser(ua: string) {
  if (/Edg\/(\d+)/.test(ua)) {
    return { name: 'Edge', version: ua.match(/Edg\/(\d+)/)?.[1] ?? '0', engine: 'Blink' }
  }

  if (/Chrome\/(\d+)/.test(ua) && !/Edg\//.test(ua)) {
    return { name: 'Chrome', version: ua.match(/Chrome\/(\d+)/)?.[1] ?? '0', engine: 'Blink' }
  }

  if (/Firefox\/(\d+)/.test(ua)) {
    return { name: 'Firefox', version: ua.match(/Firefox\/(\d+)/)?.[1] ?? '0', engine: 'Gecko' }
  }

  if (/Version\/(\d+)/.test(ua) && /Safari\//.test(ua)) {
    return { name: 'Safari', version: ua.match(/Version\/(\d+)/)?.[1] ?? '0', engine: 'WebKit' }
  }

  return { name: 'Other', version: '0', engine: 'Other' }
}

function bucket(value: number | undefined, steps: number[]): string {
  const v = typeof value === 'number' && !Number.isNaN(value) ? value : -1
  for (const s of steps) if (v <= s) return String(s)
  return String(steps[steps.length - 1])
}

function mq(query: string): string {
  if (typeof window === 'undefined' || !('matchMedia' in window)) return 'na'
  return window.matchMedia(query).matches ? '1' : '0'
}

export function captureSnapshot(): DeviceSnapshot {
  const ua = navigator.userAgent
  const language = navigator.language
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

  const { name: browserName, version: browserMajorVersion, engine } =
    detectBrowser(ua)

  const osFamily =
    /Windows/.test(ua)
      ? 'Windows'
      : /Mac OS X/.test(ua)
        ? 'macOS'
        : /Android/.test(ua)
          ? 'Android'
          : /iPhone|iPad|iPod/.test(ua)
            ? 'iOS'
            : 'Other'

  const osMajorVersion =
    ua.match(/(Windows NT|Mac OS X) ([\d_]+)/)?.[2]?.replaceAll('_', '.') ?? '0'

  const deviceClass = window.innerWidth < 768 ? 'Mobile' : 'Desktop'

  const hc = bucket(navigator.hardwareConcurrency, [2, 4, 8, 16, 32])
  const dm = bucket((navigator as any).deviceMemory, [1, 2, 4, 8, 16])
  const tp = bucket(navigator.maxTouchPoints, [0, 1, 2, 5, 10])
  const dpr = bucket(window.devicePixelRatio, [1, 1.25, 1.5, 2, 3, 4])
  const cd = bucket(window.screen.colorDepth, [16, 24, 30, 32])

  const prefersDark = mq('(prefers-color-scheme: dark)') === '1' ? 'dark' : 'light'
  const reducedMotion = mq('(prefers-reduced-motion: reduce)') === '1' ? 'reduce' : 'no-reduce'
  const pointerFine = mq('(pointer: fine)')
  const hover = mq('(hover: hover)')

  const languages = Array.isArray(navigator.languages)
    ? navigator.languages.join(',')
    : language

  const vendor = (navigator as any).vendor ?? 'na'
  const platform = (navigator as any).platform ?? 'na'
  const tzOffset = String(new Date().getTimezoneOffset())

  const net = (navigator as any).connection
  const effectiveType = net?.effectiveType ?? 'na'

  const intlOpts = Intl.DateTimeFormat().resolvedOptions()
  const cal = intlOpts.calendar ?? 'na'
  const nums = intlOpts.numberingSystem ?? 'na'
  const hcyc = intlOpts.hourCycle ?? 'na'

  let ori = 'na'
  try {
    if (typeof screen !== 'undefined' && screen.orientation?.type) {
      ori = String(screen.orientation.type)
    }
  } catch {
    ori = 'na'
  }

  const aw = bucket(screen.availWidth, [800, 1024, 1280, 1366, 1440, 1600, 1920, 2560, 3840, 5120])
  const ah = bucket(screen.availHeight, [600, 720, 768, 800, 900, 1024, 1080, 1200, 1440, 1600, 2160])
  const pd = bucket(screen.pixelDepth, [16, 24, 30, 32])

  const conn = net as { downlink?: number; rtt?: number; saveData?: boolean; effectiveType?: string } | undefined
  const sdl = conn?.saveData === true ? '1' : '0'
  const dlnk = bucket(typeof conn?.downlink === 'number' ? conn.downlink : -1, [0, 0.5, 1, 2, 5, 10, 25, 50, 100])
  const rtt = bucket(typeof conn?.rtt === 'number' ? conn.rtt : -1, [0, 25, 50, 100, 150, 200, 300, 500, 800])

  const navPdf = (navigator as Navigator & { pdfViewerEnabled?: boolean }).pdfViewerEnabled
  const pdfv = typeof navPdf === 'boolean' ? (navPdf ? '1' : '0') : 'na'
  const ck = navigator.cookieEnabled ? '1' : '0'

  let vps = 'na'
  if (typeof window !== 'undefined' && window.visualViewport && typeof window.visualViewport.scale === 'number') {
    vps = bucket(window.visualViewport.scale, [1, 1.05, 1.1, 1.25, 1.5, 2, 2.5, 3, 4])
  }

  const capabilitiesBucket = [
    `hc:${hc}`,
    `dm:${dm}`,
    `tp:${tp}`,
    `dpr:${dpr}`,
    `cd:${cd}`,
    `cs:${prefersDark}`,
    `rm:${reducedMotion}`,
    `pf:${pointerFine}`,
    `hv:${hover}`,
    `lang:${languages}`,
    `tz:${timezone}`,
    `tzo:${tzOffset}`,
    `v:${vendor}`,
    `p:${platform}`,
    `net:${effectiveType}`,
    `cal:${cal}`,
    `nums:${nums}`,
    `hcyc:${hcyc}`,
    `ori:${ori}`,
    `aw:${aw}`,
    `ah:${ah}`,
    `pd:${pd}`,
    `sdl:${sdl}`,
    `dlnk:${dlnk}`,
    `rtt:${rtt}`,
    `pdfv:${pdfv}`,
    `ck:${ck}`,
    `vps:${vps}`,
  ].join('|')

  return {
    platform: 'web',
    browserName,
    browserMajorVersion,
    engine,
    osFamily,
    osMajorVersion,
    deviceClass,
    locale: language,
    timezone,
    capabilitiesBucket,
  }
}

export async function captureSnapshotEnriched(): Promise<DeviceSnapshot> {
  const base = captureSnapshot()
  const [fp, ua] = await Promise.all([generateFingerprintData(), getUaChSnapshot()])
  const webdriver =
    typeof navigator !== "undefined" && (navigator as Navigator & { webdriver?: boolean }).webdriver
      ? "1"
      : "0"
  return {
    ...base,
    canvasHash: fp.canvasHash,
    webglVendor: fp.webglVendor,
    webglRenderer: fp.webglRenderer,
    ...ua,
    webdriver,
  }
}
