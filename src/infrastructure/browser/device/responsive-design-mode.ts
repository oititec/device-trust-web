export function isLikelyForcedMobileViewportContext(): boolean {
  try {
    const ua = navigator.userAgent || ''
    const platform = navigator.platform || ''

    const looksMobileUa =
      /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
    if (!looksMobileUa) return false

    if (/iPad/i.test(ua)) return false

    const looksDesktopPlatform =
      /^Win32$/i.test(platform) ||
      /^Win64$/i.test(platform) ||
      /^MacIntel$/i.test(platform) ||
      /^Linux x86_64$/i.test(platform) ||
      /^Linux i686$/i.test(platform)

    return looksDesktopPlatform
  } catch {
    return false
  }
}
