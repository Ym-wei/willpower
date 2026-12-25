export * from './route'
export * from './validate'
export * from './function'
export * from './format'
export * from './date'
export * from './calendar'
export * from './object'
export * from './wx'
export * from './number'
export * from './md5'
export * from './sessionStore'
export * from './addToHome'
export * from './system'
export * from './xunjiAsset'

/**
 * 获取uui
 */
export const getUUID = () => {
  function S4() {
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
  }

  return S4() + S4() + '-' + S4() + '-' + S4() + '-' + S4() + '-' + S4() + S4() + S4()
}
