import type { HistoryMovement, HistorySet, HistoryTrain } from './historySource'

/**
 * 官方训练热量估算（对应训记 getSetCalorieSummary）：
 * - 每完成一组 +2.4 大卡
 * - 每训练 1 分钟 +2.8 大卡
 * - 若某组手填了 kcal，则优先采用手填热量，并把这组训练用时从总时长里扣除
 * 结果向下取整。
 */
const KCAL_PER_DONE_SET = 2.4
const KCAL_PER_MINUTE = 2.8

const timeSecondsOf = (set: HistorySet) => {
  const extra = set as HistorySet & { trained_seconds?: number; time?: number }
  const seconds = Number(extra.trained_seconds ?? extra.time ?? 0)
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 0
}

const manualKcalOf = (set: HistorySet) => {
  const extra = set as HistorySet & { kcal?: number }
  const kcal = Number(extra.kcal ?? 0)
  return Number.isFinite(kcal) && kcal > 0 ? kcal : 0
}

export const estimateTrainCalories = (
  train: Pick<HistoryTrain, 'start' | 'end' | 'duration'> & { movements?: HistoryMovement[] }
) => {
  let doneSets = 0
  let manualKcal = 0
  let manualSeconds = 0

  ;(train.movements || []).forEach((movement) => {
    ;(movement.sets || []).forEach((set) => {
      const kcal = manualKcalOf(set)
      if (kcal > 0) {
        manualKcal += kcal
        manualSeconds += timeSecondsOf(set)
        return
      }
      // 旧记录没有 done 字段，视为已完成；官方同步记录按 done 判断
      if (set.done !== false) doneSets += 1
    })
  })

  const start = Number(train.start || 0)
  const end = Number(train.end || 0)
  const durationSeconds = end > start ? (end - start) / 1000 : Number(train.duration || 0)
  const exerciseMinutes = Math.max(0, durationSeconds / 60 - manualSeconds / 60)

  return Math.round(manualKcal) + Math.floor(KCAL_PER_DONE_SET * doneSets + KCAL_PER_MINUTE * exerciseMinutes)
}