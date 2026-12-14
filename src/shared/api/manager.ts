import { get, post, postMultipart, put } from './http'

/**
 * 管理端登录（账号 + MD5 密码）
 */
export const managerLogin = (username: string, password: string, option?: any) =>
  postMultipart(
    '/buyer/manager/passport/user/login',
    {
      username,
      password,
    },
    option
  )

/**
 * 管理端字典
 */
export const managerDict = (code: string) =>
  get('/manager/dict/getDict', {
    code,
  })

/**
 * 获取用户登录信息
 */
export const managerUserInfo = () => get('/buyer/manager/passport/user/info')

/**
 * 商品订单列表
 */
export const managerOrderList = (data?: any) => get('/order/manager/order/order', data)

/**
 * 门店下拉（销售报表筛选）
 */
export const managerStoreSelect = () => get('/seller/manager/store/store/storeSelect')

/**
 * 中心库下拉（销售报表筛选）
 */
export const managerDispatchCenters = () => get('/buyer/store/dispatchCenter/dispatchCenters')

/**
 * 销售报表分页
 */
export const managerSalesReport = (data?: any) => post('/payment/sales/report/page', data)

/**
 * 销售报表重新计算
 */
export const managerSalesReportCalc = (id: string) => get('/payment/sales/report/calc', { id })

/**
 * 售后服务单分页
 */
export const managerAfterSalePage = (data?: any) => get('/order/manager/order/afterSale/page', data)

/**
 * 平台收款记录
 */
export const managerPaymentLog = (data?: any) => get('/order/manager/order/paymentLog', data)

/**
 * 当前登录账号的菜单权限
 */
export const managerMemberMenu = () => get('/buyer/manager/permission/menu/memberMenu')

/**
 * 平台商品分页列表
 */
export const managerGoodsList = (data?: any) => get('/goods/manager/goods/goods/list', data)

/**
 * 平台商品详情
 */
export const managerGoodsDetail = (id: string | number) => get(`/goods/manager/goods/goods/get/${id}`)

/**
 * 商品上架 / 下架
 */
export const managerGoodsUp = (id: string, data?: any) => put(`/goods/manager/goods/goods/${id}/up`, data)
export const managerGoodsUnder = (id: string, data?: any) => put(`/goods/manager/goods/goods/${id}/under`, data)

/**
 * 商品审核分页（待审核）
 */
export const managerGoodsAuthPage = (data?: any) => post('/goods/supply/page', data)

/**
 * 单个商品审核 / 批量审核
 */
export const managerGoodsAuth = (id: string, data?: any) => put(`/goods/manager/goods/goods/auth/${id}`, data)
export const managerGoodsBatchAuth = (data?: any) => post('/goods/manager/goods/goods/batchAuth', data)

/**
 * 价格审核分页与审核
 */
export const managerGoodsPriceAuditPage = (data?: any) => post('/goods/supply/priceAuditPage', data)
export const managerGoodsAuditPrice = (data?: any) => post('/goods/supply/auditPrice', data)

/**
 * 下架审核分页与审核
 */
export const managerSellOffPage = (data?: any) => post('/buyer/store/preposition/dePage', data)
export const managerSellOffAudit = (data?: any) => post('/buyer/store/preposition/deAudit', data)

/**
 * 库存审核分页与审批
 */
export const managerInventoryApplyPage = (data?: any) => post('/buyer/store/preposition/applyPage', data)
export const managerInventoryApprove = (data?: any) => post('/buyer/store/preposition/approve', data)

/**
 * 库存统计分页
 */
export const managerDailyInventoryPage = (data?: any) => post('/payment/daily/inventory/page', data)

/**
 * 首页 KPI 指标
 */ export const managerDashboardKpi = (data?: any) => get('/payment/dashboard/kpi', data, { hiddenLoading: true })

/**
 * 当月每日销售报表
 */
export const managerDashboardSalesDaily = () =>
  get('/payment/dashboard/sales-daily', undefined, { hiddenLoading: true })

/**
 * 采购数据明细清单
 */
export const managerDashboardPurchaseDetail = (data?: any) =>
  get('/payment/dashboard/purchase-detail', data, { hiddenLoading: true })

/**
 * 核心店铺 TOP30
 */
export const managerDashboardStoreTop30 = (data?: any) =>
  get('/payment/dashboard/store-top30', data, { hiddenLoading: true })

/**
 * 预算完成报表
 */
export const managerDashboardBudget = () => get('/payment/dashboard/budget', undefined, { hiddenLoading: true })

/**
 * 费率分页（配置/审核共用，type=audit 时为审核列表）
 */
export const managerExpenseAuditPage = (data?: any) =>
  post('/manager/expense/audit/page', data, { hiddenLoading: true })

/**
 * 新增/修改费率
 */
export const managerExpenseAuditSaveOrEdit = (data?: any) => post('/manager/expense/audit/saveOrEdit', data)

/**
 * 删除费率（body 为 id 数组）
 */
export const managerExpenseAuditRemove = (data?: any) => post('/manager/expense/audit/remove', data)

/**
 * 批量审核费率
 */
export const managerExpenseAuditBatch = (data?: any) => post('/manager/expense/audit/auditBatch', data)

/**
 * 物料远程搜索（费率选择物料）
 */
export const managerMaterialSearch = (keyword: string) =>
  get('/goods/supply/searchMaterial', { keyword }, { hiddenLoading: true })

/**
 * 全部省份（区域下拉）
 */
export const managerRegionAllCity = () => get('/buyer/common/common/region/allCity')
