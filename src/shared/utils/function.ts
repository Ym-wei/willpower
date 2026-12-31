/**
 * 防抖函数
 * @param func 执行函数
 * @param delay 延迟时间 ms
 * @param immediate 是否立即执行
 */
import { IAny } from '@/types'

// eslint-disable-next-line @typescript-eslint/ban-types
export const debounce = function (func = () => {}, delay: number, immediate = false): Function {
  let timer: number | undefined

  return function (this: unknown, ...args: any) {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const that = this
    if (immediate) {
      func.apply(that, args) // 确保引用函数的指向正确，并且函数的参数也不变
      immediate = false
      return
    }
    clearTimeout(timer)
    timer = setTimeout(() => {
      func.apply(that, args)
    }, delay)
  }
}

/**
 * 节流
 * @param func
 * @param wait
 */
// eslint-disable-next-line @typescript-eslint/ban-types
export const throttle = function (func: any, wait = 500) {
  let timer: any = null
  //记录上一次操作时间
  let previous: any = 0
  return function anonymous(...params: any) {
    //当前操作的时间
    const now: any = new Date()

    const remaining = wait - (now - previous)
    if (remaining <= 0) {
      // 两次间隔时间超过频率：把方法执行即可
      clearTimeout(timer)
      timer = null
      previous = now
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      func.call(this, ...params)
    } else if (!timer) {
      // 两次间隔时间没有超过频率，说明还没有达到触发标准呢，设置定时器等待即可（还差多久等多久）
      timer = setTimeout(() => {
        clearTimeout(timer)
        timer = null
        previous = new Date()
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        func.call(this, ...params)
      }, remaining)
    }
  }
}

/**
 * 空值兜底：值为 null/undefined 时返回 fallback
 * 微信小程序编译不支持 ?? 运算符，统一用该方法替代
 */
export const defaultValue = <T>(value: T | null | undefined, fallback: T): T => {
  return value === null || value === undefined ? fallback : value
}

/**
 * 普通对象深克隆
 * @param obj
 */
export const deepClone = (obj: IAny) => {
  return JSON.parse(JSON.stringify(obj))
}

/**
 * 请提示
 * @param msg 提示语
 * @param duration 停留时间
 */
export const toast = (msg: string, duration?: number) => {
  if (msg?.length > 20) {
    uni
      .showModal({
        content: msg,
        showCancel: false,
      })
      .then()
  } else {
    uni
      .showToast({
        icon: 'none',
        title: msg,
        duration: duration || 3000,
      })
      .then()
  }
}

// 提示, 抛出false
export const toastFalse = (msg: string, duration?: number) => {
  toast(msg, duration)
  return false
}

/**
 * 确定提示框
 * @param content
 * @param title
 */
export const confirm = (content: string, title = '提示') => {
  return new Promise((resolve, reject) => {
    uni.showModal({
      title,
      content,
      success: function (res) {
        if (res.confirm) {
          resolve(true)
        } else if (res.cancel) {
          reject(false)
        }
      },
      fail: function (res) {
        reject(res)
      },
    })
  })
}

/**
 * 百度经纬度, 转换腾讯经纬度
 * @param lat 纬度
 * @param lng 经度
 */
export const bdToTxLocation = ({ lat, lng }: { lat: number; lng: number }) => {
  // eslint-disable-next-line @typescript-eslint/no-loss-of-precision
  const pi = (3.14159265358979324 * 3000.0) / 180.0
  const x = lng - 0.0065
  const y = lat - 0.006
  const z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * pi)
  const theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * pi)
  lng = z * Math.cos(theta)
  lat = z * Math.sin(theta)
  return { lng: lng, lat: lat }
}

/**
 * 地址转对象
 * @param url
 */
export const urlToObject = (url: string) => {
  url = decodeURIComponent(url)
  const obj: any = {}
  if (url) {
    const params = url.split('?')[1].split('&')
    params.map((item: any) => {
      obj[item.split('=')[0]] = item.split('=')[1]
    })
  }
  return obj
}

/**
 * 延迟执行
 * @param delay
 */
export const sleep = (delay = 0) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(1)
    }, delay)
  })
}
/*
 * @param obj  任意类型
 * @returns {"undefined"|"boolean"|"number"|"string"|"function"|"symbol"|"bigint"|string}
 */
export const toType = function (obj: any) {
  const _typeOf = typeof obj
  if (_typeOf !== 'object') return _typeOf
  const _toStringType = Object.prototype.toString.call(obj)
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const [_, type] = /^\[object ([a-z]+)\]$/i.exec(_toStringType)
  return type.toLowerCase()
}

/**
 * 判断业务行有没有这个按钮
 */
export const hasBtn = (item: any, id: string, key = 'operate') => {
  return item[key]?.includes(id)
}

/**
 * 深合并对象
 * @param sources
 */
export const deepMerge = <T extends Record<string, any>>(...sources: T[]): T => {
  const target: Partial<T> = {}

  sources.forEach((source) => {
    for (const key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        if (toType(source[key]) === 'object' && source[key] !== null) {
          if (!target[key]) {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            target[key] = Array.isArray(source[key]) ? [] : {}
          }
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          target[key] = deepMerge(target[key], source[key])
        } else {
          target[key] = source[key]
        }
      }
    }
  })

  return target as T
}

/** 下载 APK 并调起系统安装（设置页点击「版本号」检查到更新后使用） */
export const downloadVersion = (url: string) => {
  // #ifdef APP-PLUS
  uni.hideLoading()
  const showUpdateError = (title: string, content: string) => {
    try {
      uni.showModal({ title, content, showCancel: false })
    } catch (e) {
      toast(title)
    }
  }
  const showLoading = plus.nativeUI.showWaiting('正在下载安装包 0%')
  let lastPercent = -1
  const closeWaiting = () => {
    try {
      plus.nativeUI.closeWaiting()
    } catch (e) {
      // 忽略关闭异常
    }
  }
  let task: any
  try {
    task = plus.downloader.createDownload(url, {}, (d: any, status: number) => {
      closeWaiting()
      if (status === 200 && d?.filename) {
        uni.showLoading({ title: '正在安装...', mask: true })
        plus.runtime.install(
          plus.io.convertLocalFileSystemURL(d.filename),
          {},
          () => {
            uni.hideLoading()
          },
          (e: any) => {
            uni.hideLoading()
            console.error('APK 安装失败', e)
            showUpdateError(
              '安装失败',
              '安装包已下载，但无法调起系统安装。请先在手机设置中允许本应用安装未知应用；若当前安装的是旧版 APK，请手动安装一次新版 APK 后再使用应用内更新。',
            )
          },
        )
      } else {
        console.error('APK 下载失败', status, d)
        plus.downloader.clear()
        showUpdateError('更新失败', `安装包下载失败（HTTP ${status}），请稍后重试`)
      }
    })
    task.addEventListener('statechanged', (t: any) => {
      if (t?.state !== 3 || !Number(t.totalSize)) return
      const percent = Math.min(
        100,
        Math.floor((Number(t.downloadedSize) / Number(t.totalSize)) * 100),
      )
      if (percent === lastPercent) return
      lastPercent = percent
      try {
        showLoading.setTitle(`正在下载安装包 ${percent}%`)
      } catch (e) {
        // 忽略标题更新异常
      }
    })
    task.start()
  } catch (err: any) {
    closeWaiting()
    console.error('APK 下载异常', err)
    showUpdateError('更新失败', `启动下载失败：${err?.message || '未知错误'}`)
  }
  // #endif
}

/**
 * 等一下
 * @param getter  ()=> boolean
 * @param maxTries 5
 * @param interval 200
 */
export function waitUntilTrue<T>(getter: () => T | Promise<T>, maxTries = 5, interval = 200): Promise<T> {
  return new Promise((resolve, reject) => {
    let tries = 0

    const check = async () => {
      try {
        const result = await getter() // 这里会检查 getter 里的值或者异步返回值

        if (result) {
          console.log(`⏳⏳⏳等待了${tries * interval}毫秒`)
          resolve(result) // 条件满足，返回值
        } else {
          tries++
          if (tries >= maxTries) {
            console.log('⏰⏰⏰超时了')
            resolve(result)
          } else {
            setTimeout(check, interval) // 没有满足条件，继续等待
          }
        }
      } catch (error) {
        reject(error) // 如果条件是异步的且抛出错误，捕获错误并拒绝 Promise
      }
    }

    check().then()
  })
}

// 根据字符串 返回对应的key
export const strToNumber = (str: string): number => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0 // 保留为 32 位整数
  }
  return Math.abs(hash)
}

type GroupedItem<T> = {
  key: string
  list: T[]
}

export function groupByToArray<T extends Record<string, any>>(
  list: T[],
  groupKey: keyof T,
  sortGroupKey = false,
  order: 'asc' | 'desc' = 'asc'
): GroupedItem<T>[] {
  const map = new Map<string, T[]>()

  for (const item of list) {
    const key = String(item[groupKey])
    if (!map.has(key)) {
      map.set(key, [])
    }
    map.get(key)!.push(item)
  }

  const groups = Array.from(map.entries()).map(([key, list]) => ({ key, list }))

  if (sortGroupKey) {
    groups.sort((a, b) => {
      const dateA = Date.parse(a.key)
      const dateB = Date.parse(b.key)

      let cmp: number
      if (!isNaN(dateA) && !isNaN(dateB)) {
        cmp = dateA - dateB
      } else {
        const numA = parseFloat(a.key)
        const numB = parseFloat(b.key)
        if (!isNaN(numA) && !isNaN(numB)) {
          cmp = numA - numB
        } else {
          cmp = a.key.localeCompare(b.key)
        }
      }

      return order === 'asc' ? cmp : -cmp
    })
  }

  return groups
}

export function IsWeixinOrAlipay() {
  var ua = window.navigator.userAgent
  //判断是不是微信
  if (ua.indexOf('MicroMessenger') > 0) {
    return 'WeiXIN'
  }
  //判断是不是支付宝
  if (ua.indexOf('AlipayClient') > 0) {
    return 'Alipay'
  }
  //哪个都不是
  return false
}
