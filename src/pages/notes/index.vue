<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">历史备注</view>
      <view class="nav__space" />
    </view>

    <view v-if="notes.length" class="list">
      <view v-for="item in notes" :key="item.date" class="note-item">
        <view class="note-item__head">
          <view class="note-item__date">
            {{ getDateTitle(item.date) }}
            <text class="note-item__week">{{ getWeekdayText(item.date) }}</text>
          </view>
          <text v-if="item.checked" class="note-item__checked">已打卡</text>
        </view>
        <text class="note-item__text">{{ item.note }}</text>
      </view>
    </view>

    <common-empty v-else title="还没有备注" />
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getDateTitle, getStatusBarHeight, getWeekdayText } from '@/shared'
import { getDayNotes, type DayMark } from '@/shared/db'

const statusBarHeight = getStatusBarHeight()

const notes = ref<DayMark[]>([])

const load = async () => {
  notes.value = await getDayNotes()
}

onShow(load)

const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 40rpx;
  background: $color-bg;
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
    background: $color-surface;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__space {
    width: 64rpx;
  }
}

.list {
  padding-bottom: 40rpx;
}

.note-item {
  padding: 24rpx;
  margin-bottom: 16rpx;
  background: $color-surface;
  border-radius: 20rpx;
  box-shadow: $card-shadow;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__date {
    font-size: 26rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__week {
    margin-left: 8rpx;
    font-size: 22rpx;
    font-weight: 400;
    color: $text-muted;
  }

  &__checked {
    padding: 2rpx 14rpx;
    border-radius: 999rpx;
    background: rgba(16, 172, 132, 0.1);
    font-size: 20rpx;
    color: $success-color;
  }

  &__text {
    display: block;
    margin-top: 12rpx;
    font-size: 26rpx;
    line-height: 40rpx;
    color: $text-secondary;
    word-break: break-all;
  }
}
</style>
