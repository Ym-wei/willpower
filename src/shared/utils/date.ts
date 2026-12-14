import { toType } from '@/shared'

export const getCurrentTime = (hasTime = true) => {
  const date = new Date() //当前时间
  const month = zeroFill(date.getMonth() + 1) //月
  const day = zeroFill(date.getDate()) //日
  const hour = zeroFill(date.getHours()) //时
  const minute = zeroFill(date.getMinutes()) //分
  const second = zeroFill(date.getSeconds()) //秒

  //当前时间
  let curTime = date.getFullYear() + '-' + month + '-' + day
  if (hasTime) {
    curTime += ' ' + hour + ':' + minute + ':' + second
  }
  return curTime
}
const zeroFill = (i: number) => {
  if (i >= 0 && i <= 9) {
    return '0' + i
  } else {
    return i
  }
}

// 兼容ios显示格式问题 返回日期对象格式
export const newDate = (date: string | number | Date = '') => {
  // if (toType(date) === 'string' && date.indexOf('-') > -1) {
  //   console.log(date, 'date=================')
  //   date = date?.replaceAll('-', '/')
  // }
  if (!date) {
    return new Date()
  }
  if (typeof date === 'string') {
    date = date.replace(/-/g, '/')
  }

  return new Date(date)
}

export const formatDate = (millisecond: number | string | Date = '', template = 'YYYY-mm-dd') => {
  let res = ''
  try {
    const date = newDate(millisecond)
    const opt = {
      'Y+': date.getFullYear().toString(), // 年
      'm+': (date.getMonth() + 1).toString(), // 月
      'd+': date.getDate().toString(), // 日
      'H+': date.getHours().toString(), // 时
      'M+': date.getMinutes().toString(), // 分
      'S+': date.getSeconds().toString(), // 秒
    }
    // eslint-disable-next-line no-unused-vars
    for (const k in opt) {
      const ret = new RegExp('(' + k + ')').exec(template)
      if (ret) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        template = template.replace(ret[1], ret[1].length == 1 ? opt[k] : opt[k].padStart(ret[1].length, '0'))
      }
    }
    res = template
  } catch (error) {
    console.warn('ERROR formatDate', error)
  }
  return res
}

// 获取剩余时间
export const getTimeLeft = (date: string) => {
  const end = newDate(date).getTime()
  const now = new Date().getTime()

  const timeLeft = (end - now) / 1000

  const result = {
    day: 0,
    hour: 0,
    minute: 0,
    second: 0,
  }
  if (timeLeft <= 0) return result
  result.day = Math.floor(timeLeft / 60 / 60 / 24) || 0
  result.hour = Math.floor((timeLeft - result.day * 3600 * 24) / 60 / 60) || 0
  result.minute = Math.floor((timeLeft - result.day * 3600 * 24 - result.hour * 3600) / 60) || 0
  result.second = Math.floor(timeLeft - result.day * 3600 * 24 - result.hour * 3600 - result.minute * 60) || 0
  return result
}

// 判断活动是否过期
export const verifyTimeOut = (date: string) => {
  const end = newDate(date).getTime()
  const now = new Date().getTime()

  return now > end
}

export const getWeekday = (dateStr: string): string => {
  const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const date = new Date(dateStr)
  const dayIndex = date.getDay()
  return days[dayIndex]
}

export const getTimestamp = (time: string) => {
  return new Date(time).getTime()
}
