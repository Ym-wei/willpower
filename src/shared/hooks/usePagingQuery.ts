import { ref } from 'vue'
import { IPagination } from '@/types'
import { onPullDownRefresh, onReachBottom, onShow } from '@dcloudio/uni-app'
import { debounce } from '@/shared'

interface IPagingOption {
  /**
   * 查询条数
   */
  pageSize?: number
  /**
   * onShow是否查询
   */
  onShowSearch?: boolean
}

/**
 * 通用分页
 * @param getDataHandle
 * @param options
 */
export default function (getDataHandle = () => {}, options?: IPagingOption) {
  const { pageSize = 10, onShowSearch = true } = options || {}
  const hasNextPage = ref(true)
  const pagination = ref<IPagination>({
    pageNo: 1,
    pageSize,
  })

  const reachBottomHandle = debounce(getDataHandle, 50)

  onShow(() => {
    if (onShowSearch) {
      initSearch().then()
    }
  })

  const refresh = async () => {
    try {
      await initSearch()
      uni.stopPullDownRefresh()
    } catch (e) {
      uni.stopPullDownRefresh()
    }
  }

  onPullDownRefresh(refresh)

  // 底部更新
  onReachBottom(() => {
    if (!hasNextPage.value) return
    reachBottomHandle()
  })

  const initSearch = async () => {
    hasNextPage.value = true
    pagination.value.pageNo = 1
    const page = pagination.value.pageNo
    await getDataHandle()
    if (page === 1) {
      uni.pageScrollTo({ scrollTop: 0, duration: 200 }).then()
      uni.stopPullDownRefresh()
    }
  }

  return {
    hasNextPage,
    pagination,
    initSearch,
  }
}
