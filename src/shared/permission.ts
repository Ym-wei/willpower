/**
 * 设备级访问权限（持久化到本机，重启应用后自动恢复）
 *
 * - 默认（none）：无可用功能
 * - admin：全部功能
 * - mama：仅抄电表功能
 *
 * 权限保存在本机本地存储（validTime=-1 永久有效），不写入备份、不上传云端；
 * 应用重启后自动恢复，只有在设置里手动点「退出登录」才会清除。
 */
import { ref } from 'vue'
import { getStore, removeStore, setStore } from '@/shared/utils/sessionStore'

export type AccessRole = 'none' | 'all' | 'meter'

const ROLE_KEY = 'wp_access_role'

/** 读取本机保存的权限（默认 none） */
const readStoredRole = (): AccessRole => {
  const value = getStore(ROLE_KEY)
  return value === 'all' || value === 'meter' ? value : 'none'
}

/** 当前角色（响应式，页面可直接跟随变化） */
export const roleRef = ref<AccessRole>(readStoredRole())

/** 写入本机（永久保存，不进备份） */
const writeStoredRole = (role: AccessRole) => {
  roleRef.value = role
  if (role === 'none') removeStore(ROLE_KEY)
  else setStore(ROLE_KEY, role, -1)
}

/** 当前权限角色 */
export const getRole = (): AccessRole => roleRef.value

/** 是否具备全部功能权限 */
export const hasFullAccess = (): boolean => roleRef.value === 'all'

/** 退出登录：清除本机权限，恢复默认（无可用功能） */
export const resetRole = () => writeStoredRole('none')

/**
 * 通过权限口令切换角色
 * - admin → 全部功能
 * - mama  → 仅抄电表
 */
export const setAccessByCode = (
  code: string,
): { ok: boolean; role?: AccessRole; message: string } => {
  const value = String(code || '').trim().toLowerCase()
  if (value === 'admin') {
    writeStoredRole('all')
    return { ok: true, role: 'all', message: '已开启全部功能' }
  }
  if (value === 'mama') {
    writeStoredRole('meter')
    return { ok: true, role: 'meter', message: '已限制为仅抄电表功能' }
  }
  return { ok: false, message: '口令不正确' }
}

/** 当前权限下允许访问的路由（我的、设置页始终可达，便于输入口令） */
const isBaseRoute = (path: string) => path === '/pages/mine/index' || path === '/pages/settings/index'

const isMeterRoute = (path: string) => path.startsWith('/pages/meter/')

export const canAccess = (url: string): boolean => {
  const role = roleRef.value
  if (role === 'all') return true
  const path = String(url || '').split('?')[0]
  if (isBaseRoute(path)) return true
  if (role === 'meter') return isMeterRoute(path)
  return false
}

let guardInstalled = false

/** 安装路由拦截：受限角色只能进入允许的功能页 */
export const initPermission = () => {
  roleRef.value = readStoredRole()
  if (guardInstalled) return roleRef.value
  guardInstalled = true

  const apis = ['navigateTo', 'redirectTo', 'reLaunch', 'switchTab']
  apis.forEach((api) => {
    try {
      ;(uni as any).addInterceptor(api, {
        invoke(args: any) {
          const url = String(args?.url || '')
          if (!canAccess(url)) {
            const title = roleRef.value === 'meter' ? '当前仅开放抄电表功能' : '当前未开放功能，请在设置中输入口令'
            uni.showToast({ title, icon: 'none' })
            return false
          }
          return args
        },
      })
    } catch (e) {
      console.warn('install route guard failed:', e)
    }
  })
  return roleRef.value
}
