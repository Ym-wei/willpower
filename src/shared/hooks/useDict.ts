import { ref } from 'vue'
import { getStore, setStore } from '@/shared/utils'
import { managerDict } from '@/shared/api/manager'
import { ISystemDict } from '@/types'

type TOption = {
  hasAll?: boolean
  callBack?: (data: ISystemDict[]) => ISystemDict[]
  hasState?: boolean
}

/**
 * 查询字典（管理端 /manager/dict/getDict）
 * @param code 字典编码
 * @param option 额外配置
 */
export default function (code: string, option?: TOption) {
  const cacheKey = 'fixed_dict_' + code
  const { callBack, hasAll = false, hasState = false } = option || {}
  const dictList = ref<ISystemDict[]>([])

  const getDict = async () => {
    // 字典缓存, 避免多次调用查询
    let cache = getStore(cacheKey) as ISystemDict[] | null
    if (cache) {
      if (typeof callBack === 'function') {
        cache = callBack(cache)
      }
      dictList.value = cache
      return
    }

    const { data = [] } = (await managerDict(code)) || {}
    // 管理端返回 [{ key, value }]，统一转为 { dictKey, dictValue, label, value }
    let list: ISystemDict[] = data.map((item: any) => ({
      ...item,
      code,
      dictKey: item.key,
      dictValue: item.value,
    }))

    if (hasAll) {
      list.unshift({
        code: code + '_all',
        dictKey: '',
        dictValue: '全部',
      })
    }

    list.forEach((item) => {
      item.label = item.dictValue
      item.value = item.dictKey
      if (hasState) {
        item.active = item.dictKey === ''
      }
    })

    if (typeof callBack === 'function') {
      list = callBack(list)
    }

    dictList.value = list
    setStore(cacheKey, list, 1)
  }

  getDict().then()

  return dictList
}

export const getDictItem = (dictList: any, code: string) => {
  const list: ISystemDict[] = Array.isArray(dictList) ? dictList : dictList?.value || []
  const item = list.find((item) => item.value === code)
  return item || {}
}
