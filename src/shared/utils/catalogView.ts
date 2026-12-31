import {
  EQUIP_LABEL,
  EQUIP_ORDER,
  EXERCISE_CATALOG,
  type CatalogItem,
  type CatalogPart,
} from '@/shared/constant/exerciseCatalog'

/** 动作 key -> 一级部位中文名（用于模板弹层等只有 key 的场景） */
const PART_LABEL_BY_KEY = new Map<string, string>()

export interface CatalogTags {
  part: string
  sub: string
  equip: string
}

const TAGS_BY_KEY = new Map<string, CatalogTags>()

EXERCISE_CATALOG.forEach((part) => {
  const subLabelByKey = new Map(part.subs.map((sub) => [sub.key, sub.label]))
  part.items.forEach((item) => {
    if (!PART_LABEL_BY_KEY.has(item.key)) PART_LABEL_BY_KEY.set(item.key, part.label)
    if (!TAGS_BY_KEY.has(item.key)) {
      const sub = item.sub.map((key) => subLabelByKey.get(key)).find(Boolean) || ''
      TAGS_BY_KEY.set(item.key, { part: part.label, sub, equip: item.equip || '' })
    }
  })
})

export const getPartLabelOf = (key?: string) => (key ? PART_LABEL_BY_KEY.get(key) || '' : '')

/** 动作 key -> 部位、细分部位、器械标签（用于卡片标题下方） */
export const getCatalogTagsOf = (key?: string): CatalogTags =>
  (key && TAGS_BY_KEY.get(key)) || { part: '', sub: '', equip: '' }

export interface EquipmentChip {
  key: string
  label: string
}

export interface CatalogGroup {
  equipKey: string
  equip: string
  items: CatalogItem[]
}

export interface CatalogFilter {
  subKey?: string
  equipKey?: string
  keyword?: string
}

/** 当前分类下实际存在的器械分组，顺序固定使用官方 SectionContants.order */
export const getEquipmentChips = (part: CatalogPart): EquipmentChip[] =>
  EQUIP_ORDER.filter((equipKey) => part.items.some((item) => item.equipKey === equipKey)).map((equipKey) => ({
    key: equipKey,
    label: EQUIP_LABEL[equipKey] || equipKey,
  }))

export const filterCatalogItems = (part: CatalogPart, filter: CatalogFilter = {}): CatalogItem[] => {
  let list = part.items
  if (filter.subKey) list = list.filter((item) => item.sub.includes(filter.subKey as string))
  if (filter.equipKey) list = list.filter((item) => item.equipKey === filter.equipKey)
  const keyword = filter.keyword?.trim()
  if (keyword) list = list.filter((item) => item.name.includes(keyword))
  return list
}

/** 按官方器械顺序稳定分组；组内保持目录中的官方顺序 */
export const groupCatalogByEquipment = (items: CatalogItem[]): CatalogGroup[] => {
  const map = new Map<string, CatalogItem[]>()
  items.forEach((item) => {
    const equipKey = item.equipKey || 'other'
    const group = map.get(equipKey)
    if (group) group.push(item)
    else map.set(equipKey, [item])
  })
  return EQUIP_ORDER.filter((equipKey) => map.has(equipKey)).map((equipKey) => ({
    equipKey,
    equip: EQUIP_LABEL[equipKey] || '其他',
    items: map.get(equipKey) || [],
  }))
}
