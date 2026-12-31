import { resolveMovementKind, type MovementKind } from '@/shared/constant/officialMovementType'
import type { HistoryData, HistoryMovement, HistorySet, HistoryTrain } from '@/shared/utils/historySource'
import { formatCardioDuration, formatVolume, parseDuration } from '@/shared/utils/workoutSession'

export interface MoveHistoryQuery {
  key: string
  name: string
  unit: string
  kind: MovementKind
}

export interface MoveHistorySetView {
  no: number
  warm: boolean
  undone: boolean
  text: string
}

export interface MoveHistoryRecordView {
  id: string
  dateText: string
  title: string
  extraText: string
  sets: MoveHistorySetView[]
}

export interface MoveHistorySummary {
  count: number
  bestLabel: string
  bestValue: string
  totalLabel: string
  totalValue: string
}

export interface MoveHistoryResult {
  records: MoveHistoryRecordView[]
  summary: MoveHistorySummary
}

export const numText = (value: number) => {
  const n = Number(value) || 0
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100)
}

export const historyDateText = (train: HistoryTrain) => {
  const raw = String(train.date || '').replace(/-/g, '/')
  const ts = Number(train.start) || (raw ? new Date(raw).getTime() : 0) || Date.now()
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()]
  return `${y}.${m}.${day} ${week}`
}

const historySetTextOf = (query: MoveHistoryQuery, mv: HistoryMovement, set: HistorySet) => {
  const kind = resolveMovementKind(mv)
  if (kind === 'record') return `用时 ${set.tl || '--'}`
  if (kind === 'cardio') {
    const parts: string[] = []
    if (set.w !== undefined && set.w !== null) parts.push(`${numText(set.w)} ${mv.unit || query.unit || 'km'}`)
    if (set.tl) parts.push(`用时 ${set.tl}`)
    return parts.join(' · ') || '--'
  }
  return `${numText(set.w)} ${mv.unit || query.unit || 'kg'} × ${numText(set.r)}`
}

export const buildMoveHistory = (query: MoveHistoryQuery, data: HistoryData | null): MoveHistoryResult => {
  const matched: { train: HistoryTrain; mv: HistoryMovement }[] = []
  ;(data?.trains || []).forEach((train) => {
    const mv = (train.movements || []).find((item) => {
      if (query.key && item.key === query.key) return true
      return !query.key && item.name === query.name
    })
    if (mv && mv.sets?.length) matched.push({ train, mv })
  })

  matched.sort((a, b) => {
    const at = Number(a.train.start) || Date.parse(String(a.train.date || '').replace(/-/g, '/')) || 0
    const bt = Number(b.train.start) || Date.parse(String(b.train.date || '').replace(/-/g, '/')) || 0
    if (bt !== at) return bt - at
    return String(b.train.date || '').localeCompare(String(a.train.date || ''))
  })

  const kind = query.kind
  let totalVolume = 0
  let maxWeight = 0
  let totalSeconds = 0
  let maxSeconds = 0
  let maxMetric = 0

  const records: MoveHistoryRecordView[] = matched.map(({ train, mv }) => {
    const mvKind = resolveMovementKind(mv)
    const sets: MoveHistorySetView[] = mv.sets.map((set, si) => ({
      no: si + 1,
      warm: !!set.warm,
      undone: set.done === false,
      text: historySetTextOf(query, mv, set),
    }))

    let extraText = `${mv.sets.length} 组`
    if (mvKind === 'weight') {
      const vol =
        Number(mv.volume) ||
        mv.sets.reduce((sum, set) => sum + (Number(set.w) || 0) * (Number(set.r) || 0), 0)
      totalVolume += vol
      extraText = `容量 ${formatVolume(vol)}`
      mv.sets.forEach((set) => {
        maxWeight = Math.max(maxWeight, Number(set.w) || 0)
      })
    } else {
      const secs = mv.sets.reduce((sum, set) => sum + parseDuration(set.tl || ''), 0)
      totalSeconds += secs
      mv.sets.forEach((set) => {
        maxSeconds = Math.max(maxSeconds, parseDuration(set.tl || ''))
        if (mvKind === 'cardio') maxMetric = Math.max(maxMetric, Number(set.w) || 0)
      })
      extraText = secs ? `用时 ${formatCardioDuration(secs)}` : `${mv.sets.length} 组`
    }

    return {
      id: `${train.id || train.date}-${mv.key}`,
      dateText: historyDateText(train),
      title: train.title || '训练',
      extraText,
      sets,
    }
  })

  let summary: MoveHistorySummary
  if (kind === 'weight') {
    summary = {
      count: records.length,
      bestLabel: '最高重量',
      bestValue: maxWeight ? `${numText(maxWeight)} ${query.unit || 'kg'}` : '--',
      totalLabel: '累计容量',
      totalValue: records.length ? formatVolume(totalVolume) : '--',
    }
  } else if (kind === 'cardio') {
    summary = {
      count: records.length,
      bestLabel: maxMetric ? '最佳成绩' : '最长用时',
      bestValue: maxMetric
        ? `${numText(maxMetric)} ${query.unit || 'km'}`
        : formatCardioDuration(maxSeconds) || '--',
      totalLabel: '累计用时',
      totalValue: formatCardioDuration(totalSeconds) || '--',
    }
  } else {
    summary = {
      count: records.length,
      bestLabel: '最长用时',
      bestValue: formatCardioDuration(maxSeconds) || '--',
      totalLabel: '累计用时',
      totalValue: formatCardioDuration(totalSeconds) || '--',
    }
  }

  return { records, summary }
}
