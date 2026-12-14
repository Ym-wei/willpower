import { IAny } from '@/types/index'

export interface IUserLogin extends IUserAppLogin {
  /**
   * 微信登录code
   */
  wxCode?: string
  /**
   * 微信用户基本信息
   */
  wxInfo?: any
}

export interface IUserAppLogin extends IAny {
  /**
   * 登录类型
   */
  grant_type: string
  /**
   * 登录账号
   */
  account?: string
  username?: string
  /**
   * 登录密码
   */
  password: string
}

export type TTenantType = 'VENDER' | 'CUST' | 'FACTORY' | ''

export interface IUserLoginCode {
  /**
   *
   */
  code?: string
  userId?: string
}

/**
 * 供应商基本信息
 */
export interface IVendorInfo {
  /**
   * 地址
   */
  address: string
  /**
   * 是否默认供应商0/1
   */
  defaultFlag: number
  /**
   * 供应商组织id
   */
  organizationId: number
  /**
   * 图片
   */
  url: string
  /**
   * 供应商id
   */
  vendorId: number
  /**
   * 名称
   */
  vendorName: string
  /**
   * 是否运通自营  '0'第三方 / '1'自营
   */
  ytsfFlag: string

  use?: boolean
  checked?: boolean
}

/**
 * 登录成功返回信息
 */
export interface ILoginSuccessParams {
  accessToken: string
  token: string
  tenantType: string
  userId: string
  avatar: string
  openId: string
  source: string
  refreshToken: string
  account: string
}

/**
 * 供应商信息转map
 */
export interface IVendorInfoMap {
  [key: string]: IVendorInfo
}

export interface ICurLoginInfo extends IAny {
  /**
   * 租戶所属id
   */
  tenantId: number
  /**
   * 默认供应商名称
   */
  tenantName: string
  /**
   * 账号名称
   */
  realName: string
  /**
   * 手机
   */
  phone: string
  /**
   * 库存组织id
   */
  organizationId: number
  /**
   * 登录账号
   */
  account: string
}

/**
 * 用户积分信息
 */
export interface IPointInfo extends IAny {
  growthVal: number
  id: string
  level: number
  levelDesc: string
  levelList: IPointInfo[]
  tenantLevel: string
  totalPoint: number
}

export interface ICurUserInfo extends IAny {
  account: string
  authStatusName: string
  avatar: string
  id: string
  organizationId: number
  phone: number
  realName: string
  tenantId: number
  tenantName: string
  ytsfFlag: number
  authStatus: string
}
