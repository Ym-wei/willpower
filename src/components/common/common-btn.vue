<template>
  <view :class="classes" :style="{ height: height }" @click.stop="btnClick">
    <slot>{{ text }}</slot>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { debounce } from '@/shared'

type TType = 'primary' | 'default' | 'warning' | 'danger' | 'success'

const props = defineProps({
  type: {
    // primary, default, warning
    type: String as () => TType,
    default: 'primary',
  },
  text: {
    type: String,
    default: '按钮',
  },
  // small
  size: {
    type: String,
    default: '',
  },
  height: {
    type: String,
    default: '',
  },
  plain: {
    // 朴素按钮
    type: Boolean,
    default: false,
  },
  full: {
    type: Boolean,
    default: false,
  },
  large: {
    type: Boolean,
    default: false,
  },
  // margin-left 24rpx
  ml: {
    type: Boolean,
    default: false,
  },
  smallRadius: {
    type: Boolean,
    default: false,
  },
})

const classes = computed(() => {
  return [
    'btn',
    `btn-${props.type}`,
    props.plain ? `plain plain-${props.type}` : '',
    // 小程序才需要
    // #ifdef  MP-WEIXIN
    props.ml ? 'ml' : '',
    // #endif
    props.full ? 'full' : '',
    props.size ? props.size : '',
    props.large ? 'large' : '',
    props.smallRadius ? 'small-radius' : '',
  ]
})

const emits = defineEmits(['click'])
const btnClick = debounce(() => {
  emits('click')
}, 500)
</script>

<style scoped lang="scss">
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: $smallPadding;
  color: #fff;
  border-radius: $smallRadius;
  border: 1px solid transparent;
  font-size: $fontSize-default;

  &.small-radius {
    border-radius: $smallRadius;
  }

  &.full {
    width: 100%;
    text-align: center;
  }

  &.large {
    padding: $commonPadding;
  }

  &.small {
    padding: $smallPadding;
    font-size: 26rpx;
  }

  &-primary {
    background: $theme-color;
  }

  &-warning {
    background-image: $linear-warning;
  }

  &-default {
    background: $color-bg-muted;
    color: $text-color;
    border: 1px solid $color-border;
  }

  &-danger {
    background-image: $linear-danger;
  }

  &-success {
    background-image: $linear-success;
  }
}

.plain {
  background-image: none;
  background-color: $color-surface;
  &-primary {
    color: $theme-color;
    border-color: $theme-color;
  }

  &-warning {
    color: #fab662;
    border-color: #fab662;
  }

  &-default {
    color: $color-text-disabled;
    border-color: $color-border;
  }

  &-danger {
    color: $theme-gradient-from;
    border-color: $theme-gradient-from;
  }

  &-success {
    color: #76d737;
    border-color: #76d737;
  }
}
.ml,
.btn + .btn {
  margin-left: 24rpx;
}
</style>
