/**
 * 格式化价格
 * @param price 金额
 */
export const formatPrice = (price: string | number = 0, hasPrev = false) => {
  const defPrice = price
  if (typeof price === 'string') {
    price = parseFloat(String(+price))
  }
  if (!price) return `${hasPrev ? '¥' : ''}--`
  price = price.toFixed(2)
  if (price === 'NaN') {
    price = defPrice
  }
  return (hasPrev ? '¥' : '') + String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/**
 * 价格格式化
 * @param price
 */
export const toFixedPrice = (price: string | number = 0): number => {
  return +(+price).toFixed(2)
}
