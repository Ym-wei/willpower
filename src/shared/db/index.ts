import { diffDays, getRecentDates, getToday } from '@/shared/utils/calendar'
import { themeColor } from '@/shared/theme'
import {
  exportBodyBackup,
  hasBodyBackupData,
  importBodyBackup,
  type BodyBackupData,
} from '@/shared/utils/bodyData'

export interface CheckOption {
  id: number
  name: string
  color: string
  icon: string
}

export interface RawRecord {
  date: string
  optionId: number
}

export interface DayMark {
  date: string
  checked: boolean
  note: string
}

/** 抄表模板项：房间号 + 电费单价（元/度）+ 水费单价（元/吨）+ 固定费用（房租/垃圾费/楼梯灯费/网费/管理费，不填为 0） */
export interface MeterTemplateItem {
  room: string
  /** 房租 */
  rent: number
  /** 电费单价（元/度） */
  price: number
  /** 水费单价（元/吨） */
  water: number
  /** 垃圾费 */
  garbage: number
  /** 楼梯灯费 */
  stairLight: number
  /** 网费 */
  network: number
  /** 管理费 */
  manage: number
}

export interface MeterItem {
  room: string
  /** 电表读数（0 也是有效读数；本次未抄电表时缺省） */
  value?: number
  /**
   * 电表读数是否为新版明确填写（含 0）。
   * 旧版本会把「留空」保存成 value: 0，这类历史数据没有该标记，按未抄电表处理；
   * 新版本留空时不再保存 value，明确填 0 时保存 value: 0 + valueEntered: true。
   */
  valueEntered?: boolean
  /** 水表读数（0 也是有效读数；本次未抄水表时缺省） */
  water?: number
}

export interface MeterRecord {
  id: number
  date: string
  items: MeterItem[]
  /** 抄表时的房间费用模板快照：历史记录按当时的房租/单价/水费计算，后续修改模板不影响旧记录 */
  template?: MeterTemplateItem[]
}

export type NoteType = 'text' | 'project'

/** 项目笔记字段类型：text 文本 / date 日期 / radio 单选 / multi 多选 / number 数值 */
export type NoteFieldType = 'text' | 'date' | 'radio' | 'multi' | 'number'

/** 项目笔记的字段定义 */
export interface NoteColumn {
  name: string
  type: NoteFieldType
  /** 单选字段的可选项（非单选类型为空数组） */
  options: string[]
  /** 次要字段：表格默认收起，点「展开」后显示（旧数据缺省当作 false） */
  secondary?: boolean
}

export interface NoteItem {
  id: number
  /** 笔记类型：text 文本 / project 项目 */
  type: NoteType
  title: string
  /** 文本笔记的正文 */
  content: string
  /** 项目笔记的表格列（预设字段：名称 + 类型 + 单选项） */
  columns: NoteColumn[]
  /** 项目笔记的表格数据行，每行与 columns 等长 */
  rows: string[][]
  updatedAt: string
}

/** 动作训练的一组数据 */
export interface ExerciseSet {
  /** 重量（kg），自重动作记 0 */
  weight: number
  /** 次数 */
  reps: number
}

/** 动作训练记录：一个动作在某天的一次练习 */
export interface ExerciseRecord {
  id: number
  /** 动作标识：内置动作用资源路径，自定义动作用 custom:<id> */
  file: string
  date: string
  sets: ExerciseSet[]
  note: string
}

/** 自定义动作：不带动图，其余字段与内置动作一致 */
export interface CustomExercise {
  id: number
  name: string
  /** 一级分类 key */
  part: string
  /** 二级分类 key */
  sub: string
  /** 器械筛选 key */
  equip: string
  createdAt: string
}

export interface ExerciseRecordInput {
  file: string
  date: string
  sets: ExerciseSet[]
  note?: string
}

export interface CustomExerciseInput {
  name: string
  part: string
  sub?: string
  equip?: string
}

export const DEFAULT_METER_ROOMS = ['301', '302', '303', '401', '402', '403', '501', '502', '601', '602']
export const DEFAULT_METER_TEMPLATE: MeterTemplateItem[] = DEFAULT_METER_ROOMS.map((room) => ({
  room,
  price: 0,
  rent: 0,
  garbage: 0,
  water: 0,
  stairLight: 0,
  network: 0,
  manage: 0,
}))

export interface BackupData {
  /** 备份结构版本 */
  version: number
  /** 同步数据版本号：每次导出递增，用于判断云端备份是否比本地更新 */
  dataVersion: number
  exportedAt: string
  /** 备份范围：缺省为全量 */
  scope?: 'basic' | 'meter'
  options: CheckOption[]
  records: RawRecord[]
  days: DayMark[]
  meters?: MeterRecord[]
  meterTemplate?: MeterTemplateItem[]
  notes?: NoteItem[]
  /** 身体数据（角色、各角色记录、体重单位偏好）；旧备份没有该字段 */
  body?: BodyBackupData
}

export interface OptionCount {
  option: CheckOption
  count: number
}

export interface OptionStreak {
  option: CheckOption
  lastDate: string | null
  currentDays: number | null
  longestDays: number
}

export interface DailyTotal {
  date: string
  count: number
}

const DEFAULT_OPTIONS = [
  { name: '费纸巾', color: '#ffb300', icon: 'icon-zhijin' },
  { name: '做爱', color: '#5f27cd', icon: 'icon-keaide' },
  { name: '运动', color: '#10ac84', icon: 'icon-yundong-' },
]

interface Driver {
  ensure(): Promise<void>
  listOptions(): Promise<CheckOption[]>
  addOption(name: string, color: string, icon: string): Promise<CheckOption>
  deleteOption(id: number): Promise<void>
  listRecords(): Promise<RawRecord[]>
  toggleRecord(date: string, optionId: number): Promise<boolean>
  listDayMarks(): Promise<DayMark[]>
  setDayChecked(date: string, checked: boolean): Promise<void>
  setDayNote(date: string, note: string): Promise<void>
  listMeterRecords(): Promise<MeterRecord[]>
  addMeterRecord(date: string, items: MeterItem[], template?: MeterTemplateItem[]): Promise<MeterRecord>
  updateMeterRecord(id: number, items: MeterItem[]): Promise<void>
  updateMeterRecordTemplate(id: number, template: MeterTemplateItem[]): Promise<void>
  deleteMeterRecord(id: number): Promise<void>
  getMeterTemplate(): Promise<MeterTemplateItem[]>
  saveMeterTemplate(items: MeterTemplateItem[]): Promise<void>
  listNotes(): Promise<NoteItem[]>
  addNote(input: NoteInput, updatedAt?: string): Promise<NoteItem>
  updateNote(id: number, input: NoteInput): Promise<void>
  deleteNote(id: number): Promise<void>
  listExerciseRecords(): Promise<ExerciseRecord[]>
  addExerciseRecord(input: ExerciseRecordInput): Promise<ExerciseRecord>
  deleteExerciseRecord(id: number): Promise<void>
  listExercisePins(): Promise<string[]>
  toggleExercisePin(file: string): Promise<boolean>
  listCustomExercises(): Promise<CustomExercise[]>
  addCustomExercise(input: CustomExerciseInput): Promise<CustomExercise>
  deleteCustomExercise(id: number): Promise<void>
  replaceAll(data: {
    options: CheckOption[]
    records: RawRecord[]
    days: DayMark[]
    meters?: MeterRecord[]
    meterTemplate?: MeterTemplateItem[]
    notes?: NoteItem[]
  }): Promise<void>
}

const escapeSql = (value: string) => value.replace(/'/g, "''")

/** 抄表读数解析：0 也是有效读数；只有未填、空字符串或非法数字才返回 undefined（表示未抄） */
const parseMeterReading = (raw: any): number | undefined => {
  if (raw === undefined || raw === null) return undefined
  if (typeof raw === 'string' && raw.trim() === '') return undefined
  const value = Number(raw)
  return Number.isFinite(value) && value >= 0 ? value : undefined
}

const parseMeterItem = (item: any): MeterItem | null => {
  if (!item || typeof item.room !== 'string') return null
  const value = parseMeterReading(item.value)
  const water = parseMeterReading(item.water)
  // 旧版本留空电表存成了 0（没有 valueEntered 标记），解析时按未抄处理
  const hasEnteredValue = value !== undefined && (value !== 0 || item.valueEntered === true)
  if (!hasEnteredValue && water === undefined) return null
  return {
    room: String(item.room),
    ...(hasEnteredValue ? { value, ...(value === 0 ? { valueEntered: true } : {}) } : {}),
    ...(water !== undefined ? { water } : {}),
  }
}

const parseMeterItems = (raw: string): MeterItem[] => {
  try {
    const list = JSON.parse(raw)
    if (!Array.isArray(list)) return []
    return list
      .map(parseMeterItem)
      .filter((item: MeterItem | null): item is MeterItem => item !== null)
  } catch (e) {
    return []
  }
}

const normalizeRooms = (raw: any): string[] => {
  if (!Array.isArray(raw)) return []
  const result: string[] = []
  raw.forEach((room) => {
    const value = String(room ?? '').trim()
    if (value && !result.includes(value)) result.push(value)
  })
  return result
}

const normalizePrice = (raw: any) => {
  const value = Number(raw)
  return Number.isFinite(value) && value > 0 ? value : 0
}

/**
 * 模板归一化：兼容旧版（仅房间号字符串数组）与新版（{ room, price } 数组）。
 */
const normalizeMeterTemplate = (raw: any): MeterTemplateItem[] => {
  if (!Array.isArray(raw)) return []
  const result: MeterTemplateItem[] = []
  raw.forEach((entry) => {
    if (entry && typeof entry === 'object') {
      const room = String(entry.room ?? '').trim()
      if (!room || result.some((item) => item.room === room)) return
      result.push({
        room,
        price: normalizePrice(entry.price),
        rent: normalizePrice(entry.rent),
        garbage: normalizePrice(entry.garbage),
        water: normalizePrice(entry.water),
        stairLight: normalizePrice(entry.stairLight),
        network: normalizePrice(entry.network),
        manage: normalizePrice(entry.manage),
      })
      return
    }
    const room = String(entry ?? '').trim()
    if (!room || result.some((item) => item.room === room)) return
    result.push({ room, price: 0, rent: 0, garbage: 0, water: 0, stairLight: 0, network: 0, manage: 0 })
  })
  return result
}

/** 解析记录里存量的模板快照（数组或 JSON 字符串） */
const parseMeterTemplateSnapshot = (raw: any): MeterTemplateItem[] => {
  if (Array.isArray(raw)) return normalizeMeterTemplate(raw)
  if (typeof raw === 'string' && raw.trim()) {
    try {
      return normalizeMeterTemplate(JSON.parse(raw))
    } catch (e) {
      return []
    }
  }
  return []
}

/* ---------------- App 端：plus.sqlite ---------------- */
const DB_NAME = 'willpower'
const DB_PATH = '_doc/willpower.db'

const normalizeExerciseSets = (raw: any): ExerciseSet[] =>
  (Array.isArray(raw) ? raw : [])
    .filter((item: any) => item && Number.isFinite(Number(item.weight)) && Number.isFinite(Number(item.reps)))
    .map((item: any) => ({ weight: Number(item.weight), reps: Number(item.reps) }))

const parseExerciseSets = (raw: string): ExerciseSet[] => {
  try {
    return normalizeExerciseSets(JSON.parse(raw))
  } catch (e) {
    return []
  }
}

export interface NoteInput {
  type: NoteType
  title: string
  content?: string
  columns?: NoteColumn[]
  rows?: string[][]
}

const parseJsonArray = (raw: any): any[] => {
  if (Array.isArray(raw)) return raw
  if (!raw) return []
  try {
    const value = JSON.parse(String(raw))
    return Array.isArray(value) ? value : []
  } catch (e) {
    return []
  }
}

const NOTE_FIELD_TYPES: NoteFieldType[] = ['text', 'date', 'radio', 'multi', 'number']

const normalizeColumnOptions = (raw: any): string[] => {
  if (!Array.isArray(raw)) return []
  const result: string[] = []
  raw.forEach((entry) => {
    const value = String(entry ?? '').trim()
    if (value && !result.includes(value)) result.push(value)
  })
  return result
}

/** 规范化字段定义：兼容旧版的纯字段名字符串数组 */
const normalizeNoteColumns = (raw: any): NoteColumn[] =>
  (Array.isArray(raw) ? raw : []).map((entry: any) => {
    if (entry && typeof entry === 'object') {
      const type = NOTE_FIELD_TYPES.includes(entry.type) ? (entry.type as NoteFieldType) : 'text'
      return {
        name: String(entry.name ?? '').trim(),
        type,
        options: type === 'radio' || type === 'multi' ? normalizeColumnOptions(entry.options) : [],
        secondary: entry.secondary === true,
      }
    }
    return { name: String(entry ?? '').trim(), type: 'text' as NoteFieldType, options: [], secondary: false }
  })

const normalizeNoteRows = (raw: any, width: number): string[][] =>
  (Array.isArray(raw) ? raw : []).map((row: any) => {
    const cells = Array.isArray(row) ? row : []
    return Array.from({ length: width }, (_, index) => String(cells[index] ?? ''))
  })

/** 兼容上一版「项目=自定义字段列表」的数据：字段名转表头、字段值转第一行 */
const fieldsToTable = (raw: any): { columns: NoteColumn[]; rows: string[][] } | null => {
  if (!Array.isArray(raw)) return null
  const valid = raw.filter((entry: any) => entry && typeof entry === 'object' && String(entry.name ?? '').trim())
  if (!valid.length) return null
  return {
    columns: valid.map((entry: any) => ({
      name: String(entry.name).trim(),
      type: 'text' as NoteFieldType,
      options: [],
      secondary: false,
    })),
    rows: [valid.map((entry: any) => String(entry.value ?? ''))],
  }
}

const normalizeNote = (raw: any): NoteItem => {
  const type: NoteType = raw?.type === 'project' ? 'project' : 'text'
  let columns = normalizeNoteColumns(parseJsonArray(raw?.columns))
  let rows = normalizeNoteRows(parseJsonArray(raw?.rows), columns.length)
  if (type === 'project' && !columns.length) {
    const legacy = fieldsToTable(parseJsonArray(raw?.fields))
    if (legacy) {
      columns = legacy.columns
      rows = legacy.rows
    }
  }
  return {
    id: Number(raw?.id) || 0,
    type,
    title: String(raw?.title ?? ''),
    content: String(raw?.content ?? ''),
    columns,
    rows,
    updatedAt: String(raw?.updatedAt ?? ''),
  }
}

const createSqliteDriver = (sqlite: any): Driver => {
  let opened: Promise<void> | null = null
  const open = () => {
    if (!opened) {
      opened = new Promise<void>((resolve, reject) => {
        if (sqlite.isOpenDatabase({ name: DB_NAME, path: DB_PATH })) {
          resolve()
          return
        }
        sqlite.openDatabase({
          name: DB_NAME,
          path: DB_PATH,
          success: () => resolve(),
          fail: (e: any) => reject(e),
        })
      })
    }
    return opened
  }
  const exec = (sql: string) =>
    open().then(
      () =>
        new Promise<void>((resolve, reject) => {
          sqlite.executeSql({
            name: DB_NAME,
            sql,
            success: () => resolve(),
            fail: (e: any) => reject(e),
          })
        })
    )
  const select = <T>(sql: string) =>
    open().then(
      () =>
        new Promise<T[]>((resolve, reject) => {
          sqlite.selectSql({
            name: DB_NAME,
            sql,
            success: (data: T[]) => resolve(data || []),
            fail: (e: any) => reject(e),
          })
        })
    )

  let ensured: Promise<void> | null = null
  const ensure = () => {
    if (!ensured) {
      ensured = (async () => {
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_options (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, color TEXT NOT NULL, icon TEXT NOT NULL DEFAULT 'icon-jilu')"
        )
        try {
          await exec("ALTER TABLE wp_options ADD COLUMN icon TEXT NOT NULL DEFAULT 'icon-jilu'")
        } catch (e) {
          // 旧库已存在 icon 字段
        }
        await exec(
          'CREATE TABLE IF NOT EXISTS wp_records (date TEXT NOT NULL, option_id INTEGER NOT NULL, PRIMARY KEY (date, option_id))'
        )
        await exec('CREATE TABLE IF NOT EXISTS wp_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_days (date TEXT PRIMARY KEY, checked INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '')"
        )
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_meter_records (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, items TEXT NOT NULL, template TEXT NOT NULL DEFAULT '[]')"
        )
        try {
          await exec("ALTER TABLE wp_meter_records ADD COLUMN template TEXT NOT NULL DEFAULT '[]'")
        } catch (e) {
          // 旧库已存在 template 字段
        }
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL DEFAULT '', content TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT 'text', columns TEXT NOT NULL DEFAULT '[]', rows TEXT NOT NULL DEFAULT '[]')"
        )
        // 旧库补字段：type / columns / rows（fields 保留读取，用于迁移上一版项目字段）
        for (const column of [
          "type TEXT NOT NULL DEFAULT 'text'",
          "fields TEXT NOT NULL DEFAULT '[]'",
          "columns TEXT NOT NULL DEFAULT '[]'",
          "rows TEXT NOT NULL DEFAULT '[]'",
        ]) {
          try {
            await exec(`ALTER TABLE wp_notes ADD COLUMN ${column}`)
          } catch (e) {
            // 字段已存在
          }
        }
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_exercise_records (id INTEGER PRIMARY KEY AUTOINCREMENT, file TEXT NOT NULL, date TEXT NOT NULL, sets TEXT NOT NULL DEFAULT '[]', note TEXT NOT NULL DEFAULT '')"
        )
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_exercise_pins (file TEXT PRIMARY KEY, created_at TEXT NOT NULL DEFAULT '')"
        )
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_exercise_custom (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, part TEXT NOT NULL DEFAULT '', sub TEXT NOT NULL DEFAULT '', equip TEXT NOT NULL DEFAULT 'bodyweight', created_at TEXT NOT NULL DEFAULT '')"
        )
        const seeded = await select<{ value: string }>("SELECT value FROM wp_meta WHERE key = 'seeded'")
        if (!seeded.length) {
          for (const item of DEFAULT_OPTIONS) {
            await exec(
              `INSERT INTO wp_options (name, color, icon) VALUES ('${escapeSql(item.name)}', '${item.color}', '${
                item.icon
              }')`
            )
          }
          await exec("INSERT INTO wp_meta (key, value) VALUES ('seeded', '1')")
        }
        const migrated = await select<{ value: string }>("SELECT value FROM wp_meta WHERE key = 'defaults_v2'")
        if (!migrated.length) {
          for (const item of DEFAULT_OPTIONS) {
            const exists = await select<{ id: number }>(
              `SELECT id FROM wp_options WHERE name = '${escapeSql(item.name)}'`
            )
            if (exists.length) {
              await exec(
                `UPDATE wp_options SET color = '${item.color}', icon = '${item.icon}' WHERE name = '${escapeSql(
                  item.name
                )}'`
              )
            } else {
              await exec(
                `INSERT INTO wp_options (name, color, icon) VALUES ('${escapeSql(item.name)}', '${item.color}', '${
                  item.icon
                }')`
              )
            }
          }
          await exec("INSERT INTO wp_meta (key, value) VALUES ('defaults_v2', '1')")
        }
      })()
    }
    return ensured
  }

  return {
    ensure,
    async listOptions() {
      await ensure()
      const rows = await select<{ id: number; name: string; color: string; icon: string }>(
        'SELECT id, name, color, icon FROM wp_options ORDER BY id ASC'
      )
      return rows.map((row) => ({
        id: Number(row.id),
        name: row.name,
        color: row.color,
        icon: row.icon || 'icon-jilu',
      }))
    },
    async addOption(name, color, icon) {
      await ensure()
      await exec(`INSERT INTO wp_options (name, color, icon) VALUES ('${escapeSql(name)}', '${color}', '${icon}')`)
      const rows = await select<{ id: number; name: string; color: string; icon: string }>(
        'SELECT id, name, color, icon FROM wp_options ORDER BY id DESC LIMIT 1'
      )
      return {
        id: Number(rows[0].id),
        name: rows[0].name,
        color: rows[0].color,
        icon: rows[0].icon || 'icon-jilu',
      }
    },
    async deleteOption(id) {
      await ensure()
      await exec(`DELETE FROM wp_records WHERE option_id = ${Number(id)}`)
      await exec(`DELETE FROM wp_options WHERE id = ${Number(id)}`)
    },
    async listRecords() {
      await ensure()
      const rows = await select<{ date: string; option_id: number }>('SELECT date, option_id FROM wp_records')
      return rows.map((row) => ({ date: row.date, optionId: Number(row.option_id) }))
    },
    async toggleRecord(date, optionId) {
      await ensure()
      const rows = await select<{ date: string }>(
        `SELECT date FROM wp_records WHERE date = '${date}' AND option_id = ${Number(optionId)}`
      )
      if (rows.length) {
        await exec(`DELETE FROM wp_records WHERE date = '${date}' AND option_id = ${Number(optionId)}`)
        return false
      }
      await exec(`INSERT INTO wp_records (date, option_id) VALUES ('${date}', ${Number(optionId)})`)
      return true
    },
    async listDayMarks() {
      await ensure()
      const rows = await select<{ date: string; checked: number; note: string }>(
        'SELECT date, checked, note FROM wp_days'
      )
      return rows.map((row) => ({
        date: row.date,
        checked: Number(row.checked) === 1,
        note: row.note || '',
      }))
    },
    async setDayChecked(date, checked) {
      await ensure()
      const rows = await select<{ date: string }>(`SELECT date FROM wp_days WHERE date = '${date}'`)
      if (rows.length) {
        await exec(`UPDATE wp_days SET checked = ${checked ? 1 : 0} WHERE date = '${date}'`)
      } else {
        await exec(`INSERT INTO wp_days (date, checked, note) VALUES ('${date}', ${checked ? 1 : 0}, '')`)
      }
    },
    async setDayNote(date, note) {
      await ensure()
      const rows = await select<{ date: string }>(`SELECT date FROM wp_days WHERE date = '${date}'`)
      if (rows.length) {
        await exec(`UPDATE wp_days SET note = '${escapeSql(note)}' WHERE date = '${date}'`)
      } else {
        await exec(`INSERT INTO wp_days (date, checked, note) VALUES ('${date}', 0, '${escapeSql(note)}')`)
      }
    },
    async listMeterRecords() {
      await ensure()
      const rows = await select<{ id: number; date: string; items: string; template: string }>(
        'SELECT id, date, items, template FROM wp_meter_records ORDER BY date DESC, id DESC'
      )
      return rows.map((row) => {
        const template = parseMeterTemplateSnapshot(row.template)
        return {
          id: Number(row.id),
          date: row.date,
          items: parseMeterItems(row.items),
          ...(template.length ? { template } : {}),
        }
      })
    },
    async addMeterRecord(date, items, template) {
      await ensure()
      const snapshot = normalizeMeterTemplate(template || [])
      await exec(
        `INSERT INTO wp_meter_records (date, items, template) VALUES ('${escapeSql(date)}', '${escapeSql(
          JSON.stringify(items)
        )}', '${escapeSql(JSON.stringify(snapshot))}')`
      )
      const rows = await select<{ id: number; date: string; items: string; template: string }>(
        'SELECT id, date, items, template FROM wp_meter_records ORDER BY id DESC LIMIT 1'
      )
      const row = rows[0]
      const savedTemplate = parseMeterTemplateSnapshot(row.template)
      return {
        id: Number(row.id),
        date: row.date,
        items: parseMeterItems(row.items),
        ...(savedTemplate.length ? { template: savedTemplate } : {}),
      }
    },
    async updateMeterRecord(id, items) {
      await ensure()
      await exec(
        `UPDATE wp_meter_records SET items = '${escapeSql(JSON.stringify(items))}' WHERE id = ${Number(id)}`
      )
    },
    async updateMeterRecordTemplate(id, template) {
      await ensure()
      const snapshot = normalizeMeterTemplate(template)
      await exec(
        `UPDATE wp_meter_records SET template = '${escapeSql(JSON.stringify(snapshot))}' WHERE id = ${Number(id)}`
      )
    },
    async deleteMeterRecord(id) {
      await ensure()
      await exec(`DELETE FROM wp_meter_records WHERE id = ${Number(id)}`)
    },
    async getMeterTemplate() {
      await ensure()
      const rows = await select<{ value: string }>("SELECT value FROM wp_meta WHERE key = 'meter_template'")
      if (rows.length) {
        try {
          const template = normalizeMeterTemplate(JSON.parse(rows[0].value))
          if (template.length) return template
        } catch (e) {
          // ignore invalid template
        }
      }
      const latest = await select<{ items: string }>(
        'SELECT items FROM wp_meter_records ORDER BY date DESC, id DESC LIMIT 1'
      )
      if (latest.length) {
        const rooms = normalizeRooms(parseMeterItems(latest[0].items).map((item) => item.room))
        if (rooms.length)
          return rooms.map((room) => ({
            room,
            rent: 0,
            price: 0,
            water: 0,
            garbage: 0,
            stairLight: 0,
            network: 0,
            manage: 0,
          }))
      }
      return DEFAULT_METER_TEMPLATE.map((item) => ({ ...item }))
    },
    async saveMeterTemplate(items) {
      await ensure()
      const normalized = normalizeMeterTemplate(items)
      await exec(
        `INSERT OR REPLACE INTO wp_meta (key, value) VALUES ('meter_template', '${escapeSql(
          JSON.stringify(normalized)
        )}')`
      )
    },
    async listNotes() {
      await ensure()
      const rows = await select<{
        id: number
        title: string
        content: string
        updated_at: string
        type: string
        fields: string
        columns: string
        rows: string
      }>(
        'SELECT id, title, content, updated_at, type, fields, columns, rows FROM wp_notes ORDER BY updated_at DESC, id DESC'
      )
      return rows.map((row) =>
        normalizeNote({
          id: row.id,
          type: row.type,
          title: row.title,
          content: row.content,
          columns: row.columns,
          rows: row.rows,
          fields: row.fields,
          updatedAt: row.updated_at,
        })
      )
    },
    async addNote(input, updatedAt) {
      await ensure()
      const ts = updatedAt || new Date().toISOString()
      const columns = normalizeNoteColumns(input.columns)
      const rows = normalizeNoteRows(input.rows, columns.length)
      const type = input.type === 'project' ? 'project' : 'text'
      await exec(
        `INSERT INTO wp_notes (type, title, content, columns, rows, updated_at) VALUES ('${type}', '${escapeSql(
          input.title || ''
        )}', '${escapeSql(input.content || '')}', '${escapeSql(JSON.stringify(columns))}', '${escapeSql(
          JSON.stringify(rows)
        )}', '${ts}')`
      )
      const found = await select<{ id: number }>('SELECT id FROM wp_notes ORDER BY id DESC LIMIT 1')
      return {
        id: Number(found[0].id),
        type,
        title: input.title || '',
        content: input.content || '',
        columns,
        rows,
        updatedAt: ts,
      }
    },
    async updateNote(id, input) {
      await ensure()
      const updatedAt = new Date().toISOString()
      const columns = normalizeNoteColumns(input.columns)
      const rows = normalizeNoteRows(input.rows, columns.length)
      const type = input.type === 'project' ? 'project' : 'text'
      await exec(
        `UPDATE wp_notes SET type = '${type}', title = '${escapeSql(input.title || '')}', content = '${escapeSql(
          input.content || ''
        )}', columns = '${escapeSql(JSON.stringify(columns))}', rows = '${escapeSql(
          JSON.stringify(rows)
        )}', updated_at = '${updatedAt}' WHERE id = ${Number(id)}`
      )
    },
    async deleteNote(id) {
      await ensure()
      await exec(`DELETE FROM wp_notes WHERE id = ${Number(id)}`)
    },
    async listExerciseRecords() {
      await ensure()
      const rows = await select<{ id: number; file: string; date: string; sets: string; note: string }>(
        'SELECT id, file, date, sets, note FROM wp_exercise_records ORDER BY date DESC, id DESC'
      )
      return rows.map((row) => ({
        id: Number(row.id),
        file: row.file,
        date: row.date,
        sets: parseExerciseSets(row.sets),
        note: row.note || '',
      }))
    },
    async addExerciseRecord(input) {
      await ensure()
      const sets = normalizeExerciseSets(input.sets)
      const note = input.note || ''
      await exec(
        `INSERT INTO wp_exercise_records (file, date, sets, note) VALUES ('${escapeSql(input.file)}', '${escapeSql(
          input.date
        )}', '${escapeSql(JSON.stringify(sets))}', '${escapeSql(note)}')`
      )
      const found = await select<{ id: number }>('SELECT id FROM wp_exercise_records ORDER BY id DESC LIMIT 1')
      return { id: Number(found[0].id), file: input.file, date: input.date, sets, note }
    },
    async deleteExerciseRecord(id) {
      await ensure()
      await exec(`DELETE FROM wp_exercise_records WHERE id = ${Number(id)}`)
    },
    async listExercisePins() {
      await ensure()
      const rows = await select<{ file: string }>('SELECT file FROM wp_exercise_pins')
      return rows.map((row) => row.file)
    },
    async toggleExercisePin(file) {
      await ensure()
      const rows = await select<{ file: string }>(`SELECT file FROM wp_exercise_pins WHERE file = '${escapeSql(file)}'`)
      if (rows.length) {
        await exec(`DELETE FROM wp_exercise_pins WHERE file = '${escapeSql(file)}'`)
        return false
      }
      await exec(
        `INSERT INTO wp_exercise_pins (file, created_at) VALUES ('${escapeSql(file)}', '${new Date().toISOString()}')`
      )
      return true
    },
    async listCustomExercises() {
      await ensure()
      const rows = await select<{
        id: number
        name: string
        part: string
        sub: string
        equip: string
        created_at: string
      }>('SELECT id, name, part, sub, equip, created_at FROM wp_exercise_custom ORDER BY id DESC')
      return rows.map((row) => ({
        id: Number(row.id),
        name: row.name,
        part: row.part || '',
        sub: row.sub || '',
        equip: row.equip || 'bodyweight',
        createdAt: row.created_at || '',
      }))
    },
    async addCustomExercise(input) {
      await ensure()
      const part = input.part || ''
      const sub = input.sub || ''
      const equip = input.equip || 'bodyweight'
      const createdAt = new Date().toISOString()
      await exec(
        `INSERT INTO wp_exercise_custom (name, part, sub, equip, created_at) VALUES ('${escapeSql(
          input.name
        )}', '${escapeSql(part)}', '${escapeSql(sub)}', '${escapeSql(equip)}', '${createdAt}')`
      )
      const found = await select<{ id: number }>('SELECT id FROM wp_exercise_custom ORDER BY id DESC LIMIT 1')
      return { id: Number(found[0].id), name: input.name, part, sub, equip, createdAt }
    },
    async deleteCustomExercise(id) {
      await ensure()
      await exec(`DELETE FROM wp_exercise_custom WHERE id = ${Number(id)}`)
    },
    async replaceAll(data) {
      await ensure()
      await exec('DELETE FROM wp_records')
      await exec('DELETE FROM wp_options')
      await exec('DELETE FROM wp_days')
      await exec('DELETE FROM wp_meter_records')
      for (const option of data.options) {
        await exec(
          `INSERT INTO wp_options (id, name, color, icon) VALUES (${Number(option.id)}, '${escapeSql(option.name)}', '${
            option.color
          }', '${option.icon}')`
        )
      }
      for (const record of data.records) {
        await exec(
          `INSERT OR REPLACE INTO wp_records (date, option_id) VALUES ('${record.date}', ${Number(record.optionId)})`
        )
      }
      for (const day of data.days) {
        await exec(
          `INSERT OR REPLACE INTO wp_days (date, checked, note) VALUES ('${day.date}', ${
            day.checked ? 1 : 0
          }, '${escapeSql(day.note)}')`
        )
      }
      const meterTemplate = normalizeMeterTemplate(data.meterTemplate)
      for (const meter of data.meters || []) {
        if (!Number.isFinite(Number(meter.id))) continue
        const snapshot = parseMeterTemplateSnapshot(meter.template)
        const recordTemplate = snapshot.length ? snapshot : meterTemplate
        await exec(
          `INSERT INTO wp_meter_records (id, date, items, template) VALUES (${Number(meter.id)}, '${escapeSql(
            meter.date
          )}', '${escapeSql(JSON.stringify(meter.items || []))}', '${escapeSql(
            JSON.stringify(recordTemplate)
          )}')`
        )
      }
      await exec("DELETE FROM wp_meta WHERE key = 'meter_template'")
      if (meterTemplate.length) {
        await exec(
          `INSERT OR REPLACE INTO wp_meta (key, value) VALUES ('meter_template', '${escapeSql(
            JSON.stringify(meterTemplate)
          )}')`
        )
      }
      await exec('DELETE FROM wp_notes')
      for (const note of data.notes || []) {
        const normalized = normalizeNote(note)
        await exec(
          `INSERT OR REPLACE INTO wp_notes (id, type, title, content, columns, rows, updated_at) VALUES (${Number(
            normalized.id
          )}, '${normalized.type}', '${escapeSql(normalized.title)}', '${escapeSql(normalized.content)}', '${escapeSql(
            JSON.stringify(normalized.columns)
          )}', '${escapeSql(JSON.stringify(normalized.rows))}', '${escapeSql(normalized.updatedAt)}')`
        )
      }
      await exec("INSERT OR REPLACE INTO wp_meta (key, value) VALUES ('seeded', '1')")
      await exec("INSERT OR REPLACE INTO wp_meta (key, value) VALUES ('defaults_v2', '1')")
    },
  }
}

/* ---------------- H5 / 小程序：本地存储 ---------------- */
const OPTIONS_KEY = 'willpower_options'
const RECORDS_KEY = 'willpower_records'
const DAYS_KEY = 'willpower_days'
const SEED_KEY = 'willpower_seeded'
const MIGRATE_KEY = 'willpower_defaults_v2'
const METER_KEY = 'willpower_meter_records'
const METER_TEMPLATE_KEY = 'willpower_meter_template'
const NOTES_KEY = 'willpower_notes'
const EXERCISE_RECORDS_KEY = 'willpower_exercise_records'
const EXERCISE_PINS_KEY = 'willpower_exercise_pins'
const EXERCISE_CUSTOM_KEY = 'willpower_exercise_custom'

const createStorageDriver = (): Driver => {
  let ensured: Promise<void> | null = null
  const read = <T>(key: string, fallback: T): T => {
    try {
      const value = uni.getStorageSync(key)
      return value === '' || value === null || value === undefined ? fallback : (value as T)
    } catch (e) {
      return fallback
    }
  }
  const write = (key: string, value: any) => {
    try {
      uni.setStorageSync(key, value)
    } catch (e) {
      console.error('write storage error:', e)
    }
  }
  const normalize = (option: any): CheckOption => ({
    id: Number(option.id),
    name: option.name,
    color: option.color || themeColor,
    icon: option.icon || 'icon-jilu',
  })
  const ensure = () => {
    if (!ensured) {
      ensured = Promise.resolve().then(() => {
        if (!read<number>(SEED_KEY, 0)) {
          const options = read<CheckOption[]>(OPTIONS_KEY, [])
          if (!options.length) {
            write(
              OPTIONS_KEY,
              DEFAULT_OPTIONS.map((item, index) => ({ id: index + 1, ...item }))
            )
          }
          write(SEED_KEY, 1)
        }
        if (!read<number>(MIGRATE_KEY, 0)) {
          const options = read<any[]>(OPTIONS_KEY, []).map(normalize)
          let nextId = options.reduce((max, item) => Math.max(max, item.id), 0)
          DEFAULT_OPTIONS.forEach((item) => {
            const index = options.findIndex((option) => option.name === item.name)
            if (index > -1) {
              options[index] = { ...options[index], color: item.color, icon: item.icon }
            } else {
              nextId += 1
              options.push({ id: nextId, ...item })
            }
          })
          write(OPTIONS_KEY, options)
          write(MIGRATE_KEY, 1)
        }
      })
    }
    return ensured
  }

  return {
    ensure,
    async listOptions() {
      await ensure()
      return read<CheckOption[]>(OPTIONS_KEY, []).map(normalize)
    },
    async addOption(name, color, icon) {
      await ensure()
      const options = read<CheckOption[]>(OPTIONS_KEY, []).map(normalize)
      const option = {
        id: options.reduce((max, item) => Math.max(max, item.id), 0) + 1,
        name,
        color,
        icon,
      }
      write(OPTIONS_KEY, [...options, option])
      return option
    },
    async deleteOption(id) {
      await ensure()
      write(
        OPTIONS_KEY,
        read<CheckOption[]>(OPTIONS_KEY, []).filter((item) => item.id !== id)
      )
      write(
        RECORDS_KEY,
        read<RawRecord[]>(RECORDS_KEY, []).filter((item) => item.optionId !== id)
      )
    },
    async listRecords() {
      await ensure()
      return read<RawRecord[]>(RECORDS_KEY, [])
    },
    async toggleRecord(date, optionId) {
      await ensure()
      const records = read<RawRecord[]>(RECORDS_KEY, [])
      const index = records.findIndex((item) => item.date === date && item.optionId === optionId)
      if (index > -1) {
        const next = records.slice()
        next.splice(index, 1)
        write(RECORDS_KEY, next)
        return false
      }
      write(RECORDS_KEY, [...records, { date, optionId }])
      return true
    },
    async listDayMarks() {
      await ensure()
      const marks = read<Record<string, DayMark>>(DAYS_KEY, {})
      return Object.keys(marks).map((date) => ({
        date,
        checked: !!marks[date].checked,
        note: marks[date].note || '',
      }))
    },
    async setDayChecked(date, checked) {
      await ensure()
      const marks = read<Record<string, DayMark>>(DAYS_KEY, {})
      marks[date] = { date, checked, note: marks[date]?.note || '' }
      write(DAYS_KEY, marks)
    },
    async setDayNote(date, note) {
      await ensure()
      const marks = read<Record<string, DayMark>>(DAYS_KEY, {})
      marks[date] = { date, checked: !!marks[date]?.checked, note }
      write(DAYS_KEY, marks)
    },
    async listMeterRecords() {
      await ensure()
      return read<MeterRecord[]>(METER_KEY, [])
        .slice()
        .map((record) => {
          const template = parseMeterTemplateSnapshot(record.template)
          return {
            ...record,
            ...(template.length ? { template } : {}),
          }
        })
        .sort((a, b) => (a.date === b.date ? b.id - a.id : b.date.localeCompare(a.date)))
    },
    async addMeterRecord(date, items, template) {
      await ensure()
      const list = read<MeterRecord[]>(METER_KEY, [])
      const id = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
      const snapshot = normalizeMeterTemplate(template || [])
      const record: MeterRecord = {
        id,
        date,
        items: items.map((item) => ({ ...item })),
        ...(snapshot.length ? { template: snapshot } : {}),
      }
      write(METER_KEY, [...list, record])
      return record
    },
    async updateMeterRecord(id, items) {
      await ensure()
      const next = read<MeterRecord[]>(METER_KEY, []).map((record) =>
        Number(record.id) === Number(id)
          ? { ...record, items: items.map((item) => ({ ...item })) }
          : record
      )
      write(METER_KEY, next)
    },
    async updateMeterRecordTemplate(id, template) {
      await ensure()
      const snapshot = normalizeMeterTemplate(template)
      const next = read<MeterRecord[]>(METER_KEY, []).map((record) =>
        Number(record.id) === Number(id) ? { ...record, template: snapshot } : record
      )
      write(METER_KEY, next)
    },
    async deleteMeterRecord(id) {
      await ensure()
      write(
        METER_KEY,
        read<MeterRecord[]>(METER_KEY, []).filter((item) => Number(item.id) !== Number(id))
      )
    },
    async getMeterTemplate() {
      await ensure()
      const stored = normalizeMeterTemplate(read<MeterTemplateItem[]>(METER_TEMPLATE_KEY, []))
      if (stored.length) return stored
      const latest = read<MeterRecord[]>(METER_KEY, [])
        .slice()
        .sort((a, b) => (a.date === b.date ? b.id - a.id : b.date.localeCompare(a.date)))[0]
      const rooms = normalizeRooms((latest?.items || []).map((item) => item.room))
      if (rooms.length)
        return rooms.map((room) => ({
          room,
          rent: 0,
          price: 0,
          water: 0,
          garbage: 0,
          stairLight: 0,
          network: 0,
          manage: 0,
        }))
      return DEFAULT_METER_TEMPLATE.map((item) => ({ ...item }))
    },
    async saveMeterTemplate(items) {
      await ensure()
      write(METER_TEMPLATE_KEY, normalizeMeterTemplate(items))
    },
    async listNotes() {
      await ensure()
      return read<NoteItem[]>(NOTES_KEY, [])
        .map(normalizeNote)
        .sort((a, b) => (a.updatedAt === b.updatedAt ? b.id - a.id : b.updatedAt.localeCompare(a.updatedAt)))
    },
    async addNote(input, updatedAt) {
      await ensure()
      const list = read<NoteItem[]>(NOTES_KEY, []).map(normalizeNote)
      const id = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
      const columns = normalizeNoteColumns(input.columns)
      const note: NoteItem = {
        id,
        type: input.type === 'project' ? 'project' : 'text',
        title: input.title || '',
        content: input.content || '',
        columns,
        rows: normalizeNoteRows(input.rows, columns.length),
        updatedAt: updatedAt || new Date().toISOString(),
      }
      write(NOTES_KEY, [...list, note])
      return note
    },
    async updateNote(id, input) {
      await ensure()
      const list = read<NoteItem[]>(NOTES_KEY, []).map(normalizeNote)
      const index = list.findIndex((item) => Number(item.id) === Number(id))
      if (index < 0) return
      const next = list.slice()
      const columns = normalizeNoteColumns(input.columns)
      next[index] = {
        ...next[index],
        type: input.type === 'project' ? 'project' : 'text',
        title: input.title || '',
        content: input.content || '',
        columns,
        rows: normalizeNoteRows(input.rows, columns.length),
        updatedAt: new Date().toISOString(),
      }
      write(NOTES_KEY, next)
    },
    async deleteNote(id) {
      await ensure()
      write(
        NOTES_KEY,
        read<NoteItem[]>(NOTES_KEY, []).filter((item) => Number(item.id) !== Number(id))
      )
    },
    async listExerciseRecords() {
      await ensure()
      return read<ExerciseRecord[]>(EXERCISE_RECORDS_KEY, []).map((item) => ({
        id: Number(item.id),
        file: item.file,
        date: item.date,
        sets: normalizeExerciseSets(item.sets),
        note: item.note || '',
      }))
    },
    async addExerciseRecord(input) {
      await ensure()
      const list = read<ExerciseRecord[]>(EXERCISE_RECORDS_KEY, [])
      const id = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
      const record: ExerciseRecord = {
        id,
        file: input.file,
        date: input.date,
        sets: normalizeExerciseSets(input.sets),
        note: input.note || '',
      }
      write(EXERCISE_RECORDS_KEY, [...list, record])
      return record
    },
    async deleteExerciseRecord(id) {
      await ensure()
      write(
        EXERCISE_RECORDS_KEY,
        read<ExerciseRecord[]>(EXERCISE_RECORDS_KEY, []).filter((item) => Number(item.id) !== Number(id))
      )
    },
    async listExercisePins() {
      await ensure()
      return read<string[]>(EXERCISE_PINS_KEY, []).map(String)
    },
    async toggleExercisePin(file) {
      await ensure()
      const list = read<string[]>(EXERCISE_PINS_KEY, [])
      if (list.includes(file)) {
        write(
          EXERCISE_PINS_KEY,
          list.filter((item) => item !== file)
        )
        return false
      }
      write(EXERCISE_PINS_KEY, [...list, file])
      return true
    },
    async listCustomExercises() {
      await ensure()
      return read<CustomExercise[]>(EXERCISE_CUSTOM_KEY, []).map((item) => ({
        id: Number(item.id),
        name: item.name,
        part: item.part || '',
        sub: item.sub || '',
        equip: item.equip || 'bodyweight',
        createdAt: item.createdAt || '',
      }))
    },
    async addCustomExercise(input) {
      await ensure()
      const list = read<CustomExercise[]>(EXERCISE_CUSTOM_KEY, [])
      const id = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
      const item: CustomExercise = {
        id,
        name: input.name,
        part: input.part || '',
        sub: input.sub || '',
        equip: input.equip || 'bodyweight',
        createdAt: new Date().toISOString(),
      }
      write(EXERCISE_CUSTOM_KEY, [...list, item])
      return item
    },
    async deleteCustomExercise(id) {
      await ensure()
      write(
        EXERCISE_CUSTOM_KEY,
        read<CustomExercise[]>(EXERCISE_CUSTOM_KEY, []).filter((item) => Number(item.id) !== Number(id))
      )
    },
    async replaceAll(data) {
      await ensure()
      write(
        OPTIONS_KEY,
        data.options.map((item) => ({ ...item }))
      )
      write(
        RECORDS_KEY,
        data.records.map((item) => ({ ...item }))
      )
      const marks: Record<string, DayMark> = {}
      data.days.forEach((item) => {
        marks[item.date] = { date: item.date, checked: !!item.checked, note: item.note || '' }
      })
      write(DAYS_KEY, marks)
      write(
        METER_KEY,
        (data.meters || []).map((item) => {
          const snapshot = parseMeterTemplateSnapshot(item.template)
          return {
            ...item,
            items: (item.items || []).map((row) => ({ ...row })),
            ...(snapshot.length ? { template: snapshot } : {}),
          }
        })
      )
      write(METER_TEMPLATE_KEY, normalizeMeterTemplate(data.meterTemplate))
      write(
        NOTES_KEY,
        (data.notes || []).map((item) => normalizeNote(item))
      )
      write(SEED_KEY, 1)
      write(MIGRATE_KEY, 1)
    },
  }
}

/* ---------------- 统一数据接口 ---------------- */
const withTimeout = <T>(promise: Promise<T>, ms: number) =>
  Promise.race([promise, new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DRIVER_TIMEOUT')), ms))])

let driverPromise: Promise<Driver> | null = null

/**
 * 优先使用 plus.sqlite；如果 SQLite 模块不可用或初始化超时，自动回退到本地存储。
 * 这里加超时是为了避免离线包缺少 SQLite 模块时 openDatabase 回调不触发导致页面卡死。
 */
const getDriver = (): Promise<Driver> => {
  if (!driverPromise) {
    driverPromise = (async () => {
      const plusSqlite = (globalThis as any).plus?.sqlite
      if (plusSqlite) {
        try {
          const sqliteDriver = createSqliteDriver(plusSqlite)
          await withTimeout(sqliteDriver.ensure(), 1500)
          // 首次启用 SQLite 时，把之前存在本地存储里的数据迁移过来，避免看起来像数据丢失
          try {
            const storageDriver = createStorageDriver()
            await storageDriver.ensure()
            const [sOptions, sRecords, sDays, sMeters, sTemplate, r, d, m] = await Promise.all([
              storageDriver.listOptions(),
              storageDriver.listRecords(),
              storageDriver.listDayMarks(),
              storageDriver.listMeterRecords(),
              storageDriver.getMeterTemplate(),
              sqliteDriver.listRecords(),
              sqliteDriver.listDayMarks(),
              sqliteDriver.listMeterRecords(),
            ])
            if (!r.length && !d.length && !m.length && (sRecords.length || sDays.length || sMeters.length)) {
              await sqliteDriver.replaceAll({
                options: sOptions,
                records: sRecords,
                days: sDays,
                meters: sMeters,
                meterTemplate: sTemplate,
              })
            }
          } catch (e) {
            console.warn('migrate local storage to sqlite failed', e)
          }
          return sqliteDriver
        } catch (e) {
          console.warn('SQLite unavailable, fallback to local storage', e)
        }
      }
      const storageDriver = createStorageDriver()
      await storageDriver.ensure()
      return storageDriver
    })()
  }
  return driverPromise
}

export const initDB = () => getDriver().then(() => undefined)

export const getOptions = async () => (await getDriver()).listOptions()

export const addOption = async (name: string, color: string, icon: string) =>
  (await getDriver()).addOption(name, color, icon)

export const removeOption = async (id: number) => (await getDriver()).deleteOption(id)

export const toggleRecord = async (date: string, optionId: number) => (await getDriver()).toggleRecord(date, optionId)

export const setDayChecked = async (date: string, checked: boolean) => (await getDriver()).setDayChecked(date, checked)

export const setDayNote = async (date: string, note: string) => (await getDriver()).setDayNote(date, note)

export const getMeterRecords = async () => (await getDriver()).listMeterRecords()

export const addMeterRecord = async (date: string, items: MeterItem[], template?: MeterTemplateItem[]) => {
  const db = await getDriver()
  // 保存时默认把当前模板快照写进记录，后续改模板不影响这条记录
  const snapshot = template !== undefined ? template : await db.getMeterTemplate()
  return db.addMeterRecord(date, items, snapshot)
}

export const updateMeterRecord = async (id: number, items: MeterItem[]) =>
  (await getDriver()).updateMeterRecord(id, items)

export const deleteMeterRecord = async (id: number) => (await getDriver()).deleteMeterRecord(id)

export const getMeterTemplate = async () => (await getDriver()).getMeterTemplate()

export const saveMeterTemplate = async (items: MeterTemplateItem[]) => {
  const db = await getDriver()
  // 改模板前先给尚未保存过快照的旧记录补上旧模板，保证历史账单不随新模板变化
  const [records, oldTemplate] = await Promise.all([db.listMeterRecords(), db.getMeterTemplate()])
  for (const record of records) {
    if (!record.template?.length) await db.updateMeterRecordTemplate(record.id, oldTemplate)
  }
  await db.saveMeterTemplate(items)
}

export const getNotes = async () => (await getDriver()).listNotes()

export const addNote = async (input: NoteInput) => (await getDriver()).addNote(input)

export const updateNote = async (id: number, input: NoteInput) => (await getDriver()).updateNote(id, input)

export const deleteNote = async (id: number) => (await getDriver()).deleteNote(id)

export const getExerciseRecords = async () => (await getDriver()).listExerciseRecords()

export const addExerciseRecord = async (input: ExerciseRecordInput) => (await getDriver()).addExerciseRecord(input)

export const deleteExerciseRecord = async (id: number) => (await getDriver()).deleteExerciseRecord(id)

export const getExercisePins = async () => (await getDriver()).listExercisePins()

export const toggleExercisePin = async (file: string) => (await getDriver()).toggleExercisePin(file)

export const getCustomExercises = async () => (await getDriver()).listCustomExercises()

export const addCustomExercise = async (input: CustomExerciseInput) => (await getDriver()).addCustomExercise(input)

export const deleteCustomExercise = async (id: number) => (await getDriver()).deleteCustomExercise(id)

/** 某月的打卡状态与备注：date -> DayMark */
export const getMonthDayMarks = async (month: string) => {
  const marks = await (await getDriver()).listDayMarks()
  const result: Record<string, DayMark> = {}
  marks.forEach((mark) => {
    if (mark.date.startsWith(month)) result[mark.date] = mark
  })
  return result
}

/** 所有带备注的日期，按日期倒序 */
export const getDayNotes = async () => {
  const marks = await (await getDriver()).listDayMarks()
  return marks.filter((mark) => !!mark.note.trim()).sort((a, b) => b.date.localeCompare(a.date))
}

/** 某月记录：date -> optionId[] */
export const getMonthRecords = async (month: string) => {
  const records = await (await getDriver()).listRecords()
  const result: Record<string, number[]> = {}
  records.forEach((record) => {
    if (!record.date.startsWith(month)) return
    if (!result[record.date]) result[record.date] = []
    result[record.date].push(record.optionId)
  })
  return result
}

/** 某月各选项次数，按次数倒序 */
export const getMonthCounts = async (month: string) => {
  const db = await getDriver()
  const [options, records] = await Promise.all([db.listOptions(), db.listRecords()])
  const counter: Record<number, number> = {}
  records.forEach((record) => {
    if (record.date.startsWith(month)) counter[record.optionId] = (counter[record.optionId] || 0) + 1
  })
  return options.map((option) => ({ option, count: counter[option.id] || 0 })).sort((a, b) => b.count - a.count)
}

/** 各选项距上次记录天数与最长戒断天数 */
export const getStreaks = async (): Promise<OptionStreak[]> => {
  const db = await getDriver()
  const [options, records] = await Promise.all([db.listOptions(), db.listRecords()])
  const today = getToday()
  return options.map((option) => {
    const dates = Array.from(
      new Set(records.filter((record) => record.optionId === option.id).map((record) => record.date))
    ).sort()
    if (!dates.length) {
      return { option, lastDate: null, currentDays: null, longestDays: 0 }
    }
    const lastDate = dates[dates.length - 1]
    const currentDays = Math.max(0, diffDays(lastDate, today))
    let longestDays = currentDays
    for (let i = 1; i < dates.length; i++) {
      const gap = Math.max(0, diffDays(dates[i - 1], dates[i]) - 1)
      if (gap > longestDays) longestDays = gap
    }
    return { option, lastDate, currentDays, longestDays }
  })
}

/** 截至 endDate 的近 days 天每日记录总数 */
export const getDailyTotals = async (endDate: string, days: number): Promise<DailyTotal[]> => {
  const records = await (await getDriver()).listRecords()
  const counter: Record<string, number> = {}
  records.forEach((record) => {
    counter[record.date] = (counter[record.date] || 0) + 1
  })
  return getRecentDates(endDate, days).map((date) => ({ date, count: counter[date] || 0 }))
}

/** 距某选项上次记录的天数；没有该选项或从未记录时返回 null */
export const getDaysSinceOption = async (optionName: string): Promise<number | null> => {
  const db = await getDriver()
  const [options, records] = await Promise.all([db.listOptions(), db.listRecords()])
  const target = options.find((option) => option.name === optionName)
  if (!target) return null
  const dates = records
    .filter((record) => record.optionId === target.id)
    .map((record) => record.date)
    .sort()
  if (!dates.length) return null
  return Math.max(0, diffDays(dates[dates.length - 1], getToday()))
}

const BACKUP_DATA_VERSION_KEY = 'wp_backup_data_version'
const SYNCED_DATA_VERSION_KEY = 'wp_synced_data_version'

const readNumberStorage = (key: string): number => {
  try {
    const value = Number(uni.getStorageSync(key))
    return Number.isFinite(value) ? value : 0
  } catch (e) {
    return 0
  }
}

const writeNumberStorage = (key: string, value: number) => {
  try {
    uni.setStorageSync(key, value)
  } catch (e) {
    // 忽略
  }
}

/** 已同步到本地的云端数据版本号 */
export const getSyncedDataVersion = (): number => readNumberStorage(SYNCED_DATA_VERSION_KEY)

export const setSyncedDataVersion = (version: number) => writeNumberStorage(SYNCED_DATA_VERSION_KEY, version)

/** 导出全部数据，用于换机备份 */
export const exportBackup = async (): Promise<BackupData> => {
  const db = await getDriver()
  const [options, records, days, meters, meterTemplate, notes] = await Promise.all([
    db.listOptions(),
    db.listRecords(),
    db.listDayMarks(),
    db.listMeterRecords(),
    db.getMeterTemplate(),
    db.listNotes(),
  ])
  const dataVersion = readNumberStorage(BACKUP_DATA_VERSION_KEY) + 1
  writeNumberStorage(BACKUP_DATA_VERSION_KEY, dataVersion)
  return {
    version: 2,
    dataVersion,
    exportedAt: new Date().toISOString(),
    options,
    records,
    days,
    meters,
    meterTemplate,
    notes,
    body: exportBodyBackup(),
  }
}

/** 仅导出基础数据（打卡选项、记录、备注、笔记、身体数据），不含抄电表 */
export const exportBasicBackup = async () => {
  const db = await getDriver()
  const [options, records, days, notes] = await Promise.all([
    db.listOptions(),
    db.listRecords(),
    db.listDayMarks(),
    db.listNotes(),
  ])
  const dataVersion = readNumberStorage(BACKUP_DATA_VERSION_KEY) + 1
  writeNumberStorage(BACKUP_DATA_VERSION_KEY, dataVersion)
  return {
    version: 2,
    scope: 'basic' as const,
    dataVersion,
    exportedAt: new Date().toISOString(),
    options,
    records,
    days,
    notes,
    body: exportBodyBackup(),
  }
}

/** 仅导出抄电表数据 + 抄表模板，用于自动备份 meter.json */
export const exportMeterBackup = async () => {
  const db = await getDriver()
  const [meters, meterTemplate] = await Promise.all([db.listMeterRecords(), db.getMeterTemplate()])
  const dataVersion = readNumberStorage(BACKUP_DATA_VERSION_KEY) + 1
  writeNumberStorage(BACKUP_DATA_VERSION_KEY, dataVersion)
  return {
    version: 2,
    scope: 'meter',
    dataVersion,
    exportedAt: new Date().toISOString(),
    meters,
    meterTemplate,
  }
}

const parseMeterRecords = (raw: any): MeterRecord[] =>
  (Array.isArray(raw) ? raw : [])
    .filter((record: any) => record && typeof record.date === 'string' && Array.isArray(record.items))
    .map((record: any, index: number) => {
      const template = parseMeterTemplateSnapshot(record.template)
      const result: MeterRecord = {
        id: Number.isFinite(Number(record.id)) && Number(record.id) > 0 ? Number(record.id) : index + 1,
        date: String(record.date),
        items: record.items
          .map(parseMeterItem)
          .filter((item: MeterItem | null): item is MeterItem => item !== null),
      }
      if (template.length) result.template = template
      return result
    })
    .filter((record: MeterRecord) => record.items.length > 0)

const parseNotes = (raw: any): NoteItem[] =>
  (Array.isArray(raw) ? raw : [])
    .filter(
      (note: any) =>
        note &&
        typeof note === 'object' &&
        (typeof note.title === 'string' ||
          typeof note.content === 'string' ||
          Array.isArray(note.columns) ||
          Array.isArray(note.rows) ||
          Array.isArray(note.fields))
    )
    .map((note: any, index: number) =>
      normalizeNote({
        ...note,
        id: Number.isFinite(Number(note.id)) && Number(note.id) > 0 ? Number(note.id) : index + 1,
      })
    )

/** 从备份文本恢复数据，会覆盖当前全部数据；仅含抄表数据的备份则做合并导入 */
export const importBackup = async (text: string) => {
  let data: any
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new Error('INVALID_BACKUP')
  }
  if (!data) throw new Error('INVALID_BACKUP')

  const meters = parseMeterRecords(data.meters)
  const meterTemplate = normalizeMeterTemplate(data.meterTemplate)
  const notes = parseNotes(data.notes)
  // 旧备份没有 body 字段：导入时保留本地身体数据不动
  const hasBody = hasBodyBackupData(data.body)

  const options: CheckOption[] = (Array.isArray(data.options) ? data.options : [])
    .filter((option: any) => option && Number.isFinite(Number(option.id)) && typeof option.name === 'string')
    .map((option: any) => ({
      id: Number(option.id),
      name: String(option.name),
      color: String(option.color || themeColor),
      icon: String(option.icon || 'icon-jilu'),
    }))

  if (!options.length) {
    const db = await getDriver()
    // 抄表专用备份：整体替换抄表记录与模板，不影响打卡数据与笔记
    if (data.scope === 'meter') {
      const existingMeters = await db.listMeterRecords()
      for (const record of existingMeters) await db.deleteMeterRecord(record.id)
      for (const record of meters) {
        await db.addMeterRecord(
          record.date,
          record.items,
          record.template?.length ? record.template : meterTemplate
        )
      }
      if (meterTemplate.length) await db.saveMeterTemplate(meterTemplate)
      if (hasBody) importBodyBackup(data.body)
      return
    }
    // 仅含部分数据的备份：合并导入，不影响打卡数据
    if (!meters.length && !notes.length && !hasBody) throw new Error('INVALID_BACKUP')
    const existing = await db.listMeterRecords()
    const existingMonths = new Set(existing.map((record) => String(record.date).slice(0, 7)))
    for (const record of meters) {
      const month = record.date.slice(0, 7)
      if (existingMonths.has(month)) continue
      await db.addMeterRecord(
        record.date,
        record.items,
        record.template?.length ? record.template : meterTemplate
      )
      existingMonths.add(month)
    }
    if (meterTemplate.length) await db.saveMeterTemplate(meterTemplate)
    // 仅笔记备份：按类型+标题+内容+表格去重后追加，保留原更新时间
    if (notes.length) {
      const existingNotes = await db.listNotes()
      const noteKey = (note: NoteItem) =>
        `${note.type}|${note.title}|${note.content}|${JSON.stringify(note.columns)}|${JSON.stringify(note.rows)}`
      const seen = new Set(existingNotes.map(noteKey))
      for (const note of notes) {
        const key = noteKey(note)
        if (seen.has(key)) continue
        seen.add(key)
        await db.addNote(
          {
            type: note.type,
            title: note.title,
            content: note.content,
            columns: note.columns,
            rows: note.rows,
          },
          note.updatedAt || undefined
        )
      }
    }
    if (hasBody) importBodyBackup(data.body)
    return
  }

  const ids = new Set(options.map((option) => option.id))
  const records: RawRecord[] = (Array.isArray(data.records) ? data.records : [])
    .filter((record: any) => record && typeof record.date === 'string' && ids.has(Number(record.optionId)))
    .map((record: any) => ({ date: String(record.date), optionId: Number(record.optionId) }))
  const days: DayMark[] = (Array.isArray(data.days) ? data.days : [])
    .filter((day: any) => day && typeof day.date === 'string')
    .map((day: any) => ({ date: String(day.date), checked: !!day.checked, note: String(day.note || '') }))

  const db = await getDriver()
  if (data.scope === 'basic') {
    // 仅基础数据备份：覆盖打卡、选项、备注与笔记，抄表记录与模板保持本地现状
    await db.replaceAll({
      options,
      records,
      days,
      meters: await db.listMeterRecords(),
      meterTemplate: await db.getMeterTemplate(),
      notes,
    })
    if (hasBody) importBodyBackup(data.body)
    return
  }
  await db.replaceAll({ options, records, days, meters, meterTemplate, notes })
  if (hasBody) importBodyBackup(data.body)
}
