import { diffDays, getRecentDates, getToday } from '@/shared/utils/calendar'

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

export interface BackupData {
  version: number
  exportedAt: string
  options: CheckOption[]
  records: RawRecord[]
  days: DayMark[]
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
  { name: '自慰', color: '#ffb300', icon: 'icon-zhijin' },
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
  replaceAll(data: { options: CheckOption[]; records: RawRecord[]; days: DayMark[] }): Promise<void>
}

const escapeSql = (value: string) => value.replace(/'/g, "''")

/* ---------------- App 端：plus.sqlite ---------------- */
const DB_NAME = 'willpower'
const DB_PATH = '_doc/willpower.db'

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
        }),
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
        }),
    )

  let ensured: Promise<void> | null = null
  const ensure = () => {
    if (!ensured) {
      ensured = (async () => {
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_options (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, color TEXT NOT NULL, icon TEXT NOT NULL DEFAULT 'icon-jilu')",
        )
        try {
          await exec("ALTER TABLE wp_options ADD COLUMN icon TEXT NOT NULL DEFAULT 'icon-jilu'")
        } catch (e) {
          // 旧库已存在 icon 字段
        }
        await exec(
          'CREATE TABLE IF NOT EXISTS wp_records (date TEXT NOT NULL, option_id INTEGER NOT NULL, PRIMARY KEY (date, option_id))',
        )
        await exec('CREATE TABLE IF NOT EXISTS wp_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
        await exec(
          "CREATE TABLE IF NOT EXISTS wp_days (date TEXT PRIMARY KEY, checked INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '')",
        )
        const seeded = await select<{ value: string }>("SELECT value FROM wp_meta WHERE key = 'seeded'")
        if (!seeded.length) {
          for (const item of DEFAULT_OPTIONS) {
            await exec(
              `INSERT INTO wp_options (name, color, icon) VALUES ('${escapeSql(item.name)}', '${item.color}', '${item.icon}')`,
            )
          }
          await exec("INSERT INTO wp_meta (key, value) VALUES ('seeded', '1')")
        }
        const migrated = await select<{ value: string }>(
          "SELECT value FROM wp_meta WHERE key = 'defaults_v2'",
        )
        if (!migrated.length) {
          for (const item of DEFAULT_OPTIONS) {
            const exists = await select<{ id: number }>(
              `SELECT id FROM wp_options WHERE name = '${escapeSql(item.name)}'`,
            )
            if (exists.length) {
              await exec(
                `UPDATE wp_options SET color = '${item.color}', icon = '${item.icon}' WHERE name = '${escapeSql(item.name)}'`,
              )
            } else {
              await exec(
                `INSERT INTO wp_options (name, color, icon) VALUES ('${escapeSql(item.name)}', '${item.color}', '${item.icon}')`,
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
        'SELECT id, name, color, icon FROM wp_options ORDER BY id ASC',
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
      await exec(
        `INSERT INTO wp_options (name, color, icon) VALUES ('${escapeSql(name)}', '${color}', '${icon}')`,
      )
      const rows = await select<{ id: number; name: string; color: string; icon: string }>(
        'SELECT id, name, color, icon FROM wp_options ORDER BY id DESC LIMIT 1',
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
        `SELECT date FROM wp_records WHERE date = '${date}' AND option_id = ${Number(optionId)}`,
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
        'SELECT date, checked, note FROM wp_days',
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
    async replaceAll(data) {
      await ensure()
      await exec('DELETE FROM wp_records')
      await exec('DELETE FROM wp_options')
      await exec('DELETE FROM wp_days')
      for (const option of data.options) {
        await exec(
          `INSERT INTO wp_options (id, name, color, icon) VALUES (${Number(option.id)}, '${escapeSql(option.name)}', '${option.color}', '${option.icon}')`,
        )
      }
      for (const record of data.records) {
        await exec(
          `INSERT OR REPLACE INTO wp_records (date, option_id) VALUES ('${record.date}', ${Number(record.optionId)})`,
        )
      }
      for (const day of data.days) {
        await exec(
          `INSERT OR REPLACE INTO wp_days (date, checked, note) VALUES ('${day.date}', ${day.checked ? 1 : 0}, '${escapeSql(day.note)}')`,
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
    color: option.color || '#ff5c58',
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
              DEFAULT_OPTIONS.map((item, index) => ({ id: index + 1, ...item })),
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
        read<CheckOption[]>(OPTIONS_KEY, []).filter((item) => item.id !== id),
      )
      write(
        RECORDS_KEY,
        read<RawRecord[]>(RECORDS_KEY, []).filter((item) => item.optionId !== id),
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
    async replaceAll(data) {
      await ensure()
      write(OPTIONS_KEY, data.options.map((item) => ({ ...item })))
      write(RECORDS_KEY, data.records.map((item) => ({ ...item })))
      const marks: Record<string, DayMark> = {}
      data.days.forEach((item) => {
        marks[item.date] = { date: item.date, checked: !!item.checked, note: item.note || '' }
      })
      write(DAYS_KEY, marks)
      write(SEED_KEY, 1)
      write(MIGRATE_KEY, 1)
    },
  }
}

/* ---------------- 统一数据接口 ---------------- */
const withTimeout = <T>(promise: Promise<T>, ms: number) =>
  Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('DRIVER_TIMEOUT')), ms)),
  ])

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
            const [sOptions, sRecords, sDays, r, d] = await Promise.all([
              storageDriver.listOptions(),
              storageDriver.listRecords(),
              storageDriver.listDayMarks(),
              sqliteDriver.listRecords(),
              sqliteDriver.listDayMarks(),
            ])
            if (!r.length && !d.length && (sRecords.length || sDays.length)) {
              await sqliteDriver.replaceAll({ options: sOptions, records: sRecords, days: sDays })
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

export const toggleRecord = async (date: string, optionId: number) =>
  (await getDriver()).toggleRecord(date, optionId)

export const setDayChecked = async (date: string, checked: boolean) =>
  (await getDriver()).setDayChecked(date, checked)

export const setDayNote = async (date: string, note: string) =>
  (await getDriver()).setDayNote(date, note)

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
  return marks
    .filter((mark) => !!mark.note.trim())
    .sort((a, b) => b.date.localeCompare(a.date))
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
  return options
    .map((option) => ({ option, count: counter[option.id] || 0 }))
    .sort((a, b) => b.count - a.count)
}

/** 各选项距上次记录天数与最长戒断天数 */
export const getStreaks = async (): Promise<OptionStreak[]> => {
  const db = await getDriver()
  const [options, records] = await Promise.all([db.listOptions(), db.listRecords()])
  const today = getToday()
  return options.map((option) => {
    const dates = Array.from(
      new Set(records.filter((record) => record.optionId === option.id).map((record) => record.date)),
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

/** 导出全部数据，用于换机备份 */
export const exportBackup = async (): Promise<BackupData> => {
  const db = await getDriver()
  const [options, records, days] = await Promise.all([
    db.listOptions(),
    db.listRecords(),
    db.listDayMarks(),
  ])
  return { version: 1, exportedAt: new Date().toISOString(), options, records, days }
}

/** 从备份文本恢复数据，会覆盖当前全部数据 */
export const importBackup = async (text: string) => {
  let data: any
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new Error('INVALID_BACKUP')
  }
  if (!data || !Array.isArray(data.options)) throw new Error('INVALID_BACKUP')

  const options: CheckOption[] = data.options
    .filter((option: any) => option && Number.isFinite(Number(option.id)) && typeof option.name === 'string')
    .map((option: any) => ({
      id: Number(option.id),
      name: String(option.name),
      color: String(option.color || '#ff5c58'),
      icon: String(option.icon || 'icon-jilu'),
    }))
  if (!options.length) throw new Error('INVALID_BACKUP')

  const ids = new Set(options.map((option) => option.id))
  const records: RawRecord[] = (Array.isArray(data.records) ? data.records : [])
    .filter((record: any) => record && typeof record.date === 'string' && ids.has(Number(record.optionId)))
    .map((record: any) => ({ date: String(record.date), optionId: Number(record.optionId) }))
  const days: DayMark[] = (Array.isArray(data.days) ? data.days : [])
    .filter((day: any) => day && typeof day.date === 'string')
    .map((day: any) => ({ date: String(day.date), checked: !!day.checked, note: String(day.note || '') }))

  await (await getDriver()).replaceAll({ options, records, days })
}
