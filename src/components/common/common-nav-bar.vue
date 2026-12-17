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
      <slot name="title">
        <view class="tit full-size">
          <view class="title-name dot" :style="{ color: textColor }">
            {{ title }}
          </view>
        </view>
      </slot>

      <slot name="right" />

      <!--      <uni-nav-bar background-color="#f2f3f7" status-bar left-width="95rpx" right-width="150rpx" :border="false">-->
      <!--        <template #left>-->
      <!--          <view v-if="hasBack" class="iconfont icon-Left back" @click="goBack" />-->
      <!--        </template>-->

      <!--        <view class="tit full-size">-->
      <!--          <view class="title-name">-->
      <!--            {{ title }}-->
      <!--          </view>-->
      <!--        </view>-->

      <!--        <template #right>-->
      <!--          <slot name="right" />-->
      <!--        </template>-->
      <!--      </uni-nav-bar>-->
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
    default: 'var(--color-text-primary, #1f2329)',
  },
  // 背景色
  background: {
    type: String,
    default: 'var(--color-bg, #f5f6f8)',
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
}

.app-mark {
  padding-top: 28px;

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
  }
  .home {
    font-size: 44rpx;
  }
}

.tit {
  display: flex;
  align-items: center;
  justify-content: center;

  .title-name {
    font-size: 32rpx;
    font-weight: bold;
    width: 60%;
    text-align: center;
  }
}
</style>
