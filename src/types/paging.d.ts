import { IAny } from '@/types/index'

// 分页参数
export interface IPagination extends IAny {
  pageNo: number
  pageSize: number
}

// 分页结果
export interface IPagingResult extends IAny {
  /**
   * 当前页
   */
  current: number
  /**
   * 总页数
   */
  pages: number
  /**
   * 返回数据
   */
  records: any[]
  /**
   * 查询条数
   */
  size: number
  /**
   * 总数
   */
  total: number
}
