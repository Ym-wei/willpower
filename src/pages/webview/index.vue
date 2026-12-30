<template>
  <view class="page">
    <view class="nav" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav__bar">
        <view class="nav__back" @click="onBack">
          <text class="nav__icon">‹</text>
        </view>
        <text class="nav__title">{{ title }}</text>
        <view class="nav__spacer" />
      </view>
    </view>
    <view class="web-wrap" :style="{ marginTop: navHeight + 'px' }">
      <web-view v-if="src" :src="src" @message="onMessage" />
      <view v-else class="empty">链接为空</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared/utils/system'

const DEFAULT_URL = 'https://docs.qq.com/sheet/DQ0xlTGVTalJsaWpK?tab=BB08J2'
const DEFAULT_TITLE = '腾讯文档'

const src = ref('')
const title = ref(DEFAULT_TITLE)
const statusBarHeight = getStatusBarHeight()
const navHeight = computed(() => statusBarHeight + 44)

onLoad((query) => {
  if (query?.url) {
    // pages.json 传过来的 url 参数
    src.value = decodeURIComponent(query.url)
  } else {
    src.value = DEFAULT_URL
  }
  if (query?.title) {
    title.value = decodeURIComponent(query.title)
  }
})

const onBack = () => {
  // webview 内部有历史就先后退，否则关闭页面
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    // 没有上一页就回到功能列表
    uni.reLaunch({ url: '/pages/mine/index' })
  }
}

const onMessage = (e: any) => {
  // web-view postMessage 过来的事件（H5/App 端触发时机有限）
  console.log('webview message:', e.detail)
}
</script>

<style lang="scss" scoped>
.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: $color-surface;
}
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: $color-surface;
  z-index: 99;
  border-bottom: 1px solid $color-border;
}
.nav__bar {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 $commonPadding;
}
.nav__back {
  width: 40px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav__icon {
  font-size: 28px;
  color: $text-body;
  font-weight: 300;
}
.nav__title {
  font-size: 16px;
  font-weight: 600;
  color: $text-title;
  flex: 1;
  text-align: center;
}
.nav__spacer {
  width: 40px;
}
.web-wrap {
  flex: 1;
}
.empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $text-muted;
  font-size: 14px;
}
</style>
