<template>
  <view
    class="tag"
    :class="[type, ml ? 'ml' : '', mr ? 'mr' : '']"
    :style="{ fontSize: size + 'rpx', 'border-radius': round ? size + 'rpx' : '' }"
  >
    <slot>{{ text }}</slot>
  </view>
</template>

<script setup lang="ts">
const props = defineProps({
  // warning success danger
  type: {
    type: String,
    default: 'success',
  },
  text: {
    type: String,
    default: '',
  },
  size: {
    // 大小
    type: [Number, String],
    default: '',
  },
  round: {
    type: Boolean,
    default: false,
  },
  ml: {
    type: Boolean,
    default: false,
  },
  mr: {
    type: Boolean,
    default: false,
  },
})
</script>

<style lang="scss" scoped>
.tag {
  display: inline-flex;
  color: #fff;
  padding: $smallPadding;
  border-radius: 6rpx;
  font-size: 24rpx;

  &.ml {
    margin-left: 20rpx;
  }
  &.mr {
    margin-right: 20rpx;
  }

  &.warning {
    background-image: $linear-warning;
  }
  &.danger {
    background-image: $linear-danger;
  }
  &.success {
    background-image: $linear-success;
  }
  &.black {
    background-image: linear-gradient(to right, #000, #7a5c5c);
  }
  &.default {
    height: 60rpx;
    padding: $smallPadding;
    font-size: $fontSize-default;
    background-color: $color-surface-soft;
    border-radius: 30rpx;
    color: $text-body;
    border: 1px solid $color-border;
  }
}

//.tag + .tag {
//  margin-left: $commonPadding;
//}
</style>
