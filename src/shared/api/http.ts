import { deepMerge, getStore, getUUID, removeStore, routePush, setStore, toast, wxProxy } from '@/shared'
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import jsonBig from 'json-bigint'
import { consoleHttpInfo, getApiPrefix, getOriginUrl } from '@/shared/api/config'
import { hasWhitelist } from '@/shared/constant/401_whitelist'

const stringBig = jsonBig({ storeAsString: true })
const appUrl = getOriginUrl()
console.log(appUrl, 'appUrl')

let accountInfo: any = {}
// #ifdef  MP-WEIXIN
accountInfo = uni.getAccountInfoSync()
// #endif
// 微信小程序代理本地
const useWxProxy = accountInfo?.miniProgram?.envVersion === 'release' ? false : true

// 管理端 token 存储键（与 web 一致）
export const ACCESS_TOKEN_KEY = 'accessToken'
export const REFRESH_TOKEN_KEY = 'refreshToken'

// 基础头部（与 web 一致：仅 accessToken + uuid）
export const getHttpHeader = () => ({
  'Content-Type': 'application/json;charset=UTF-8',
})

// 使用默认参数，当数据不传入指定字段时替代
export const DefaultRequestConfig = {
  data: {},
  method: 'GET',
  header: getHttpHeader(),
  dataType: 'text' /* 如设为json，会对返回的数据做一次 JSON.parse */,
  responseType: 'text',
  url: '',
  complete: () => {},
}

// 每个端持久化一个 uuid，随请求下发
const getRequestUuid = () => {
  let uuid = getStore('uuid')
  if (!uuid) {
    uuid = getUUID()
    setStore('uuid', uuid)
  }
  return uuid
}

/**
 * 清除登录态并跳转登录页
 */
const clearAuthAndRedirect = () => {
  removeStore(ACCESS_TOKEN_KEY)
  removeStore(REFRESH_TOKEN_KEY)
  // eslint-disable-next-line no-undef
  const pages = getCurrentPages()
  const page: any = pages.pop()
  const { fullPath, options } = (page?.$page as any) || {}
  let { redirect } = options || {}
  if (fullPath) {
    if (!fullPath.includes('/login/index')) {
      redirect = encodeURIComponent(fullPath)
    } else if (redirect) {
      redirect = encodeURIComponent(redirect)
    }
  }
  routePush({
    url: '../../pages/login/index',
    query: { redirect },
  })
}

// 刷新 token 的并发锁，避免多个请求同时发起刷新
let refreshPromise: Promise<boolean> | null = null

/**
 * 调用后端刷新接口换取新的 accessToken
 * 不走 request，避免递归刷新和旧 token 拦截
 */
const doRefreshToken = (): Promise<boolean> => {
  const refreshToken = getStore(REFRESH_TOKEN_KEY)
  if (!refreshToken) {
    clearAuthAndRedirect()
    return Promise.resolve(false)
  }
  // 管理端/商家端刷新接口不同
  const path =
    getStore('accountType') === 'seller'
      ? `/buyer/store/passport/login/refresh/${refreshToken}`
      : `/buyer/manager/passport/user/refresh/${refreshToken}`
  let url = `${appUrl}${getApiPrefix()}${path}`
  // #ifdef  MP-WEIXIN
  if (useWxProxy) {
    url = wxProxy(url, appUrl)
  }
  // #endif

  return new Promise((resolve) => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    uni.request({
      url,
      method: 'GET',
      header: {
        'Content-Type': 'application/json;charset=UTF-8',
        uuid: getRequestUuid(),
      },
      complete: (response: any) => {
        let data = response?.data
        try {
          data = stringBig.parse(data)
        } catch (e) {
          console.log(e, 'e ')
        }
        const tokens = (data && data.data) || {}
        if (data && data.success && tokens.accessToken) {
          setStore(ACCESS_TOKEN_KEY, tokens.accessToken)
          if (tokens.refreshToken) setStore(REFRESH_TOKEN_KEY, tokens.refreshToken)
          resolve(true)
          return
        }
        // 刷新失败：清登录态并跳登录页
        clearAuthAndRedirect()
        resolve(false)
      },
    })
  })
}

/**
 * 静默刷新 token：并发请求共用同一次刷新
 */
const refreshAccessToken = (): Promise<boolean> => {
  if (!refreshPromise) {
    refreshPromise = doRefreshToken().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

/**
 * 统一请求入口
 * @param options 请求参数, url, data
 * @param isUploadFile 是否为上传接口
 */
const request = (options: any = {}, isUploadFile?: boolean, retried = false) => {
  const accessToken = getStore(ACCESS_TOKEN_KEY)
  const config = deepMerge({}, DefaultRequestConfig, options)

  // 管理端公共头
  config.header = {
    ...config.header,
    uuid: getRequestUuid(),
    // 登录/刷新接口不携带 token，避免旧 token 失效导致登录被拦截
    ...(accessToken && !hasWhitelist(config.url) ? { accessToken } : {}),
  }

  // 本地开发经 vite 代理转发需要 /api 前缀；生产环境直连后端，不需要前缀
  config.url = `${appUrl}${getApiPrefix()}${config.url}`
  // #ifdef MP-WEIXIN
  if (useWxProxy) {
    config.url = wxProxy(config.url, appUrl)
  }
  // #endif

  return new Promise((resolve, reject) => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    config.complete = (response) => {
      let data = response.data
      try {
        data = stringBig.parse(data)
      } catch (e) {
        console.log(e, 'e ')
      }

      const { code, msg = '', message = '' } = data || {}
      let _msg = msg || message
      if (code !== 200 && _msg.length && ![401, 403, 20004].includes(code) && !config.silent) {
        if (_msg?.indexOf('No provider') > -1) _msg = '服务正在升级中, 请稍后再试'
        toast(_msg)
        console.log(config, 'response')
      }
      const { statusCode } = response
      consoleHttpInfo(response, config, options)

      // 登录态失效：HTTP 401/403 或业务码 401/403/20004
      const authFailed = [401, 403].includes(statusCode) || [401, 403, 20004].includes(code)
      if (authFailed) {
        // 白名单（登录等）直接返回，不刷新也不跳转
        if (hasWhitelist(config.url)) {
          reject(data || response)
          return
        }
        // 首次失效：静默刷新 token 后重放原请求
        if (!retried) {
          refreshAccessToken().then((refreshed) => {
            if (!refreshed) {
              reject(data || response)
              return
            }
            request(options, isUploadFile, true).then(resolve).catch(reject)
          })
          return
        }
        // 刷新后仍失效：清登录态回登录页
        clearAuthAndRedirect()
        reject(data || response)
        return
      }

      if (statusCode === 200) {
        resolve(data)
        return
      }
      reject(response)
    }
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    if (isUploadFile) {
      // 上传需要删除contentType
      delete config.header['Content-Type']
      uni.uploadFile({
        name: 'file',
        ...config,
      })
    } else {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      uni.request(config)
    }
  })
}

/**
 * 封装默认的get请求
 * @param url
 * @param data
 * @returns
 */
export const get = (url: string, data?: any, options?: any): Promise<any> =>
  request(
    {
      url,
      method: 'GET',
      // 与 web 一致：GET 追加时间戳，避免缓存
      data: { _t: Math.floor(Date.now() / 1000), ...data },
      ...options,
    },
    false
  )

/**
 * 封装默认的delete请求
 * @param url
 * @param data
 * @returns
 */
export const del = (url: string, data?: any, options?: any): Promise<any> =>
  request({ url, method: 'DELETE', data, ...options }, false)

/**
 * 封装默认的post请求
 * @param url
 * @param data
 * @returns
 */
export const post = (url: string, data?: any, option?: any): Promise<any> =>
  request({ url, method: 'POST', data, ...option })

/**
 * 表单提交（application/x-www-form-urlencoded）
 */
export const postForm = (url: string, data?: any, option?: any): Promise<any> =>
  request({
    url,
    method: 'POST',
    data,
    header: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    ...option,
  })

/**
 * multipart/form-data 提交（对齐 web 管理端 FormData）
 */
export const postMultipart = (url: string, fields: Record<string, any>, option?: any): Promise<any> => {
  const boundary = `----WebKitFormBoundary${Math.random().toString(16).slice(2)}`
  let body = ''
  Object.keys(fields).forEach((key) => {
    body += `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${fields[key]}\r\n`
  })
  body += `--${boundary}--\r\n`

  return request({
    url,
    method: 'POST',
    data: body,
    header: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
    },
    ...option,
  })
}

/**
 * 上传图片
 * @param url
 * @param data
 */
export const uploadFile = (url: string, filePath?: any, option?: any): Promise<any> =>
  request({ url, method: 'POST', filePath, ...option }, true)

/**
 * 封装默认的put请求
 * @param url
 * @param data
 * @returns
 */
export const put = (url: string, data?: any, option?: any): Promise<any> =>
  request({
    url,
    method: 'PUT',
    data,
    header: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    ...option,
  })
