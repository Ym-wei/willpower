/**
 * 动作配图映射：训记动作 key -> 动图文件名
 * 本地存一份，另可整份存到 Gitee 仓库的 willpower-map.json，和备份文件同一套存取方式
 */

import { EXERCISE_CATALOG } from '../constant/exerciseCatalog'
import { FIT_MAP_SEED } from '../constant/fitMapSeed'
import { exportToRepo, fetchRepoFile } from './repoBackup'

export const MAP_FILE_PATH = 'willpower-map.json'
const STORAGE_KEY = 'wp_fit_map'

export interface FitMapItem {
  key: string
  name: string
  part: string
  /** 动图文件名，形如 xxx.webp */
  asset: string
}

export interface FitMapData {
  version: number
  /** 固定为 map，用于识别文件类型 */
  scope: string
  exportedAt?: string
  count: number
  items: FitMapItem[]
}

/** key -> 动作名与部位，备份时补全可读信息 */
const META = new Map<string, { name: string; part: string }>()
EXERCISE_CATALOG.forEach((part) => {
  part.items.forEach((item) => META.set(item.key, { name: item.name, part: part.label }))
})

let memory: Record<string, string> | null = null

const readStorage = (): Record<string, string> | null => {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(String(raw)) as Record<string, string>
    return data && typeof data === 'object' ? data : null
  } catch {
    return null
  }
}

/** 当前映射：本地改动优先，其次用预置的初始映射 */
export const getMap = () => {
  if (!memory) memory = readStorage() || { ...FIT_MAP_SEED }
  return memory
}

export const getBinding = (key: string) => getMap()[key] || ''

export const setBinding = (key: string, asset: string) => {
  const map = { ...getMap() }
  if (asset) map[key] = asset
  else delete map[key]
  memory = map
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(map))
  return map
}

export const countBound = () => Object.keys(getMap()).length

const parse = (text: string) => {
  const data = JSON.parse(text) as FitMapData
  if (!Array.isArray(data?.items)) throw new Error('配图数据格式不正确')
  const map: Record<string, string> = {}
  data.items.forEach((item) => {
    if (item?.key && item?.asset) map[item.key] = item.asset
  })
  return map
}

/** 读仓库里的配图文件，覆盖本地 */
export const pullMap = async () => {
  const map = parse(await fetchRepoFile(MAP_FILE_PATH))
  memory = map
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(map))
  return map
}

/** 当前映射的 JSON 文本，用于备份 */
export const getMapJson = () => {
  const map = getMap()
  const items: FitMapItem[] = Object.keys(map).map((key) => ({
    key,
    name: META.get(key)?.name || key,
    part: META.get(key)?.part || '',
    asset: map[key],
  }))
  const data: FitMapData = {
    version: 1,
    scope: 'map',
    exportedAt: new Date().toISOString(),
    count: items.length,
    items,
  }
  return JSON.stringify(data)
}

/** 把本地映射整份上传，覆盖仓库里的 willpower-map.json */
export const pushMap = () => exportToRepo(getMapJson(), MAP_FILE_PATH)

/** 用备份文本覆盖本地，用于备份页拉取恢复 */
export const restoreMap = (text: string) => {
  const map = parse(text)
  memory = map
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(map))
  return map
}
