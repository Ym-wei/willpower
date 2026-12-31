/**
 * 健身历史数据源：从 Gitee 仓库读取 willpower-fit.json，本地缓存一份
 * 信封格式与 willpower-data.json / willpower-meter.json 一致
 */

import { exportToRepo, fetchRepoFile } from './repoBackup'

export const HISTORY_FILE_PATH = 'willpower-fit.json'
const CACHE_KEY = 'wp_history_cache'

export interface HistorySet {
  /** 重量 */
  w: number
  /** 次数 */
  r: number
  /** 纯计时组的时长，如 30s */
  tl?: string
  /** 该组是否已完成（false 未完成以浅色展示；未记录时视为已完成） */
  done?: boolean
  /** 热身组（训记 setType === '热'，记录里显示 1(热)） */
  warm?: boolean
  /** 本组完成后消耗的休息秒数 */
  rest?: number
  /** 组备注 */
  note?: string
}

export interface HistoryMovement {
  key: string
  /** 动作中文名 */
  name: string
  /** 绑定的动作库动图相对路径，空串表示动作库里没有 */
  file?: string
  /** 重量单位，kg / km */
  unit: string
  /** 该动作组间休息秒数 */
  restTime?: number
  /** 本次容量 */
  volume: number
  /** 是否为有氧类 */
  cardio: boolean
  /** 官方动作类型：cardio 有氧（主指标 + 用时）/ record 仅计时 */
  exetype?: 'cardio' | 'record'
  sets: HistorySet[]
}

export interface HistoryTrain {
  id: string
  /** yyyy-MM-dd */
  date: string
  start: number
  end: number
  /** 秒 */
  duration: number
  /** 训练/模板名，如「胸」「2.胸🐻+肩部」 */
  title: string
  /** 同名模板归一到一起的模板名 */
  templateKey?: string
  templateId: string
  /** 模板配色（训练记录在日历/详情里的色块颜色） */
  color?: string
  /** 是否在历史详情里手动改过颜色；手动色不跟随模板配色变化 */
  colorCustom?: boolean
  note: string
  /** 卡路里，取自 note 里的 calorie */
  calorie: number
  volume: number
  setCount: number
  movements: HistoryMovement[]
}

export interface HistoryData {
  version: number
  /** 固定为 fit，用于识别文件类型 */
  scope: string
  exportedAt?: string
  count: number
  range: [string, string]
  trains: HistoryTrain[]
}

let memory: HistoryData | null = null
let loading: Promise<HistoryData> | null = null
/** 缓存结构版本，低于该版本的旧缓存直接丢弃，避免读到没有动图绑定的老数据 */
const CACHE_VERSION = 2

const parse = (text: string): HistoryData => {
  const data = JSON.parse(text) as HistoryData
  if (!Array.isArray(data?.trains)) throw new Error('历史数据格式不正确')
  return data
}

export const getCachedHistory = () => {
  if (memory) return memory
  try {
    const raw = uni.getStorageSync(CACHE_KEY)
    if (!raw) return null
    const data = parse(String(raw))
    if (Number(data.version) < CACHE_VERSION) return null
    memory = data
  } catch {
    memory = null
  }
  return memory
}

/** 优先用缓存立刻返回，同时拉远端更新；force 时强制以远端为准 */
export const loadHistory = async (force = false): Promise<HistoryData> => {
  if (!force && memory) return memory
  if (loading) return loading
  const cached = getCachedHistory()
  loading = (async () => {
    try {
      const text = await fetchRepoFile(HISTORY_FILE_PATH)
      const data = parse(text)
      memory = data
      uni.setStorageSync(CACHE_KEY, text)
      return data
    } catch (err) {
      if (cached) return cached
      throw err
    }
  })().finally(() => {
    loading = null
  })
  return loading
}

/** 把本地缓存的历史数据整份备份到仓库，覆盖远端 willpower-fit.json */
export const exportHistory = async () => {
  const current = getCachedHistory()
  if (!current) throw new Error('本地还没有历史数据，请先拉取')
  await exportToRepo(getHistoryJson(), HISTORY_FILE_PATH)
  return current
}

/** 当前历史数据的 JSON 文本，用于备份页统一上传 */
export const getHistoryJson = () => {
  const current = getCachedHistory()
  if (!current) throw new Error('本地还没有健身历史数据')
  return JSON.stringify(current)
}

/** 用备份文本覆盖本地缓存，用于备份页拉取恢复 */
export const restoreHistory = (text: string) => {
  const data = parse(text)
  memory = data
  uni.setStorageSync(CACHE_KEY, text)
  return data
}

const writeTrains = (base: HistoryData, trains: HistoryTrain[]): HistoryData => {
  const dates = trains.map((item) => item.date).sort()
  const next: HistoryData = {
    ...base,
    version: 2,
    scope: 'fit',
    trains,
    count: trains.length,
    range: dates.length ? [dates[0], dates[dates.length - 1]] : base.range,
  }
  memory = next
  uni.setStorageSync(CACHE_KEY, JSON.stringify(next))
  return next
}

const emptyHistory = (date: string): HistoryData => ({
  version: 2,
  scope: 'fit',
  count: 0,
  range: [date, date],
  trains: [],
})

/**
 * 追加一条在本 App 内完成的训练。
 * 若本地还没有历史缓存，则以空骨架初始化，保证新训练立刻能在历史页/详情页看到。
 * 注意：之后从 Gitee 强制拉取会以远端为准，需要备份时调用 exportHistory。
 */
export const appendLocalTrain = (train: HistoryTrain): HistoryData => {
  const current = getCachedHistory()
  const base = current ?? emptyHistory(train.date)
  return writeTrains(base, [...base.trains, train])
}

/** 新增或按 id 覆盖一条训练（编辑数据 / 移动到某天共用） */
export const upsertLocalTrain = (train: HistoryTrain): HistoryData => {
  const current = getCachedHistory()
  const base = current ?? emptyHistory(train.date)
  const index = base.trains.findIndex((item) => item.id === train.id)
  if (index >= 0) {
    const trains = base.trains.slice()
    trains[index] = train
    return writeTrains(base, trains)
  }
  return writeTrains(base, [...base.trains, train])
}

/** 删除一条训练记录 */
export const deleteLocalTrain = (id: string): HistoryData | null => {
  const current = getCachedHistory()
  if (!current) return null
  return writeTrains(current, current.trains.filter((item) => item.id !== id))
}

/**
 * 模版改色后，把同模版的历史训练配色同步过去（手动改过颜色的记录保留原色）。
 * 只更新本地缓存，随后导出历史备份时会把新颜色一起写入仓库。
 */
export const syncTemplateColorToHistory = (template: { id: string; name?: string; color?: string }) => {
  const current = getCachedHistory()
  const color = template.color
  if (!current || !color) return 0
  let changed = 0
  const trains = current.trains.map((train) => {
    if (train.colorCustom) return train
    const sameTemplate =
      train.templateId === template.id ||
      (!!template.name && (train.templateKey === template.name || train.title === template.name))
    if (!sameTemplate || train.color === color) return train
    changed++
    return { ...train, color }
  })
  if (changed) writeTrains(current, trains)
  return changed
}

/** 复制一条训练到某天：生成新 id，用时/起止时间按原记录平移 */
export const copyTrainToDate = (train: HistoryTrain, date: string): HistoryTrain => {
  const [year, month, day] = date.split('-').map(Number)
  const startBase = train.start ? train.start : Date.now()
  const startDate = new Date(startBase)
  const start = new Date(year, month - 1, day, startDate.getHours(), startDate.getMinutes(), startDate.getSeconds()).getTime()
  const duration = train.duration || (train.start && train.end ? Math.round((train.end - train.start) / 1000) : 0)
  const copy: HistoryTrain = JSON.parse(JSON.stringify(train))
  copy.id = `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`
  copy.date = date
  copy.start = train.start ? start : 0
  copy.end = train.start ? start + duration * 1000 : 0
  return copy
}

/** 按日期分组，日期 -> 当天的训练（可能多条） */
export const groupByDate = (trains: HistoryTrain[]) => {
  const map = new Map<string, HistoryTrain[]>()
  trains.forEach((train) => {
    const list = map.get(train.date) || []
    list.push(train)
    map.set(train.date, list)
  })
  return map
}

export const monthKeyOf = (date: string) => date.slice(0, 7)
