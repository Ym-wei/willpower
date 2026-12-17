<template>
  <view class="switch-wrap" :class="[size]" @click.stop="clickWrap">
    <switch class="switch" :disabled="disabled" :checked="selfValue" :color="color" @change="changeHandle" @tap.stop />
    <view class="txt">
      <slot></slot>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { themeColor } from '@/shared/theme'

const emits = defineEmits(['update:modelValue', 'change'])
const props = defineProps({
  modelValue: {
    type: [Boolean, String, Number],
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  color: {
    type: String,
    default: themeColor,
  },
  trueValue: {
    type: [Boolean, String, Number],
    default: true,
  },
  falseValue: {
    type: [Boolean, String, Number],
    default: false,
  },
  size: {
    type: String,
    default: 'default',
  },
})

const selfValue = ref(false)

const beforeChange = (bol: boolean) => {
  selfValue.value = bol
  emits('update:modelValue', formatValue(bol))
  emits('change', bol)
}

const clickWrap = () => {
  if (props.disabled) return
  const newVal = !selfValue.value
  beforeChange(newVal)
}

const changeHandle = (val: any) => {
  const value = val.detail.value
  beforeChange(value)
}

const formatValue = (value: boolean) => {
  return value ? props.trueValue : props.falseValue
}
watch(
  () => props.modelValue,
  (value) => {
    selfValue.value = value === props.trueValue
    emits('update:modelValue', formatValue(selfValue.value))
  },
  { immediate: true }
)
</script>

<style scoped lang="scss">
.switch-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;

  .switch {
    transform-origin: left;
  }

  .txt {
    position: relative;
  }

  &.mini {
    .switch {
      transform: scale(0.4);
    }

    .txt {
      left: -60rpx;
    }
  }

  &.default {
    .switch {
      transform: scale(0.55);
    }

    .txt {
      left: -44rpx;
    }
  }

  &.large {
    .switch {
      transform: scale(0.7);
    }

    .txt {
      left: -30rpx;
    }
  }
}
</style>
