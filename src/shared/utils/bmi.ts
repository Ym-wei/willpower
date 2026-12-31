import type { BodyGender } from './bodyData'

/**
 * BMI 分级：
 * - 成人（18 岁及以上）：WS/T 428—2013《成人体重判定》
 * - 6～18 岁学龄儿童青少年：WS/T 586—2018 超重/肥胖 + WS/T 456—2014 消瘦
 *   （按性别、半岁年龄查表；未满 6 岁不套用学龄标准）
 */
export type BmiCategoryKey = 'thin' | 'normal' | 'overweight' | 'obese'

export interface BmiZone {
  key: BmiCategoryKey
  label: string
  color: string
  bg: string
  /** 展示用区间文案 */
  range: string
  /** 连续分界值（下界，含） */
  min: number
  /** 连续分界值（上界，不含） */
  max: number
}

export interface BmiStandard {
  applicable: boolean
  standardName: string
  note: string
  zones: BmiZone[]
  categoryOf: (bmi: number) => BmiCategoryKey | null
}

const ZONE_META: Record<
  BmiCategoryKey,
  { label: string; color: string; bg: string }
> = {
  thin: { label: '偏瘦', color: '#4b8bf4', bg: 'rgba(75, 139, 244, 0.10)' },
  normal: { label: '标准', color: '#2fa66b', bg: 'rgba(47, 166, 107, 0.10)' },
  overweight: { label: '超重', color: '#e69a2e', bg: 'rgba(230, 154, 46, 0.13)' },
  obese: { label: '肥胖', color: '#e75d5d', bg: 'rgba(231, 93, 93, 0.12)' },
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/** 实足年龄（月），用于半岁年龄分组；未填写/格式错误返回 null */
export const calcAgeMonths = (birthDate?: string): number | null => {
  if (!birthDate || !DATE_RE.test(birthDate)) return null
  const [year, month, day] = birthDate.split('-').map(Number)
  const now = new Date()
  let months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month)
  if (now.getDate() < day) months -= 1
  return months >= 0 ? months : null
}

interface PediatricRow {
  age: number
  male: [thinMax: number, overweightMin: number, obeseMin: number]
  female: [thinMax: number, overweightMin: number, obeseMin: number]
}

/** 6.0～17.5 岁，每半岁一行（来源：WS/T 586—2018 表1、WS/T 456—2014 表B.1） */
const PEDIATRIC_BMI_ROWS: PediatricRow[] = [
  { age: 6.0, male: [13.4, 16.4, 17.7], female: [13.1, 16.2, 17.5] },
  { age: 6.5, male: [13.8, 16.7, 18.1], female: [13.3, 16.5, 18.0] },
  { age: 7.0, male: [13.9, 17.0, 18.7], female: [13.4, 16.8, 18.5] },
  { age: 7.5, male: [13.9, 17.4, 19.2], female: [13.5, 17.2, 19.0] },
  { age: 8.0, male: [14.0, 17.8, 19.7], female: [13.6, 17.6, 19.4] },
  { age: 8.5, male: [14.0, 18.1, 20.3], female: [13.7, 18.1, 19.9] },
  { age: 9.0, male: [14.1, 18.5, 20.8], female: [13.8, 18.5, 20.4] },
  { age: 9.5, male: [14.2, 18.9, 21.4], female: [13.9, 19.0, 21.0] },
  { age: 10.0, male: [14.4, 19.2, 21.9], female: [14.0, 19.5, 21.5] },
  { age: 10.5, male: [14.6, 19.6, 22.5], female: [14.1, 20.0, 22.1] },
  { age: 11.0, male: [14.9, 19.9, 23.0], female: [14.3, 20.5, 22.7] },
  { age: 11.5, male: [15.1, 20.3, 23.6], female: [14.5, 21.1, 23.3] },
  { age: 12.0, male: [15.4, 20.7, 24.1], female: [14.7, 21.5, 23.9] },
  { age: 12.5, male: [15.6, 21.0, 24.7], female: [14.9, 21.9, 24.5] },
  { age: 13.0, male: [15.9, 21.4, 25.2], female: [15.3, 22.2, 25.0] },
  { age: 13.5, male: [16.1, 21.9, 25.7], female: [15.6, 22.6, 25.6] },
  { age: 14.0, male: [16.4, 22.3, 26.1], female: [16.0, 22.8, 25.9] },
  { age: 14.5, male: [16.7, 22.6, 26.4], female: [16.3, 23.0, 26.3] },
  { age: 15.0, male: [16.9, 22.9, 26.6], female: [16.6, 23.2, 26.6] },
  { age: 15.5, male: [17.0, 23.1, 26.9], female: [16.8, 23.4, 26.9] },
  { age: 16.0, male: [17.3, 23.3, 27.1], female: [17.0, 23.6, 27.1] },
  { age: 16.5, male: [17.5, 23.5, 27.4], female: [17.1, 23.7, 27.4] },
  { age: 17.0, male: [17.7, 23.7, 27.6], female: [17.2, 23.8, 27.6] },
  { age: 17.5, male: [17.9, 23.8, 27.8], female: [17.3, 23.9, 27.8] },
]

const buildStandard = (
  thinBoundary: number,
  overweightBoundary: number,
  obeseBoundary: number,
  ranges: Record<BmiCategoryKey, string>,
  standardName: string,
  note = '',
): BmiStandard => {
  const zone = (key: BmiCategoryKey, min: number, max: number): BmiZone => ({
    key,
    ...ZONE_META[key],
    range: ranges[key],
    min,
    max,
  })
  return {
    applicable: true,
    standardName,
    note,
    zones: [
      zone('thin', -Infinity, thinBoundary),
      zone('normal', thinBoundary, overweightBoundary),
      zone('overweight', overweightBoundary, obeseBoundary),
      zone('obese', obeseBoundary, Infinity),
    ],
    categoryOf: (bmi: number) => {
      if (!Number.isFinite(bmi)) return null
      if (bmi < thinBoundary) return 'thin'
      if (bmi < overweightBoundary) return 'normal'
      if (bmi < obeseBoundary) return 'overweight'
      return 'obese'
    },
  }
}

const adultStandard = (note = ''): BmiStandard =>
  buildStandard(
    18.5,
    24,
    28,
    {
      thin: '< 18.5',
      normal: '18.5–23.9',
      overweight: '24.0–27.9',
      obese: '≥ 28.0',
    },
    '成人标准',
    note,
  )

const unavailableStandard = (note: string): BmiStandard => ({
  applicable: false,
  standardName: '',
  note,
  zones: [],
  categoryOf: () => null,
})

/** 按当前角色性别、出生日期返回 BMI 分级标准 */
export const getBmiStandard = (
  gender?: BodyGender,
  birthDate?: string,
): BmiStandard => {
  const months = calcAgeMonths(birthDate)
  // 未填出生日期：无法判断是否成年，暂按成人标准并提示
  if (months === null) return adultStandard('未填写出生日期，暂按成人标准评估')
  if (months >= 18 * 12) return adultStandard()
  if (months < 6 * 12) {
    return unavailableStandard('未满6岁，建议使用《7岁以下儿童生长标准》评估')
  }
  if (!gender) {
    return unavailableStandard('请先在角色管理中完善性别，再查看儿童青少年 BMI 标准')
  }
  const halfYearIndex = Math.floor(months / 6)
  const rowIndex = Math.max(0, Math.min(PEDIATRIC_BMI_ROWS.length - 1, halfYearIndex - 12))
  const row = PEDIATRIC_BMI_ROWS[rowIndex]
  const [thinMax, overweightMin, obeseMin] = gender === 'male' ? row.male : row.female
  const thinBoundary = thinMax + 0.05
  const overweightBoundary = overweightMin - 0.05
  const obeseBoundary = obeseMin - 0.05
  return buildStandard(
    thinBoundary,
    overweightBoundary,
    obeseBoundary,
    {
      thin: `≤ ${thinMax.toFixed(1)}`,
      normal: `${(thinMax + 0.1).toFixed(1)}–${(overweightMin - 0.1).toFixed(1)}`,
      overweight: `${overweightMin.toFixed(1)}–${(obeseMin - 0.1).toFixed(1)}`,
      obese: `≥ ${obeseMin.toFixed(1)}`,
    },
    `${row.age.toFixed(1)}岁${gender === 'male' ? '男生' : '女生'}标准`,
  )
}
