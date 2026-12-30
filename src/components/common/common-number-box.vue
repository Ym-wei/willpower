<template>
  <view class="number-wrap" :style="fullW ? {} : { width: `${width}rpx` }" :class="{ 'full-w': fullW }">
    <view
      class="click-btn iconfont icon-jian left"
      :class="{ disabled: selfValue === min || disabled }"
      @click="clickPrev(!!(selfValue === min || disabled))"
    ></view>
    <view class="input-box">
      <view v-if="!isFocus" class="inp" @click="onFocus">{{ selfValue }}</view>
      <input
        v-else
        v-model="selfValue"
        class="inp"
        :disabled="disabled"
        :cursor-spacing="cursorSpacing"
        :focus="isFocus"
        :selection-start="selectionStart"
        :selection-end="selectionEnd"
        @blur="onBlur"
        @input="onInput"
      />
    </view>

    <text v-if="suffix" class="suffix">{{ suffix }}</text>
    <view
      class="click-btn iconfont icon-xinzeng right"
      :class="{ disabled: selfValue === max || disabled }"
      @click="clickAdd(!!(selfValue === max || disabled))"
    ></view>
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { debounce } from '@/shared'
const emits = defineEmits(['update:modelValue', 'blur', 'change'])
const props = defineProps({
  // 指定光标于键盘的距离，避免键盘遮挡输入框，单位px
  cursorSpacing: {
    type: [String, Number],
    default: 100,
  },
  modelValue: {
    type: [String, Number],
    default: '',
  },
  // 是否整数
  integer: {
    type: Boolean,
    default: false,
  },
  // 禁用
  disabled: {
    type: Boolean,
    default: false,
  },
  // 精度
  precision: {
    type: Number,
    default: 2,
  },
  max: {
    type: Number,
    default: 999999999999,
  },
  min: {
    type: Number,
    default: -999999999999,
  },
  // 步进
  step: {
    type: Number,
    default: 1,
  },
  width: {
    type: String,
    default: '350',
  },
  fullW: {
    type: Boolean,
    default: false,
  },
  // 后缀
  suffix: {
    type: String,
    default: '',
  },
})

const selfValue = computed({
  get() {
    return props.modelValue
  },
  set(newValue) {
    emits('update:modelValue', newValue)
  },
})

const isFocus = ref(false)
const selectionStart = ref(0)
const selectionEnd = ref(0)

const onFocus = () => {
  const val = String(selfValue.value)
  // 关键：必须先把 selection 设置好
  selectionStart.value = 0
  selectionEnd.value = val.length
  // 再强制 focus 一次
  nextTick(() => {
    isFocus.value = true
  })
}

// 替换不是一个正确的数字
const replaceNumber = (value: string) => {
  return (
    value
      // 去除第二个以上的小数点
      .replace(/(.*\..*)\./, '$1')
      // 去除非开头的第一个以上负号
      .replace(/^(?!-)|-/g, (val, index) => {
        return index === 0 ? val : ''
      })
      .replace(/[^0-9.-]/g, '')
  )
}

const filterNumber = (value: string) => {
  value = replaceNumber(value)
  // 如果只允许输入整数，则过滤掉小数点后的部分
  if (props.integer && value.indexOf('.') !== -1) {
    value = value.split('.')[0]
  }

  if (['', '-'].includes(value)) return value
  // 最后一位是小数点直接返回, blur需要处理
  if (/.+\.$/.test(value)) return value

  let num = +value
  // 如果设定了最大的小数位数，使用toFixed去进行格式化
  if (!props.integer) {
    num = +num.toFixed(props.precision)
  }
  return num
}

const onBlur = async ({ detail: { value } }: any) => {
  let formatted = filterNumber(value)
  formatted = +formatted
  // 对比最大最小值，取在min和max之间的值
  formatted = Math.max(Math.min(props.max, formatted), props.min)
  await nextTick()
  selfValue.value = formatted
  isFocus.value = false
  emits('blur', selfValue.value)
  change()
}

const onInput = async ({ detail: { value } }: any) => {
  let formatted = filterNumber(value)
  formatted = +formatted
  // 对比最大最小值，取在min和max之间的值
  // formatted = Math.max(Math.min(props.max, formatted), props.min)
  // 对比最大最小值，取在min和max之间的值

  await nextTick()
  selfValue.value = formatted
  change(true)
}

const clickPrev = async (disabled: boolean) => {
  if (disabled) return
  const value = (selfValue.value as number) || 0
  let val = value - props.step
  if (val <= props.min) {
    val = props.min
  }
  await nextTick()
  selfValue.value = val
  change()
}
const clickAdd = async (disabled: boolean) => {
  if (disabled) return
  const value = (selfValue.value as number) || 0
  let val = value + props.step
  if (val >= props.max) {
    val = props.max
  }
  await nextTick()
  selfValue.value = val
  change()
}

const prevCount = ref(-1)
const change = debounce((veiryPrev) => {

  const val = selfValue.value
  if (veiryPrev && val === prevCount.value) return

  prevCount.value = +val
  emits('change', val)
}, 500)
</script>

<style scoped lang="scss">
.number-wrap {
  position: relative;
  height: 60rpx;
  display: inline-flex;
  border: 1px solid $color-border;
  border-radius: 4rpx;
  align-items: center;

  &.full-w {
    width: 100%;
  }
}

.click-btn {
  font-size: 30rpx;
  background: $color-bg-muted;
  width: 70rpx;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  &.left {
    border-right: 1px solid $color-border;
  }
  &.right {
    border-left: 1px solid $color-border;
  }

  &.disabled {
    color: $text-weak;
    opacity: 0.8;
  }
}

.input-box {
  flex: 1;
  padding: $smallPadding;
}
.inp {
  width: 100%;
  text-align: center;
}

.suffix {
  font-size: 22rpx;
  margin-right: 10rpx;
}
</style>
