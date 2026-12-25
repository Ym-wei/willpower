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
}

export interface HistoryMovement {
  key: string
  /** 动作中文名 */
  name: string
  /** 绑定的动作库动图相对路径，空串表示动作库里没有 */
  file?: string
  /** 重量单位，kg / km */
  unit: string
  /** 本次容量 */
  volume: number
  /** 是否为有氧类 */
  cardio: boolean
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
