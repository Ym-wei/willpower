/*
 * @Author: zhongzhixin
 * @Date: 2025-05-19 16:54:06
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2025-06-07 15:27:17
 */
export const objectToQueryString = (query = {}) => {
  return Object.entries(query)
    .map((item: any) => item.join('='))
    .join('&')
}

export type TRoutePushType = 'navigateTo' | 'switchTab' | 'reLaunch' | 'redirectTo'

export const commonJump = (url: string) => {
  routePush({
    url,
  }).then()
}

/**
 * 普通路由跳转
 * @param url 路由地址, 注意不要带.vue
 * @param query 参数 object
 * @param type  跳转类型 默认navigateTo
 */
export const routePush = ({
  url,
  query = {},
  type = 'navigateTo',
}: {
  url: string
  query?: any
  type?: TRoutePushType
}) => {
  const paramsStr = objectToQueryString(query)
  const params = {
    url: `${url}${paramsStr ? '?' + paramsStr : ''}`,
  }
  switch (type) {
    case 'navigateTo':
      return uni.navigateTo(params)
    case 'switchTab':
      return uni.switchTab(params)
    case 'reLaunch':
      return uni.reLaunch(params)
    case 'redirectTo':
      return uni.redirectTo(params)
  }
}

/**
 * 删除所有页面重新打开页面
 * @param url
 * @param query
 */
export const routeReLaunch = ({ url, query = {} }: { url: string; query?: any }) => {
  routePush({
    url,
    query,
    type: 'reLaunch',
  })
}

/**
 * 返回上一个页面
 */
export const goBack = () => {
  uni.navigateBack({
    delta: 1,
  })
}
export const goHome = () => {
  routeReLaunch({
    url: '/pages/index/appIndex',
  })
}

// 登录端 -> 首页路由（manager 平台管理 / seller 商家中心）
export const HOME_ROUTE = {
  manager: '/pages-manager/home/index',
  seller: '/pages-seller/home/index',
}

/**
 * 获取登录端对应的首页路由
 * @param accountType 登录端，非 seller 时按 manager 处理
 */
export const getHomeRoute = (accountType?: string | null) => {
  return accountType === 'seller' ? HOME_ROUTE.seller : HOME_ROUTE.manager
}

/**
 * 跳转到账号对应端的首页（清理页面栈）
 * @param accountType 登录端
 */
export const redirectToHome = (accountType?: string | null) => {
  routeReLaunch({
    url: getHomeRoute(accountType),
  })
}

// 递归解码
const decode: any = (url: string, count = 0) => {
  count++
  if (url.indexOf('%') < 0 || count >= 5) {
    return url
  } else {
    const newUrl = decodeURIComponent(url)
    return decode(newUrl, count)
  }
}

export const verifyHasRoute = (codeList: string[], routeMenuList: any[]) => {}
