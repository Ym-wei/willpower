import { get, post, postMultipart } from './http'

/**
 * 商家端登录（账号 + 明文密码，与 web seller 一致）
 */
export const sellerLogin = (username: string, password: string, option?: any) =>
  postMultipart(
    '/buyer/store/passport/login/userLogin',
    {
      username,
      password,
    },
    option
  )

/**
 * 商家端用户信息（与 web seller 一致：登录后读取店铺设置）
 */
export const sellerUserInfo = () => get('/buyer/store/settings/storeSettings')

/**
 * 商家端首页统计数据
 */
export const sellerHomeData = () => get('/buyer/store/statistics/index', undefined, { hiddenLoading: true })

/**
 * 商家端商品列表
 */
export const sellerGoodsList = (data?: any) => post('/goods/supply/page', data, { hiddenLoading: true })

/**
 * 商家端库存查询
 */
export const sellerStockPage = (data?: any) => post('/goods/supply/vendorStockPage', data, { hiddenLoading: true })

/**
 * 商家端库存汇总
 */
export const sellerStockTotal = (data?: any) => post('/goods/supply/storeStockTotal', data, { hiddenLoading: true })

/**
 * 商家端库存日报
 */
export const sellerStockDailyPage = (data?: any) => post('/payment/daily/inventory/page', data, { hiddenLoading: true })

/**
 * 商家端库存前置（申请单分页）
 */
export const sellerInventoryApplyPage = (data?: any) =>
  post('/buyer/store/preposition/applyPage', data, { hiddenLoading: true })

/**
 * 商家端铺货审核（补货单分页）
 */
export const sellerDistributionPage = (data?: any) => post('/manager/replenishment/page', data, { hiddenLoading: true })

/**
 * 商家端销售订单
 */
export const sellerSalesOrderPage = (data?: any) =>
  post('/order/so-order/vendorOrderPage', data, { hiddenLoading: true })

/**
 * 商家端销售订单详情（审批弹窗行明细）
 */
export const sellerSalesOrderDetail = (data?: any) =>
  get('/order/so-order/vendorOrderDetail', data, { hiddenLoading: true })

/**
 * 商家端销售订单审批（通过 / 拒绝）
 */
export const sellerSalesOrderApprove = (data?: any) =>
  post('/order/so-order/orderApprove/diff', data, { hiddenLoading: true })

/**
 * 商家端退货订单
 */
export const sellerReturnOrderPage = (data?: any) =>
  post('/order/refund/order/vnedorReturnOrderPage', data, { hiddenLoading: true })

/**
 * 商家端店铺结算
 */
export const sellerBillPage = (data?: any) => post('/payment/bill/page', data, { hiddenLoading: true })

/**
 * 商家端账单付款记录
 */
export const sellerBillPaymentLog = (data?: any) => get('/payment/bill/billPaymentLog', data, { hiddenLoading: true })

/**
 * 商家端确认账单
 */
export const sellerBillAudit = (data?: any) => post('/payment/bill/checkBill', data, { hiddenLoading: true })

/**
 * 商家端账单交易看板（费率账单）
 */
export const sellerBillExpenseSaleBoard = (data?: any) =>
  post('/payment/bill/expenseSaleBoard', data, { hiddenLoading: true })

/**
 * 商家端账单交易看板（批次账单）
 */
export const sellerBillSaleBoard = (data?: any) => post('/payment/bill/billSaleBoard', data, { hiddenLoading: true })

/**
 * 商家端账单铺货明细
 */
export const sellerBillReplenish = (data?: any) => post('/payment/bill/billReplenish', data, { hiddenLoading: true })

/**
 * 商家端账单期末库存明细
 */
export const sellerBillStockList = (data?: any) => post('/payment/bill/billStockList', data, { hiddenLoading: true })

/**
 * 商家端账单期末库存汇总
 */
export const sellerBillStockSummation = (data?: any) =>
  get('/payment/bill/billStockSummation', data, { hiddenLoading: true })
