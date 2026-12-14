/**
 * H5「添加到主屏幕」相关能力
 * 仅在 H5 生效；已安装（standalone）、非移动端、微信内置浏览器不提示
 */
const HIDE_KEY = 'zp_add_home_hide_until'
const HIDE_DAYS = 7

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let installEvent: BeforeInstallPromptEvent | null = null
let installed = false

const isIos = () => {
  const ua = navigator.userAgent
  // iPadOS 13+ 的 UA 与 Mac 一致，通过触点数量区分
  return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
}

const isMobile = () => {
  return isIos() || /android|harmonyos|mobile/i.test(navigator.userAgent)
}

const isStandalone = () => {
  const matched = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
  return matched || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

const isInAppBrowser = () => /micromessenger/i.test(navigator.userAgent)

const isHiddenRecently = () => {
  try {
    return Number(localStorage.getItem(HIDE_KEY) || 0) > Date.now()
  } catch (e) {
    return false
  }
}

/**
 * 应用启动时调用：提前捕获浏览器的安装事件（用户可能稍后才进入「我的」页）
 */
export const initAddToHome = () => {
  // #ifdef H5
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault()
    installEvent = event as BeforeInstallPromptEvent
  })
  window.addEventListener('appinstalled', () => {
    installed = true
  })
  // #endif
}

/**
 * 当前环境是否需要展示「添加到主屏幕」提示
 */
export const canShowAddToHome = () => {
  // #ifdef H5
  return isMobile() && !isStandalone() && !isInAppBrowser() && !installed && !isHiddenRecently()
  // #endif
  // #ifndef H5
  return false
  // #endif
}

/**
 * 是否为 iOS 设备（iOS 不支持安装事件，需要引导用户手动添加）
 */
export const isIosDevice = () => {
  // #ifdef H5
  return isIos()
  // #endif
  // #ifndef H5
  return false
  // #endif
}

/**
 * 隐藏提示，默认 7 天内不再展示
 */
export const hideAddToHome = (days = HIDE_DAYS) => {
  // #ifdef H5
  try {
    localStorage.setItem(HIDE_KEY, String(Date.now() + days * 24 * 60 * 60 * 1000))
  } catch (e) {
    // 隐私模式下 storage 不可写，忽略
  }
  // #endif
}

/**
 * 触发安装：浏览器支持安装事件时直接唤起原生弹窗，否则返回 unavailable 由调用方引导
 */
export const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
  // #ifdef H5
  if (!installEvent) return 'unavailable'
  const event = installEvent
  installEvent = null
  event.prompt()
  const choice = await event.userChoice
  return choice?.outcome === 'accepted' ? 'accepted' : 'dismissed'
  // #endif
  // #ifndef H5
  return 'unavailable'
  // #endif
}
