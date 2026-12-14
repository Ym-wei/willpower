/*
 * @Author: zhongzhixin
 * @Date: 2025-11-05 15:20:16
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2025-11-05 15:47:39
 */

export const SIT_URL = 'https://shop-sit.izhongpei.com'
// export const SIT_URL = 'https://admin.izhongpei.com'
export const V3_URL = 'https://shop.izhongpei.com'

export const getOriginUrl = () => {
  let appUrl = V3_URL
  // #ifdef  H5
  // const isDev = import.meta.env.MODE === 'development'
  appUrl = window?.location?.origin
  // #endif

  // #ifdef  MP-WEIXIN
  let accountInfo: any = {}
  accountInfo = uni.getAccountInfoSync()
  const envVersion = accountInfo?.miniProgram?.envVersion
  console.log(envVersion, 'envVersion')
  // 正式版、体验版使用正式环境，开发版使用测试环境
  appUrl = [
    'trial',
    'release',
  ].includes(envVersion)
    ? V3_URL
    : SIT_URL
  // #endif

  return appUrl
}

/**
 * 请求路径前缀：本地开发经 vite 代理转发需要 /api；生产环境直连后端，不需要
 */
export const getApiPrefix = () => {
  // #ifdef  H5
  // 本地开发（dev server 带端口，如 8090）经 /api 代理转发；生产为默认端口，直连后端
  return window.location.port ? '/api' : ''
  // #endif
  // #ifndef  H5
  return ''
  // #endif
}

// 跳过wgt热更新, 用于真机调试 1
export const isSkipWgt = () => {
  const time = '2025-11-08 17:20:00'
  const skipUpdateUntil = new Date(time).getTime()
  const now = Date.now()

  if (now < skipUpdateUntil) {
    console.log('当前时间在跳过热更新的时间段内，跳过热更新')
    return false
  }
  return true
}
// 跳过审核阶段
export const skipAudit = () => {
  const time = '2026-7-31 18:19:57'
  const now = new Date().getTime()
  const end = new Date(time).getTime()
  return now > end
}

// 打印信息
export const consoleHttpInfo = (response: any, config: any, options: any) => {
  let toast = false
  // #ifdef  MP-WEIXIN
  toast = true
  // #endif
  if (!isSkipWgt()) toast = true

  // 一直输出
  // toast = false
  if (!toast) return
  try {
    const { header, data } = response
    const optionsData = JSON.parse(JSON.stringify(options))
    const _data = JSON.parse(data)
    const xId = header ? header['x-trace-id'] : ''
    console.log('=====================x-trace-id: ' + xId)
    console.log(config.url, optionsData.data, '参数')
    console.log(_data)
  } catch (e) {
    console.log(e, 'e ')
  }
}
