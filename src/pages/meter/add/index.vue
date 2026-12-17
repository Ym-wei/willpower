<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">新增抄表</view>
      <view class="nav__space" />
    </view>

    <view class="tip">
      <text>填写本次各房间的电表读数，留空的房间不会记录。</text>
      <text class="tip__link" @click="goTemplate">修改房间模板 ›</text>
    </view>

    <view class="card form">
      <view v-for="row in rows" :key="row.room" class="form__row">
        <text class="form__room">{{ row.room }}</text>
        <input
          v-model="row.value"
          class="form__input"
          type="digit"
          :placeholder="placeholderOf(row.room)"
        />
      </view>
    </view>

    <view class="footer-bar">
      <view class="save-btn" @click="onSubmit">保存</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { getCurrentTime } from '@/shared/utils/date'
import {
  addMeterRecord,
  getMeterRecords,
  getMeterTemplate,
  type MeterItem,
  type MeterRecord,
} from '@/shared/db'

const statusBarHeight = getStatusBarHeight()

interface DraftRow {
  room: string
  value: string
  price: number
}

const rows = ref<DraftRow[]>([])
const latest = ref<MeterRecord | null>(null)

const load = async () => {
  const [records, template] = await Promise.all([getMeterRecords(), getMeterTemplate()])
  latest.value = records[0] || null
  const filled = new Set(rows.value.filter((row) => row.value !== '').map((row) => row.room))
  rows.value = template.map((item) => ({
    room: item.room,
    value: filled.has(item.room)
      ? rows.value.find((row) => row.room === item.room)?.value || ''
      : '',
    price: item.price || 0,
  }))
}

onShow(load)

const goBack = () => {
  uni.navigateBack()
}

const goTemplate = () => {
  uni.navigateTo({ url: '/pages/meter/template/index' })
}

const placeholderOf = (room: string) => {
  const item = latest.value?.items.find((entry) => entry.room === room)
  return item ? `上次 ${item.value}` : '读数'
}

const onSubmit = async () => {
  const items: MeterItem[] = []
  for (const row of rows.value) {
    const room = row.room.trim()
    const raw = String(row.value).trim()
    if (!room || !raw) continue
    const value = Number(raw)
    if (!Number.isFinite(value) || value < 0) {
      uni.showToast({ title: `「${room}」读数无效`, icon: 'none' })
      return
    }
    items.push({ room, value })
  }
  if (!items.length) {
    uni.showToast({ title: '请至少填写一个房间的读数', icon: 'none' })
    return
  }
  try {
    await addMeterRecord(getCurrentTime(true), items)
    uni.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 400)
  } catch (e) {
    console.error('add meter record error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 180rpx;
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

.tip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4rpx 20rpx;
  font-size: 22rpx;
  color: $text-muted;

  &__link {
    color: $theme-color;
    flex-shrink: 0;
    margin-left: 16rpx;
  }
}

.card {
  background: $color-surface;
  border-radius: 20rpx;
  padding: 8rpx 24rpx;
  box-shadow: $card-shadow;
}

.form {
  &__row {
    display: flex;
    align-items: center;
    padding: 22rpx 0;
    border-bottom: 1rpx solid $color-border;

    &:last-child {
      border-bottom: none;
    }
  }

  &__room {
    width: 90rpx;
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__input {
    flex: 1;
    height: 72rpx;
    padding: 0 20rpx;
    background: $color-surface-soft;
    border-radius: 12rpx;
    font-size: 28rpx;
    color: $text-title;
    box-sizing: border-box;
  }
}

.footer-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  padding: 20rpx $commonPadding calc(20rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(var(--color-bg-rgb, 245, 246, 248), 0), $color-bg 30%);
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
  box-shadow: 0 8rpx 20rpx rgba(var(--theme-color-rgb), 0.28);
}
</style>
