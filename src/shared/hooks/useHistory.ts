import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { getStore, removeStore, setStore, toType } from '@/shared'

// 历史记录本地缓存
export const useHistory = function (code: string) {
  let historyCode = code
  const historyList = ref<string[]>([])
  const splitCode = '*_*'

  // 动态code
  const getHistory = (_code = '') => {
    if (_code) {
      historyCode = _code
    }

    historyList.value = []
    const history = getStore(historyCode)
    if (history) {
      const list = history.split(splitCode)
      historyList.value = list.map((item: string) => {
        if (/{.*}/.test(item)) {
          return JSON.parse(item)
        }
        return item
      })
    }
  }

  const setHistory = (val: any) => {
    if (!val) return
    if (toType(val) === 'object') {
      val = JSON.stringify(val)
    }

    let list = historyList.value.slice(0, 10)
    list = list.map((item: any) => {
      if (toType(item) === 'object') {
        return JSON.stringify(item)
      }
      return item
    })

    const sort: string[] = [...new Set([val, ...list])]

    if (sort.length) {
      const str = sort.join(splitCode)
      setStore(historyCode, str)
    }
    getHistory()
  }

  const delHistory = () => {
    historyList.value = []
    removeStore(historyCode)
  }
  onShow(() => {
    getHistory()
  })

  return {
    setHistory,
    historyList,
    delHistory,
    getHistory,
  }
}
