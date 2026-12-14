/**
 * 判断是否空对象
 * @param obj
 */
export const isEmptyObject = (obj: any): boolean => {
  const keys = Object.keys(obj)
  return keys.length === 0
}

/**
 * 对象通过keys转换唯一标识  {name: '1', age: 12} => '1_12'
 * @param obj
 * @param keyList
 * @returns {string}
 * @constructor
 */
export const ObjectKeysToStr = (obj: any, keyList: string[]) => {
  const key: string[] = []
  keyList.forEach((k) => {
    key.push(obj[k] || '')
  })
  return key.join('_')
}

/**
 * 数组转对象 [{name: '小明'}] => {小明:{name: '小明'}}
 * @param arr 数组
 * @param keyArr 作为key的字段集合
 */
export const arrayToMap = (arr: any[] = [], keyArr: string[]) => {
  const obj: any = {}
  if (!arr?.length) return obj
  arr.forEach((item: any) => {
    const str = ObjectKeysToStr(item, keyArr)
    obj[str] = item
  })
  return obj
}

/**
 * 数组合并 [{type: 'student', name: '小明'}, {type: 'student', name: '小红'}] => {student: [{小明}, {小红}]}
 * @param arr
 * @param keyArr
 */
export const arrayMerge = (arr = [], keyArr: string[]) => {
  const obj: any = {}
  arr.forEach((item: any) => {
    const str = ObjectKeysToStr(item, keyArr)
    if (obj[str]) {
      obj[str].push(item)
    } else {
      obj[str] = [item]
    }
  })
  return obj
}

// 对象转url query
export const objectToQuery = (obj: any) => {
  if (!obj || typeof obj !== 'object') return ''

  return Object.keys(obj)
    .filter(key => obj[key] !== undefined && obj[key] !== null && obj[key] !== '')
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(obj[key])}`)
    .join('&')
}

export const queryToObject = (query: string) => {
  if (!query) return {}

  return query
    .replace(/^\?/, '') // 去掉开头的 ?
    .split('&')
    .filter(Boolean) // 去掉空的
    .reduce((acc: Record<string, any>, cur) => {
      const [key, value = ''] = cur.split('=')
      const decodedKey = decodeURIComponent(key)
      const decodedValue = decodeURIComponent(value)

      if (acc[decodedKey] !== undefined) {
        // 已存在 key，转成数组
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        acc[decodedKey] = [].concat(acc[decodedKey], decodedValue)
      } else {
        acc[decodedKey] = decodedValue
      }

      return acc
    }, {})
}
