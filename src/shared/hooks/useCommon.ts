// 获取系统参数
import { computed } from 'vue'

// 元素双向数据绑定
export const useVModel = (propName: string, props: any, emit: any) => {
  return computed({
    get: () => props[propName],
    set: (val: any) => emit(`update:${propName}`, val),
  })
}
