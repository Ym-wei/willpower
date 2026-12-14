<template>
  <movable-area class="fab-wrap" :style="movableAreaStyle">
    <template v-if="direction === 'horizontal'">
      <movable-view
        :class="{ movableView: !hasSlot, transparent: transparent }"
        :style="movableViewStyle"
        direction="horizontal"
        :x="x"
        :damping="100"
        :out-of-bounds="true"
      >
        <view class="full-size" @click="click">
          <slot>
            <text class="iconfont" :class="[iconCls]"></text>
          </slot>
        </view>
      </movable-view>
    </template>
    <template v-else>
      <movable-view
        :class="{ movableView: !hasSlot, transparent: transparent }"
        :style="movableViewStyle"
        direction="vertical"
        :y="y"
        :damping="100"
        :out-of-bounds="true"
      >
        <view class="full-size" @click="click">
          <slot>
            <text class="iconfont" :class="[iconCls]"></text>
          </slot>
        </view>
      </movable-view>
    </template>
  </movable-area>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

const props = defineProps({
  iconCls: {
    type: String,
    default: 'icon-xinzeng',
  },
  hasSlot: {
    type: Boolean,
    default: false,
  },
  transparent: {
    type: Boolean,
    default: false,
  },
  bottom: {
    type: String,
    default: '300rpx',
  },

  left: {
    type: String,
    default: '90rpx',
  },
  top: {
    type: String,
    default: '',
  },
  right: {
    type: String,
    default: '',
  },
  width: {
    type: String,
    default: '110rpx',
  },
  height: {
    type: String,
    default: '110rpx',
  },
  direction: {
    type: String,
    default: 'horizontal', // vertical
  },
  // 水平初始化位置
  x: {
    type: Number,
    default: 500,
  },
  y: {
    type: Number,
    default: 0,
  },
})

// 水平位移只允许靠左, 垂直位移可配置top left right bottom
const movableAreaStyle = computed(() => {
  if (props.direction === 'horizontal') {
    return {
      width: '80%',
      height: '5rpx',
      bottom: props.bottom,
      left: props.left,
    }
  }

  const obj: any = {
    width: '5rpx',
    height: '70%',
  }

  if (props.left !== '0') {
    obj.left = props.left
  }
  if (props.right !== '0') {
    obj.right = props.right
  }
  if (props.bottom !== '0') {
    obj.bottom = props.bottom
  }
  if (props.top !== '0') {
    obj.top = props.top
  }
  return obj
})
const movableViewStyle = computed(() => {
  return {
    width: props.width,
    height: props.height,
  }
})
const emit = defineEmits(['click'])

const click = () => {
  emit('click')
}
</script>

<style lang="scss" scoped>
.full-size {
  display: flex;
  justify-content: center;
  align-items: center;
}
.movableView {
  background: $theme-color;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  border-radius: 50%;
  box-shadow: 0 0 4px 2px #aaa;
  pointer-events: auto; //可以点击

  &.transparent {
    background-color: transparent;
    box-shadow: none;
  }
}

.fab-wrap {
  position: fixed;
  z-index: 100;
  .iconfont {
    font-size: 50rpx;
  }
}
</style>
