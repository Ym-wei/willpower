// 获取有效最小值  0 '', false, undefined 为无效
export const getValidityMin = (...args: any) => {
  const validity = args.filter((item: any) => !!item)
  return Math.min(...validity)
}

/**
 * 获取最大值
 */
export const getMax = (arr: number[]) => {
  // const arr = []
  // if (price1 > 0) {
  //   arr.push(price1)
  // }
  // if (price2 > 0) {
  //   arr.push(price2)
  // }
  return arr.length ? Math.max(...arr) : ''
}

// 随机生成一个上限最大值的数
export const randomCount = (maxCount: number, min = 1): number => {
  return Math.floor(Math.random() * (maxCount - min + 1)) + min
}
