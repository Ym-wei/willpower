import { nextTick, ref } from 'vue'

/** 固定 3 个槽位：0 上一项、1 当前项、2 下一项 */
export const TRIPLE_SWIPER_SLOTS = [0, 1, 2]

/**
 * 三槽位循环 swiper 控制逻辑（兼容 App 端原生 swiper）
 *
 * App 端动态 key 重建 swiper / 动态切换 swiper-item key 容易出现白屏，
 * 因此 swiper-item 始终保持 3 个固定槽位，滑动完成后：
 * 1. 把绑定的 current 同步为原生滑动后的位置（0 / 2）；
 * 2. 临时关闭动画，更新槽位数据并归位到中间项 1；
 * 3. 等待归位生效后恢复动画时长与输入状态。
 */
export const useTripleSwiper = (onShift: (direction: -1 | 1) => void) => {
  const current = ref(1)
  const duration = ref(220)
  let shifting = false

  const onChange = async (event: any) => {
    const index = Number(event?.detail?.current)
    if (shifting || (index !== 0 && index !== 2)) return
    shifting = true
    const direction: -1 | 1 = index === 0 ? -1 : 1

    current.value = index
    duration.value = 0
    await nextTick()

    onShift(direction)
    current.value = 1
    await nextTick()

    setTimeout(() => {
      duration.value = 220
      shifting = false
    }, 30)
  }

  return { current, duration, onChange }
}