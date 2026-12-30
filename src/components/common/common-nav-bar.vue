<template>
  <view class="sfixed nav-warp" :style="getBgc">
    <!--  #ifdef  APP-PLUS -->
    <view class="app-mark" :style="getBgc"></view>
    <!--  #endif -->
    <!--  #ifdef  MP-WEIXIN -->
    <view class="wx-mark" :class="{ transparent: transparent }" :style="mpStyle"></view>
    <!--  #endif -->
    <view class="nav" :style="{ height: tabHeight }">
      <view v-if="_hasBack" class="iconfont icon-Left back" :style="{ color: textColor }" @click="goBack" />

      <view
        v-if="!_hasBack && hasHome"
        class="iconfont-color icoColor-shouye-xuanzhong back home"
        @click="goHome"
      ></view>
      <view class="tit">
        <slot name="title">
          <view class="title-name dot" :style="{ color: textColor }">
            {{ title }}
          </view>
        </slot>
      </view>

      <view class="nav-right">
        <slot name="right" />
      </view>
    </view>
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { goBack, goHome } from '@/shared'

const props = defineProps({
  // 是否显示主页
  transparent: {
    type: Boolean,
    default: false,
  },
  // 标题
  title: {
    type: String,
    default: '',
  },
  // 文本颜色
  textColor: {
    type: String,
    default: '#ffffff',
  },
  // 背景色：默认使用偏浅的主题渐变（主题渐变上叠一层半透明白，随主题变化）
  background: {
    type: String,
    default:
      'linear-gradient(135deg, rgba(255, 255, 255, 0.36) 0%, rgba(255, 255, 255, 0.14) 100%), var(--theme-gradient, linear-gradient(135deg, #4aa3ff 0%, #2f7ae5 100%))',
  },
  // 是否有返回按钮
  hasBack: {
    type: Boolean,
    default: true,
  },
  hasHome: {
    type: Boolean,
    default: true,
  },
})

const getBgc = computed(() => {
  if (props.transparent) return {}
  return {
    background: props.background,
  }
})

const mpStyle = computed(() => {
  return {
    height: wxPadding.value,
    ...getBgc.value,
  }
})
const wxPadding = ref('0px')
const tabHeight = ref('44px')
onMounted(() => {
  // #ifdef  MP-WEIXIN
  let menuButtonInfo = uni.getMenuButtonBoundingClientRect()
  wxPadding.value = menuButtonInfo.top - 5 + 'px'
  tabHeight.value = menuButtonInfo.height + 5 + 'px'
  // #endif
})

const _hasBack = computed(() => {
  if (!props.hasBack) return false
  // eslint-disable-next-line no-undef
  const pages = getCurrentPages() // 获取当前页面栈
  if (pages.length > 1) {
    return true
  } else {
    return false
  }
})
</script>

<style scoped lang="scss">
.nav-warp {
  background: transparent;
  // 在 flex 列容器中也保持自身高度，由导航栏占位，页面无需再留 padding-top
  flex: 0 0 auto;
  box-shadow: 0 6rpx 20rpx rgba(var(--theme-color-rgb, 47, 142, 242), 0.12);
}

.app-mark {
  height: 28px;

  padding-top: 0;

  &.transparent {
    background: transparent;
  }
}
.wx-mark {
  &.transparent {
    background: transparent;
  }
}
.nav {
  position: relative;
  height: 88rpx;
  display: flex;
  align-items: center;

  .back {
    position: absolute;
    top: 0;
    left: 0;
    width: 80rpx;
    font-size: 40rpx;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2;
  }
  .home {
    font-size: 44rpx;
    color: #ffffff;
  }
}

.tit {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;

  .title-name {
    font-size: 32rpx;
    font-weight: bold;
    max-width: 60%;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.nav-right {
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
  display: flex;
  align-items: center;
  padding-right: $commonPadding;
  z-index: 2;
}
</style>
