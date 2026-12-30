import type { MeterItem, MeterRecord } from '@/shared/db'

/** 有效水表读数：0 也是有效抄表数据；只有未填、空字符串或非数字才视为未抄水表 */
export const waterReadingOf = (item?: Pick<MeterItem, 'water'> | null): number | null => {
  if (!item || item.water === undefined || item.water === null) return null
  if (typeof item.water === 'string' && String(item.water).trim() === '') return null
  const water = Number(item.water)
  return Number.isFinite(water) && water >= 0 ? water : null
}

/** 有效电表读数：0 也是有效抄表数据；只有未填、空字符串或非数字才视为未抄电表 */
export const electricReadingOf = (item?: Pick<MeterItem, 'value' | 'valueEntered'> | null): number | null => {
  if (!item || item.value === undefined || item.value === null) return null
  if (typeof item.value === 'string' && String(item.value).trim() === '') return null
  const value = Number(item.value)
  if (!Number.isFinite(value) || value < 0) return null
  // 兼容旧版本：旧版把「留空」存成了 value: 0，没有 valueEntered 标记，不能当作真实读数 0
  if (value === 0 && item.valueEntered !== true) return null
  return value
}

export interface PreviousWaterReading {
  reading: number
  recordId: number
  date: string
}

/**
 * 按时间倒序的记录（新 -> 旧）中，从 fromIndex 开始往更早的记录查找同房间最近一次非空水表读数。
 * fromIndex 传当前记录的下一条（index + 1）即为「上次读数」。
 */
export const findPreviousWaterDesc = (
  records: MeterRecord[],
  fromIndex: number,
  room: string
): PreviousWaterReading | null => {
  for (let i = Math.max(0, fromIndex); i < records.length; i++) {
    const record = records[i]
    const item = record.items.find((entry) => entry.room === room)
    const reading = waterReadingOf(item)
    if (reading !== null) return { reading, recordId: record.id, date: record.date }
  }
  return null
}

/** 按时间升序的记录（旧 -> 新）中，在当前下标 index 之前查找同房间最近一次非空水表读数 */
export const findPreviousWaterAsc = (
  records: MeterRecord[],
  index: number,
  room: string
): PreviousWaterReading | null => {
  for (let i = index - 1; i >= 0; i--) {
    const record = records[i]
    const item = record.items.find((entry) => entry.room === room)
    const reading = waterReadingOf(item)
    if (reading !== null) return { reading, recordId: record.id, date: record.date }
  }
  return null
}

/** 水费 = 本次用水量（本次读数 - 上次非空读数）× 水费单价（元/吨），首次抄表没有上次读数不计费 */
export const calcWaterFee = (reading: number | null, prev: PreviousWaterReading | null, price: number) => {
  if (reading === null || !prev) return { usage: 0, fee: 0 }
  const usage = Math.max(0, Math.round((reading - prev.reading) * 100) / 100)
  const fee = Math.round(usage * (Number(price) || 0) * 100) / 100
  return { usage, fee }
}

export interface PreviousElectricReading {
  reading: number
  recordId: number
  date: string
}

/** 按时间倒序的记录（新 -> 旧）中，从 fromIndex 开始往更早的记录查找同房间最近一次非空电表读数 */
export const findPreviousElectricDesc = (
  records: MeterRecord[],
  fromIndex: number,
  room: string
): PreviousElectricReading | null => {
  for (let i = Math.max(0, fromIndex); i < records.length; i++) {
    const record = records[i]
    const item = record.items.find((entry) => entry.room === room)
    const reading = electricReadingOf(item)
    if (reading !== null) return { reading, recordId: record.id, date: record.date }
  }
  return null
}

/** 按时间升序的记录（旧 -> 新）中，在当前下标 index 之前查找同房间最近一次非空电表读数 */
export const findPreviousElectricAsc = (
  records: MeterRecord[],
  index: number,
  room: string
): PreviousElectricReading | null => {
  for (let i = index - 1; i >= 0; i--) {
    const record = records[i]
    const item = record.items.find((entry) => entry.room === room)
    const reading = electricReadingOf(item)
    if (reading !== null) return { reading, recordId: record.id, date: record.date }
  }
  return null
}