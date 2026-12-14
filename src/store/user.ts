import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getStore } from '@/shared'
import { managerUserInfo } from '@/shared/api/manager'
import { sellerUserInfo } from '@/shared/api/seller'

// 默认头像（与 zp-miniapp 保持一致）
const DEFAULT_AVATAR =
  'https://zp-test.oss-cn-shenzhen.aliyuncs.com/static/uploads/files/2476f66ade444e448d9f94272a48f73e.png'

// 登录端：manager 平台管理 / seller 商家中心
export type AccountType = 'manager' | 'seller'

const ACCOUNT_TYPE_KEY = 'accountType'

export interface IManagerUserInfo {
  id?: string
  username?: string
  nickName?: string
  avatar?: string
  face?: string
  isSuper?: boolean
  role?: string
  roles?: any[]
  storeName?: string
  storeLogo?: string
  [key: string]: any
}

export const useUserStore = defineStore('user', () => {
  const userInfo = ref<IManagerUserInfo>({})
  // 是否已拉取过用户信息
  const loaded = ref(false)
  const accountType = ref<AccountType>((getStore(ACCOUNT_TYPE_KEY) as AccountType) || 'manager')

  const isSeller = computed(() => accountType.value === 'seller')

  const nickName = computed(
    () =>
      userInfo.value.nickName ||
      userInfo.value.username ||
      userInfo.value.storeName ||
      (isSeller.value ? '商家' : '管理员')
  )

  const avatar = computed(
    () => userInfo.value.avatar || userInfo.value.face || userInfo.value.storeLogo || DEFAULT_AVATAR
  )

  const roleName = computed(() => {
    if (isSeller.value) {
      return '商家'
    }
    const info = userInfo.value
    if (info.isSuper) {
      return '超级管理员'
    }
    const roles = info.roles
    if (Array.isArray(roles) && roles.length) {
      return roles.map((item: any) => item?.name || item?.roleName || item).join('、')
    }
    return '管理员'
  })

  // 切换登录端：清空已加载信息，下次按对应端重新拉取
  const setAccountType = (type: AccountType) => {
    if (accountType.value !== type) {
      loaded.value = false
      userInfo.value = {}
    }
    accountType.value = type
  }

  // 获取用户信息（默认已有缓存则跳过）
  const getUserInfo = async (force = false) => {
    if (loaded.value && !force) {
      return userInfo.value
    }
    const res = isSeller.value ? await sellerUserInfo() : await managerUserInfo()
    userInfo.value = (res && res.data) || {}
    loaded.value = true
    return userInfo.value
  }

  // 退出登录时清空用户信息
  const clearUserInfo = () => {
    userInfo.value = {}
    loaded.value = false
  }

  return {
    userInfo,
    loaded,
    accountType,
    isSeller,
    nickName,
    avatar,
    roleName,
    setAccountType,
    getUserInfo,
    clearUserInfo,
  }
})
