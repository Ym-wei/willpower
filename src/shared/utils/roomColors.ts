/** 房间徽章统一配色：同一楼层使用同一种颜色 */
export const ROOM_COLORS = [
  { color: '#ff7a45', bg: '#fff2ea' },
  { color: '#2f80ed', bg: '#eaf3ff' },
  { color: '#27ae60', bg: '#e9f8ef' },
  { color: '#d48806', bg: '#fff7e0' },
  { color: '#8e5cf7', bg: '#f3edff' },
  { color: '#13a8a8', bg: '#e6f7f7' },
  { color: '#eb4f8a', bg: '#ffecf4' },
  { color: '#5b6cff', bg: '#eef1ff' },
  { color: '#d46b08', bg: '#fff4e6' },
  { color: '#7cb305', bg: '#f4fbe6' },
]

/**
 * 取房号所属楼层：
 * - 纯数字房号（301 / 1002 / 1203）→ 去掉最后两位，如 30、10、12，同层同色
 * - 其它写法（A301 / 3层-01 等）→ 取开头的楼层数字与字母组合
 * - 无法判断楼层 → 取首位字符
 */
export const floorOfRoom = (room: string) => {
  const value = String(room || '').trim()
  if (!value) return ''
  if (/^\d+$/.test(value)) {
    return value.length > 2 ? value.slice(0, -2) : value
  }
  const matched = value.match(/^([A-Za-z]?\d+)/)
  if (matched) {
    const prefix = matched[1]
    return /^\d+$/.test(prefix) && prefix.length > 2 ? prefix.slice(0, -2) : prefix
  }
  return value.charAt(0).toUpperCase()
}

/** 按楼层稳定取色：同一层楼使用相同颜色 */
export const roomStyle = (room: string) => {
  const floor = floorOfRoom(room)
  let hash = 0
  for (let i = 0; i < floor.length; i++) {
    hash = (hash * 31 + floor.charCodeAt(i)) >>> 0
  }
  const item = ROOM_COLORS[hash % ROOM_COLORS.length]
  return { color: item.color, background: item.bg }
}
