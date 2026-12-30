<template>
  <view class="inp-wrap-component" :class="{ disabled: disabled, border: border }" :style="heightStyle">
    <text v-if="icon" class="iconfont" :class="icon" />
    <input
      v-model="selfValue"
      class="inp"
      :class="{
        'text-right': textRight,
      }"
      type="text"
      :adjust-position="false"
      :disabled="disabled"
      :placeholder="placeholder"
      :focus="isFocus"
      confirm-type="search"
      @blur="blur"
      @input="input"
      @confirm="search"
    />
    <text v-if="selfValue?.length && close && !disabled" class="iconfont icon-guanbi" @click="clickClose" />
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { debounce } from '@/shared'
const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '请输入',
  },
  icon: {
    type: String,
    default: '',
  },
  height: {
    type: String,
    default: 'auto',
  },
  close: {
    type: Boolean,
    default: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  border: {
    type: Boolean,
    default: true,
  },
  textRight: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['update:modelValue', 'search', 'input'])
const selfValue = computed({
  get() {
    return props.modelValue
  },
  set(newValue) {
    emit('update:modelValue', newValue)
  },
})

const heightStyle = computed(() => {
  if (props.height === 'auto') {
    return {}
  } else {
    return {
      height: props.height,
    }
  }
})
const clickClose = () => {
  selfValue.value = ''
}

const isFocus = ref(false)
const blur = () => {
  isFocus.value = false
}
const inpHandle = () => {
  emit('input', selfValue.value)
}
const input = debounce(inpHandle, 500)
const setFocus = async () => {
  await nextTick()
  isFocus.value = true
}
const search = () => {
  emit('search', selfValue.value)
}
defineExpose({ setFocus })
</script>

<style scoped lang="scss">
.inp-wrap-component {
  display: flex;
  align-items: center;
  padding: $smallPadding;
  width: 100%;
  border-radius: $smallRadius;
  .inp {
    flex: 1;
    font-size: $fontSize-mini;

    &.text-right {
      text-align: right;
    }
  }

  &.border {
    border: 1px solid $border-color;
  }
}

.iconfont {
  font-size: 30rpx;
  padding: $smallPadding;
}
</style>
