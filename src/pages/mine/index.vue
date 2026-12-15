<template>
  <view class="page" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="header">
      <view class="header__title">我的</view>
      <view class="header__sub">管理你的数据和偏好</view>
    </view>

    <!-- 功能九宫格 -->
    <view class="group">
      <view class="group__title">功能</view>
      <view class="grid">
        <view v-for="item in features" :key="item.key" class="grid__item" @click="item.action">
          <view class="grid__icon-wrap" :style="{ background: item.bg }">
            <text class="grid__icon iconfont" :class="item.icon" :style="{ color: item.color }" />
          </view>
          <text class="grid__label">{{ item.label }}</text>
        </view>
      </view>
    </view>

    <view class="footer">willpower · v{{ appJson.versionName }} · wgt-{{ appJson.wgtVersion }}</view>

    <Tabbar />
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import Tabbar from '@/components/tabbar/index.vue'
import { getStatusBarHeight } from '@/shared'
import appJson from '@/manifest.json'

const statusBarHeight = getStatusBarHeight()

const goMeter = () => {
  uni.navigateTo({ url: '/pages/meter/index' })
}

const goBackup = () => {
  uni.navigateTo({ url: '/pages/backup/index' })
}

const goSettings = () => {
  uni.showToast({ title: '设置页开发中', icon: 'none' })
}

const features = [
  {
    key: 'meter',
    label: '抄电表',
    icon: 'icon-iconfontchangemeter-copy',
    color: '#f5a623',
    bg: '#fff8e1',
    action: goMeter,
  },
  {
    key: 'backup',
    label: '备份',
    icon: 'icon-beifenjiezhijieyongshenqing',
    color: '#2e9e5b',
    bg: '#e8f5e9',
    action: goBackup,
  },
  {
    key: 'settings',
    label: '设置',
    icon: 'icon-shezhi',
    color: '#5b6cff',
    bg: '#eef1ff',
    action: goSettings,
  },
]

onShow(() => {
  uni.hideTabBar({ animation: false })
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f6f8;
  padding-bottom: 160rpx;
  box-sizing: border-box;
}

.header {
  padding: 48rpx 32rpx 24rpx;

  &__title {
    font-size: 48rpx;
    font-weight: 700;
    color: #1f2329;
    letter-spacing: 2rpx;
  }

  &__sub {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #9aa0a6;
  }
}

.group {
  background: #fff;
  margin: 0 24rpx 24rpx;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(17, 24, 39, 0.03);

  &__title {
    font-size: 24rpx;
    font-weight: 500;
    color: #9aa0a6;
    margin-bottom: 12rpx;
    display: block;
  }
}

.grid {
  display: flex;
  flex-wrap: wrap;

  &__item {
    width: 33.3333%;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20rpx 0 12rpx;
    box-sizing: border-box;
  }

  &__icon-wrap {
    width: 96rpx;
    height: 96rpx;
    border-radius: 28rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__icon {
    font-size: 48rpx;
    line-height: 1;
  }

  &__label {
    margin-top: 16rpx;
    font-size: 26rpx;
    color: #1f2329;
  }
}

.footer {
  text-align: center;
  font-size: 22rpx;
  color: #c0c4cc;
  margin-top: 32rpx;
}
</style>
