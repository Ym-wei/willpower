export const pad2 = (value: number) => (value < 10 ? '0' + value : '' + value)

/** Date 转 YYYY-MM-DD */
export const toDateStr = (date: Date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

/** YYYY-MM-DD 转 Date（本地时区） */
export const parseDate = (dateStr: string) => {
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export const getToday = () => toDateStr(new Date())

/** Date 转 YYYY-MM */
export const getMonthKey = (date: Date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`

/** 月份偏移，month 格式 YYYY-MM */
export const addMonth = (month: string, delta: number) => {
  const [year, value] = month.split('-').map(Number)
  return getMonthKey(new Date(year, value - 1 + delta, 1))
}

export const getMonthTitle = (month: string) => {
  const [year, value] = month.split('-').map(Number)
  return `${year}年${value}月`
}

/** 两个日期相差的天数（to - from） */
export const diffDays = (from: string, to: string) => {
  const start = parseDate(from).getTime()
  const end = parseDate(to).getTime()
  return Math.round((end - start) / 86400000)
}

/** 生成月份日历格子，按周日开头，空位为 null */
export const buildMonthCells = (month: string) => {
  const [year, value] = month.split('-').map(Number)
  const firstWeekday = new Date(year, value - 1, 1).getDay()
  const total = new Date(year, value, 0).getDate()
  const cells: Array<{ date: string; day: number } | null> = []
  for (let i = 0; i < firstWeekday; i++) cells.push(null)
  for (let day = 1; day <= total; day++) {
    cells.push({ date: `${year}-${pad2(value)}-${pad2(day)}`, day })
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export const getWeekdayText = (dateStr: string) => {
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return weekdays[parseDate(dateStr).getDay()]
}

/** 12月8日 */
export const getDateTitle = (dateStr: string) => {
  const date = parseDate(dateStr)
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

/** 以 endDate 结尾，向前取 days 天的日期列表 */
export const getRecentDates = (endDate: string, days: number) => {
  const end = parseDate(endDate)
  const dates: string[] = []
  for (let i = days - 1; i >= 0; i--) {
    dates.push(toDateStr(new Date(end.getFullYear(), end.getMonth(), end.getDate() - i)))
  }
  return dates
}
