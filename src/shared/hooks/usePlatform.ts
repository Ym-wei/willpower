import { computed } from 'vue'

export default function () {
  const isWx = computed(() => {
    // #ifdef  MP-WEIXIN
    return true
    // #endif
    return false
  })

  const isH5 = computed(() => {
    // #ifdef  H5
    return true
    // #endif
    return false
  })
  const isApp = computed(() => {
    // #ifdef APP-PLUS
    return true
    // #endif
    return false
  })
  return {
    isWx,
    isH5,
    isApp,
  }
}
