<template>
  <image class="img" :mode="mode" :src="img" @click="click" @error="error"></image>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'
import { error_base_image } from '@/shared'
type TMode =
  | 'aspectFill' // 保持纵横比缩放图片，只保证图片的短边能完全显示出来
  | 'aspectFit' // 保持纵横比缩放图片
  | 'widthFix' // 宽度不变，高度自动变化，保持原图宽高比不变
// 图片必须要要宽高
const props = defineProps({
  // 图片地址
  src: {
    type: String,
    default: '',
  },
  mode: {
    type: String as () => TMode,
    default: 'aspectFill',
  },
  // 是否需要预览
  preview: {
    type: Boolean,
    default: false,
  },
  // 预览列表
  previewList: {
    type: Array as () => string[],
    default: () => [],
  },
  errorSrc: {
    type: String,
    default: error_base_image,
  },
})
// const errorSrc =
//   'https://zp-test.oss-cn-shenzhen.aliyuncs.com/static/uploads/files/0ebce7ba4c294b9486e27011d8a66200.png'
// const errorSrc =
//   'https://zp-test.oss-cn-shenzhen.aliyuncs.com/static/uploads/files/d5c5e2b396744926b23aed9cedde7f5d.png'
const img = ref(props.src)
watch(
  () => props.src,
  (value) => {
    const [previewFirst] = props.previewList || []
    img.value = value || previewFirst || props.errorSrc
  },
  { immediate: true }
)
const emit = defineEmits(['click'])
const error = () => {
  img.value = props.errorSrc
}

const click = () => {
  if (props.preview) {
    const list = props.previewList?.length ? props.previewList : [img.value]
    uni.previewImage({
      urls: list,
      current: img.value,
    })
  } else {
    emit('click')
  }
}
</script>

<style lang="scss" scoped>
.img {
  width: 100%;
  height: 100%;
  vertical-align: bottom;
}
</style>
