<template>
  <!-- 固定模式：钉在右下角，不拖拽 -->
  <view
    v-if="fixed"
    class="fixed-fab"
    :style="fixedStyle"
    @click="click"
  >
    <slot>
      <text class="iconfont" :class="[iconCls]" />
    </slot>
  </view>
  <!-- 拖拽模式（原行为） -->
  <movable-area v-else class="fab-wrap" :style="movableAreaStyle">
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
  // 固定模式：钉在右下角，不拖拽
  fixed: {
    type: Boolean,
    default: false,
  },
  fixedBottom: {
    type: String,
    default: '220rpx',
  },
  fixedRight: {
    type: String,
    default: '40rpx',
  },
  size: {
    type: String,
    default: '108rpx',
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
const fixedStyle = computed(() => {
  return {
    width: props.size,
    height: props.size,
    bottom: props.fixedBottom,
    right: props.fixedRight,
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
  box-shadow: 0 0 4px 2px rgba(17, 24, 39, 0.18);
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

.fixed-fab {
  position: fixed;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: $theme-gradient;
  color: #ffffff;
  box-shadow: 0 10rpx 24rpx rgba(var(--theme-color-rgb), 0.35);

  &:active {
    opacity: 0.88;
  }

  .iconfont {
    font-size: 52rpx;
  }
}
</style>
