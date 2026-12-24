/**
 * 天气数据：中国天气网（中央气象台）
 * 城市：广州 · 白云（101280110）
 *
 * 说明：
 * - 实况来自 sk_2d，逐日/趋势来自 calendar_new（当月及后续月份文件拼接）
 * - 接口为网页同源数据，非官方开放 API，请求需携带 Referer
 * - 约 15 天内为逐日预报，16–40 天为客观趋势预报（无天气现象，仅温度与降水概率）
 */

const CITY_CODE = '101280110'
// #ifdef H5
/** H5 走 dev server 代理，浏览器无法自定义 Referer，直连会被 403 */
const BASE_URL = '/weather-api'
// #endif
// #ifndef H5
const BASE_URL = 'http://d1.weather.com.cn'
// #endif
const REFERER = 'http://www.weather.com.cn/'
const CACHE_KEY = 'wp_weather_cache_v5'
/** 缓存有效期 30 分钟 */
const CACHE_TTL = 30 * 60 * 1000
/** 最多展示 40 天 */
const MAX_DAYS = 40

export interface WeatherNow {
  temp: string
  weather: string
  wind: string
  humidity: string
  aqi: string
  date: string
  time: string
  /** Meteocons 图标地址 */
  iconUrl: string
}

export interface WeatherDay {
  /** YYYYMMDD */
  date: string
  /** 星期（一/二/…） */
  week: string
  /** 天气现象，16 天后为空 */
  weather: string
  wind: string
  max: number | null
  min: number | null
  /** 降水概率，如 20% */
  rainProb: string
  /** 白天降水量 mm */
  rainDay: string
  /** 夜间降水量 mm */
  rainNight: string
  /** 是否为逐日详细预报（15 天内） */
  detailed: boolean
}

export interface WeatherHour {
  /** HH:00 */
  time: string
  temp: string
  weather: string
  wind: string
  /** 天气图标 class */
  icon: string
  /** Meteocons 图标地址 */
  iconUrl: string
  /** 该小时降水量 mm */
  rain: string
}

export interface WeatherData {
  now: WeatherNow | null
  hours: WeatherHour[]
  days: WeatherDay[]
  updatedAt: number
  /** 数据来源 */
  source?: 'caiyun' | 'weathercn'
}

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)

/** 彩云天气：分钟级降水（未来 2 小时，每 5 分钟一个点） */
export interface RainNowcastPoint {
  /** HH:mm */
  time: string
  /** 该 5 分钟降水量 mm */
  mm: number
}

export interface RainNowcast {
  /** 彩云给出的文字描述，如「23分钟后小雨」 */
  description: string
  points: RainNowcastPoint[]
}

const CAIYUN_TOKEN = ((import.meta as any).env?.VITE_CAIYUN_TOKEN as string) || ''
const CAIYUN_TOKEN_KEY = 'caiyun_token'
const CAIYUN_CACHE_KEY = 'wp_caiyun_minutely'
const CAIYUN_CACHE_TTL = 30 * 60 * 1000
/** 彩云限流/额度用尽后的冷却标记，冷却期内直接走中国天气网 */
const CAIYUN_COOLDOWN_KEY = 'wp_caiyun_cooldown'
const CAIYUN_COOLDOWN_TTL = 30 * 60 * 1000

/** 天气数据源 */
export type WeatherSource = 'caiyun' | 'weathercn'
const SOURCE_KEY = 'wp_weather_source'

/** 用户当前选择的天气数据源，默认彩云 */
export const getWeatherSource = (): WeatherSource => {
  const value = uni.getStorageSync(SOURCE_KEY)
  return value === 'weathercn' ? 'weathercn' : 'caiyun'
}

export const saveWeatherSource = (source: WeatherSource) => {
  uni.setStorageSync(SOURCE_KEY, source)
}

/** 最近一次彩云失败原因，便于界面提示排查 */
const CAIYUN_ERROR_KEY = 'wp_caiyun_last_error'

export const getCaiyunLastError = (): string => {
  try {
    return String(uni.getStorageSync(CAIYUN_ERROR_KEY) || '')
  } catch (e) {
    return ''
  }
}
/** 广州白云区 */
const CAIYUN_LOCATION = '113.27,23.16'
// #ifdef H5
/** H5 走 dev server 代理，浏览器直连彩云会被 CORS 拦截 */
const CAIYUN_BASE = '/caiyun-api'
// #endif
// #ifndef H5
const CAIYUN_BASE = 'https://api.caiyunapp.com'
// #endif

/** 彩云 token：设置页保存的优先，其次环境变量 */
export const getCaiyunToken = () => {
  const stored = uni.getStorageSync(CAIYUN_TOKEN_KEY)
  return String(stored || '') || CAIYUN_TOKEN
}

/** 保存彩云 token，并清掉旧的分钟级缓存 */
export const saveCaiyunToken = (token: string) => {
  uni.setStorageSync(CAIYUN_TOKEN_KEY, String(token || '').trim())
  uni.removeStorageSync(CAIYUN_CACHE_KEY)
  // 换了 token 立即解除限流冷却
  uni.removeStorageSync(CAIYUN_COOLDOWN_KEY)
}

const inCaiyunCooldown = () => {
  const until = Number(uni.getStorageSync(CAIYUN_COOLDOWN_KEY) || 0)
  return Number.isFinite(until) && until > Date.now()
}

/** 限流或额度用尽时进入冷却，避免每次刷新都白跑一次请求 */
const markCaiyunCooldown = () => {
  uni.setStorageSync(CAIYUN_COOLDOWN_KEY, Date.now() + CAIYUN_COOLDOWN_TTL)
}

/** 用户手动重试彩云时解除冷却，保证真的发一次请求 */
export const resetCaiyunCooldown = () => {
  uni.removeStorageSync(CAIYUN_COOLDOWN_KEY)
}

/** 读取缓存中的分钟级降雨（彩云默认数据源时，随 weather.json 一起写入） */
export const getCachedRainNowcast = (): RainNowcast | null => {
  try {
    const cached = uni.getStorageSync(CAIYUN_CACHE_KEY)
    if (!cached || !cached.time || !cached.data) return null
    return cached.data as RainNowcast
  } catch (e) {
    return null
  }
}

export const getRainNowcast = (force = false): Promise<RainNowcast | null> => {
  const token = getCaiyunToken()
  if (!token) return Promise.resolve(null)
  // 限流冷却期内不再请求，避免持续报错
  if (inCaiyunCooldown()) return Promise.resolve(null)
  const cached = uni.getStorageSync(CAIYUN_CACHE_KEY)
  if (!force && cached && cached.time && Date.now() - cached.time < CAIYUN_CACHE_TTL) {
    return Promise.resolve(cached.data as RainNowcast)
  }
  return new Promise((resolve) => {
    uni.request({
      url: `${CAIYUN_BASE}/v2.6/${token}/${CAIYUN_LOCATION}/weather.json?lang=zh_CN&alert=true`,
      method: 'GET',
      timeout: 8000,
      success: (res) => {
        try {
          const body = res.data as any
          if (body?.status === 'failed') markCaiyunCooldown()
          const minutely = body?.result?.minutely
          if (!minutely || minutely.status !== 'ok') {
            resolve(null)
            return
          }
          const list: number[] = Array.isArray(minutely.precipitation_2h) ? minutely.precipitation_2h : []
          const base = Date.now()
          const points = list.map((mm, index) => {
            const date = new Date(base + index * 5 * 60 * 1000)
            return { time: `${pad(date.getHours())}:${pad(date.getMinutes())}`, mm: Number(mm) || 0 }
          })
          const data: RainNowcast = {
            description: String(minutely.description || ''),
            points,
          }
          uni.setStorageSync(CAIYUN_CACHE_KEY, { time: Date.now(), data })
          resolve(data)
        } catch (e) {
          resolve(null)
        }
      },
      fail: () => resolve(null),
    })
  })
}

/** 天气现象代码 */
const WEATHER_CODES: Record<string, string> = {
  '00': '晴',
  '01': '多云',
  '02': '阴',
  '03': '阵雨',
  '04': '雷阵雨',
  '05': '雷阵雨伴冰雹',
  '06': '雨夹雪',
  '07': '小雨',
  '08': '中雨',
  '09': '大雨',
  '10': '暴雨',
  '11': '大暴雨',
  '12': '特大暴雨',
  '13': '阵雪',
  '14': '小雪',
  '15': '中雪',
  '16': '大雪',
  '17': '暴雪',
  '18': '雾',
  '19': '冻雨',
  '20': '沙尘暴',
  '21': '小到中雨',
  '22': '中到大雨',
  '23': '大到暴雨',
  '24': '暴雨到大暴雨',
  '25': '大暴雨到特大暴雨',
  '26': '小到中雪',
  '27': '中到大雪',
  '28': '大到暴雪',
  '29': '浮尘',
  '30': '扬沙',
  '31': '强沙尘暴',
  '53': '霾',
}

/** Meteocons 动画图标 CDN（试用，失败时页面回退 iconfont） */
const METEOCONS_BASE = 'https://cdn.jsdelivr.net/npm/@meteocons/svg@3.0.0-next.10/fill'

/** 天气代码 → Meteocons 图标地址 */
export const weatherIconUrl = (code: string, night: boolean): string => {
  let name = night ? 'partly-cloudy-night' : 'cloudy'
  switch (code) {
    case '00':
      name = night ? 'clear-night' : 'clear-day'
      break
    case '01':
      name = night ? 'partly-cloudy-night' : 'partly-cloudy-day'
      break
    case '02':
      name = 'cloudy'
      break
    case '03':
      name = 'partly-cloudy-day-rain'
      break
    case '04':
    case '05':
      name = 'thunderstorms'
      break
    case '06':
      name = 'sleet'
      break
    case '07':
    case '21':
      name = 'drizzle'
      break
    case '08':
    case '22':
      name = 'rain'
      break
    case '09':
    case '23':
      name = 'extreme-rain'
      break
    case '10':
    case '11':
    case '12':
    case '24':
    case '25':
      name = 'extreme-rain'
      break
    case '13':
    case '14':
    case '15':
    case '16':
    case '26':
      name = 'snow'
      break
    case '17':
    case '27':
    case '28':
      name = 'extreme-snow'
      break
    case '18':
      name = 'fog'
      break
    case '19':
      name = 'sleet'
      break
    case '20':
    case '29':
    case '30':
    case '31':
      name = 'dust'
      break
    case '53':
      name = 'haze'
      break
    default:
      name = night ? 'partly-cloudy-night' : 'cloudy'
  }
  return `${METEOCONS_BASE}/${name}.svg`
}

/** 天气文字 → Meteocons 图标地址（逐日数据只有文字） */
export const weatherIconUrlByText = (text: string, night = false): string => {
  const t = String(text || '')
  let name = night ? 'partly-cloudy-night' : 'partly-cloudy-day'
  if (t.includes('雷')) name = 'thunderstorms'
  else if (t.includes('暴') || t.includes('大雨')) name = 'extreme-rain'
  else if (t.includes('中雨')) name = 'rain'
  else if (t.includes('雨')) name = 'drizzle'
  else if (t.includes('雪')) name = 'snow'
  else if (t.includes('雾')) name = 'fog'
  else if (t.includes('霾')) name = 'haze'
  else if (t.includes('沙') || t.includes('尘')) name = 'dust'
  else if (t.includes('阴')) name = 'cloudy'
  else if (t.includes('云')) name = night ? 'partly-cloudy-night' : 'partly-cloudy-day'
  else if (t.includes('晴')) name = night ? 'clear-night' : 'clear-day'
  return `${METEOCONS_BASE}/${name}.svg`
}

/** 天气代码 → 图标 */
const WEATHER_ICONS: Record<string, string> = {
  '00': 'icon-qingtian',
  '01': 'icon-_duoyun',
  '02': 'icon-yintian',
  '03': 'icon-xiaoyu',
  '04': 'icon-leizhenyu',
  '05': 'icon-leizhenyu',
  '06': 'icon-xiaoyu',
  '07': 'icon-xiaoyu',
  '08': 'icon-zhongyu',
  '09': 'icon-dayu',
  '10': 'icon-dabaoyuzhuantedabaoyu',
  '11': 'icon-dabaoyuzhuantedabaoyu',
  '12': 'icon-dabaoyuzhuantedabaoyu',
  '13': 'icon-yintian',
  '14': 'icon-yintian',
  '15': 'icon-yintian',
  '16': 'icon-yintian',
  '17': 'icon-yintian',
  '18': 'icon-yintian',
  '19': 'icon-zhongyu',
  '20': 'icon-yintian',
  '21': 'icon-xiaoyu',
  '22': 'icon-zhongyu',
  '23': 'icon-dayu',
  '24': 'icon-dabaoyuzhuantedabaoyu',
  '25': 'icon-dabaoyuzhuantedabaoyu',
  '26': 'icon-yintian',
  '27': 'icon-yintian',
  '28': 'icon-yintian',
  '29': 'icon-yintian',
  '30': 'icon-yintian',
  '31': 'icon-yintian',
  '53': 'icon-yintian',
}

/** 风向代码 */
const WIND_DIRS: Record<string, string> = {
  '0': '无持续风向',
  '1': '东北风',
  '2': '东风',
  '3': '东南风',
  '4': '南风',
  '5': '西南风',
  '6': '西风',
  '7': '西北风',
  '8': '北风',
}

const requestText = (url: string) =>
  new Promise<string>((resolve, reject) => {
    uni.request({
      url,
      method: 'GET',
      header: {
        Referer: REFERER,
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
      timeout: 12000,
      dataType: 'text',
      success: (res: any) => {
        if (res.statusCode !== 200) {
          reject(new Error(`天气接口返回 ${res.statusCode}`))
          return
        }
        if (typeof res.data === 'string') {
          resolve(res.data)
        } else {
          resolve(JSON.stringify(res.data))
        }
      },
      fail: (err: any) => reject(new Error(String(err?.errMsg || err || '网络请求失败'))),
    })
  })

/** 解析 `var xxx = ...;` 形式的响应 */
const extractJson = (text: string) => {
  const start = text.indexOf('=')
  const raw = (start >= 0 ? text.slice(start + 1) : text).trim().replace(/;\s*$/, '')
  return JSON.parse(raw)
}

/** 追加时间戳，避免 CDN / WebView 命中旧缓存导致预报不更新 */
const withBust = (url: string) => `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`

const toNumber = (value: any): number | null => {
  if (value === '' || value === null || value === undefined) return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

/** 覆盖今天起 40 余天所需的月份（YYYYMM） */
const monthKeys = () => {
  const now = new Date()
  const keys: string[] = []
  for (let i = 0; i <= MAX_DAYS + 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const key = `${d.getFullYear()}${pad(d.getMonth() + 1)}`
    if (!keys.includes(key)) keys.push(key)
  }
  return keys
}

const todayKey = () => {
  const now = new Date()
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
}

const parseNow = (text: string): WeatherNow | null => {
  if (!text) return null
  try {
    const sk = extractJson(text)
    const rawCode = String(sk.weathercode || '')
    const code = rawCode.replace(/^[a-z]+/i, '')
    const hour = new Date().getHours()
    const night = /^n/i.test(rawCode) || hour < 6 || hour >= 19
    return {
      temp: String(sk.temp ?? ''),
      weather: String(sk.weather ?? ''),
      wind: `${sk.WD || ''}${sk.WS || ''}`,
      humidity: String(sk.SD ?? ''),
      aqi: String(sk.aqi ?? ''),
      date: String(sk.date ?? ''),
      time: String(sk.time ?? ''),
      iconUrl: code ? weatherIconUrl(code, night) : '',
    }
  } catch (e) {
    return null
  }
}

const parseDays = (lists: any[][]): WeatherDay[] => {
  const today = todayKey()
  const map = new Map<string, WeatherDay>()
  lists.forEach((list) => {
    if (!Array.isArray(list)) return
    list.forEach((raw: any) => {
      const date = String(raw?.date || '')
      if (!/^\d{8}$/.test(date) || date < today) return
      const max = toNumber(raw?.max)
      const min = toNumber(raw?.min)
      // 超出 40 天预报范围的条目为历史均值，温度为空，直接跳过
      if (max === null || min === null) return
      map.set(date, {
        date,
        week: String(raw?.wk || ''),
        weather: String(raw?.w1 || ''),
        wind: String(raw?.wd1 || ''),
        max,
        min,
        rainProb: String(raw?.hgl || ''),
        rainDay: String(raw?.rain1 ?? ''),
        rainNight: String(raw?.rain2 ?? ''),
        detailed: String(raw?.cla || '').startsWith('d15'),
      })
    })
  })
  return Array.from(map.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, MAX_DAYS)
}

const parseHours = (text: string): WeatherHour[] => {
  if (!text) return []
  try {
    const obj = extractJson(text)
    const list = Array.isArray(obj?.jh) ? obj.jh : []
    const hours: WeatherHour[] = []
    // 保留最近半小时内的整点，避免显示已过去的时段
    const threshold = Date.now() - 30 * 60 * 1000
    for (const raw of list) {
      const rawTime = String(raw?.jf || '')
      if (rawTime.length < 12) continue
      const time = new Date(
        Number(rawTime.slice(0, 4)),
        Number(rawTime.slice(4, 6)) - 1,
        Number(rawTime.slice(6, 8)),
        Number(rawTime.slice(8, 10)),
        Number(rawTime.slice(10, 12))
      )
      if (!Number.isFinite(time.getTime()) || time.getTime() < threshold) continue
      const hour = time.getHours()
      const night = hour < 6 || hour >= 19
      hours.push({
        time: `${pad(hour)}:00`,
        temp: String(raw.jb ?? ''),
        weather: WEATHER_CODES[String(raw.ja ?? '')] || '',
        wind: WIND_DIRS[String(raw.jd ?? '')] || '',
        icon: WEATHER_ICONS[String(raw.ja ?? '')] || 'icon-tianqi',
        iconUrl: weatherIconUrl(String(raw.ja ?? ''), night),
        rain: String(raw.jg ?? ''),
      })
      if (hours.length >= 24) break
    }
    return hours
  } catch (e) {
    return []
  }
}

/** 彩云 skycon → 中文天气现象 */
const CAIYUN_SKYCON_TEXT: Record<string, string> = {
  CLEAR_DAY: '晴',
  CLEAR_NIGHT: '晴',
  PARTLY_CLOUDY_DAY: '多云',
  PARTLY_CLOUDY_NIGHT: '多云',
  CLOUDY: '阴',
  LIGHT_HAZE: '霾',
  MODERATE_HAZE: '霾',
  HEAVY_HAZE: '霾',
  LIGHT_RAIN: '小雨',
  MODERATE_RAIN: '中雨',
  HEAVY_RAIN: '大雨',
  STORM_RAIN: '暴雨',
  FOG: '雾',
  LIGHT_SNOW: '小雪',
  MODERATE_SNOW: '中雪',
  HEAVY_SNOW: '大雪',
  STORM_SNOW: '暴雪',
  DUST: '浮尘',
  SAND: '扬沙',
  WIND: '大风',
}

const caiyunText = (skycon: any) => CAIYUN_SKYCON_TEXT[String(skycon || '').toUpperCase()] || ''

/** 角度 → 风向文字 */
const windDirText = (deg: any) => {
  const d = Number(deg)
  if (!Number.isFinite(d)) return ''
  const dirs = ['北风', '东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风']
  return dirs[Math.round((((d % 360) + 360) % 360) / 45) % 8]
}

const WEEK_CHARS = ['日', '一', '二', '三', '四', '五', '六']

const caiyunRequest = (token: string) =>
  new Promise<any>((resolve, reject) => {
    uni.request({
      url: `${CAIYUN_BASE}/v2.6/${token}/${CAIYUN_LOCATION}/weather.json?lang=zh_CN&alert=true`,
      method: 'GET',
      timeout: 10000,
      success: (res) => resolve(res.data),
      fail: (err: any) => reject(new Error(String(err?.errMsg || '彩云天气请求失败'))),
    })
  })

/** 彩云天气：实况 + 24 小时 + 15 天；分钟级降雨顺手写缓存 */
const fetchCaiyunWeather = async (): Promise<WeatherData> => {
  const token = getCaiyunToken()
  if (!token) throw new Error('未配置彩云 token')
  if (inCaiyunCooldown()) throw new Error('彩云天气限流中，暂用中国天气网')
  const body = await caiyunRequest(token)
  if (body?.status === 'failed') {
    markCaiyunCooldown()
    const reason = String(body?.error || '请求失败')
    uni.setStorageSync(CAIYUN_ERROR_KEY, reason)
    throw new Error(reason)
  }
  const result = body?.result
  if (!result) throw new Error('彩云天气返回异常')
  uni.removeStorageSync(CAIYUN_ERROR_KEY)

  // 分钟级降雨与 weather.json 同一次返回，缓存下来避免天气页重复请求
  try {
    const minutely = result?.minutely
    if (minutely && minutely.status === 'ok') {
      const list: number[] = Array.isArray(minutely.precipitation_2h) ? minutely.precipitation_2h : []
      const base = Date.now()
      const points = list.map((mm: number, index: number) => {
        const date = new Date(base + index * 5 * 60 * 1000)
        return { time: `${pad(date.getHours())}:${pad(date.getMinutes())}`, mm: Number(mm) || 0 }
      })
      const data: RainNowcast = { description: String(minutely.description || ''), points }
      uni.setStorageSync(CAIYUN_CACHE_KEY, { time: Date.now(), data })
    }
  } catch (e) {
    // 缓存失败不影响主流程
  }

  const realtime = result?.realtime
  const nowDate = new Date()
  const now: WeatherNow | null =
    !realtime || realtime.temperature === undefined || realtime.temperature === null
      ? null
      : (() => {
          const skycon = String(realtime.skycon || '')
          const humidity = Number(realtime.humidity)
          const aqi = Number(realtime?.air?.aqi?.value ?? realtime?.aqi)
          const speed = Number(realtime?.wind?.speed)
          return {
            temp: String(Math.round(Number(realtime.temperature))),
            weather: caiyunText(skycon),
            wind: `${windDirText(realtime?.wind?.direction)}${Number.isFinite(speed) && speed > 0 ? `${Math.round(speed)}km/h` : ''}`,
            humidity: Number.isFinite(humidity) ? `${Math.round(humidity * 100)}%` : '',
            aqi: Number.isFinite(aqi) && aqi > 0 ? String(Math.round(aqi)) : '',
            date: `${nowDate.getFullYear()}${pad(nowDate.getMonth() + 1)}${pad(nowDate.getDate())}`,
            time: `${pad(nowDate.getHours())}:${pad(nowDate.getMinutes())}`,
            iconUrl: weatherIconUrlByText(caiyunText(skycon), /NIGHT/i.test(skycon)),
          }
        })()

  // 24 小时
  const hourly = result?.hourly || {}
  const hTemp: any[] = Array.isArray(hourly.temperature) ? hourly.temperature : []
  const hSky: any[] = Array.isArray(hourly.skycon) ? hourly.skycon : []
  const hRain: any[] = Array.isArray(hourly.precipitation) ? hourly.precipitation : []
  const skyMap = new Map<string, string>(
    hSky.map((item) => [String(item?.time || ''), String(item?.value || '')] as [string, string])
  )
  const rainMap = new Map<string, number>(
    hRain.map((item) => [String(item?.time || ''), Number(item?.value) || 0] as [string, number])
  )
  const threshold = Date.now() - 30 * 60 * 1000
  const hours: WeatherHour[] = []
  for (const item of hTemp) {
    const timeText = String(item?.time || '')
    const stamp = new Date(`${timeText.replace(' ', 'T')}:00`).getTime()
    if (!Number.isFinite(stamp) || stamp < threshold) continue
    const hour = new Date(stamp).getHours()
    const skycon = skyMap.get(timeText) || ''
    const text = caiyunText(skycon)
    hours.push({
      time: `${pad(hour)}:00`,
      temp: String(Math.round(Number(item?.value))),
      weather: text,
      wind: '',
      icon: 'icon-tianqi',
      iconUrl: weatherIconUrlByText(text, /NIGHT/i.test(skycon)),
      rain: String(Math.round((rainMap.get(timeText) || 0) * 10) / 10),
    })
    if (hours.length >= 24) break
  }

  // 15 天
  const daily = result?.daily || {}
  const dTemp: any[] = Array.isArray(daily.temperature) ? daily.temperature : []
  const dSky: any[] = Array.isArray(daily.skycon) ? daily.skycon : []
  const daySky = new Map<string, string>(
    dSky.map((item) => [String(item?.date || ''), String(item?.value || '')] as [string, string])
  )
  const rainListMap = (key: string) => {
    const list = daily[key]
    if (!Array.isArray(list)) return null
    return new Map<string, number>(
      list.map((item: any) => [String(item?.date || ''), Number(item?.value)] as [string, number])
    )
  }
  const rain08 = rainListMap('precipitation_08h_20h')
  const rain20 = rainListMap('precipitation_20h_32h')
  const probMap = new Map<string, number>(
    (Array.isArray(daily.precipitation) ? daily.precipitation : []).map(
      (item: any) => [String(item?.date || ''), Number(item?.probability)] as [string, number]
    )
  )
  const today = todayKey()
  const days: WeatherDay[] = []
  const decimal = (value: number | undefined) => (Number.isFinite(value as number) ? String(Math.round((value as number) * 10) / 10) : '')
  for (const item of dTemp) {
    const rawDate = String(item?.date || '')
    const date = rawDate.replace(/-/g, '')
    if (!/^\d{8}$/.test(date) || date < today) continue
    const max = toNumber(item?.max)
    const min = toNumber(item?.min)
    if (max === null || min === null) continue
    const skycon = daySky.get(rawDate) || ''
    const prob = probMap.get(rawDate)
    const dayOfWeek = new Date(Number(date.slice(0, 4)), Number(date.slice(4, 6)) - 1, Number(date.slice(6, 8))).getDay()
    days.push({
      date,
      week: WEEK_CHARS[dayOfWeek] || '',
      weather: caiyunText(skycon),
      wind: '',
      max: Math.round(max),
      min: Math.round(min),
      rainProb: Number.isFinite(prob as number)
        ? `${Math.round((prob as number) > 1 ? (prob as number) : (prob as number) * 100)}%`
        : '',
      rainDay: decimal(rain08?.get(rawDate)),
      rainNight: decimal(rain20?.get(rawDate)),
      detailed: days.length < 15,
    })
    if (days.length >= 15) break
  }
  if (!days.length) throw new Error('彩云天气暂无预报')

  return { now, hours, days, updatedAt: Date.now(), source: 'caiyun' }
}

const fetchWeather = async (): Promise<WeatherData> => {
  const monthRequests = monthKeys().map((key) => {
    const year = key.slice(0, 4)
    return requestText(withBust(`${BASE_URL}/calendar_new/${year}/${CITY_CODE}_${key}.html`))
      .then(extractJson)
      .catch(() => [] as any[])
  })
  const [nowText, hourText] = await Promise.all([
    requestText(withBust(`${BASE_URL}/sk_2d/${CITY_CODE}.html`)).catch(() => ''),
    requestText(withBust(`${BASE_URL}/wap_180h/${CITY_CODE}.html`)).catch(() => ''),
  ])
  const monthLists = await Promise.all(monthRequests)
  const days = parseDays(monthLists)
  if (!days.length) throw new Error('天气数据解析失败')
  return { now: parseNow(nowText), hours: parseHours(hourText), days, updatedAt: Date.now(), source: 'weathercn' }
}

const readCache = (): WeatherData | null => {
  try {
    const raw = uni.getStorageSync(CACHE_KEY)
    if (!raw) return null
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!data || !Array.isArray(data.days)) return null
    return data as WeatherData
  } catch (e) {
    return null
  }
}

const writeCache = (data: WeatherData) => {
  try {
    uni.setStorageSync(CACHE_KEY, JSON.stringify(data))
  } catch (e) {
    // 缓存失败不影响使用
  }
}

/** 获取白云区天气；force 为 true 时忽略缓存，source 指定数据源 */
export const getWeather = async (
  force = false,
  source: WeatherSource = getWeatherSource()
): Promise<WeatherData> => {
  const cached = readCache()
  // 缓存必须来自同一数据源，且旧缓存可能没有小时数据
  const cacheUsable = !!cached && Array.isArray(cached.hours) && cached.source === source
  if (!force && cached && cacheUsable && Date.now() - cached.updatedAt < CACHE_TTL) {
    return cached
  }
  try {
    const data = source === 'weathercn' ? await fetchWeather() : await fetchCaiyunWeather()
    writeCache(data)
    return data
  } catch (e) {
    // 彩云不可用（限流/无 token）时自动降级到中国天气网
    if (source === 'caiyun') {
      try {
        const data = await fetchWeather()
        writeCache(data)
        return data
      } catch (err) {
        // 继续走缓存兜底
      }
    }
    if (cached) return cached
    throw e
  }
}

export interface CalendarDay {
  date: string
  week: string
  weather: string
  wind: string
  max: number | null
  min: number | null
  rain: number | null
  rainProb: string
  /** 是否为实况（历史）数据 */
  observed: boolean
  detailed: boolean
}

/** 日历数据：当月（含已过去的实况）+ 未来 40 余天预报 */
export const getCalendarDays = async (): Promise<CalendarDay[]> => {
  const lists = await Promise.all(
    monthKeys().map((key) => {
      const year = key.slice(0, 4)
      return requestText(withBust(`${BASE_URL}/calendar_new/${year}/${CITY_CODE}_${key}.html`))
        .then(extractJson)
        .catch(() => [] as any[])
    }),
  )
  const map = new Map<string, CalendarDay>()
  lists.forEach((list) => {
    if (!Array.isArray(list)) return
    list.forEach((raw: any) => {
      const date = String(raw?.date || '')
      if (!/^\d{8}$/.test(date)) return
      const maxObs = toNumber(raw?.maxobs)
      const minObs = toNumber(raw?.minobs)
      const observed = maxObs !== null && minObs !== null
      const max = observed ? maxObs : toNumber(raw?.max)
      const min = observed ? minObs : toNumber(raw?.min)
      const forecastRain = (toNumber(raw?.rain1) || 0) + (toNumber(raw?.rain2) || 0)
      const rain = observed ? toNumber(raw?.rainobs) : forecastRain
      // 既没有温度、天气，也没有降水和概率的条目直接跳过
      if (max === null && min === null && !raw?.w1 && !rain && !raw?.hgl) return
      map.set(date, {
        date,
        week: String(raw?.wk || ''),
        weather: String(raw?.w1 || ''),
        wind: String(raw?.wd1 || ''),
        max,
        min,
        rain,
        rainProb: String(raw?.hgl || ''),
        observed,
        detailed: String(raw?.cla || '').startsWith('d15'),
      })
    })
  })
  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date))
}

/** 天气文字 → 图标（逐日数据只有文字，没有代码） */
export const weatherIconByText = (text: string) => {
  const t = String(text || '')
  if (t.includes('雷')) return 'icon-leizhenyu'
  if (t.includes('暴')) return 'icon-dabaoyuzhuantedabaoyu'
  if (t.includes('大雨')) return 'icon-dayu'
  if (t.includes('中雨')) return 'icon-zhongyu'
  if (t.includes('雨')) return 'icon-xiaoyu'
  if (t.includes('雪')) return 'icon-yintian'
  if (t.includes('阴')) return 'icon-yintian'
  if (t.includes('云')) return 'icon-_duoyun'
  if (t.includes('晴')) return 'icon-qingtian'
  if (t.includes('雾') || t.includes('霾') || t.includes('沙') || t.includes('尘')) return 'icon-yintian'
  return 'icon-tianqi'
}

/** 天气图标配色：晴黄、多云灰蓝、阴灰、降水蓝 */
export const weatherIconColor = (icon: string) => {
  if (icon === 'icon-qingtian') return '#ffb300'
  if (icon === 'icon-_duoyun') return '#8fa6bf'
  if (icon === 'icon-yintian') return '#8c9aa8'
  return '#2f8ef2'
}

/** 20261221 → 12-21 */
export const formatWeatherDate = (date: string) => `${date.slice(4, 6)}-${date.slice(6, 8)}`

/** 一 → 周一 */
export const formatWeek = (week: string) => (week ? `周${week}` : '')
