/**
 * 商品相关：审核状态与区域价目表
 * 商家端商品列表、商品详情共用
 */

// 审核状态（与 web 保持一致）
export const GOODS_AUTH_MAP: Record<string, { text: string; type: string }> = {
  PASS: { text: '审核通过', type: 'success' },
  TOBEAUDITED: { text: '待审核', type: 'warning' },
  REFUSE: { text: '审核拒绝', type: 'danger' },
}

export const goodsAuthInfo = (code: string) => GOODS_AUTH_MAP[code] || { text: code || '-', type: 'success' }

/**
 * 价目表：按区域合并成本价与指导价（与 web 端 formatPrice 逻辑一致）
 */
export const buildGoodsPriceList = (item: any) => {
  const map: Record<string, any> = {}
  const all = [...(item.costs || []), ...(item.prices || [])]
  all.forEach((next: any) => {
    const { regionCode } = next
    if (!regionCode) return
    if (map[regionCode]) {
      if (next.costId) {
        map[regionCode].costPrice = next.costPrice
        map[regionCode].wholesalePrice = next.wholesalePrice
      }
      if (next.priceId) {
        map[regionCode].guidePrice = next.guidePrice
      }
      return
    }
    map[regionCode] = { ...next }
  })
  const rows = Object.values(map) as any[]
  rows.forEach((row: any) => {
    row.regionName = row.regionCode === '00' ? '全国' : row.regionName || row.regionCode
  })
  // 全国置顶
  rows.sort((a: any, b: any) => {
    if (a.regionCode === '00') return -1
    if (b.regionCode === '00') return 1
    return 0
  })
  return rows
}
