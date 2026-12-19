/**
 * 运行时主题服务
 *
 * 主题按「基础颜色体系」分类定义：
 *   Primary / Secondary / Accent / Background / Surface /
 *   Text Primary / Text Secondary / Text Disabled / Border / Gradient
 *
 * SCSS 中每个颜色 token 都是 `var(--color-xxx, 兜底值)`，运行时由本服务
 * 写入 CSS 变量到根节点（H5 写 documentElement，App 靠页面根节点
 * :style="themeVarsRef" 继承），所有页面立即同步换肤；配置持久化到本地。
 */
import { ref } from 'vue'

/** 主题颜色配置（与「基础颜色体系」分类一一对应，另加渐变色） */
export interface ThemeConfig {
  /** 品牌主色：核心品牌色、主要按钮 */
  primary: string
  /** 品牌辅助色：辅助品牌表达、次级操作 */
  secondary: string
  /** 强调色：特殊功能、重点信息 */
  accent: string
  /** 页面背景色：整体页面背景 */
  background: string
  /** 卡片背景色：卡片、弹窗、模块背景 */
  surface: string
  /** 主要文字色：标题、正文 */
  textPrimary: string
  /** 次要文字色：描述、辅助信息 */
  textSecondary: string
  /** 禁用文字色：不可操作的文字 */
  textDisabled: string
  /** 分割线颜色：边框、分割线 */
  border: string
  /** 渐变色起点 */
  gradientStart: string
  /** 渐变色终点 */
  gradientEnd: string
}

const NEUTRALS = {
  background: '#f5f6f8',
  surface: '#ffffff',
  textPrimary: '#1f2329',
  textSecondary: '#6b7280',
  textDisabled: '#c0c4cc',
  border: '#e8edf3',
}

/** 默认主题（须与 var/index.scss 中的兜底值一致） */
export const DEFAULT_THEME: ThemeConfig = {
  primary: '#2f8ef2',
  secondary: '#5b7cf5',
  accent: '#ff9f43',
  ...NEUTRALS,
  gradientStart: '#4aa3ff',
  gradientEnd: '#2f7ae5',
}

/** 预设主题方案工厂 */
const makePreset = (
  name: string,
  primary: string,
  secondary: string,
  accent: string,
  gradientStart: string,
  gradientEnd: string,
): { name: string; colors: ThemeConfig } => ({
  name,
  colors: {
    primary,
    secondary,
    accent,
    ...NEUTRALS,
    gradientStart,
    gradientEnd,
  },
})

/** 预设主题方案 */
export const THEME_PRESETS: { name: string; colors: ThemeConfig }[] = [
  makePreset('晴空蓝', '#2f8ef2', '#5b7cf5', '#ff9f43', '#4aa3ff', '#2f7ae5'),
  makePreset('活力橙', '#ff7a45', '#ffa940', '#2f8ef2', '#ff9a3d', '#ff6a2b'),
  makePreset('珊瑚红', '#ff5c58', '#ff8a80', '#ffb020', '#ff8a5c', '#f4473f'),
  makePreset('青竹绿', '#1fae7a', '#3fc79a', '#ff9f43', '#37c98f', '#149a6a'),
  makePreset('丁香紫', '#7c5cff', '#9a7cff', '#ff8fab', '#9a7cff', '#6a49f2'),
  makePreset('石墨灰', '#4a5464', '#6b7688', '#ff9f43', '#6b7688', '#3f4856'),
  makePreset('薄荷青', '#13b5b1', '#4fd1c5', '#ffb020', '#3fd6c8', '#0e9a96'),
  makePreset('樱花粉', '#f06292', '#f48fb1', '#7c5cff', '#ff8fb3', '#e84a7f'),
  makePreset('琥珀黄', '#d97706', '#f59e0b', '#3b82f6', '#fbbf24', '#b45309'),
  makePreset('深海蓝', '#1e5eff', '#4b7bff', '#ffb020', '#4b8bff', '#1a4de0'),
  makePreset('葡萄紫', '#9333ea', '#c084fc', '#f472b6', '#c084fc', '#7e22ce'),
  makePreset('森林绿', '#0fa968', '#38c98a', '#f5a623', '#34d399', '#059669'),
  makePreset('大地棕', '#92400e', '#b45309', '#0ea5e9', '#b45309', '#78350f'),
  makePreset('天空青', '#0284c7', '#38bdf8', '#f59e0b', '#38bdf8', '#0369a1'),
  makePreset('玫瑰红', '#e11d48', '#fb7185', '#f59e0b', '#fb7185', '#be123c'),
]

/** 渐变预设（仅可选择，不支持自定义） */
export interface GradientPreset {
  name: string
  start: string
  end: string
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  { name: '晴空', start: '#4aa3ff', end: '#2f7ae5' },
  { name: '深海', start: '#1e3c72', end: '#2a5298' },
  { name: '青色', start: '#00b4db', end: '#0083b0' },
  { name: '翡翠', start: '#0ba360', end: '#3cba92' },
  { name: '薄荷', start: '#43e97b', end: '#38f9d7' },
  { name: '森林', start: '#56ab2f', end: '#a8e063' },
  { name: '琥珀', start: '#f7971e', end: '#ffd200' },
  { name: '落日', start: '#ff7e5f', end: '#feb47b' },
  { name: '玫瑰', start: '#f857a6', end: '#ff5858' },
  { name: '莓果', start: '#c471f5', end: '#fa71cd' },
  { name: '紫罗兰', start: '#7f00ff', end: '#e100ff' },
  { name: '暮光', start: '#667eea', end: '#764ba2' },
  { name: '星河', start: '#4e54c8', end: '#8f94fb' },
  { name: '石墨', start: '#485563', end: '#29323c' },
  { name: '樱桃', start: '#eb3349', end: '#f45c43' },
]

const STORAGE_KEY = 'wp_theme_config'

/* ==================== 颜色计算工具 ==================== */

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)))

const normalizeHex = (value: any, fallback: string): string => {
  const raw = String(value ?? '').trim()
  const hex = raw.startsWith('#') ? raw.slice(1) : raw
  return /^[0-9a-fA-F]{6}$/.test(hex) ? `#${hex.toLowerCase()}` : fallback
}

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

const rgbToHex = (r: number, g: number, b: number): string =>
  '#' + [clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')

/** 复刻 Sass darken()：HSL 明度降低指定百分比 */
const darken = (hex: string, percent: number): string => {
  let [r, g, b] = hexToRgb(hex).map((v) => v / 255) as [number, number, number]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  let h = 0
  const l = (max + min) / 2
  let s = 0
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1))
    switch (max) {
      case r: h = ((g - b) / delta) % 6; break
      case g: h = (b - r) / delta + 2; break
      default: h = (r - g) / delta + 4
    }
    h *= 60
    if (h < 0) h += 360
  }
  const newL = Math.max(0, l - percent / 100)
  const c = (1 - Math.abs(2 * newL - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = newL - c / 2
  let rr = 0, gg = 0, bb = 0
  if (h < 60) [rr, gg, bb] = [c, x, 0]
  else if (h < 120) [rr, gg, bb] = [x, c, 0]
  else if (h < 180) [rr, gg, bb] = [0, c, x]
  else if (h < 240) [rr, gg, bb] = [0, x, c]
  else if (h < 300) [rr, gg, bb] = [x, 0, c]
  else [rr, gg, bb] = [c, 0, x]
  return rgbToHex((rr + m) * 255, (gg + m) * 255, (bb + m) * 255)
}

/** 两色混合：weight 为第二色（base）的占比百分比 */
const mix = (hex: string, base: string, weight: number): string => {
  const [r1, g1, b1] = hexToRgb(hex)
  const [r2, g2, b2] = hexToRgb(base)
  const w = weight / 100
  return rgbToHex(
    r1 * (1 - w) + r2 * w,
    g1 * (1 - w) + g2 * w,
    b1 * (1 - w) + b2 * w,
  )
}

/** 把任意（含旧版本）配置归一化为完整 ThemeConfig */
const normalizeConfig = (raw: any, base: ThemeConfig = DEFAULT_THEME): ThemeConfig => {
  const source = raw && typeof raw === 'object' ? raw : {}
  const primary = normalizeHex(source.primary, base.primary)
  return {
    primary,
    secondary: normalizeHex(source.secondary, base.secondary),
    accent: normalizeHex(source.accent, base.accent),
    background: normalizeHex(source.background, base.background),
    surface: normalizeHex(source.surface, base.surface),
    textPrimary: normalizeHex(source.textPrimary, base.textPrimary),
    textSecondary: normalizeHex(source.textSecondary, base.textSecondary),
    textDisabled: normalizeHex(source.textDisabled, base.textDisabled),
    border: normalizeHex(source.border, base.border),
    // 兼容旧配置字段 gradientFrom（旧版只有渐变起点）
    gradientStart: normalizeHex(source.gradientStart ?? source.gradientFrom, base.gradientStart),
    gradientEnd: normalizeHex(source.gradientEnd ?? source.primary, base.gradientEnd),
  }
}

/** 计算全部 CSS 变量（与 var/index.scss 的变量名一一对应） */
const computeCssVars = (config: ThemeConfig): Record<string, string> => {
  const c = normalizeConfig(config)
  const [r, g, b] = hexToRgb(c.primary)
  const [sr, sg, sb] = hexToRgb(c.secondary)
  const [ar, ag, ab] = hexToRgb(c.accent)
  const [br, bg, bb] = hexToRgb(c.background)
  const [ur, ug, ub] = hexToRgb(c.surface)
  const [dr, dg, db] = hexToRgb(c.border)
  return {
    // 基础颜色体系
    '--color-primary': c.primary,
    '--color-primary-rgb': `${r}, ${g}, ${b}`,
    '--color-secondary': c.secondary,
    '--color-secondary-rgb': `${sr}, ${sg}, ${sb}`,
    '--color-accent': c.accent,
    '--color-accent-rgb': `${ar}, ${ag}, ${ab}`,
    '--color-bg': c.background,
    '--color-bg-rgb': `${br}, ${bg}, ${bb}`,
    '--color-surface': c.surface,
    '--color-surface-rgb': `${ur}, ${ug}, ${ub}`,
    '--color-text-primary': c.textPrimary,
    '--color-text-secondary': c.textSecondary,
    '--color-text-disabled': c.textDisabled,
    '--color-border': c.border,
    '--color-border-rgb': `${dr}, ${dg}, ${db}`,
    '--color-gradient-start': c.gradientStart,
    '--color-gradient-end': c.gradientEnd,
    // 由基础分类派生：用于卡片内浅底 / 输入框底 / 次级与强调浅底
    '--color-surface-soft': mix(c.surface, c.background, 65),
    '--color-bg-muted': mix(c.background, c.border, 55),
    '--color-secondary-soft': mix(c.secondary, c.surface, 88),
    '--color-accent-soft': mix(c.accent, c.surface, 85),
    // 兼容旧的 --theme-* 变量名 + 派生色
    '--theme-color': c.primary,
    '--theme-color-rgb': `${r}, ${g}, ${b}`,
    '--theme-gradient-from': c.gradientStart,
    '--theme-gradient-to': c.gradientEnd,
    '--theme-gradient': `linear-gradient(135deg, ${c.gradientStart} 0%, ${c.gradientEnd} 100%)`,
    '--accent-orange': c.accent,
    '--theme-text': darken(c.primary, 45),
    '--theme-soft': mix(c.primary, c.surface, 88),
    '--theme-line': mix(c.primary, c.surface, 70),
  }
}

/**
 * 绑定到页面根节点的主题 CSS 变量（响应式）。
 * App-Vue 端逻辑层无 document，靠页面根节点 :style="themeVarsRef" 让
 * CSS 变量在视图层生效；H5 端则同时写入 documentElement。
 */
export const themeVarsRef = ref<Record<string, string>>(computeCssVars(DEFAULT_THEME))

/* ==================== 持久化 & 应用 ==================== */

const readStored = (): ThemeConfig | null => {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    if (!raw || typeof raw !== 'object') return null
    return normalizeConfig(raw)
  } catch (e) {
    return null
  }
}

/** 当前生效的主题配置 */
let currentConfig: ThemeConfig = readStored() || { ...DEFAULT_THEME }

/** 把 CSS 变量写入根节点（H5 / App-Vue 视图层持有 document） */
const writeVarsToRoot = (vars: Record<string, string>) => {
  const doc = (globalThis as any).document
  if (!doc || !doc.documentElement || !doc.documentElement.style) return
  Object.keys(vars).forEach((key) => doc.documentElement.style.setProperty(key, vars[key]))
}

/**
 * 应用主题：把配置写入 CSS 变量并更新 JS 侧常量（实时生效）。
 * 页面在 onShow 时也会调用，保证 App 端每个 webview 都能刷到最新变量。
 */
export const applyTheme = (config?: ThemeConfig): ThemeConfig => {
  if (config) currentConfig = normalizeConfig(config)
  const vars = computeCssVars(currentConfig)

  // 更新对外暴露的常量（ES 模块为实时绑定，import 方可读到最新值）
  themeColor = vars['--color-primary']
  themeGradientFrom = vars['--color-gradient-start']
  themeGradient = vars['--theme-gradient']
  accentColor = vars['--color-accent']
  themeText = vars['--theme-text']
  themeSoft = vars['--theme-soft']
  themeLine = vars['--theme-line']

  // 更新响应式变量对象，供页面根节点 :style 绑定（App 端 / 实时生效）
  themeVarsRef.value = vars
  writeVarsToRoot(vars)
  return currentConfig
}

/** 获取主题 CSS 变量对象，可绑定到页面根节点 :style 作为兜底 */
export const themeVars = (): Record<string, string> => computeCssVars(currentConfig)

/** 读取当前配置（副本） */
export const getThemeConfig = (): ThemeConfig => ({ ...currentConfig })

/** 保存配置并立即应用 */
export const setThemeConfig = (config: ThemeConfig): ThemeConfig => {
  const next = normalizeConfig(config, currentConfig)
  try {
    uni.setStorageSync(STORAGE_KEY, next)
  } catch (e) {
    console.warn('save theme config failed', e)
  }
  return applyTheme(next)
}

/** 恢复默认主题 */
export const resetTheme = (): ThemeConfig => setThemeConfig({ ...DEFAULT_THEME })

/* ==================== 自动切换主题 ==================== */

const AUTO_DAYS_KEY = 'wp_theme_auto_days'
const AUTO_LAST_KEY = 'wp_theme_auto_last'
const DAY_MS = 24 * 60 * 60 * 1000

/** 自动切换间隔选项：0 = 不切换 */
export const AUTO_SWITCH_DAYS_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7]

/** 读取自动切换间隔（天），0 表示不切换 */
export const getAutoSwitchDays = (): number => {
  try {
    const days = Number(uni.getStorageSync(AUTO_DAYS_KEY))
    return AUTO_SWITCH_DAYS_OPTIONS.includes(days) ? days : 0
  } catch (e) {
    return 0
  }
}

/** 设置自动切换间隔（天），从当前时刻重新计时；0 表示关闭 */
export const setAutoSwitchDays = (days: number): number => {
  const value = Number(days)
  const next = AUTO_SWITCH_DAYS_OPTIONS.includes(value) ? value : 0
  try {
    uni.setStorageSync(AUTO_DAYS_KEY, next)
    uni.setStorageSync(AUTO_LAST_KEY, Date.now())
  } catch (e) {
    console.warn('save auto theme days failed', e)
  }
  return next
}

const isSameConfig = (a: ThemeConfig, b: ThemeConfig): boolean => {
  const keys: Array<keyof ThemeConfig> = [
    'primary',
    'secondary',
    'accent',
    'background',
    'surface',
    'textPrimary',
    'textSecondary',
    'textDisabled',
    'border',
    'gradientStart',
    'gradientEnd',
  ]
  return keys.every((key) => a[key].toLowerCase() === b[key].toLowerCase())
}

/**
 * 检查是否到达自动切换时间：到点则切换到下一个预设主题并持久化。
 * 返回是否发生了切换。
 */
export const checkAutoThemeSwitch = (): boolean => {
  const days = getAutoSwitchDays()
  if (days <= 0) return false
  const now = Date.now()
  let last = 0
  try {
    last = Number(uni.getStorageSync(AUTO_LAST_KEY)) || 0
  } catch (e) {
    last = 0
  }
  // 首次开启（没有上次切换时间）时从当前时刻开始计时
  if (!last) {
    try {
      uni.setStorageSync(AUTO_LAST_KEY, now)
    } catch (e) {
      console.warn('save auto theme time failed', e)
    }
    return false
  }
  if (now - last < days * DAY_MS) return false

  const curIndex = THEME_PRESETS.findIndex((preset) => isSameConfig(preset.colors, currentConfig))
  const nextPreset = THEME_PRESETS[(curIndex + 1) % THEME_PRESETS.length]
  setThemeConfig(nextPreset.colors)
  try {
    uni.setStorageSync(AUTO_LAST_KEY, now)
  } catch (e) {
    console.warn('save auto theme time failed', e)
  }
  return true
}

/** 启动时调用：检查自动切换并读取本地配置应用 */
export const initTheme = (): ThemeConfig => {
  checkAutoThemeSwitch()
  return applyTheme()
}

/* ==================== 向后兼容的常量导出 ====================
 * 使用 `let` 导出，applyTheme 时会更新；import 方为实时绑定，
 * 在函数调用 / 渲染时读取到的是当前主题色。 */
export let themeColor = DEFAULT_THEME.primary
export let themeGradientFrom = DEFAULT_THEME.gradientStart
export let themeGradient = `linear-gradient(135deg, ${DEFAULT_THEME.gradientStart} 0%, ${DEFAULT_THEME.gradientEnd} 100%)`
export let accentColor = DEFAULT_THEME.accent
export let themeText = darken(DEFAULT_THEME.primary, 45)
export let themeSoft = mix(DEFAULT_THEME.primary, DEFAULT_THEME.surface, 88)
export let themeLine = mix(DEFAULT_THEME.primary, DEFAULT_THEME.surface, 70)

// 模块加载即应用一次（写入 CSS 变量兜底值）
applyTheme()
