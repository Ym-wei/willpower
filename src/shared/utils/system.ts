/** 系统状态栏高度（px），H5 下为 0 */
export const getStatusBarHeight = () => {
  const uniApi = uni as any
  const info = uniApi.getWindowInfo ? uniApi.getWindowInfo() : uni.getSystemInfoSync()
  return info.statusBarHeight || 0
}
