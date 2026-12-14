import { ref } from 'vue'
import { IPagination, IPagingResult } from '@/types'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { sleep } from '@/shared'

interface IPagingOption {
  /**
   * 查询条数
   */
  pageSize: number
  /**
   * onShow是否查询
   */
  onShowSearch?: boolean
}

/**
 * 预加载通用分页
 * @param getDataHandle
 * @param setDataHandle
 * @param options
 */
export default function (getDataHandle = () => {}, setDataHandle: any, options?: IPagingOption) {
  const { pageSize = 15, onShowSearch = true } = options || {}
  const hasNextPage = ref(true)
  const pagination = ref<IPagination>({
    pageNo: 1,
    pageSize,
  })

  const queryLoading = ref(false)

  const dataPool: any = ref([])
  const totalPage = ref(0)

  onShow(() => {
    if (onShowSearch) {
      return initSearch()
    }
  })

  const getData = async () => {
    if (!hasNextPage.value) return

    pagination.value.pageNo++

    if (totalPage.value && pagination.value.pageNo > totalPage.value) return
    queryLoading.value = true
    const data: any = await getDataHandle()
    queryLoading.value = false
    if (!data) return
    const { records, current, pages } = data! as IPagingResult
    const hasNext = current < pages
    if (current === 1) {
      dataPool.value = []
    }

    hasNextPage.value = hasNext
    totalPage.value = pages
    dataPool.value.push(...records)
  }
  const setData = async () => {
    const list = dataPool.value.splice(0, dataPool.value.length)
    if (!list?.length) {
      if (totalPage.value > pagination.value.pageNo) {
        await sleep(500)
        await setData()
        return
      }
    }
    if (list.length) {
      setDataHandle(list)
    }
  }

  // 底部更新
  onReachBottom(async () => {
    await setData()
    if (!hasNextPage.value) return
    await getData()
  })

  const initSearch = async () => {
    hasNextPage.value = true
    pagination.value.pageNo = 0
    totalPage.value = 0
    await getData()
    await setData()

    uni
      .pageScrollTo({
        scrollTop: 0,
        duration: 200,
      })
      .then()
    await getData()
  }

  return {
    queryLoading,
    hasNextPage,
    pagination,
    initSearch,
  }
}
