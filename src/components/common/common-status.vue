<template>
  <view class="success-wrap" :style="{ top: top + 'rpx' }">
    <common-image mode="widthFix" :src="src" />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'pack',
  },
  top: {
    type: String,
    default: '-15',
  },
})
const src = computed(() => {
  switch (props.type) {
    // 已使用
    case 'use':
      return 'https://zp-test.oss-cn-shenzhen.aliyuncs.com/static/uploads/files4442ddab488c49e7a0c5ee66851b4441.png'
    case 'error':
      return 'https://zp-test.oss-cn-shenzhen.aliyuncs.com/static/uploads/filese8fbac240a9b4ec193ef9d4a8a32bd73.png'
  }
  return ''
})
</script>

<style scoped lang="scss">
.success-wrap {
  position: absolute;
  width: 120rpx;
  height: 120rpx;
  right: 0;
}
</style>
