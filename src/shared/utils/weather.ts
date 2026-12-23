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
}

/** 免费数据是否预示近期有雨；有雨才值得消耗彩云额度 */
const freeDataHasRain = (): boolean => {
  try {
    const raw = uni.getStorageSync(CACHE_KEY)
    if (!raw) return true
    const cached: WeatherData = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (cached.now && /雨|雷|雪/.test(cached.now.weather || '')) return true
    if ((cached.hours || []).some((hour) => Number(hour.rain) > 0 || /雨|雷|雪/.test(hour.weather || ''))) {
      return true
    }
    const today = (cached.days || [])[0]
    // 只看白天降水量，夜间不需要触发
    if (today && Number(today.rainDay) > 0) return true
    return false
  } catch (e) {
    // 读取失败时不拦截，避免误判导致永远不请求
    return true
  }
}

export const getRainNowcast = (force = false): Promise<RainNowcast | null> => {
  const token = getCaiyunToken()
  if (!token) return Promise.resolve(null)
  // 免费数据判断近期没雨时，跳过彩云节省额度
  if (!freeDataHasRain()) return Promise.resolve(null)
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
          const minutely = (res.data as any)?.result?.minutely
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

const fetchWeather = async (): Promise<WeatherData> => {
  const monthRequests = monthKeys().map((key) => {
    const year = key.slice(0, 4)
    return requestText(`${BASE_URL}/calendar_new/${year}/${CITY_CODE}_${key}.html`)
      .then(extractJson)
      .catch(() => [] as any[])
  })
  const [nowText, hourText] = await Promise.all([
    requestText(`${BASE_URL}/sk_2d/${CITY_CODE}.html`).catch(() => ''),
    requestText(`${BASE_URL}/wap_180h/${CITY_CODE}.html?_=${Date.now()}`).catch(() => ''),
  ])
  const monthLists = await Promise.all(monthRequests)
  const days = parseDays(monthLists)
  if (!days.length) throw new Error('天气数据解析失败')
  return { now: parseNow(nowText), hours: parseHours(hourText), days, updatedAt: Date.now() }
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

/** 获取白云区天气；force 为 true 时忽略缓存 */
export const getWeather = async (force = false): Promise<WeatherData> => {
  const cached = readCache()
  // 旧缓存可能没有小时数据，需重新拉取
  const cacheUsable = !!cached && Array.isArray(cached.hours)
  if (!force && cached && cacheUsable && Date.now() - cached.updatedAt < CACHE_TTL) {
    return cached
  }
  try {
    const data = await fetchWeather()
    writeCache(data)
    return data
  } catch (e) {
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
      return requestText(`${BASE_URL}/calendar_new/${year}/${CITY_CODE}_${key}.html`)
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
