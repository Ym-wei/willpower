import { onShow } from '@dcloudio/uni-app'
import { getStore, removeStore, S_REFRESH_DATALIST_ROW } from '@/shared'

/**
 * 监听onShow刷新某一行
 * @param dataList 所有数据
 * @param field 匹配的字段
 * @param resolve 获取数据接口
 * @param resultCallback 数据回调二次处理
 */
export default function (dataList: any, field: string, resolve: any, resultCallback?: any) {
  const refreshRow = async (val: string) => {
    const { data, code } = await resolve(val)
    if (code !== 200) return
    const records: any = data.records
    if (resultCallback) {
      await resultCallback(records)
    }
    const findNew = records.find((item: any) => item[field] === val)
    const findIndex = dataList.value.findIndex((item: any) => item[field] === val)
    if (findIndex > -1) {
      if (findNew) dataList.value.splice(findIndex, 1, findNew)
      else dataList.value.splice(findIndex, 1)
    }
  }

  const checkRefreshRow = () => {
    const refreshSoNum = getStore(S_REFRESH_DATALIST_ROW)
    if (refreshSoNum) {
      refreshRow(refreshSoNum).then()
      removeStore(S_REFRESH_DATALIST_ROW)
    }
  }

  onShow(() => {
    checkRefreshRow()
  })

  return {
    checkRefreshRow,
  }
}
