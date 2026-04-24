import { sha256Base64url } from './device-trust-crypto'

type FingerprintData = {
  environmentId: string
  canvasHash: string
  webglVendor: string
  webglRenderer: string
}

function safeValue(v: unknown) {
  if (v === null || v === undefined) return 'na'
  const s = String(v).trim()
  return s.length ? s : 'na'
}

async function canvasFingerprint() {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 280
    canvas.height = 60
    const ctx = canvas.getContext('2d')
    if (!ctx) return 'na'

    ctx.textBaseline = 'top'
    ctx.font = "15px 'Arial'"
    ctx.fillStyle = '#f60'
    ctx.fillRect(100, 1, 62, 20)
    ctx.fillStyle = '#069'
    ctx.fillText('device-trust-web', 2, 15)
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)'
    ctx.fillText('device-trust-web', 4, 17)

    const data = canvas.toDataURL()
    return (await sha256Base64url(data)).slice(0, 24)
  } catch {
    return 'na'
  }
}

function webglFingerprint() {
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')

    if (!gl) return { vendor: 'na', renderer: 'na' }

    const glAny = gl as WebGLRenderingContext & {
      getParameter: (param: number) => unknown
    }

    const ext = glAny.getExtension('WEBGL_debug_renderer_info') as
      | { UNMASKED_VENDOR_WEBGL: number; UNMASKED_RENDERER_WEBGL: number }
      | null

    if (!ext) {
      return {
        vendor: safeValue(glAny.getParameter(37445)),
        renderer: safeValue(glAny.getParameter(37446)),
      }
    }

    return {
      vendor: safeValue(glAny.getParameter(ext.UNMASKED_VENDOR_WEBGL)),
      renderer: safeValue(glAny.getParameter(ext.UNMASKED_RENDERER_WEBGL)),
    }
  } catch {
    return { vendor: 'na', renderer: 'na' }
  }
}

export async function generateFingerprintData(): Promise<FingerprintData> {
  const ua = navigator.userAgent
  const screenBits = `${window.screen.width}x${window.screen.height}`
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const cores = String(navigator.hardwareConcurrency ?? 'na')
  const canvasHash = await canvasFingerprint()
  const webgl = webglFingerprint()

  const raw = [
    `ua=${safeValue(ua)}`,
    `screen=${safeValue(screenBits)}`,
    `tz=${safeValue(timezone)}`,
    `cpu=${safeValue(cores)}`,
    `canvas=${canvasHash}`,
    `wgv=${safeValue(webgl.vendor)}`,
    `wgr=${safeValue(webgl.renderer)}`,
  ].join('|')

  const environmentId = `browser_hash_${(await sha256Base64url(raw)).slice(0, 32)}`
  return {
    environmentId,
    canvasHash,
    webglVendor: webgl.vendor,
    webglRenderer: webgl.renderer,
  }
}
