/**
 * 经期记录：按「区间」存储，一段经期只存一条记录。
 * 同时负责周期预测（取最近几次的平均周期）与首页提示所需的状态。
 */

export interface PeriodRecord {
  id: number
  /** 开始日 YYYY-MM-DD */
  start: string
  /** 结束日 YYYY-MM-DD，含当天 */
  end: string
}

export interface PeriodSettings {
  /** 平均周期天数，默认 28 */
  cycle: number
  /** 经期持续天数，默认 7 */
  length: number
  /** 临近时是否提示，默认开启 */
  remind: boolean
}

export interface PeriodStat {
  /** 平均周期天数（记录不足时取设置值） */
  averageCycle: number
  /** 平均经期天数 */
  averageLength: number
  /** 最近一次开始日 */
  lastStart: string
  /** 预测的下次开始日 */
  nextStart: string
  /** 距下次开始还有几天，0 表示今天 */
  daysToNext: number
  /** 今天处于经期第几天，0 表示不在经期 */
  currentDay: number
  /** 预测的下一次区间 */
  predicted: { start: string; end: string } | null
}

const RECORDS_KEY = 'wp_period_records_v1'
const SETTINGS_KEY = 'wp_period_settings_v1'
const REMIND_KEY = 'wp_period_remind_date'
/** 默认周期 28 天、经期 7 天 */
const DEFAULT_SETTINGS: PeriodSettings = { cycle: 28, length: 7, remind: true }
/** 计算平均周期时最多取最近 6 次 */
const MAX_SAMPLES = 6

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`)

export const toDateStr = (date: Date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

const parseDate = (value: string) => {
  const [year, month, day] = String(value || '').split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export const addDays = (value: string, days: number) => {
  const date = parseDate(value)
  date.setDate(date.getDate() + days)
  return toDateStr(date)
}

/** b - a 的天数差 */
export const diffDays = (a: string, b: string) =>
  Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000)

const readJson = <T>(key: string, fallback: T): T => {
  try {
    const raw = uni.getStorageSync(key)
    if (!raw) return fallback
    return (typeof raw === 'string' ? JSON.parse(raw) : raw) as T
  } catch (e) {
    return fallback
  }
}

const writeJson = (key: string, value: any) => {
  try {
    uni.setStorageSync(key, JSON.stringify(value))
  } catch (e) {
    // 写入失败不影响页面展示
  }
}

/** 全部经期记录，按开始日倒序 */
export const listPeriods = (): PeriodRecord[] => {
  const list = readJson<PeriodRecord[]>(RECORDS_KEY, [])
  return list
    .filter((item) => item && item.start && item.end)
    .sort((a, b) => b.start.localeCompare(a.start))
}

export const getPeriodSettings = (): PeriodSettings => {
  const saved = readJson<Partial<PeriodSettings>>(SETTINGS_KEY, {})
  return {
    cycle: Number(saved.cycle) > 0 ? Number(saved.cycle) : DEFAULT_SETTINGS.cycle,
    length: Number(saved.length) > 0 ? Number(saved.length) : DEFAULT_SETTINGS.length,
    remind: saved.remind === undefined ? DEFAULT_SETTINGS.remind : !!saved.remind,
  }
}

export const savePeriodSettings = (patch: Partial<PeriodSettings>) => {
  const next = { ...getPeriodSettings(), ...patch }
  writeJson(SETTINGS_KEY, next)
  return next
}

/** 新增一段经期；与已有区间重叠时不再重复写入 */
export const addPeriod = (start: string, length: number): PeriodRecord[] => {
  const days = Math.max(1, Math.min(15, Math.round(length) || DEFAULT_SETTINGS.length))
  const end = addDays(start, days - 1)
  const list = listPeriods()
  const overlapped = list.some((item) => start <= item.end && end >= item.start)
  if (!overlapped) {
    const nextId = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
    list.push({ id: nextId, start, end })
    writeJson(RECORDS_KEY, list)
  }
  return listPeriods()
}

export const removePeriod = (id: number): PeriodRecord[] => {
  const list = listPeriods().filter((item) => Number(item.id) !== Number(id))
  writeJson(RECORDS_KEY, list)
  return list
}

/** 选中日期所属的经期记录 */
export const findPeriodByDate = (records: PeriodRecord[], date: string) =>
  records.find((item) => date >= item.start && date <= item.end) || null

const average = (list: number[]) => {
  if (!list.length) return 0
  return Math.round(list.reduce((total, item) => total + item, 0) / list.length)
}

/** 周期预测：平均周期取最近几次的开始日间隔，过滤掉异常值 */
export const getPeriodStat = (
  records: PeriodRecord[],
  settings: PeriodSettings,
  today: string
): PeriodStat | null => {
  if (!records.length) return null
  const sorted = [...records].sort((a, b) => a.start.localeCompare(b.start))
  const intervals: number[] = []
  for (let i = 1; i < sorted.length; i++) {
    const gap = diffDays(sorted[i - 1].start, sorted[i].start)
    // 15~45 天视为正常周期，其余当异常值跳过
    if (gap >= 15 && gap <= 45) intervals.push(gap)
  }
  const samples = intervals.slice(-MAX_SAMPLES)
  const averageCycle = samples.length ? average(samples) : settings.cycle
  const averageLength = average(sorted.map((item) => diffDays(item.start, item.end) + 1)) || settings.length
  const last = sorted[sorted.length - 1]

  let nextStart = addDays(last.start, averageCycle)
  // 已经过了预测日还没记录时，顺延到下一个周期
  let guard = 0
  while (nextStart < today && guard < 24) {
    nextStart = addDays(nextStart, averageCycle)
    guard += 1
  }

  const current = findPeriodByDate(sorted, today)
  const predictedStart = nextStart
  return {
    averageCycle,
    averageLength,
    lastStart: last.start,
    nextStart: predictedStart,
    daysToNext: diffDays(today, predictedStart),
    currentDay: current ? diffDays(current.start, today) + 1 : 0,
    predicted: { start: predictedStart, end: addDays(predictedStart, averageLength - 1) },
  }
}

/** 某个月份的经期标记：实际记录日 + 预测日 */
export const getPeriodMarksForMonth = (
  records: PeriodRecord[],
  stat: PeriodStat | null,
  month: string
) => {
  const actual = new Set<string>()
  const predicted = new Set<string>()
  const ranges = [...records.map((item) => ({ start: item.start, end: item.end }))]
  if (stat?.predicted) ranges.push(stat.predicted)

  ranges.forEach((range) => {
    for (let cursor = range.start; cursor <= range.end; cursor = addDays(cursor, 1)) {
      if (cursor.startsWith(month)) {
        if (stat?.predicted && cursor >= stat.predicted.start && cursor <= stat.predicted.end) {
          predicted.add(cursor)
        } else {
          actual.add(cursor)
        }
      }
      // 单段最多 15 天，避免异常数据死循环
      if (diffDays(range.start, cursor) > 20) break
    }
  })
  return { actual, predicted }
}

/** 每天最多提示一次 */
export const shouldRemindToday = (today: string) => {
  try {
    return String(uni.getStorageSync(REMIND_KEY) || '') !== today
  } catch (e) {
    return true
  }
}

export const markReminded = (today: string) => {
  try {
    uni.setStorageSync(REMIND_KEY, today)
  } catch (e) {
    // 忽略
  }
}
