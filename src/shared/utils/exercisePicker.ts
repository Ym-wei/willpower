/**
 * 动作选择回传：训练中页 / 模板编辑页通过 openExercisePicker 进入动作库，
 * 动作库选完后调用 setPickerResult 并返回，调用页在 onShow 里 takePickerResult 领取。
 */
import type { CatalogItem } from '../constant/exerciseCatalog'

let pending: CatalogItem[] | null = null

export const openExercisePicker = (multi = true) => {
  pending = null
  uni.navigateTo({ url: `/pages/exercise/index?pick=1&multi=${multi ? 1 : 0}` })
}

export const setPickerResult = (items: CatalogItem[]) => {
  pending = items
}

export const takePickerResult = (): CatalogItem[] | null => {
  const result = pending
  pending = null
  return result
}