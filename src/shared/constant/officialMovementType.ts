/**
 * 官方动作记录类型（对齐训记 keyToItem.exetype）：
 * - weight：力量动作，记「重量 + 次数」
 * - cardio：有氧记录动作，记「主指标（距离 / 次数 / 楼层）+ 用时」
 * - record：计时动作，只记「用时」
 *
 * 官方动作库里既有 cardio 的「动感单车（有氧）」（距离等有氧字段 + 用时），
 * 也有 record 的「动感单车（计时）」（仅用时），这里按官方 key 逐一对应。
 */

export type MovementKind = 'weight' | 'cardio' | 'record'

export interface OfficialMovementMeta {
  exetype: 'cardio' | 'record'
  /** 官方有氧记录预设（仅展示/说明用） */
  presetKey?: string
  presetLabel?: string
  /** 有氧主指标单位：距离 km、次数 次、楼层 层 */
  metricUnit?: string
}

export const OFFICIAL_MOVEMENT_META: Record<string, OfficialMovementMeta> = {
  // ===== 官方 record：仅记录时间（秒表/计时器） =====
  'plan-king': { exetype: 'record' },
  'plank_recorder': { exetype: 'record' },
  '21411301-Walk-Elliptical-Cross-Trainer_Cardio_180': { exetype: 'record' },
  runningtimer_recorder: { exetype: 'record' },
  biketimer_recorder: { exetype: 'record' },
  battlerope_recorder: { exetype: 'record' },

  // ===== 官方 cardio：有氧记录（主指标 + 用时） =====
  f_s_f48: { exetype: 'cardio', presetKey: 'running', presetLabel: '跑步记录', metricUnit: 'km' },
  running: { exetype: 'cardio', presetKey: 'running', presetLabel: '跑步记录', metricUnit: 'km' },
  f_s_f329: { exetype: 'cardio', presetKey: 'treadmillWalking', presetLabel: '室内步行记录', metricUnit: 'km' },
  f_s_f421: { exetype: 'cardio', presetKey: 'treadmillWalking', presetLabel: '室内步行记录', metricUnit: 'km' },
  '36661201221': { exetype: 'cardio', presetKey: 'inclineTreadmillWalking', presetLabel: '爬坡走记录', metricUnit: 'km' },
  bike: { exetype: 'cardio', presetKey: 'cycling', presetLabel: '骑行记录', metricUnit: 'km' },
  '22621301-Rowing-machine': { exetype: 'cardio', presetKey: 'rowing', presetLabel: '划船记录', metricUnit: 'km' },
  f_s_f328: { exetype: 'cardio', presetKey: 'rowing', presetLabel: '划船记录', metricUnit: 'km' },
  freestyle_swimming_cardio: { exetype: 'cardio', presetKey: 'swimming', presetLabel: '游泳记录', metricUnit: 'km' },
  // 官方预设：跳绳只记次数，不记距离
  'f_s_f71': { exetype: 'cardio', presetKey: 'jumpRope', presetLabel: '跳绳记录', metricUnit: '次' },
  'jumping-rope': { exetype: 'cardio', presetKey: 'jumpRope', presetLabel: '跳绳记录', metricUnit: '次' },
  // 官方预设：爬楼梯记楼层/步数，不记距离
  '23111201-Walking-on-Stepmill_Cardio_time': { exetype: 'cardio', presetKey: 'stair', presetLabel: '爬楼踏步记录', metricUnit: '层' },
}

export const getOfficialMovementMeta = (key?: string): OfficialMovementMeta | undefined =>
  key ? OFFICIAL_MOVEMENT_META[key] : undefined

/** 带历史兼容：没存 exetype 的旧数据按 key 查官方表，再退回旧 cardio 标记 */
export const resolveExetype = (movement: { key?: string; exetype?: string; cardio?: boolean }): string => {
  if (movement.exetype) return movement.exetype
  const meta = getOfficialMovementMeta(movement.key)
  if (meta) return meta.exetype
  return movement.cardio ? 'cardio' : ''
}

export const resolveMovementKind = (movement: {
  key?: string
  exetype?: string
  cardio?: boolean
}): MovementKind => {
  if (movement.exetype === 'record') return 'record'
  if (movement.exetype === 'cardio') return 'cardio'
  if (movement.exetype) return 'weight'
  const meta = getOfficialMovementMeta(movement.key)
  if (meta) return meta.exetype === 'record' ? 'record' : 'cardio'
  return movement.cardio ? 'cardio' : 'weight'
}

/** 有氧动作的主指标单位（距离 km / 次数 次 / 楼层 层） */
export const resolveCardioUnit = (key?: string, fallbackUnit?: string): string => {
  const meta = getOfficialMovementMeta(key)
  if (meta?.metricUnit) return meta.metricUnit
  return fallbackUnit || 'km'
}