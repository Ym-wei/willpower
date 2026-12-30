<template>
  <view class="full-w">
    <view class="wrapper" :class="{ padding: hasPadding, compact }" @click="open">
      <text>{{ title }}</text>
      <view class="right-name" :class="{ 'text-left': textLeft }">
        <text class="dot">{{ selectValue }}</text>
        <text v-if="hasRightIcon" class="iconfont icon-Right"></text>
      </view>
    </view>
    <common-popup ref="popup" :title="finalPopupTitle" :height="popupHeight">
      <template #customTitle>
        <view class="select-head">
          <view class="select-head__title">{{ finalPopupTitle }}</view>
          <text class="select-head__close iconfont icon-guanbi" @click="close"></text>
          <view v-if="search" class="select-head__search">
            <common-search
              v-model="keyword"
              placeholder="请输入关键词"
              :show-btn="false"
              :input-padding="false"
              @input="filterName"
            />
          </view>
        </view>
      </template>
      <view
        v-for="item in selfOption"
        :key="item[valueKey]"
        class="item"
        :class="{ active: item[valueKey] === selfValue }"
        @click="change(item[valueKey], item)"
      >
        {{ item[labelKey] }}</view
      >
    </common-popup>
  </view>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { toType } from '@/shared'
const emit = defineEmits(['change', 'update:modelValue'])

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  voidPlaceholder: {
    type: String,
    default: '请选择',
  },
  popupHeight: {
    type: String,
    default: '70vh',
  },
  // 弹窗标题（不传则用「请选择 + title」）
  popupTitle: {
    type: String,
    default: '',
  },
  valueKey: {
    type: String,
    default: 'value',
  },
  labelKey: {
    type: String,
    default: 'label',
  },
  modelValue: {
    type: String,
    default: '',
  },
  hasPadding: {
    type: Boolean,
    default: true,
  },
  hasRightIcon: {
    type: Boolean,
    default: true,
  },
  options: {
    type: Array,
    default() {
      return []
    },
  },
  textLeft: {
    type: Boolean,
    default: false,
  },
  search: {
    type: Boolean,
    default: false,
  },
  remoteMethod: {
    type: Function,
    default: null,
  },
  // 紧凑模式：用于筛选栏内的下拉，高度 72rpx、字号更小
  compact: {
    type: Boolean,
    default: false,
  },
})

const popup: any = ref()
const finalPopupTitle = computed(() => props.popupTitle || `${props.voidPlaceholder}${props.title}`)
const selfValue = computed({
  get() {
    return props.modelValue
  },
  set(newValue) {
    emit('update:modelValue', newValue)
  },
})

const open = () => {
  popup.value?.open()
}

const close = () => {
  popup.value?.close()
}

const change = (id: string, item: any) => {
  selfValue.value = id
  const label = item[props.labelKey]
  emit('change', id, label)
  popup.value?.close()
}
const selectValue = computed(() => {
  const find: any = props.options.find((item: any) => item[props.valueKey] == selfValue.value)
  if (find) {
    return find[props.labelKey]
  }
  return props.voidPlaceholder
})

const keyword = ref('')
const selfOption = computed(() => {
  if (!props.search) return props.options

  return props.options.filter((item: any) => {
    if (!keyword.value) return true

    if (selectValue.value === item[props.labelKey]) return true

    return item[props.labelKey].indexOf(keyword.value) > -1
  })
})

const filterName = () => {
  if (props.remoteMethod && toType(props.remoteMethod) === 'function') {
    props.remoteMethod(keyword.value)
  }
}
</script>

<style lang="scss" scoped>
.wrapper {
  display: flex;
  justify-content: space-between;
  font-size: $fontSize-small;

  &.padding {
    padding: $commonPadding;
  }

  &.compact {
    align-items: center;
    height: 72rpx;
    font-size: $fontSize-mini;
  }

  .iconfont {
    font-size: 13px;
  }

  .right-name {
    flex: 1;
    display: flex;
    align-items: center;
    overflow: hidden;
    padding-left: $commonPadding;
    justify-content: flex-end;

    &.text-left {
      justify-content: space-between;
      width: 100%;
      padding-left: 0;
    }
  }
}

.item {
  display: flex;
  justify-content: center;
  padding: $smallPadding 0;
  margin-bottom: 10rpx;
  text-align: center;
  color: $text-color;

  &.active {
    font-weight: bold;
    color: $theme-color;
  }
  &.disabled {
    color: $text-muted;
  }
}

/* 弹窗标题区 */
.select-head {
  position: relative;
  padding: $commonPadding $commonPadding $smallPadding;
  background-color: $color-surface;
  border-bottom: 1rpx solid $border-color;

  &__title {
    font-size: $fontSize-default;
    font-weight: bold;
    color: $text-color;
    text-align: center;
  }

  &__close {
    position: absolute;
    top: 24rpx;
    right: $commonPadding;
    font-size: 40rpx;
    color: $text-gray;
  }

  &__search {
    width: 100%;
    margin-top: 16rpx;
  }
}
</style>
