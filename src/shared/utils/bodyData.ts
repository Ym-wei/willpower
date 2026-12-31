/**
 * 身体数据：本地存储、角色（档案）管理与指标定义
 *
 * 角色档案（wp_body_profiles_v1）：
 * { activeId: 'me', profiles: [{ id, name, records: BodyRecord[] }] }
 * 每条记录：{ date: 'YYYY-MM-DD', values: { weight: 70, forearm: 35 }, updatedAt: 1700000000000 }
 * 体重统一按 kg 保存，围度/身高按 cm
 * 展示时按需换算（斤 = kg * 2）；BMI 不落库，由体重 + 最近一次身高自动计算
 * 默认没有任何角色（profiles: []），需要用户先新增；旧数据 wp_body_records_v1 首次读取时自动迁移到角色「我」
 */

export type BodyMetricKey =
  | 'weight'
  | 'bmi'
  | 'height'
  | 'neck'
  | 'arm'
  | 'hip'
  | 'calf'
  | 'shoulder'
  | 'chest'
  | 'waist'
  | 'thigh'
  | 'forearm'

export interface BodyMetricDef {
  key: BodyMetricKey
  label: string
  /** 展示单位（体重会随 公斤/斤 切换） */
  unit: string
}

export interface BodyMetricGroup {
  key: string
  title: string
  hint: string
  metrics: BodyMetricDef[]
}

/** 常规身体成分指标（BMI 由体重 + 身高自动推导） */
const COMPOSITION_METRICS: BodyMetricDef[] = [
  { key: 'weight', label: '体重', unit: 'kg' },
  { key: 'bmi', label: 'BMI', unit: 'kg/m²' },
  { key: 'height', label: '身高', unit: 'cm' },
]

/** 围度类指标 */
const GIRTH_METRICS: BodyMetricDef[] = [
  { key: 'neck', label: '脖围', unit: 'cm' },
  { key: 'arm', label: '臂围', unit: 'cm' },
  { key: 'hip', label: '臀围', unit: 'cm' },
  { key: 'calf', label: '小腿', unit: 'cm' },
  { key: 'shoulder', label: '肩宽', unit: 'cm' },
  { key: 'chest', label: '胸围', unit: 'cm' },
  { key: 'waist', label: '腰围', unit: 'cm' },
  { key: 'thigh', label: '腿围', unit: 'cm' },
  { key: 'forearm', label: '小臂', unit: 'cm' },
]

export const BODY_METRIC_GROUPS: BodyMetricGroup[] = [
  { key: 'composition', title: '身体成分', hint: '身高 + 体重自动算 BMI', metrics: COMPOSITION_METRICS },
  { key: 'girth', title: '围度', hint: '单位 cm', metrics: GIRTH_METRICS },
]

/** 左栏指标（扁平顺序，与弹层分组顺序一致） */
export const BODY_METRICS: BodyMetricDef[] = [...COMPOSITION_METRICS, ...GIRTH_METRICS]

export const BODY_METRIC_MAP: Record<BodyMetricKey, BodyMetricDef> = BODY_METRICS.reduce(
  (acc, item) => {
    acc[item.key] = item
    return acc
  },
  {} as Record<BodyMetricKey, BodyMetricDef>
)

/** 由其它指标推导、不需要手动录入的指标 */
export const BODY_DERIVED_KEYS: BodyMetricKey[] = ['bmi']
export const isDerivedBodyMetric = (key: BodyMetricKey) => BODY_DERIVED_KEYS.includes(key)

export type BodyRecordValues = Partial<Record<BodyMetricKey, number>>

export interface BodyRecord {
  date: string
  values: BodyRecordValues
  updatedAt: number
}

export type BodyGender = 'male' | 'female'

export interface BodyProfile {
  id: string
  name: string
  /** 基础信息：性别 */
  gender?: BodyGender
  /** 基础信息：出生日期 YYYY-MM-DD */
  birthDate?: string
  records: BodyRecord[]
}

export interface BodyProfileExtraInfo {
  gender?: BodyGender | ''
  birthDate?: string
}

export interface BodyProfilesState {
  activeId: string
  profiles: BodyProfile[]
}

const PROFILES_KEY = 'wp_body_profiles_v1'
const LEGACY_RECORDS_KEY = 'wp_body_records_v1'
const UNIT_KEY = 'wp_body_weight_unit_v1'
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const NAME_MAX = 8

const round2 = (value: number) => Math.round(value * 100) / 100

const normalizeGender = (raw: any): BodyGender | undefined =>
  raw === 'male' || raw === 'female' ? raw : undefined

const normalizeBirthDate = (raw: any): string | undefined => {
  const text = String(raw ?? '').trim()
  if (!DATE_RE.test(text)) return undefined
  const [year, month, day] = text.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined
  }
  return text
}

/** 由出生日期计算周岁；未填写或格式错误返回 null */
export const calcAgeFromBirthDate = (birthDate?: string): number | null => {
  if (!birthDate || !DATE_RE.test(birthDate)) return null
  const [year, month, day] = birthDate.split('-').map(Number)
  const now = new Date()
  let age = now.getFullYear() - year
  if (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day)) {
    age -= 1
  }
  return age >= 0 && age < 150 ? age : null
}

const sanitizeValues = (raw: any): BodyRecordValues => {
  const out: BodyRecordValues = {}
  if (!raw || typeof raw !== 'object') return out
  for (const metric of BODY_METRICS) {
    if (isDerivedBodyMetric(metric.key)) continue
    const value = raw[metric.key]
    if (value === '' || value === null || value === undefined) continue
    const num = Number(value)
    if (Number.isFinite(num) && num > 0) out[metric.key] = round2(num)
  }
  return out
}

const normalizeList = (raw: any): BodyRecord[] => {
  if (!Array.isArray(raw)) return []
  const map = new Map<string, BodyRecord>()
  for (const item of raw) {
    if (!item || typeof item.date !== 'string' || !DATE_RE.test(item.date)) continue
    const values = sanitizeValues(item.values)
    if (!Object.keys(values).length) continue
    map.set(item.date, {
      date: item.date,
      values,
      updatedAt: Number(item.updatedAt) || 0,
    })
  }
  return Array.from(map.values()).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
}

const readStorage = (key: string): any => {
  try {
    const raw = uni.getStorageSync(key)
    if (!raw) return null
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    return null
  }
}

const normalizeProfiles = (raw: any): BodyProfilesState | null => {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.profiles)) return null
  const list = raw.profiles
  const seen = new Set<string>()
  const profiles: BodyProfile[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const id = typeof item.id === 'string' && item.id ? item.id : `p_${profiles.length}`
    if (seen.has(id)) continue
    seen.add(id)
    const name = String(item.name ?? '').trim().slice(0, NAME_MAX) || `角色${profiles.length + 1}`
    const profile: BodyProfile = { id, name, records: normalizeList(item.records) }
    const gender = normalizeGender(item.gender)
    const birthDate = normalizeBirthDate(item.birthDate)
    if (gender) profile.gender = gender
    if (birthDate) profile.birthDate = birthDate
    profiles.push(profile)
  }
  let activeId = typeof raw.activeId === 'string' ? raw.activeId : ''
  if (!profiles.length) activeId = ''
  else if (!profiles.some((p) => p.id === activeId)) activeId = profiles[0].id
  return { activeId, profiles }
}

const writeState = (state: BodyProfilesState): BodyProfilesState => {
  try {
    uni.setStorageSync(PROFILES_KEY, JSON.stringify(state))
  } catch (e) {
    console.error('save body profiles error:', e)
  }
  return state
}

const readState = (): BodyProfilesState => {
  const parsed = normalizeProfiles(readStorage(PROFILES_KEY))
  if (parsed) return parsed
  // 首次使用：默认没有任何角色，需要用户先新增；
  // 若旧版存有单份记录（wp_body_records_v1），自动迁移到角色「我」避免丢数据
  const legacy = normalizeList(readStorage(LEGACY_RECORDS_KEY))
  const state: BodyProfilesState = legacy.length
    ? { activeId: 'me', profiles: [{ id: 'me', name: '我', records: legacy }] }
    : { activeId: '', profiles: [] }
  const written = writeState(state)
  try {
    uni.removeStorageSync(LEGACY_RECORDS_KEY)
  } catch {
    // ignore
  }
  return written
}

const activeProfileOf = (state: BodyProfilesState): BodyProfile | null =>
  state.profiles.find((p) => p.id === state.activeId) || state.profiles[0] || null

const profileOf = (state: BodyProfilesState, profileId?: string): BodyProfile | null => {
  if (profileId) return state.profiles.find((p) => p.id === profileId) || activeProfileOf(state)
  return activeProfileOf(state)
}

/* ============================================================
 * 角色（档案）
 * ============================================================ */

export const getBodyProfilesState = (): BodyProfilesState => readState()

export const getActiveBodyProfile = (): BodyProfile | null => activeProfileOf(readState())

export const setActiveBodyProfile = (id: string): BodyProfilesState => {
  const state = readState()
  if (state.profiles.some((p) => p.id === id)) state.activeId = id
  return writeState(state)
}

export interface RoleResult {
  ok: boolean
  message?: string
  profile?: BodyProfile
}

const genProfileId = (state: BodyProfilesState): string => {
  const base = `p_${Date.now().toString(36)}`
  let id = base
  let n = 0
  while (state.profiles.some((p) => p.id === id)) {
    n += 1
    id = `${base}_${n}`
  }
  return id
}

export const addBodyProfile = (rawName: string, extra?: BodyProfileExtraInfo): RoleResult => {
  const name = String(rawName ?? '').trim().slice(0, NAME_MAX)
  if (!name) return { ok: false, message: '请输入角色名称' }
  const state = readState()
  if (state.profiles.some((p) => p.name === name)) return { ok: false, message: `已有角色「${name}」` }
  const profile: BodyProfile = { id: genProfileId(state), name, records: [] }
  const gender = normalizeGender(extra?.gender)
  const birthDate = normalizeBirthDate(extra?.birthDate)
  if (gender) profile.gender = gender
  if (birthDate) profile.birthDate = birthDate
  const wasEmpty = state.profiles.length === 0
  state.profiles.push(profile)
  if (wasEmpty) state.activeId = profile.id
  writeState(state)
  return { ok: true, profile }
}

/** 更新角色基础信息（名称、性别、出生日期） */
export const updateBodyProfileInfo = (
  id: string,
  rawName: string,
  extra?: BodyProfileExtraInfo,
): RoleResult => {
  const name = String(rawName ?? '').trim().slice(0, NAME_MAX)
  if (!name) return { ok: false, message: '请输入角色名称' }
  const state = readState()
  const profile = state.profiles.find((p) => p.id === id)
  if (!profile) return { ok: false, message: '角色不存在' }
  if (state.profiles.some((p) => p.id !== id && p.name === name)) {
    return { ok: false, message: `已有角色「${name}」` }
  }
  profile.name = name
  const gender = normalizeGender(extra?.gender)
  const birthDate = normalizeBirthDate(extra?.birthDate)
  if (gender) profile.gender = gender
  else delete profile.gender
  if (birthDate) profile.birthDate = birthDate
  else delete profile.birthDate
  writeState(state)
  return { ok: true, profile }
}

export const renameBodyProfile = (id: string, rawName: string): RoleResult => {
  const name = String(rawName ?? '').trim().slice(0, NAME_MAX)
  if (!name) return { ok: false, message: '请输入角色名称' }
  const state = readState()
  const profile = state.profiles.find((p) => p.id === id)
  if (!profile) return { ok: false, message: '角色不存在' }
  if (name === profile.name) return { ok: true, profile }
  if (state.profiles.some((p) => p.id !== id && p.name === name)) return { ok: false, message: `已有角色「${name}」` }
  profile.name = name
  writeState(state)
  return { ok: true, profile }
}

export const deleteBodyProfile = (id: string): RoleResult => {
  const state = readState()
  const index = state.profiles.findIndex((p) => p.id === id)
  if (index < 0) return { ok: false, message: '角色不存在' }
  state.profiles.splice(index, 1)
  if (state.activeId === id) {
    state.activeId = state.profiles.length ? state.profiles[Math.min(index, state.profiles.length - 1)].id : ''
  }
  writeState(state)
  return { ok: true }
}

/* ============================================================
 * 身体数据记录（按角色隔离；不传 profileId 时取当前角色）
 * ============================================================ */

/** 全部记录（按日期升序） */
export const getBodyRecords = (profileId?: string): BodyRecord[] => {
  const profile = profileOf(readState(), profileId)
  return profile ? profile.records : []
}

export const getBodyRecord = (date: string, profileId?: string): BodyRecord | null => {
  const records = getBodyRecords(profileId)
  for (const record of records) {
    if (record.date === date) return record
  }
  return null
}

/** 保存某一天的数据：整日覆盖，空值视为删除该项；全部为空则删除当天记录 */
export const saveBodyRecord = (date: string, values: BodyRecordValues, profileId?: string): BodyRecord[] => {
  const state = readState()
  const profile = profileOf(state, profileId)
  if (!profile) return []
  const list = profile.records.filter((item) => item.date !== date)
  const clean = sanitizeValues(values)
  if (Object.keys(clean).length) {
    list.push({ date, values: clean, updatedAt: Date.now() })
  }
  list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  profile.records = list
  writeState(state)
  return list
}

export const deleteBodyRecord = (date: string, profileId?: string): BodyRecord[] => {
  const state = readState()
  const profile = profileOf(state, profileId)
  if (!profile) return []
  profile.records = profile.records.filter((item) => item.date !== date)
  writeState(state)
  return profile.records
}

/** 体重单位偏好：kg / jin */
export const getBodyWeightUnit = (): 'kg' | 'jin' => {
  try {
    return uni.getStorageSync(UNIT_KEY) === 'jin' ? 'jin' : 'kg'
  } catch {
    return 'kg'
  }
}

export const setBodyWeightUnit = (unit: 'kg' | 'jin') => {
  try {
    uni.setStorageSync(UNIT_KEY, unit)
  } catch {
    // ignore
  }
}

/* ============================================================
 * 备份（随 willpower-data.json 的 body 字段一起导出 / 恢复）
 * ============================================================ */

export interface BodyBackupData {
  version: number
  weightUnit: 'kg' | 'jin'
  activeId: string
  profiles: BodyProfile[]
}

/** 导出身体数据（角色 + 各角色记录 + 体重单位偏好） */
export const exportBodyBackup = (): BodyBackupData => {
  const state = readState()
  return {
    version: 1,
    weightUnit: getBodyWeightUnit(),
    activeId: state.activeId,
    profiles: state.profiles,
  }
}

/** 判断备份内容里是否带身体数据（旧备份没有该字段） */
export const hasBodyBackupData = (raw: any): boolean => !!raw && typeof raw === 'object' && Array.isArray(raw.profiles)

/** 从备份恢复身体数据：整体覆盖本地角色与记录，返回恢复后的角色数；无效返回 -1 */
export const importBodyBackup = (raw: any): number => {
  const state = normalizeProfiles(raw)
  if (!state) return -1
  writeState(state)
  if (raw.weightUnit === 'jin' || raw.weightUnit === 'kg') setBodyWeightUnit(raw.weightUnit)
  return state.profiles.length
}