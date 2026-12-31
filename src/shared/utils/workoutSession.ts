/**
 * 训练进行页的草稿模型与落库转换：
 * 模板（计划） -> 可编辑草稿 -> HistoryTrain（健身历史可识别的结构）。
 * 训练中页、编辑数据页、模板编辑页共用这一份结构。
 */
import { formatDate } from './date'
import { estimateTrainCalories } from './calorie'
import {
  resolveCardioUnit,
  resolveMovementKind,
  type MovementKind,
} from '../constant/officialMovementType'
import type { HistoryMovement, HistorySet, HistoryTrain } from './historySource'
import type { TemplateMovementSeed, TemplateSetSeed, WorkoutTemplate } from './templateStore'

export interface DraftSet {
  weight: string
  reps: string
  done: boolean
  /** 热身组 */
  warm?: boolean
  /** 递减组 */
  drop?: boolean
  /** RPE 用力程度，如 6~10 */
  rpe?: string
  /** 有氧组的用时文本，如 20:07 */
  duration?: string
  /** 完成后休息计时的时长文本，如 01:00 */
  timeText?: string
}

export interface DraftMovement {
  key: string
  name: string
  /** 力量为重量单位（kg/lbs）；有氧为主指标单位（km/次/层） */
  unit: string
  /** 有氧记录动作（主指标 + 用时） */
  cardio: boolean
  /** 官方动作类型：cardio 有氧记录 / record 仅计时 */
  exetype?: 'cardio' | 'record'
  /** 单边训练（容量 ×2） */
  singleSide?: boolean
  restTime: number
  note?: string
  sets: DraftSet[]
}

export const draftKind = (movement: { key?: string; exetype?: string; cardio?: boolean }): MovementKind =>
  resolveMovementKind(movement)

export const toInputNumber = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) return ''
  return String(Math.round(value * 100) / 100)
}

/** 从模板生成一次训练的可编辑草稿；factor 为重量系数（如 0.9） */
export const createDraft = (template: WorkoutTemplate, factor = 1): DraftMovement[] =>
  template.movements.map((movement) => {
    const kind = resolveMovementKind(movement)
    const cardio = kind === 'cardio'
    const record = kind === 'record'
    const unit =
      kind === 'cardio'
        ? resolveCardioUnit(movement.key, movement.sets[0]?.unit || 'km')
        : movement.sets[0]?.unit || 'kg'
    const sets: DraftSet[] = movement.sets.length
      ? movement.sets.map((set) => ({
          weight: toInputNumber(set.weight * (kind === 'weight' ? factor : 1)),
          reps: toInputNumber(set.reps),
          done: false,
          warm: set.setType === '热',
        }))
      : [{ weight: '', reps: '', done: false }]
    return {
      key: movement.key,
      name: movement.name,
      unit,
      cardio,
      ...(record ? { exetype: 'record' as const } : cardio ? { exetype: 'cardio' as const } : {}),
      restTime: movement.restTime || 0,
      note: movement.note || '',
      sets,
    }
  })

/** 已落库的训练记录 -> 可编辑草稿（编辑数据页使用） */
export const draftFromTrain = (train: HistoryTrain): DraftMovement[] =>
  train.movements.map((movement) => {
    const kind = resolveMovementKind(movement)
    const cardio = kind === 'cardio'
    const record = kind === 'record'
    return {
      key: movement.key,
      name: movement.name,
      unit:
        kind === 'cardio'
          ? resolveCardioUnit(movement.key, movement.unit || 'km')
          : movement.unit || 'kg',
      cardio,
      ...(record ? { exetype: 'record' as const } : cardio ? { exetype: 'cardio' as const } : {}),
      restTime: movement.restTime || 0,
      sets: movement.sets.length
        ? movement.sets.map((set) => ({
            weight: record ? '' : toInputNumber(set.w),
            reps: record ? '' : toInputNumber(set.r),
            done: true,
            warm: !!set.warm,
            duration: set.tl ? String(set.tl).replace(/s$/i, '') : undefined,
          }))
        : [{ weight: '', reps: '', done: true }],
    }
  })

/** 训练记录 -> 模板草稿（用于「存为模版」） */
export const trainToTemplate = (train: HistoryTrain, id: string, name: string): WorkoutTemplate => {
  const movements: TemplateMovementSeed[] = train.movements.map((movement) => {
    const kind = resolveMovementKind(movement)
    const sets: TemplateSetSeed[] = movement.sets.map((set) => {
      const seed: TemplateSetSeed = {
        weight: kind === 'record' ? 0 : set.w || 0,
        reps: kind === 'weight' ? set.r || 0 : 0,
        unit: movement.unit || 'kg',
      }
      if (set.warm) seed.setType = '热'
      if (set.tl) seed.time = parseInt(String(set.tl).replace(/s$/i, ''), 10) || 0
      return seed
    })
    const item: TemplateMovementSeed = {
      key: movement.key,
      name: movement.name,
      sets,
    }
    if (kind === 'cardio') {
      item.cardio = true
      item.exetype = 'cardio'
    } else if (kind === 'record') {
      item.exetype = 'record'
    }
    if (movement.restTime) item.restTime = movement.restTime
    return item
  })
  return {
    id,
    name,
    color: train.color || '#4c8bf5',
    folderId: '',
    folderName: '',
    order: 99,
    version: 1,
    movements,
  }
}

export const countDoneSets = (draft: DraftMovement[]) =>
  draft.reduce((sum, movement) => sum + movement.sets.filter((set) => set.done).length, 0)

export const countAllSets = (draft: DraftMovement[]) =>
  draft.reduce((sum, movement) => sum + movement.sets.length, 0)

export const countDoneMovements = (draft: DraftMovement[]) =>
  draft.filter((movement) => movement.sets.length > 0 && movement.sets.every((set) => set.done)).length

export const setVolume = (set: DraftSet) => {
  const weight = parseFloat(set.weight) || 0
  const reps = parseInt(set.reps, 10) || 0
  return weight * reps
}

/** 已完成容量（只算打了勾的组） */
export const draftDoneVolume = (draft: DraftMovement[]) =>
  draft.reduce(
    (sum, movement) => sum + movement.sets.filter((set) => set.done).reduce((acc, set) => acc + setVolume(set), 0),
    0
  )

/** 计划容量（模板全部组 weight × reps） */
export const draftTargetVolume = (draft: DraftMovement[]) =>
  draft.reduce((sum, movement) => sum + movement.sets.reduce((acc, set) => acc + setVolume(set), 0), 0)

/** 单个动作已完成 / 计划容量 */
export const movementDoneVolume = (movement: DraftMovement) =>
  movement.sets.filter((set) => set.done).reduce((sum, set) => sum + setVolume(set), 0)

export const movementTargetVolume = (movement: DraftMovement) =>
  movement.sets.reduce((sum, set) => sum + setVolume(set), 0)

/** 数字展示：容量整数不带小数，带小数时保留 1 位；训练中页显示 1 位小数（0.0/3040.0） */
export const formatVolume = (value: number, fixed = false) => {
  if (!Number.isFinite(value)) return '0'
  if (fixed) return value.toFixed(1)
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100)
}

/** 把草稿里打了勾的组转成历史动作集合 */
const collectDoneMovements = (draft: DraftMovement[]) => {
  const movements: HistoryMovement[] = []
  let setCount = 0
  let volume = 0

  draft.forEach((movement) => {
    const kind = resolveMovementKind(movement)
    const isCardio = kind === 'cardio'
    const isRecord = kind === 'record'
    const doneSets = movement.sets.filter((set) => set.done)
    if (!doneSets.length) return

    const sets: HistorySet[] = doneSets.map((set) => {
      const w = parseFloat(set.weight) || 0
      const r = parseInt(set.reps, 10) || 0
      const item: HistorySet = isCardio ? { w, r: 0 } : isRecord ? { w: 0, r: 0 } : { w, r }
      if (set.warm) item.warm = true
      if ((isCardio || isRecord) && set.duration) item.tl = set.duration
      if (set.timeText) {
        const restSeconds = parseDuration(set.timeText)
        if (restSeconds) item.rest = restSeconds
      }
      return item
    })
    const movementVolume = sets.reduce((sum, set) => sum + set.w * set.r, 0)
    setCount += sets.length
    volume += movementVolume

    movements.push({
      key: movement.key,
      name: movement.name,
      unit: isRecord ? 'kg' : movement.unit,
      volume: movementVolume,
      cardio: isCardio,
      ...(isRecord ? { exetype: 'record' } : isCardio ? { exetype: 'cardio' } : {}),
      sets,
      ...(movement.restTime ? { restTime: movement.restTime } : {}),
    })
  })

  return { movements, setCount, volume }
}

/** 把完成的草稿转成历史训练；一组都没完成时返回 null */
export const buildTrainFromDraft = (
  template: WorkoutTemplate,
  draft: DraftMovement[],
  startedAt: number,
  endedAt: number
): HistoryTrain | null => {
  const { movements, setCount, volume } = collectDoneMovements(draft)
  if (!movements.length) return null
  const duration = Math.max(1, Math.round((endedAt - startedAt) / 1000))

  return {
    id: `local-${endedAt}`,
    date: formatDate(endedAt, 'YYYY-mm-dd'),
    start: startedAt,
    end: endedAt,
    duration,
    title: template.name,
    templateKey: template.name,
    templateId: template.id,
    color: template.color,
    note: '',
    calorie: estimateTrainCalories({ start: startedAt, end: endedAt, duration, movements }),
    volume,
    setCount,
    movements,
  }
}

/** 编辑已有训练：保留 id / 日期 / 起止时间，用草稿里的组覆盖动作明细 */
export const applyDraftToTrain = (base: HistoryTrain, draft: DraftMovement[], title: string, note?: string): HistoryTrain => {
  const { movements, setCount, volume } = collectDoneMovements(draft)
  return {
    ...base,
    title: title.trim() || base.title,
    note: note === undefined ? base.note : note,
    volume,
    setCount,
    movements,
  }
}

/** 从动作库条目新建一个草稿动作（添加动作 / 替换动作共用） */
export const createDraftMovement = (item: { key: string; name: string }, sets = 4): DraftMovement => {
  const kind = resolveMovementKind({ key: item.key })
  const isCardio = kind === 'cardio'
  const isRecord = kind === 'record'
  const unit = isCardio ? resolveCardioUnit(item.key) : 'kg'
  const count = isCardio || isRecord ? 1 : Math.max(1, sets)
  return {
    key: item.key,
    name: item.name,
    unit,
    cardio: isCardio,
    ...(isRecord ? { exetype: 'record' as const } : isCardio ? { exetype: 'cardio' as const } : {}),
    restTime: 0,
    note: '',
    sets: Array.from({ length: count }, () => ({ weight: '', reps: '', done: false })),
  }
}

/** 替换动作时同步官方记录类型（并清掉旧动作组里的数值） */
export const applyMovementMeta = (target: DraftMovement, item: { key: string; name: string }) => {
  const kind = resolveMovementKind({ key: item.key })
  target.key = item.key
  target.name = item.name
  target.cardio = kind === 'cardio'
  if (kind === 'record') {
    target.exetype = 'record'
    target.unit = 'kg'
  } else if (kind === 'cardio') {
    target.exetype = 'cardio'
    target.unit = resolveCardioUnit(item.key)
  } else {
    target.exetype = undefined
    target.unit = 'kg'
  }
  if (kind !== 'weight') target.singleSide = false
  target.sets.forEach((set) => {
    set.weight = ''
    set.reps = ''
    set.duration = undefined
    set.warm = false
    set.drop = false
    set.rpe = undefined
  })
}

/** 草稿动作 -> 模板动作（模板编辑页保存时使用） */
export const draftToTemplateMovement = (movement: DraftMovement): TemplateMovementSeed => {
  const kind = resolveMovementKind(movement)
  const isCardio = kind === 'cardio'
  const isRecord = kind === 'record'
  const unit = isCardio ? movement.unit || resolveCardioUnit(movement.key) : movement.unit || 'kg'
  const sets: TemplateSetSeed[] = movement.sets.map((set) => {
    const seed: TemplateSetSeed = {
      weight: isRecord ? 0 : parseFloat(set.weight) || 0,
      reps: kind === 'weight' ? parseInt(set.reps, 10) || 0 : 0,
      unit,
    }
    if (set.warm) seed.setType = '热'
    else if (set.drop) seed.setType = '递'
    if (set.rpe) seed.rpe = set.rpe
    if ((isCardio || isRecord) && set.duration) {
      const seconds = parseDuration(set.duration)
      if (seconds) seed.time = seconds
    }
    return seed
  })
  const item: TemplateMovementSeed = { key: movement.key, name: movement.name, sets }
  if (isCardio) {
    item.cardio = true
    item.exetype = 'cardio'
  } else if (isRecord) {
    item.exetype = 'record'
  }
  if (movement.singleSide) item.singleSide = true
  if (movement.restTime) item.restTime = movement.restTime
  if (movement.note) item.note = movement.note
  return item
}

/** 模板动作 -> 模板编辑页草稿（不勾选完成态） */
export const templateToEditDraft = (tpl: WorkoutTemplate): DraftMovement[] =>
  tpl.movements.map((movement) => {
    const kind = resolveMovementKind(movement)
    const isCardio = kind === 'cardio'
    const isRecord = kind === 'record'
    return {
      key: movement.key,
      name: movement.name,
      unit: isCardio
        ? resolveCardioUnit(movement.key, movement.sets[0]?.unit || 'km')
        : kind === 'record'
          ? 'kg'
          : movement.sets[0]?.unit || 'kg',
      cardio: isCardio,
      ...(isRecord ? { exetype: 'record' as const } : isCardio ? { exetype: 'cardio' as const } : {}),
      singleSide: !!movement.singleSide,
      restTime: movement.restTime || 0,
      note: movement.note || '',
      sets: movement.sets.length
        ? movement.sets.map((set) => ({
            weight: isRecord ? '' : toInputNumber(set.weight),
            reps: kind === 'weight' ? toInputNumber(set.reps) : '',
            done: false,
            warm: set.setType === '热',
            drop: set.setType === '递',
            rpe: set.rpe ? String(set.rpe) : undefined,
            duration: set.time ? formatDuration(set.time) : undefined,
          }))
        : [{ weight: '', reps: '', done: false }],
    }
  })

export const formatDuration = (seconds: number) => {
  const total = Math.max(0, Math.round(seconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const pad = (value: number) => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${pad(minutes)}:${pad(secs)}`
}

/** 有氧/计时动作卡片上的中文用时，如 10分44秒 */
export const formatCardioDuration = (seconds: number) => {
  const total = Math.max(0, Math.round(seconds))
  if (!total) return ''
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const secs = total % 60
  if (hours > 0) return `${hours}小时${minutes > 0 ? `${minutes}分` : ''}`
  if (minutes > 0) return `${minutes}分${secs > 0 ? `${secs}秒` : ''}`
  return `${secs}秒`
}

/** 动作主指标单位：力量 kg/lbs，有氧 km/次/层 */
export const movementUnit = (movement: { key?: string; unit?: string; cardio?: boolean; exetype?: string }) => {
  const kind = resolveMovementKind(movement)
  if (kind === 'cardio') return resolveCardioUnit(movement.key, movement.unit || 'km')
  return movement.unit || 'kg'
}

/** 动作卡片副标题：力量 N组；有氧 距离/次数 + 用时；计时 仅用时 */
export const movementSummaryText = (
  movement: { key?: string; unit?: string; cardio?: boolean; exetype?: string; singleSide?: boolean; sets: { weight?: string; reps?: string; duration?: string }[] }
) => {
  const kind = resolveMovementKind(movement)
  if (kind === 'weight') return `${movement.sets.length}组`
  const total = movement.sets.reduce((sum, set) => sum + parseDuration(set.duration || ''), 0)
  const durationText = total ? formatCardioDuration(total) : ''
  if (kind === 'record') return durationText ? `用时 ${durationText}` : `${movement.sets.length} 组 · 计时`
  const first = movement.sets[0]
  const unit = movementUnit(movement)
  const parts: string[] = []
  if (first?.weight) parts.push(`${first.weight} ${unit}`)
  if (durationText) parts.push(durationText)
  return parts.length ? parts.join(' · ') : `${movement.sets.length} 组 · 有氧`
}

/** 解析 20:07 / 1:02:03 形式的用时文本为秒 */
export const parseDuration = (text: string) => {
  const parts = String(text || '')
    .split(':')
    .map((part) => parseInt(part, 10) || 0)
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  return 0
}

/** ===== 训练进行中的最小化现场（存本地，模板页悬浮球可恢复） ===== */
export interface WorkoutActiveSession {
  startedAt: number
  elapsed: number
  running: boolean
  /** 最近一次保存现场的时间戳；running 时用它续算最小化/后台期间经过的时间 */
  savedAt?: number
  title: string
  color: string
  note: string
  template: WorkoutTemplate
  draft: DraftMovement[]
}

/** 当前实际训练时长：运行中会补上保存后经过的时间（应用在后台被冻结也能续上） */
export const getActiveSessionElapsed = (session: WorkoutActiveSession | null, now = Date.now()) => {
  if (!session) return 0
  const base = Math.max(0, Number(session.elapsed) || 0)
  if (!session.running || !session.savedAt) return base
  const passed = Math.max(0, Math.floor((now - session.savedAt) / 1000))
  return base + passed
}

const ACTIVE_KEY = 'wp_workout_active_v1'

export const saveActiveSession = (session: WorkoutActiveSession) => {
  try {
    uni.setStorageSync(ACTIVE_KEY, JSON.stringify(session))
  } catch {
    /* 存不下就算了，页面内存态不影响当前训练 */
  }
}

export const getActiveSession = (): WorkoutActiveSession | null => {
  try {
    const raw = uni.getStorageSync(ACTIVE_KEY)
    if (!raw) return null
    const data = JSON.parse(String(raw)) as WorkoutActiveSession
    if (!data?.template || !Array.isArray(data.draft)) return null
    return data
  } catch {
    return null
  }
}

export const clearActiveSession = () => {
  try {
    uni.removeStorageSync(ACTIVE_KEY)
  } catch {
    /* ignore */
  }
}