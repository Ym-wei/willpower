/**
 * 获取本地存储
 * @param key 存储 key（自动添加前缀）
 */
export const getStore = (key: string) => {
  try {
    const obj = uni.getStorageSync(key)
    //  TODO 兼容一下旧版用户缓存 下一个版本删除掉
    if (key === 'user_id' && typeof obj !== 'object') {
      return obj
    }

    if (typeof obj !== 'object' || !('c' in obj)) return null

    const { c: content, t: validTime } = obj
    if (validTime === -1 && content) return content

    // 超时了
    if (Date.now() > validTime) {
      removeStore(key)
      return null
    }
    return content
  } catch (e) {
    console.error('getStore error:', e)
    return null
  }
}

/**
 * 设置本地存储
 * @param key 存储 key（自动添加前缀）
 * @param content 存储内容
 * @param validTime 有效时间 -1 为无限期  单位小时 比如24 为24小时
 */
export const setStore = (key: string, content: any, validTime = -1) => {
  try {
    const obj = {
      c: content,
      t: validTime === -1 ? -1 : Date.now() + validTime * 60 * 60 * 1000,
    }

    uni.setStorageSync(key, obj)
  } catch (e) {
    console.error('setStore error:', e)
  }
}

/**
 * 移除指定本地存储
 * @param key 存储 key（自动添加前缀）
 */
export const removeStore = (key: string) => {
  try {
    uni.removeStorageSync(key)
  } catch (e) {
    console.error('removeStore error:', e)
  }
}

/**
 * fixed 不清除
 */
export const clearAllStore = (clearAll = false) => {
  try {
    const keys = uni.getStorageInfoSync().keys
    const list: any[] = []
    keys.forEach((key: string) => {
      if (key.indexOf('fixed') > -1) {
        const val = getStore(key)
        list.push({
          key,
          val,
        })
      }
    })

    uni.clearStorageSync()

    if (!clearAll) {
      list.forEach((item: any) => {
        setStore(item.key, item.val)
      })
    }
  } catch (e) {
    console.error('clearAllStore error:', e)
  }
}
