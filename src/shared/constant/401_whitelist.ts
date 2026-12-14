/**
 * 登录相关接口 401 不跳转
 */
export const hasWhitelist = (api: string) =>
  ['/passport/user/login', '/passport/user/refresh', '/passport/login/userLogin', '/passport/login/refresh'].some(
    (url: string) => api.indexOf(url) > -1
  )

/**
 * 管理端无游客身份逻辑，保留占位以兼容请求层
 */
export const visitorSetDefaultHeader = (_options: any) => {}
