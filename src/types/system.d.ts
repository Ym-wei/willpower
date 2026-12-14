import { IAny } from '@/types'

export interface ISystemDict extends IAny {
  /**
   * 字典显示名称
   */
  dictValue: string
  /**
   * 字典显示值编码
   */
  dictKey: string
  /**
   * 字典
   */
  code: string
  active?: boolean

  label?: string
  value?: string
}

export interface IAddressItem extends IAny {
  id: string
  /**
   * 收货人
   */
  receiver: string
  /**
   * 收货人手机号码
   */
  contactNumber: string
  /**
   * 省
   */
  provinceName: string
  /**
   * 市
   */
  cityName: string
  /**
   * 区
   */
  districtName: string
  /**
   * 地址详情
   */
  address: string
  /**
   * 是否默认
   */
  defaultFlag: string
  custId?: string
  siteId?: string
}

interface IAreaItem {
  /**
   * 下级列表
   */
  childList: string | IAddressItem[]
  /**
   * 区域编码
   */
  code: string
  /**
   * 层级
   */
  level: number
  /**
   * 区域名称
   */
  name: string
}

export type TKV = {
  key: string
  value: string
}

// 路由
export interface IRouterItem {
  /**
   * 编码
   */
  code: string
  /**
   * 名称
   */
  name: string
  /**
   * 路径
   */
  path: string
  id: string
  /**
   * 递归父类
   */
  children: IRouterItem[]
}

export interface ICategoryTreeItem {
  id: number
  name: string
  oneLevel: string
  twoLevel: string
  threeLevel: string
  children: ICategoryTreeItem[]
}

export interface ILocationSuccess {
  latitude: number | string
  longitude: number | string
}

// 设备指纹
export interface IDeviceInfo {
  source: string
  deviceNO: string
}
