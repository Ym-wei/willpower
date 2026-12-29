/**
 * 训练统计（复刻训记「新版统计」）
 * 负责：统计日期区间 / 汇总指标 / 肌群分布 / 累计趋势 / 动作表现 / 单动作趋势。
 * 所有计算只依赖历史训练数据（HistoryTrain），不发起网络请求。
 */
import type { HistorySet, HistoryMovement, HistoryTrain } from './historySource'
import { resolveMovementKind } from '../constant/officialMovementType'
import { MOVEMENT_MUSCLE_MAP, type MovementMuscleInfo } from '../constant/muscleMap'

/* ============================================================
 * 1. 日期与统计区间
 * ============================================================ */

export type StatsScope = 'strength' | 'bodyweight'
export type PeriodType = 'recent' | 'week' | 'month' | 'quarter' | 'year' | 'custom' | 'since'
export type ComparisonBaseline = 'previous' | 'month' | 'year'
export type MetricKey = 'volume' | 'sessions' | 'minutes' | 'sets'

export interface DateSelection {
  period: PeriodType
  /** recent 专用：7 / 30 / 90 / 365 */
  days: number
  offset: number
  anchor: string | null
  customStart: string | null
  customEnd: string | null
}

export interface DashboardRange {
  start: string
  end: string
  days: number
  previousStart: string
  previousEnd: string
  period: PeriodType
  /** 完整周期结束日（当前周/月/季/年可能晚于 end） */
  periodEnd: string
  isPartial: boolean
  weekStartsOn: number
  isCurrent: boolean
}

export const RECENT_PERIODS = [7, 30, 90, 365]
export const CALENDAR_PERIODS: PeriodType[] = ['week', 'month', 'quarter', 'year']

export const DEFAULT_DATE_SELECTION: DateSelection = {
  period: 'week',
  days: 30,
  offset: 0,
  anchor: null,
  customStart: null,
  customEnd: null,
}

export const pad2 = (value: number) => String(value).padStart(2, '0')

export const isStatisticsDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateValid(value)

const dateValid = (key: string) => {
  const [y, m, d] = key.split('-').map(Number)
  if (!y || !m || !d) return false
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

const parseKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number)
  return { y, m, d }
}

const keyToUtc = (key: string) => {
  const { y, m, d } = parseKey(key)
  return Date.UTC(y, m - 1, d)
}

export const todayKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
}

export const diffDays = (a: string, b: string) => Math.round((keyToUtc(a) - keyToUtc(b)) / 86400000)

export const addDays = (key: string, delta: number) => {
  const dt = new Date(keyToUtc(key) + delta * 86400000)
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`
}

export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()

/** 加月份，日期超出目标月天数时夹到月末（与 dayjs add(month) 行为一致） */
export const addMonths = (key: string, delta: number) => {
  const { y, m, d } = parseKey(key)
  const total = y * 12 + (m - 1) + delta
  const ny = Math.floor(total / 12)
  const nm = ((total % 12) + 12) % 12 + 1
  const nd = Math.min(d, daysInMonth(ny, nm))
  return `${ny}-${pad2(nm)}-${pad2(nd)}`
}

export const addYears = (key: string, delta: number) => addMonths(key, delta * 12)


const startOfWeekKey = (key: string, weekStartsOn = 1) => {
  // weekStartsOn 与 dayjs.day() 一致：0=周日，1=周一
  const dt = new Date(keyToUtc(key))
  const dow = dt.getUTCDay()
  const back = (dow - weekStartsOn + 7) % 7
  return addDays(key, -back)
}

const startOfMonthKey = (key: string) => `${key.slice(0, 8)}01`

const startOfQuarterKey = (key: string) => {
  const { y, m } = parseKey(key)
  const qm = 3 * Math.floor((m - 1) / 3) + 1
  return `${y}-${pad2(qm)}-01`
}

const startOfYearKey = (key: string) => `${key.slice(0, 4)}-01-01`

const endOfMonthKey = (key: string) => addDays(addMonths(startOfMonthKey(key), 1), -1)

export const normalizeWeekStartsOn = (value: unknown) => {
  if (value === null || value === undefined || value === '') return 1
  const n = Number(value)
  return Number.isInteger(n) && n >= 0 && n <= 6 ? n : 1
}

export const isCustomPeriod = (period?: string) => period === 'custom' || period === 'since'

export interface RangeState extends Partial<DateSelection> {
  today?: string
  weekStartsOn?: number
}

/** 复刻官方 getDashboardRange：支持本周/周、月、季、年、最近 N 天、自定义区间、某天至今 */
export const getDashboardRange = (state: RangeState): DashboardRange => {
  const today = state.today || todayKey()
  const period = (state.period || 'recent') as PeriodType
  const daysArg = state.days ?? 30
  const offset = state.offset ?? 0
  if (!Number.isInteger(offset) || offset < 0) throw new Error('无效的统计时段')
  const anchor = state.anchor && isStatisticsDate(state.anchor) ? state.anchor : today
  const weekStartsOn = normalizeWeekStartsOn(state.weekStartsOn)

  if (isCustomPeriod(period)) {
    const start0 = state.customStart
    const end0 = period === 'since' ? today : state.customEnd
    if (!isStatisticsDate(start0) || !isStatisticsDate(end0)) throw new Error('请选择有效的日期')
    if (start0 > end0) throw new Error('开始日期不能晚于结束日期')
    if (end0 > today) throw new Error('日期不能晚于今天')
    const span = diffDays(end0, start0) + 1
    const start = addDays(start0, -offset * span)
    const end = addDays(end0, -offset * span)
    return {
      start,
      end,
      days: span,
      period,
      previousStart: addDays(start, -span),
      previousEnd: addDays(start, -1),
      periodEnd: end,
      isPartial: false,
      weekStartsOn,
      isCurrent: end === today,
    }
  }

  if (period === 'recent') {
    const days = Number(daysArg)
    if (!Number.isInteger(days) || days < 1 || days > 3650) throw new Error('最近天数请输入 1～3650 的整数')
    const end = addDays(anchor, -offset * days)
    const start = addDays(end, -(days - 1))
    return {
      start,
      end,
      days,
      period,
      previousStart: addDays(start, -days),
      previousEnd: addDays(start, -1),
      periodEnd: end,
      isPartial: false,
      weekStartsOn,
      isCurrent: end === today,
    }
  }

  if (!CALENDAR_PERIODS.includes(period)) throw new Error('无效的统计时段')

  if (period === 'week') {
    const anchorWeek = addDays(startOfWeekKey(anchor, weekStartsOn), -offset * 7)
    const fullEnd = addDays(anchorWeek, 6)
    const prevStart = addDays(anchorWeek, -7)
    const prevEnd = addDays(anchorWeek, -1)
    const partial = fullEnd > today
    const end = partial ? today : fullEnd
    const days = diffDays(end, anchorWeek) + 1
    if (days < 1) throw new Error('开始日期不能晚于今天')
    let prevEndFinal = partial ? addDays(prevStart, days - 1) : prevEnd
    if (prevEndFinal > prevEnd) prevEndFinal = prevEnd
    return {
      start: anchorWeek,
      end,
      days,
      period,
      previousStart: prevStart,
      previousEnd: prevEndFinal,
      periodEnd: fullEnd,
      isPartial: partial,
      weekStartsOn,
      isCurrent: !(fullEnd < today),
    }
  }

  // month / quarter / year
  const N = period === 'year' ? 12 : period === 'quarter' ? 3 : 1
  let start: string
  if (period === 'month') {
    start = addMonths(startOfMonthKey(anchor), -offset)
  } else if (period === 'quarter') {
    const base = addMonths(startOfMonthKey(anchor), -offset * 3)
    start = startOfQuarterKey(base)
  } else {
    start = startOfYearKey(addMonths(anchor, -offset * 12))
  }
  const fullEnd = addDays(addMonths(start, N), -1)
  const prevStart = addMonths(start, -N)
  const partial = fullEnd > today
  const end = partial ? today : fullEnd
  const days = diffDays(end, start) + 1
  if (days < 1) throw new Error('开始日期不能晚于今天')
  let prevEnd: string
  if (!partial) {
    prevEnd = addDays(start, -1)
  } else if (period === 'year') {
    prevEnd = addYears(end, -1)
  } else {
    prevEnd = addDays(prevStart, days - 1)
  }
  const prevFullEnd = addDays(start, -1)
  if (prevEnd > prevFullEnd) prevEnd = prevFullEnd
  return {
    start,
    end,
    days,
    period,
    previousStart: prevStart,
    previousEnd: prevEnd,
    periodEnd: fullEnd,
    isPartial: partial,
    weekStartsOn,
    isCurrent: !(fullEnd < today),
  }
}

export const normalizeDateSelection = (raw: any, today = todayKey()): DateSelection | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const period = raw.period as PeriodType
  if (![...CALENDAR_PERIODS, 'recent', 'custom', 'since'].includes(period)) return null
  const days = RECENT_PERIODS.includes(raw.days) ? raw.days : 30
  const offset = Number(raw.offset ?? 0)
  if (!Number.isInteger(offset) || offset < 0 || offset > 10000) return null
  const next: DateSelection = {
    period,
    days,
    offset,
    anchor: offset && isStatisticsDate(raw.anchor) ? raw.anchor : null,
    customStart: isStatisticsDate(raw.customStart) ? raw.customStart : null,
    customEnd: isStatisticsDate(raw.customEnd) ? raw.customEnd : null,
  }
  try {
    getDashboardRange({ ...next, today })
    return next
  } catch {
    return null
  }
}

/** 对比基准：上个月（整月）、去年（整年） */
export const trainingReferenceRanges = (range: DashboardRange) => {
  const monthEnd = addDays(startOfMonthKey(range.start), -1)
  const monthStart = startOfMonthKey(monthEnd)
  const yearEnd = addDays(startOfYearKey(range.start), -1)
  const yearStart = startOfYearKey(yearEnd)
  return {
    month: { start: monthStart, end: monthEnd, days: diffDays(monthEnd, monthStart) + 1 },
    year: { start: yearStart, end: yearEnd, days: diffDays(yearEnd, yearStart) + 1 },
  }
}

/** 统计区间的“中文名称”，与官方 periodNames/periodLabel 对应 */
export const periodNames = (range: DashboardRange, forPrev = false, forCompare = false): { zh: string } => {
  let zh = ''
  if (isCustomPeriod(range.period)) {
    const s = forPrev ? range.previousStart : range.start
    const e = forPrev ? range.previousEnd : range.end
    zh = !forPrev && range.period === 'since' && range.isCurrent ? `${s} 至今` : `${s}—${e}`
  } else if (range.isCurrent) {
    const cur: Record<string, string> = {
      week: '本周',
      month: '本月',
      quarter: '本季度',
      year: '今年',
      recent: `近${range.days}天`,
    }
    const prev: Record<string, string> = {
      week: '上周',
      month: '上月',
      quarter: '上季度',
      year: '去年',
      recent: `前${range.days}天`,
    }
    zh = (forPrev ? prev : cur)[range.period] || ''
  } else {
    const s = parseKey(forPrev ? range.previousStart : range.start)
    const e = parseKey(forPrev ? range.previousEnd : range.end)
    const sKey = forPrev ? range.previousStart : range.start
    const eKey = forPrev ? range.previousEnd : range.end
    if (range.period === 'week') zh = `${s.m}月${s.d}日当周`
    else if (range.period === 'month') zh = `${s.y}年${s.m}月`
    else if (range.period === 'quarter') zh = `${s.y}年第${Math.floor((s.m - 1) / 3) + 1}季度`
    else if (range.period === 'year') zh = `${s.y}年`
    else zh = `${sKey.slice(2).replace(/-/g, '.')}–${eKey.slice(2).replace(/-/g, '.')}`
  }
  if (forCompare && range.isPartial && zh) zh += '同期'
  return { zh }
}

export const periodLabel = (range: DashboardRange, forPrev = true, forCompare = false) =>
  periodNames(range, forPrev, forCompare).zh

export const referencePeriodLabel = (ref: { start: string; end: string }, kind: 'month' | 'year') => {
  const s = parseKey(ref.start)
  return kind === 'month' ? `${s.y}年${s.m}月均值` : `${s.y}年均值`
}

export const comparisonCaption = (range: DashboardRange) => {
  if (isCustomPeriod(range.period)) return '较上一周期'
  const label = periodNames(range, true, true).zh
  return label ? `较${label}` : '变化'
}

export const missingComparisonLabel = (range: DashboardRange) => {
  if (isCustomPeriod(range.period)) return '上一周期暂无可比数据'
  const label = periodNames(range, true, true).zh
  return label ? `${label}暂无可比数据` : '暂无可比数据'
}

export const navigationPeriodLabel = (range: DashboardRange, previous = true) => {
  const mapPrev: Record<string, string> = {
    week: '上一周',
    month: '上一个月',
    quarter: '上一季度',
    year: '上一年',
  }
  const mapNext: Record<string, string> = {
    week: '下一周',
    month: '下一个月',
    quarter: '下一季度',
    year: '下一年',
  }
  const map = previous ? mapPrev : mapNext
  return map[range.period] || (previous ? `向前${range.days}天` : `向后${range.days}天`)
}

/** 筛选条中央标题 */
export const filterPeriodTitle = (range: DashboardRange) => {
  const s = parseKey(range.start)
  if (range.period === 'week') return `${s.y}年${s.m}月`
  if (range.period === 'month') return `${s.y}年${s.m}月`
  if (range.period === 'quarter') return `${s.y}年第${Math.floor((s.m - 1) / 3) + 1}季度`
  if (range.period === 'year') return `${s.y}年`
  if (range.period === 'since') return '某天至今'
  if (range.period === 'custom') return '自定义区间'
  return `最近 ${range.days} 天`
}

export const filterTitle = (range: DashboardRange, selection: DateSelection, today = todayKey()) => {
  if (range.period === 'week') {
    const thisWeek = getDashboardRange({ period: 'week', today, weekStartsOn: range.weekStartsOn })
    const diffWeeks = Math.round(diffDays(thisWeek.start, range.start) / 7)
    if (diffWeeks === 0) return '本周'
    if (diffWeeks === 1) return '上周'
    return `${range.start.replace(/-/g, '.')} 当周`
  }
  if (range.period === 'month') return `${parseKey(range.start).y}年${parseKey(range.start).m}月`
  if (range.period === 'quarter') return `${parseKey(range.start).y}年第${Math.floor((parseKey(range.start).m - 1) / 3) + 1}季度`
  if (range.period === 'year') return `${parseKey(range.start).y}年`
  if (range.period === 'since') return '某天至今'
  if (range.period === 'custom') return '自定义区间'
  return selection.offset === 0 ? `最近 ${range.days} 天` : `${range.days} 天时段`
}

/* ============================================================
 * 2. 数值与格式工具
 * ============================================================ */

export const round1 = (value: number) => {
  if (!Number.isFinite(value)) return 0
  return Math.round(value * 10) / 10
}

export const formatStatisticsNumber = (value: number, digits = 1) => {
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  const d = Math.max(0, Math.min(3, Math.trunc(digits)))
  const p = 10 ** d
  const rounded = Math.sign(num) * Math.round((Math.abs(num) + Number.EPSILON) * p) / p
  const fixed = (rounded === 0 ? 0 : rounded).toFixed(d)
  const [int, frac] = fixed.split('.')
  const withComma = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return frac === undefined ? withComma : `${withComma}.${frac}`
}

export const shortNumber = (value: number, digits = 1) => {
  if (digits === 0) return formatStatisticsNumber(value, 0)
  if (value >= 10000) return `${formatStatisticsNumber(value / 1000, 1)}k`
  return formatStatisticsNumber(value, digits)
}

export const formatMonthDay = (key: string) => {
  if (!isStatisticsDate(key)) return key
  const { m, d } = parseKey(key)
  return `${m}/${d}`
}

/** 官方动作表现日期：同年 MM/DD，跨年 YY/MM/DD */
export const formatShortDate = (key: string, end?: string) => {
  if (!isStatisticsDate(key)) return key || ''
  if (!end || key.slice(0, 4) === end.slice(0, 4)) return `${key.slice(5, 7)}/${key.slice(8, 10)}`
  return `${key.slice(2, 4)}/${key.slice(5, 7)}/${key.slice(8, 10)}`
}

export interface StatisticsChange {
  delta: number | null
  percent: number | null
}

export const statisticsChange = (current: any, previous: any): StatisticsChange => {
  if (!['number', 'string'].includes(typeof current) || !['number', 'string'].includes(typeof previous)) {
    return { delta: null, percent: null }
  }
  const c = Number(current)
  const p = Number(previous)
  if (!Number.isFinite(c) || !Number.isFinite(p)) return { delta: null, percent: null }
  const delta = c - p
  const percent = p > 0 ? (delta / p) * 100 : null
  return {
    delta: Number.isFinite(delta) ? round1(delta) : null,
    percent: Number.isFinite(percent as number) ? round1(percent as number) : null,
  }
}

export interface ComparisonView {
  missing: boolean
  caption: string
  verdict: string
  value: string
  tone: 'up' | 'down' | 'flat' | 'muted'
  text: string
}

export const buildComparison = (
  current: number | null | undefined,
  previous: number | null | undefined,
  range: DashboardRange,
  missingText?: string,
): ComparisonView => {
  const change = current == null || previous == null ? { delta: null, percent: null } : statisticsChange(current, previous)
  if (change.percent == null) {
    const text = missingText || missingComparisonLabel(range)
    return { missing: true, caption: '', verdict: '', value: '', tone: 'muted', text }
  }
  const caption = comparisonCaption(range)
  const up = change.percent > 0
  const down = change.percent < 0
  const verdict = up ? '增加' : down ? '减少' : '持平'
  const value = `${up ? '+' : ''}${formatStatisticsNumber(change.percent, 1)}%`
  const tone = up ? 'up' : down ? 'down' : 'flat'
  return {
    missing: false,
    caption,
    verdict,
    value,
    tone,
    text: `${caption} ${verdict} ${value}`,
  }
}

/* ============================================================
 * 3. 肌群定义（对齐官方统计分类）
 * ============================================================ */

export interface MuscleGroupDef {
  key: string
  label: string
  regions: string[]
}

export const STATISTICS_MUSCLE_GROUPS: MuscleGroupDef[] = [
  { key: 'chest', label: '胸部', regions: ['Chest', 'UpperChest'] },
  { key: 'back', label: '背部', regions: ['Lats'] },
  { key: 'frontDelts', label: '肩前束', regions: ['FontDelt'] },
  { key: 'sideDelts', label: '肩中束', regions: ['MidDelt'] },
  { key: 'rearDelts', label: '肩后束', regions: ['RearDelt'] },
  { key: 'triceps', label: '肱三头肌', regions: ['TricepInner', 'TricepOuter'] },
  { key: 'biceps', label: '肱二头肌', regions: ['Bicep', 'BicepOuter'] },
  { key: 'traps', label: '斜方肌', regions: ['TrapsTop'] },
  { key: 'forearms', label: '小臂', regions: ['Forearms'] },
  { key: 'abs', label: '腹部', regions: ['Abs', 'SideAbs'] },
  { key: 'serratus', label: '前锯肌', regions: ['SerratusAnterior'] },
  { key: 'lowerBack', label: '下背', regions: ['BackLower'] },
  { key: 'glutes', label: '臀部', regions: ['GluteusMaximus', 'GluteusMedius', 'GluteusMinimus'] },
  { key: 'quads', label: '股四头肌', regions: ['Quats'] },
  { key: 'hamstrings', label: '腘绳肌', regions: ['Hams'] },
  { key: 'adductors', label: '髋内收肌群', regions: ['Adductors'] },
  { key: 'gastrocnemius', label: '腓肠肌', regions: ['Gastrocnemius'] },
  { key: 'soleus', label: '比目鱼肌', regions: ['Soleus'] },
  { key: 'tibialisAnterior', label: '胫骨前肌', regions: ['TibialisAnterior'] },
]

export const STATISTICS_MUSCLE_SECTIONS = [
  {
    key: 'major',
    label: '大肌群',
    families: [
      { key: 'chest', label: '胸部', children: ['chest', 'serratus'] },
      { key: 'back', label: '背部', children: ['back', 'traps', 'lowerBack'] },
      { key: 'legs', label: '臀腿', children: ['glutes', 'quads', 'hamstrings', 'adductors'] },
    ],
  },
  {
    key: 'minor',
    label: '小肌群',
    families: [
      { key: 'shoulders', label: '肩部', children: ['frontDelts', 'sideDelts', 'rearDelts'] },
      { key: 'arms', label: '手臂', children: ['biceps', 'triceps', 'forearms'] },
      { key: 'core', label: '核心', children: ['abs'] },
      { key: 'calves', label: '小腿', children: ['gastrocnemius', 'soleus', 'tibialisAnterior'] },
    ],
  },
]

export const MUSCLE_DETAIL_LABELS: Record<string, string> = {
  chest: '胸肌',
  back: '背阔肌',
  serratus: '胸侧 · 前锯肌',
  lowerBack: '下背 · 竖脊肌',
  quads: '大腿前侧 · 股四头肌',
  hamstrings: '大腿后侧 · 腘绳肌',
  adductors: '大腿内侧 · 髋内收肌群',
  frontDelts: '前束',
  sideDelts: '中束',
  rearDelts: '后束',
  gastrocnemius: '小腿后侧 · 腓肠肌',
  soleus: '小腿深层 · 比目鱼肌',
  tibialisAnterior: '小腿前侧 · 胫骨前肌',
}

/** 家族 key -> 包含的上位肌群 key，用于按动作贡献统计家族组数 */
const FAMILY_CHILDREN: Record<string, string[]> = {}
STATISTICS_MUSCLE_SECTIONS.forEach((section) => {
  section.families.forEach((family) => {
    FAMILY_CHILDREN[family.key] = family.children
  })
})
const GROUP_BY_KEY: Record<string, MuscleGroupDef> = {}
STATISTICS_MUSCLE_GROUPS.forEach((group) => {
  GROUP_BY_KEY[group.key] = group
})

export const HEATMAP_ALPHAS = [0.14, 0.3, 0.5, 0.72, 0.95]
export const heatLevelIndex = (sets: number, maxSets: number) => {
  if (!sets || sets <= 0 || !maxSets) return -1
  return Math.max(0, Math.min(4, Math.ceil((sets / maxSets) * 5) - 1))
}

/* ============================================================
 * 4. 报表数据结构与计算
 * ============================================================ */

export interface PerformancePoint {
  kind: 'estimated1RM' | 'maxWeight' | 'reps' | string
  score: number
  weight?: number
  reps?: number
  unit?: string
  moveKey?: string
  label?: string
  file?: string
  date?: string
  previous?: PerformancePoint | null
  delta?: number | null
  percent?: number | null
}

export interface RecordedMove {
  key: string
  moveKey: string
  label: string
  file: string
  sets: number
  reps: number
  volume: number
  timedSeconds: number
  sessions: number
  date: string
  bodyweight: boolean
}

export interface WorkoutDay {
  date: string
  title: string
  minutes: number
  timed: boolean
  volume: number
  sets: number
}

export interface MuscleMoveStat {
  key: string
  label: string
  file: string
  sets: number
  reps: number
  volume: number
  timedSeconds: number
}

export interface MuscleBucket {
  muscleSets: Record<string, number>
  muscleGroups: Record<string, number>
  muscleFamilies: Record<string, number>
  muscleGroupMoves: Record<string, Record<string, MuscleMoveStat>>
}

export interface StatsSummary {
  sessions: number
  trainingDays: number
  volume: number
  minutes: number
  timedSessions: number
  sets: number
  reps: number
  timedSeconds: number
  weeklyFrequency: number
  averageMinutes: number | null
  averageVolume: number
  recordedMoves: RecordedMove[]
  workouts: WorkoutDay[]
  performances: Record<string, PerformancePoint>
  maxWeights: Record<string, PerformancePoint>
  muscleRoles?: Record<'primary' | 'secondary', MuscleBucket>
  unmappedMuscleMoves?: string[]
}

interface Occurrence {
  key: string
  label: string
  file: string
  kind: 'weight' | 'cardio' | 'record'
  bodyweight: boolean
  sets: number
  reps: number
  volume: number
  timedSeconds: number
  maxWeight: PerformancePoint | null
  estimated1RM: PerformancePoint | null
  bestReps: number
  primary: string[]
  secondary: string[]
}

interface NormalizedTrain {
  id: string
  date: string
  title: string
  minutes: number | null
  movements: Occurrence[]
}

const parseTimeText = (value: any): number => {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? value : 0
  const raw = String(value ?? '').trim().replace(/s$/i, '')
  if (!raw) return 0
  if (raw.includes(':')) {
    const parts = raw.split(':').map((p) => Number(p) || 0)
    if (parts.length === 2) return Math.max(0, parts[0] * 60 + parts[1])
    if (parts.length === 3) return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2])
    return 0
  }
  const num = Number(raw)
  return Number.isFinite(num) && num > 0 ? num : 0
}

const toNum = (value: any) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : 0
}

const trainMinutes = (train: HistoryTrain): number | null => {
  const duration = Number((train as any).duration)
  if (Number.isFinite(duration) && duration > 0 && duration <= 86400) return duration / 60
  const start = Number((train as any).start)
  const end = Number((train as any).end)
  if (Number.isFinite(start) && Number.isFinite(end)) {
    const diff = end - start
    if (diff > 0 && diff <= 86400000) return diff / 60000
  }
  return null
}

const EMPTY_MUSCLE_BUCKET = (): MuscleBucket => ({
  muscleSets: {},
  muscleGroups: {},
  muscleFamilies: {},
  muscleGroupMoves: {},
})

const addMuscleContribution = (bucket: MuscleBucket, regions: string[], occ: Occurrence) => {
  if (!regions.length) return
  regions.forEach((region) => {
    bucket.muscleSets[region] = (bucket.muscleSets[region] || 0) + occ.sets
  })
  STATISTICS_MUSCLE_GROUPS.forEach((group) => {
    if (!group.regions.some((r) => regions.includes(r))) return
    bucket.muscleGroups[group.key] = (bucket.muscleGroups[group.key] || 0) + occ.sets
    const moves = bucket.muscleGroupMoves[group.key] || (bucket.muscleGroupMoves[group.key] = {})
    const existing = moves[occ.key]
    if (existing) {
      existing.sets += occ.sets
      existing.reps += occ.reps
      existing.volume += occ.volume
      existing.timedSeconds += occ.timedSeconds
      if (!existing.label && occ.label) existing.label = occ.label
      if (!existing.file && occ.file) existing.file = occ.file
    } else {
      moves[occ.key] = {
        key: occ.key,
        label: occ.label,
        file: occ.file,
        sets: occ.sets,
        reps: occ.reps,
        volume: occ.volume,
        timedSeconds: occ.timedSeconds,
      }
    }
  })
    Object.keys(FAMILY_CHILDREN).forEach((familyKey) => {
    const kids = FAMILY_CHILDREN[familyKey]
    const hit = STATISTICS_MUSCLE_GROUPS.some((g) => kids.includes(g.key) && g.regions.some((r) => regions.includes(r)))
    if (hit) bucket.muscleFamilies[familyKey] = (bucket.muscleFamilies[familyKey] || 0) + occ.sets
  })
}

const normalizeTrains = (trains: HistoryTrain[]): NormalizedTrain[] => {
  const list = Array.isArray(trains) ? trains : []
  const seen = new Set<string>()
  const out: NormalizedTrain[] = []
  for (const train of list) {
    if (!train || !isStatisticsDate((train as any).date)) continue
    const rawMovements = Array.isArray((train as any).movements) ? (train as any).movements : []
    const idSource = (train as any).id
      ? `id:${(train as any).id}`
      : JSON.stringify([(train as any).date, (train as any).start, (train as any).end, (train as any).title, rawMovements])
    if (seen.has(idSource)) continue
    seen.add(idSource)
    const minutes = trainMinutes(train)
    const movements: Occurrence[] = []
    for (const raw of rawMovements as HistoryMovement[]) {
      if (!raw || typeof raw !== 'object') continue
      const key = (raw as any).key
      if (typeof key !== 'string' && typeof key !== 'number') continue
      const kind = resolveMovementKind(raw as any) as 'weight' | 'cardio' | 'record'
      const muscleInfo: MovementMuscleInfo = MOVEMENT_MUSCLE_MAP[String(key)] || {}
      const primary = muscleInfo.primary || []
      const secondary = muscleInfo.secondary || []
      const bodyweight = kind === 'weight' && !!muscleInfo.bodyweight
      const sets = Array.isArray((raw as any).sets) ? ((raw as any).sets as HistorySet[]) : []
      const working = sets.filter((set) => set && typeof set === 'object' && !set.warm)
      if (!working.length) continue
      const unit = String((raw as any).unit || 'kg').toLowerCase()
      let reps = 0
      let volume = 0
      let timedSeconds = 0
      let bestReps = 0
      let maxWeight: PerformancePoint | null = null
      let estimated1RM: PerformancePoint | null = null
      if (kind === 'weight') {
        for (const set of working) {
          const weight = toNum(set.w) * (unit === 'lbs' ? 0.4532 : 1)
          const r = Math.floor(toNum(set.r))
          reps += r
          volume += weight * r
          if (r > bestReps) bestReps = r
          if (weight > 0) {
            if (!maxWeight || weight > maxWeight.score || (weight === maxWeight.score && r > (maxWeight.reps || 0))) {
              maxWeight = { kind: 'maxWeight', score: weight, weight, reps: r, unit: 'kg' }
            }
            if (r >= 1 && r <= 12) {
              const score = r === 1 ? weight : weight * (1 + r / 30)
              if (!estimated1RM || score > estimated1RM.score) {
                estimated1RM = { kind: 'estimated1RM', score, weight, reps: r, unit: 'kg' }
              }
            }
          }
        }
      } else {
        for (const set of working) timedSeconds += parseTimeText(set.tl)
      }
      movements.push({
        key: String(key),
        label: String((raw as any).name || (raw as any).label || '自定义动作'),
        file: String((raw as any).file || ''),
        kind,
        bodyweight,
        sets: working.length,
        reps,
        volume,
        timedSeconds,
        maxWeight,
        estimated1RM,
        bestReps,
        primary,
        secondary,
      })
    }
    out.push({
      id: idSource,
      date: (train as any).date,
      title: String((train as any).title || '训练'),
      minutes,
      movements,
    })
  }
  return out
}

const normalizedCache = new WeakMap<HistoryTrain[], NormalizedTrain[]>()
const getNormalized = (trains: HistoryTrain[]) => {
  if (!Array.isArray(trains)) return normalizeTrains([])
  let cached = normalizedCache.get(trains)
  if (!cached) {
    cached = normalizeTrains(trains)
    normalizedCache.set(trains, cached)
  }
  return cached
}

const emptySummary = (): StatsSummary => ({
  sessions: 0,
  trainingDays: 0,
  volume: 0,
  minutes: 0,
  timedSessions: 0,
  sets: 0,
  reps: 0,
  timedSeconds: 0,
  weeklyFrequency: 0,
  averageMinutes: null,
  averageVolume: 0,
  recordedMoves: [],
  workouts: [],
  performances: {},
  maxWeights: {},
})

const betterPerformance = (next: PerformancePoint, cur?: PerformancePoint) => {
  if (!cur) return true
  if (next.score > cur.score) return true
  if (next.score < cur.score) return false
  if ((next.reps || 0) !== (cur.reps || 0)) return (next.reps || 0) > (cur.reps || 0)
  return String(next.date || '') > String(cur.date || '')
}

interface RangeSummaryInput {
  start: string
  end: string
  days: number
}

const summarize = (
  norm: NormalizedTrain[],
  range: RangeSummaryInput,
  scope: StatsScope | 'all',
  includeMuscles: boolean,
): StatsSummary => {
  const summary = emptySummary()
  const days = range.days || diffDays(range.end, range.start) + 1
  const daySet = new Set<string>()
  const moveAgg = new Map<string, RecordedMove>()
    if (includeMuscles) {
    summary.muscleRoles = { primary: EMPTY_MUSCLE_BUCKET(), secondary: EMPTY_MUSCLE_BUCKET() }
    summary.unmappedMuscleMoves = []
  }
  const unmapped = new Set<string>()
  const workoutByDate = new Map<string, WorkoutDay>()

  for (const train of norm) {
    if (train.date < range.start || train.date > range.end) continue
    if (!train.movements.length) continue

    // 1) 动作历史聚合（官方 statistics 的 recordedMoves 聚合所有动作，用于自重卡片/订阅回退）
    const seenMoves = new Set<string>()
    for (const occ of train.movements) {
      let agg = moveAgg.get(occ.key)
      if (!agg) {
        agg = {
          key: occ.key,
          moveKey: occ.key,
          label: occ.label,
          file: occ.file,
          sets: 0,
          reps: 0,
          volume: 0,
          timedSeconds: 0,
          sessions: 0,
          date: train.date,
          bodyweight: occ.bodyweight,
        }
        moveAgg.set(occ.key, agg)
      }
      agg.sets += occ.sets
      agg.reps += occ.reps
      agg.volume += occ.volume
      agg.timedSeconds += occ.timedSeconds
      if (!agg.label && occ.label) agg.label = occ.label
      if (!agg.file && occ.file) agg.file = occ.file
      if (!seenMoves.has(occ.key)) {
        seenMoves.add(occ.key)
        agg.sessions += 1
      }
      if (train.date > agg.date) agg.date = train.date
    }

    // 2) 按训练范围筛选
    const occs = train.movements.filter((m) =>
      scope === 'bodyweight' ? m.bodyweight : scope === 'strength' ? !m.bodyweight : true
    )
    if (!occs.length) continue

    const timed = train.minutes != null
    summary.sessions += 1
    if (!daySet.has(train.date)) {
      daySet.add(train.date)
      summary.trainingDays += 1
    }
    let wVolume = 0
    let wSets = 0
    let wMinutes = 0
    if (timed) {
      summary.minutes += train.minutes as number
      summary.timedSessions += 1
      wMinutes = train.minutes as number
    }

    for (const occ of occs) {
      summary.sets += occ.sets
      summary.reps += occ.reps
      summary.volume += occ.volume
      summary.timedSeconds += occ.timedSeconds
      wVolume += occ.volume
      wSets += occ.sets

      if (occ.estimated1RM) {
        const key = `${occ.key}:estimated1RM`
        const candidate: PerformancePoint = {
          ...occ.estimated1RM,
          moveKey: occ.key,
          label: occ.label,
          file: occ.file,
          date: train.date,
        }
        if (betterPerformance(candidate, summary.performances[key])) summary.performances[key] = candidate
      }
      if (occ.maxWeight) {
        const key = `${occ.key}:maxWeight`
        const candidate: PerformancePoint = {
          ...occ.maxWeight,
          moveKey: occ.key,
          label: occ.label,
          file: occ.file,
          date: train.date,
        }
        if (betterPerformance(candidate, summary.maxWeights[key])) summary.maxWeights[key] = candidate
      }

      if (includeMuscles && summary.muscleRoles) {
        if (occ.kind === 'weight') {
          const hasMuscles = occ.primary.length > 0 || occ.secondary.length > 0
          if (!hasMuscles) {
            unmapped.add(occ.key)
          } else {
            addMuscleContribution(summary.muscleRoles.primary, occ.primary, occ)
            addMuscleContribution(summary.muscleRoles.secondary, occ.secondary, occ)
          }
        }
      }
    }

    const existing = workoutByDate.get(train.date)
    if (existing) {
      existing.minutes += wMinutes
      existing.timed = existing.timed || timed
      existing.volume += wVolume
      existing.sets += wSets
    } else {
      workoutByDate.set(train.date, {
        date: train.date,
        title: train.title,
        minutes: wMinutes,
        timed,
        volume: wVolume,
        sets: wSets,
      })
    }
  }

  summary.volume = round1(summary.volume)
  summary.minutes = round1(summary.minutes)
  summary.weeklyFrequency = days > 0 ? round1((summary.sessions / days) * 7) : 0
  summary.averageMinutes = summary.timedSessions ? round1(summary.minutes / summary.timedSessions) : null
  summary.averageVolume = summary.sessions ? round1(summary.volume / summary.sessions) : 0
  summary.recordedMoves = Array.from(moveAgg.values()).map((m) => ({ ...m, volume: round1(m.volume) }))
  const workouts = Array.from(workoutByDate.values()).sort((a, b) => a.date.localeCompare(b.date))
  summary.workouts = workouts.map((w) => ({ ...w, volume: round1(w.volume), minutes: round1(w.minutes) }))
  if (includeMuscles) summary.unmappedMuscleMoves = Array.from(unmapped)
  return summary
}

export interface DashboardReport {
  range: DashboardRange
  current: StatsSummary
  previous: StatsSummary
  progress: PerformancePoint[]
  maxWeightProgress: PerformancePoint[]
}

const joinProgress = (
  currentMap: Record<string, PerformancePoint>,
  previousMap: Record<string, PerformancePoint>,
): PerformancePoint[] => {
  const list: PerformancePoint[] = []
  Object.keys(currentMap).forEach((key) => {
    const cur = currentMap[key]
    const prev = previousMap[key] || null
    const change = prev ? statisticsChange(cur.score, prev.score) : { delta: null, percent: null }
    list.push({ ...cur, previous: prev, delta: change.delta, percent: change.percent })
  })
  list.sort((a, b) => (b.percent == null ? -Infinity : b.percent) - (a.percent == null ? -Infinity : a.percent))
  return list
}

export const summarizeRange = (
  trains: HistoryTrain[],
  range: RangeSummaryInput,
  scope: StatsScope | 'all',
  includeMuscles = false,
): StatsSummary => summarize(getNormalized(trains), range, scope, includeMuscles)

export const buildDashboardReport = (trains: HistoryTrain[], range: DashboardRange, scope: StatsScope): DashboardReport => {
  const norm = getNormalized(trains)
  const current = summarize(norm, range, scope, true)
  const previousRange: RangeSummaryInput = {
    start: range.previousStart,
    end: range.previousEnd,
    days: diffDays(range.previousEnd, range.previousStart) + 1,
  }
  const previous = summarize(norm, previousRange, scope, false)
  return {
    range,
    current,
    previous,
    progress: joinProgress(current.performances, previous.performances),
    maxWeightProgress: joinProgress(current.maxWeights, previous.maxWeights),
  }
}

/** 全量（截至今天）动作聚合，用于自重动作关注列表的累计次数、订阅可选动作 */
export const buildLifetimeMoves = (trains: HistoryTrain[], today = todayKey()) => {
  const norm = getNormalized(trains)
  const map: Record<string, RecordedMove> = {}
  for (const train of norm) {
    if (train.date > today) continue
    const seen = new Set<string>()
    for (const occ of train.movements) {
      let agg = map[occ.key]
      if (!agg) {
        agg = {
          key: occ.key,
          moveKey: occ.key,
          label: occ.label,
          file: occ.file,
          sets: 0,
          reps: 0,
          volume: 0,
          timedSeconds: 0,
          sessions: 0,
          date: train.date,
          bodyweight: occ.bodyweight,
        }
        map[occ.key] = agg
      }
      agg.sets += occ.sets
      agg.reps += occ.reps
      agg.volume += occ.volume
      agg.timedSeconds += occ.timedSeconds
      if (!seen.has(occ.key)) {
        seen.add(occ.key)
        agg.sessions += 1
      }
      if (train.date > agg.date) agg.date = train.date
      if (!agg.label && occ.label) agg.label = occ.label
      if (!agg.file && occ.file) agg.file = occ.file
    }
  }
  return map
}

/** 训练评价（官方 trainingReview） */
export const buildTrainingReview = (report: DashboardReport) => {
  const { current, previous, range } = report
  if (!current.sessions) return { status: 'empty' as const, frequency: 0, previousFrequency: 0, frequencyChange: null, volumeChange: null }
  const days = range.days || 7
  const prevDays = diffDays(range.previousEnd, range.previousStart) + 1 || days
  const frequency = (current.trainingDays / days) * 7
  const previousFrequency = (previous.trainingDays / prevDays) * 7
  const freqChange = statisticsChange(frequency, previousFrequency).percent
  const volumeChange =
    current.averageVolume > 0 && previous.averageVolume > 0
      ? statisticsChange(current.averageVolume, previous.averageVolume).percent
      : null
  let status: 'first' | 'more' | 'less' | 'steady' = 'first'
  if (previous.sessions) {
    if (freqChange != null && freqChange > 10) status = 'more'
    else if (freqChange != null && freqChange < -10) status = 'less'
    else status = 'steady'
  }
  return { status, frequency: round1(frequency), previousFrequency: round1(previousFrequency), frequencyChange: freqChange, volumeChange }
}

export const referenceDailyValue = (summary: StatsSummary, days: number, metric: MetricKey) => {
  if (!summary || !summary.sessions || !days) return null
  if (metric === 'minutes' && !summary.timedSessions) return null
  return (summary as any)[metric] / days
}

/* ============================================================
 * 5. 肌群分布图
 * ============================================================ */

export interface MuscleFamilyView {
  key: string
  label: string
  sets: number | null
  trained: boolean
  children: Array<MuscleGroupDef & { detailLabel: string; sets: number }>
}

export interface MuscleMapView {
  regions: Record<string, { sets: number; level: number }>
  groups: Array<MuscleGroupDef & { sets: number }>
  trained: Array<MuscleGroupDef & { sets: number }>
  untrained: Array<MuscleGroupDef & { sets: number }>
  sections: Array<{
    key: string
    label: string
    families: MuscleFamilyView[]
  }>
  maxSets: number
  missing: number
}

const EMPTY_MUSCLE_SOURCE: MuscleBucket = EMPTY_MUSCLE_BUCKET()

export const buildStatisticsMuscleMap = (summary: StatsSummary, role: 'primary' | 'secondary'): MuscleMapView => {
  const source: MuscleBucket = summary.muscleRoles?.[role] || EMPTY_MUSCLE_SOURCE
  const groupsMap = source.muscleGroups || {}
  const familiesMap = source.muscleFamilies || {}
  const setsMap = source.muscleSets || {}
  const maxSets = Math.max(0, ...Object.values(setsMap), ...Object.values(groupsMap))
  const regions: Record<string, { sets: number; level: number }> = {}
  Object.keys(setsMap).forEach((region) => {
    if (setsMap[region] > 0) regions[region] = { sets: setsMap[region], level: heatLevelIndex(setsMap[region], maxSets) }
  })
  const groups = STATISTICS_MUSCLE_GROUPS.map((g) => ({ ...g, sets: groupsMap[g.key] || 0 }))
  const groupByKey: Record<string, MuscleGroupDef & { sets: number }> = {}
  groups.forEach((g) => (groupByKey[g.key] = g))
  const sections = STATISTICS_MUSCLE_SECTIONS.map((section) => ({
    key: section.key,
    label: section.label,
    families: section.families.map((family) => {
      const children = family.children.map((childKey) => {
        const group = groupByKey[childKey] || { key: childKey, label: childKey, regions: [], sets: 0 }
        return { ...group, detailLabel: MUSCLE_DETAIL_LABELS[childKey] || group.label, sets: group.sets }
      })
      const hasTrained = children.some((c) => c.sets > 0)
      const sets =
        familiesMap[family.key] != null
          ? familiesMap[family.key]
          : children.length === 1
            ? children[0].sets
            : hasTrained
              ? null
              : 0
      return { key: family.key, label: family.label, sets, trained: hasTrained || (sets || 0) > 0, children }
    }),
  }))
  return {
    regions,
    groups,
    trained: groups.filter((g) => g.sets > 0),
    untrained: groups.filter((g) => !g.sets),
    sections,
    maxSets,
    missing: summary.unmappedMuscleMoves?.length || 0,
  }
}

/* ============================================================
 * 6. 累计趋势曲线（当前周期 vs 历史同期均值）
 * ============================================================ */

export const trendReferenceCount = (range: DashboardRange) =>
  ['quarter', 'year', 'custom', 'since'].includes(range.period) ? 1 : 4

export const trendAverageLabel = (range: DashboardRange) => {
  if (trendReferenceCount(range) === 1) {
    if (isCustomPeriod(range.period)) return '上一周期均值'
    return periodLabel(range, true, true)
  }
  if (range.period === 'week') return '前4周同期均值'
  if (range.period === 'month') return '前4个月同期均值'
  return `前4段${range.days}天同期均值`
}

interface TrendTotals {
  volume: number
  sessions: number
  minutes: number | null
  sets: number
}

export interface TrendPoint {
  date: string
  current: TrendTotals | null
  average: TrendTotals | null
}

export interface TrendSeries {
  points: TrendPoint[]
  fullDays: number
  elapsedDays: number
  sampleCount: number
  timeSampleCount: number
}

const referenceWindow = (range: DashboardRange, i: number): DashboardRange => {
  const base = { ...range }
  if (range.period === 'recent') {
    const start = addDays(range.start, -i * range.days)
    const end = addDays(range.end, -i * range.days)
    return { ...base, start, end, days: range.days, periodEnd: end, isPartial: false }
  }
  if (range.period === 'week') {
    const start = addDays(range.start, -7 * i)
    return { ...base, start, end: addDays(start, 6), days: 7, periodEnd: addDays(start, 6), isPartial: false }
  }
  if (range.period === 'month') {
    const start = addMonths(range.start, -i)
    const end = endOfMonthKey(start)
    return { ...base, start, end, days: diffDays(end, start) + 1, periodEnd: end, isPartial: false }
  }
  if (range.period === 'quarter') {
    const start = addMonths(range.start, -3 * i)
    const end = addDays(addMonths(start, 3), -1)
    return { ...base, start, end, days: diffDays(end, start) + 1, periodEnd: end, isPartial: false }
  }
  if (range.period === 'year') {
    const start = addMonths(range.start, -12 * i)
    const end = addDays(addMonths(start, 12), -1)
    return { ...base, start, end, days: diffDays(end, start) + 1, periodEnd: end, isPartial: false }
  }
  return {
    ...base,
    start: range.previousStart,
    end: range.previousEnd,
    days: diffDays(range.previousEnd, range.previousStart) + 1,
    periodEnd: range.previousEnd,
    isPartial: false,
  }
}

const refAlignedDate = (currentDate: string, range: DashboardRange, ref: DashboardRange) => {
  if (['month', 'quarter', 'year'].includes(range.period)) {
    const cs = parseKey(range.start)
    const rs = parseKey(ref.start)
    const cd = parseKey(currentDate)
    // 参考区间相对当前区间整体前移了若干个月：按「当前日期相对当前区间起始的月份偏移」对齐，
    // 而不是用当前起始月减去参考起始月（后者会把参考日期算到当前月之后）。
    const monthDelta = (cd.y - cs.y) * 12 + (cd.m - cs.m)
    const total = rs.y * 12 + (rs.m - 1) + monthDelta
    const ty = Math.floor(total / 12)
    const tm = ((total % 12) + 12) % 12 + 1
    const td = Math.min(cd.d, daysInMonth(ty, tm))
    const key = `${ty}-${pad2(tm)}-${pad2(td)}`
    return key > ref.end ? ref.end : key
  }
  const idx = diffDays(currentDate, range.start)
  const key = addDays(ref.start, idx)
  return key > ref.end ? ref.end : key
}

const buildDailyTotals = (summary: StatsSummary, start: string, end: string) => {
  const map: Record<string, { volume: number; sessions: number; minutes: number; sets: number }> = {}
  for (const w of summary.workouts) {
    if (w.date < start || w.date > end) continue
    const cur = map[w.date] || { volume: 0, sessions: 0, minutes: 0, sets: 0 }
    cur.sessions += 1
    cur.volume += w.volume
    cur.minutes += w.minutes
    cur.sets += w.sets
    map[w.date] = cur
  }
  return map
}

const buildPrefix = (daily: Record<string, { volume: number; sessions: number; minutes: number; sets: number }>, start: string, end: string) => {
  const prefix: Record<string, { volume: number; sessions: number; minutes: number; sets: number }> = {}
  let acc = { volume: 0, sessions: 0, minutes: 0, sets: 0 }
  const total = diffDays(end, start) + 1
  for (let i = 0; i < total; i++) {
    const date = addDays(start, i)
    const day = daily[date]
    if (day) {
      acc = {
        volume: acc.volume + day.volume,
        sessions: acc.sessions + day.sessions,
        minutes: acc.minutes + day.minutes,
        sets: acc.sets + day.sets,
      }
    }
    prefix[date] = { ...acc }
  }
  return prefix
}

export const buildTrendSeries = (trains: HistoryTrain[], range: DashboardRange, scope: StatsScope): TrendSeries => {
  const norm = getNormalized(trains)
  const summary = summarize(norm, range, scope, false)
  const daily = buildDailyTotals(summary, range.start, range.end)
  const fullDays = diffDays(range.periodEnd, range.start) + 1
  const elapsedDays = Math.min(range.days, fullDays)

  const count = trendReferenceCount(range)
  const list: Array<{ range: DashboardRange; summary: StatsSummary }> = []
  for (let i = 1; i <= count; i++) {
    const r = referenceWindow(range, i)
    const s = summarize(norm, r, scope, false)
    list.push({ range: r, summary: s })
  }
  let lastNonEmpty = -1
  list.forEach((item, index) => {
    if (item.summary.sessions) lastNonEmpty = index
  })
  const refs = lastNonEmpty >= 0 ? list.slice(0, lastNonEmpty + 1) : []
  const sampleCount = refs.length
  const timeSampleCount = refs.filter((r) => r.summary.timedSessions > 0).length
  const refData = refs.map((item) => {
    const d = buildDailyTotals(item.summary, item.range.start, item.range.end)
    return {
      range: item.range,
      timed: item.summary.timedSessions > 0,
      prefix: buildPrefix(d, item.range.start, item.range.end),
    }
  })
  const hasAverage = refs.length > 0
  const zeroAverage = (): TrendTotals => ({
    volume: 0,
    sessions: 0,
    minutes: timeSampleCount > 0 ? 0 : null,
    sets: 0,
  })
  const points: TrendPoint[] = []
  const curAcc = { volume: 0, sessions: 0, minutes: 0, sets: 0 }
  points.push({
    date: range.start,
    current: {
      volume: 0,
      sessions: 0,
      minutes: summary.timedSessions ? 0 : null,
      sets: 0,
    },
    average: hasAverage ? zeroAverage() : null,
  })

  for (let i = 0; i < fullDays; i++) {
    const date = addDays(range.start, i)
    if (date <= range.end && i < elapsedDays) {
      const d = daily[date]
      if (d) {
        curAcc.volume += d.volume
        curAcc.sessions += d.sessions
        curAcc.minutes += d.minutes
        curAcc.sets += d.sets
      }
    }
    let average: TrendTotals | null = null
    if (hasAverage) {
      const sums = { volume: 0, sessions: 0, minutes: 0, sets: 0 }
      for (const ref of refData) {
        const aligned = refAlignedDate(date, range, ref.range)
        const value = ref.prefix[aligned]
        if (!value) continue
        sums.volume += value.volume
        sums.sessions += value.sessions
        sums.sets += value.sets
        if (ref.timed) sums.minutes += value.minutes
      }
      average = {
        volume: sums.volume / sampleCount,
        sessions: sums.sessions / sampleCount,
        minutes: timeSampleCount > 0 ? sums.minutes / timeSampleCount : null,
        sets: sums.sets / sampleCount,
      }
    }
    points.push({
      date,
      current:
        i < elapsedDays
          ? {
              volume: curAcc.volume,
              sessions: curAcc.sessions,
              minutes: summary.timedSessions ? curAcc.minutes : null,
              sets: curAcc.sets,
            }
          : null,
      average,
    })
  }

  return { points, fullDays, elapsedDays, sampleCount, timeSampleCount }
}

export interface PlotPoint {
  x: number
  y: number
}

export const smoothTrendPath = (raw: PlotPoint[]) => {
  const pts = (raw || [])
    .filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y))
    .filter((p, i, arr) => !i || p.x > arr[i - 1].x)
  if (!pts.length) return ''
  const n = (v: number) => +v.toFixed(3)
  let d = `M${n(pts[0].x)},${n(pts[0].y)}`
  if (pts.length === 1) return d
  const slopes = pts.slice(1).map((p, i) => (p.y - pts[i].y) / (p.x - pts[i].x))
  const tangents = pts.map((p, i) => {
    if (i === 0) return slopes[0]
    if (i === pts.length - 1) return slopes[i - 1]
    return slopes[i - 1] * slopes[i] > 0 ? (2 * slopes[i - 1] * slopes[i]) / (slopes[i - 1] + slopes[i]) : 0
  })
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1]
    const cur = pts[i]
    const dx = (cur.x - prev.x) / 3
    d += ` C${n(prev.x + dx)},${n(prev.y + tangents[i - 1] * dx)} ${n(cur.x - dx)},${n(cur.y - tangents[i] * dx)} ${n(cur.x)},${n(cur.y)}`
  }
  return d
}

export interface TrendGeometry {
  currentPath: string
  averagePastPath: string
  averageFuturePath: string
  xAt: (index: number) => number
  yAt: (value: number) => number
  maxValue: number
}

export const trendGeometry = (series: TrendSeries | null | undefined, metric: MetricKey): TrendGeometry => {
  const width = 320
  const height = 186
  const points = series?.points || []
  const finite = (v: any): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
  const maxRaw = points.reduce((max, p) => {
    const c = finite(p.current?.[metric]) ? (p.current![metric] as number) : 0
    const a = finite(p.average?.[metric]) ? (p.average![metric] as number) : 0
    return Math.max(max, c, a)
  }, 1)
  const maxValue = maxRaw * 1.08
  const fullDays = Number.isFinite(series?.fullDays) ? Math.max(1, (series as TrendSeries).fullDays) : Math.max(1, points.length - 1)
  const elapsedDays = Math.max(0, Math.min(points.length - 1, series?.elapsedDays ?? 0))
  const xAt = (index: number) => 8 + (index / fullDays) * (width - 16)
  const yAt = (value: number) => height - 8 - (value / maxValue) * (height - 16)
  const cur: PlotPoint[] = []
  const avg: PlotPoint[] = []
  points.forEach((p, index) => {
    const cv = p.current?.[metric]
    if (finite(cv)) cur.push({ x: xAt(index), y: yAt(cv) })
    const av = p.average?.[metric]
    if (finite(av)) avg.push({ x: xAt(index), y: yAt(av) })
  })
  const elapsedX = xAt(elapsedDays)
  return {
    currentPath: smoothTrendPath(cur),
    averagePastPath: smoothTrendPath(avg.filter((p) => p.x <= elapsedX)),
    averageFuturePath: smoothTrendPath(avg.filter((p) => p.x >= elapsedX)),
    xAt,
    yAt,
    maxValue,
  }
}

/* ============================================================
 * 7. 动作表现与单动作趋势
 * ============================================================ */

export const PERFORMANCE_KIND_LABEL: Record<string, string> = {
  estimated1RM: '1RM 预估',
  maxWeight: '最大重量',
  reps: '单组最佳',
  totalReps: '单日总次数',
  timedSeconds: '单日训练时长',
  sets: '单日完成组数',
}

export const TREND_KIND_META: Record<string, { label: string; unit: string; digits: number }> = {
  estimated1RM: { label: '1RM 预估', unit: 'kg', digits: 1 },
  maxWeight: { label: '最大重量', unit: 'kg', digits: 1 },
  reps: { label: '单组最佳次数', unit: '次', digits: 0 },
  totalReps: { label: '单日总次数', unit: '次', digits: 0 },
  timedSeconds: { label: '单日训练时长', unit: '秒', digits: 0 },
  sets: { label: '单日完成组数', unit: '组', digits: 0 },
}

export const METRIC_META: Record<MetricKey, { label: string; unit: string; digits: number }> = {
  volume: { label: '容量', unit: 'kg', digits: 1 },
  sessions: { label: '次数', unit: '次', digits: 0 },
  minutes: { label: '时长', unit: '分钟', digits: 1 },
  sets: { label: '组数', unit: '组', digits: 0 },
}

export const performanceDetailText = (result: PerformancePoint | null | undefined) => {
  if (!result) return ''
  if (result.kind === 'reps') return '单组最佳'
  if (!(Number(result.weight) > 0 && Number(result.reps) > 0)) {
    return result.kind === 'maxWeight' ? '最大重量' : ''
  }
  const weight = formatStatisticsNumber(Number(result.weight), Number.isInteger(result.weight) ? 0 : 1)
  const reps = formatStatisticsNumber(Number(result.reps), 0)
  return result.kind === 'maxWeight' ? `${reps} 次` : `${weight} kg × ${reps}`
}

export const findBestResultForMove = (list: PerformancePoint[], moveKey: string) => {
  let best: PerformancePoint | null = null
  for (const item of list) {
    if (item.moveKey !== moveKey) continue
    if (!best) best = item
    else if (item.kind !== best.kind) {
      if (String(item.date || '') > String(best.date || '')) best = item
    } else if (
      item.score > best.score ||
      (item.score === best.score &&
        ((item.reps || 0) > (best.reps || 0) ||
          ((item.reps || 0) === (best.reps || 0) && String(item.date || '') > String(best.date || ''))))
    ) {
      best = item
    }
  }
  return best
}

export interface ExerciseTrendDay {
  date: string
  sets: number
  reps: number
  timedSeconds: number
  volume: number
  best: Record<string, PerformancePoint>
}

/** 指定动作在区间内按天统计（单动作趋势弹窗） */
export const buildExerciseDaily = (
  trains: HistoryTrain[],
  moveKey: string,
  start: string,
  end: string,
): ExerciseTrendDay[] => {
  const norm = getNormalized(trains)
  const byDate = new Map<string, ExerciseTrendDay>()
  for (const train of norm) {
    if (train.date < start || train.date > end) continue
    for (const occ of train.movements) {
      if (occ.key !== moveKey) continue
      let day = byDate.get(train.date)
      if (!day) {
        day = { date: train.date, sets: 0, reps: 0, timedSeconds: 0, volume: 0, best: {} }
        byDate.set(train.date, day)
      }
      day.sets += occ.sets
      day.reps += occ.reps
      day.timedSeconds += occ.timedSeconds
      day.volume += occ.volume
      const upd = (kind: string, value: PerformancePoint | null) => {
        if (!value) return
        const existing = day!.best[kind]
        if (!existing || value.score > existing.score) day!.best[kind] = value
      }
      upd('estimated1RM', occ.estimated1RM)
      upd('maxWeight', occ.maxWeight)
      if (occ.bestReps > 0) upd('reps', { kind: 'reps', score: occ.bestReps })
    }
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date))
}

export interface ExerciseTrendSeries {
  kind: string
  points: Array<{ date: string; value: number }>
}

export const exerciseTrendSeries = (
  days: ExerciseTrendDay[],
  metric: string,
  preferredKind?: string,
  fixed = false,
): ExerciseTrendSeries | null => {
  if (!days.length) return null
  let kind = ''
  if (preferredKind && days.some((d) => Number.isFinite(d.best[preferredKind]?.score))) {
    kind = preferredKind
  } else {
    for (let i = days.length - 1; i >= 0 && !kind; i--) {
      const best = days[i].best
      for (const candidate of ['estimated1RM', 'maxWeight', 'reps']) {
        if (Number.isFinite(best[candidate]?.score)) {
          kind = candidate
          break
        }
      }
    }
  }
  if (kind) {
    const points = days
      .filter((d) => Number.isFinite(d.best[kind]?.score))
      .map((d) => ({ date: d.date, value: d.best[kind].score }))
    return { kind, points: fixed ? points : points.slice(-12) }
  }
  const fallback = days.some((d) => d.reps > 0)
    ? 'totalReps'
    : days.some((d) => d.timedSeconds > 0)
      ? 'timedSeconds'
      : 'sets'
  const getVal = (d: ExerciseTrendDay) => (fallback === 'totalReps' ? d.reps : fallback === 'timedSeconds' ? d.timedSeconds : d.sets)
  const points = days.filter((d) => getVal(d) > 0).map((d) => ({ date: d.date, value: getVal(d) }))
  return { kind: fallback, points: fixed ? points : points.slice(-12) }
}

export const exerciseTrendGeometry = (points: Array<{ date: string; value: number }>, width = 320, height = 152) => {
  const left = 52
  const right = width - 12
  const bottom = height - 12
  const top = 12
  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pad = Math.max(0.1 * (max - min), 0.025 * max, 1)
  const tickMin = Math.max(0, Math.floor(min - pad))
  const tickStep = Math.ceil((max + pad - tickMin) / 2) || 1
  const yAt = (value: number) => bottom - ((value - tickMin) / (tickStep * 2)) * (bottom - top)
  const t0 = Date.parse(points[0].date + 'T00:00:00Z')
  const t1 = Date.parse(points[points.length - 1].date + 'T00:00:00Z')
  const span = t1 - t0
  const coordinates = points.map((p) => {
    const t = Date.parse(p.date + 'T00:00:00Z')
    const x = span ? left + ((t - t0) / span) * (right - left) : (left + right) / 2
    return { x, y: yAt(p.value) }
  })
  const path = coordinates.map((c, i) => `${i ? 'L' : 'M'}${c.x.toFixed(2)},${c.y.toFixed(2)}`).join(' ')
  const ticks = [tickMin, tickMin + tickStep, tickMin + tickStep * 2].map((value) => ({ value, y: yAt(value) }))
  return { left, right, coordinates, path, ticks }
}

export const nearestExerciseTrendPoint = (coordinates: PlotPoint[], x: number) => {
  let lo = 0
  let hi = coordinates.length - 1
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (coordinates[mid].x < x) lo = mid + 1
    else hi = mid
  }
  if (lo > 0 && x - coordinates[lo - 1].x <= coordinates[lo].x - x) return lo - 1
  return lo
}

export const defaultExerciseTrendRange = (end: string) => ({
  start: addDays(end, -89),
  end,
})

export const exerciseTrendRangeKey = (moveKey: string) => `wp_stats_exercise_range_v1:${moveKey}`

/* ============================================================
 * 8. 统计面板排序
 * ============================================================ */

export const STRENGTH_PANELS: Record<string, { label: string; metric?: boolean }> = {
  overview: { label: '当期训练评价' },
  volume: { label: '训练容量', metric: true },
  sessions: { label: '训练次数 / 天数', metric: true },
  minutes: { label: '训练时长', metric: true },
  sets: { label: '完成组数', metric: true },
  trend: { label: '训练趋势' },
  body: { label: '肌群训练分布' },
  heatmap: { label: '训练热力图' },
  balance: { label: '肌群平衡' },
  performance: { label: '动作表现' },
  report: { label: '训练战报' },
}

export const DEFAULT_PANEL_ORDER = [
  'overview',
  'volume',
  'sessions',
  'minutes',
  'sets',
  'trend',
  'body',
  'heatmap',
  'balance',
  'performance',
  'report',
]
export const STRENGTH_SUMMARY_METRICS = DEFAULT_PANEL_ORDER.filter((k) => STRENGTH_PANELS[k].metric)

export const normalizePanelOrder = (raw: any): string[] => {
  const arr = Array.isArray(raw) ? raw.filter((x) => typeof x === 'string' && STRENGTH_PANELS[x]) : []
  return Array.from(new Set([...arr, ...DEFAULT_PANEL_ORDER]))
}

export interface DashboardSection {
  type: 'overview' | 'summary' | 'trend' | 'body' | 'heatmap' | 'balance' | 'performance' | 'report' | 'footnote'
  key: string
  metrics?: string[]
}

const STANDALONE_PANEL_TYPES: Record<string, DashboardSection['type']> = {
  overview: 'overview',
  trend: 'trend',
  body: 'body',
  heatmap: 'heatmap',
  balance: 'balance',
  performance: 'performance',
  report: 'report',
}

export const buildDashboardSections = (order: string[]): DashboardSection[] => {
  const ordered: DashboardSection[] = []
  let summaryIndex = 0
  for (const key of order) {
    const panel = STRENGTH_PANELS[key]
    if (!panel) continue
    if (panel.metric) {
      const last = ordered[ordered.length - 1]
      if (last && last.type === 'summary') last.metrics!.push(key)
      else ordered.push({ type: 'summary', key: summaryIndex++ === 0 ? 'summary' : `summary:${key}`, metrics: [key] })
    } else if (STANDALONE_PANEL_TYPES[key]) {
      ordered.push({ type: STANDALONE_PANEL_TYPES[key], key })
    }
  }
  ordered.push({ type: 'footnote', key: 'footnote' })
  return ordered
}
