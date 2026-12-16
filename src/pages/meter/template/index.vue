<template>
  <view class="page" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">修改模板</view>
      <view class="nav__space" />
    </view>

    <view class="tip">新增抄表时会按以下房间列表生成输入项。</view>

    <view class="card">
      <view v-if="rooms.length" class="room-list">
        <view v-for="(room, index) in rooms" :key="room" class="room-row">
          <text class="room-row__index">{{ index + 1 }}</text>
          <text class="room-row__name">{{ room }}</text>
          <text class="room-row__del" @click="removeRoom(index)">×</text>
        </view>
      </view>
      <view v-else class="empty">还没有房间，请在下方添加</view>

      <view class="add-row">
        <input
          v-model="newRoom"
          class="add-row__input"
          type="number"
          placeholder="输入房间号，如 701"
        />
        <view class="add-row__btn" @click="addRoom">添加</view>
      </view>
    </view>

    <view class="footer-bar">
      <view class="save-btn" @click="onSave">保存模板</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { getMeterTemplate, saveMeterTemplate } from '@/shared/db'

const statusBarHeight = getStatusBarHeight()
const rooms = ref<string[]>([])
const newRoom = ref('')
let loaded = false

onShow(async () => {
  if (loaded) return
  loaded = true
  rooms.value = await getMeterTemplate()
})

const goBack = () => {
  uni.navigateBack()
}

const addRoom = () => {
  const room = String(newRoom.value || '').trim()
  if (!room) {
    uni.showToast({ title: '请输入房间号', icon: 'none' })
    return
  }
  if (rooms.value.includes(room)) {
    uni.showToast({ title: '房间已存在', icon: 'none' })
    return
  }
  rooms.value.push(room)
  newRoom.value = ''
}

const removeRoom = (index: number) => {
  rooms.value.splice(index, 1)
}

const onSave = async () => {
  if (!rooms.value.length) {
    uni.showToast({ title: '请至少保留一个房间', icon: 'none' })
    return
  }
  try {
    await saveMeterTemplate(rooms.value)
    uni.showToast({ title: '模板已保存', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 400)
  } catch (e) {
    console.error('save meter template error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 180rpx;
  background: #f5f6f8;
  box-sizing: border-box;
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 0 24rpx;

  &__back {
    width: 64rpx;
    height: 64rpx;
    line-height: 60rpx;
    text-align: center;
    border-radius: 50%;
    background: #ffffff;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: #1f2329;
  }

  &__space {
    width: 64rpx;
  }
}

.tip {
  padding: 0 4rpx 20rpx;
  font-size: 22rpx;
  color: #9aa0a6;
}

.card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 8rpx 24rpx 24rpx;
  box-shadow: $card-shadow;
}

.room-list {
  padding-bottom: 8rpx;
}

.room-row {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f5f6f8;

  &__index {
    width: 56rpx;
    font-size: 22rpx;
    color: #c0c4cc;
  }

  &__name {
    flex: 1;
    font-size: 28rpx;
    font-weight: 600;
    color: #1f2329;
  }

  &__del {
    width: 56rpx;
    height: 56rpx;
    line-height: 52rpx;
    text-align: center;
    font-size: 36rpx;
    color: #c0c4cc;
    background: #f7f8fa;
    border-radius: 50%;
  }
}

.empty {
  padding: 48rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: #c0c4cc;
}

.add-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 24rpx;

  &__input {
    flex: 1;
    height: 72rpx;
    padding: 0 20rpx;
    background: #f7f8fa;
    border-radius: 12rpx;
    font-size: 28rpx;
    color: #1f2329;
    box-sizing: border-box;
  }

  &__btn {
    height: 72rpx;
    line-height: 72rpx;
    padding: 0 36rpx;
    background: #fff1f1;
    color: #ff5c58;
    font-size: 26rpx;
    font-weight: 500;
    border-radius: 12rpx;
  }
}

.footer-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  padding: 20rpx $commonPadding calc(20rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(245, 246, 248, 0), #f5f6f8 30%);
}

.save-btn {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  background: $theme-gradient;
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
  border-radius: 44rpx;
  box-shadow: 0 8rpx 20rpx rgba(255, 92, 88, 0.28);
}
</style>
