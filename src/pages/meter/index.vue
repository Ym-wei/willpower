<template>
  <common-nav-bar title="抄电表">
    <template #right>
      <view class="nav-bar-actions">
        <text class="nav-bar-actions__item" @click="goStats">统计</text>
        <text class="nav-bar-actions__item" @click="goTemplate">模板</text>
      </view>
    </template>
  </common-nav-bar>
  <view class="page" :style="[themeVarsRef]">

    <view v-if="records.length" class="list">
      <view class="list__head">
        <view class="list__title-wrap">
          <view class="list__bar" />
          <text class="list__title">历史记录</text>
        </view>
        <text class="list__hint">点击记录查看详情</text>
      </view>

      <view
        v-for="(record, index) in records"
        :key="record.id"
        class="card record"
        @click="openDetail(record)"
      >
        <view class="record__head">
          <view class="record__date-wrap">
            <view class="record__date-dot" />
            <view class="record__title-wrap">
              <text class="record__month">{{ formatRecordMonth(record.date) }}</text>
              <text class="record__time">{{ formatRecordTime(record.date) }}</text>
            </view>
          </view>
          <view class="record__meta">
            <text class="record__count">{{ record.items.length }} 间</text>
            <text v-if="monthUsage(index) !== null" class="record__usage">
              当月用量 {{ monthUsage(index) }} 度
            </text>
            <text v-else class="record__usage record__usage--none">首次记录</text>
          </view>
        </view>

        <view class="record__foot">
          <text class="record__preview">{{ previewText(record) }}</text>
          <text class="record__arrow">›</text>
        </view>
      </view>
    </view>

    <view v-else class="empty-wrap">
      <common-empty title="还没有抄表记录" small />
    </view>

    <view class="footer-bar">
      <view class="add-btn" @click="goAdd">＋ 新增抄表</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getMeterRecords, type MeterRecord } from '@/shared/db'
import { electricReadingOf, findPreviousElectricDesc } from '@/shared/utils/meterWater'

const records = ref<MeterRecord[]>([])

const load = async () => {
  records.value = await getMeterRecords()
}

onShow(load)

const goBack = () => {
  uni.navigateBack()
}

const goStats = () => {
  uni.navigateTo({ url: '/pages/meter/stats/index' })
}

const goTemplate = () => {
  uni.navigateTo({ url: '/pages/meter/template/index' })
}

const goAdd = () => {
  uni.navigateTo({ url: '/pages/meter/add/index' })
}

const formatRecordTime = (value: string) => {
  const [datePart, timePart = ''] = String(value || '').split(' ')
  const [year, month, day] = datePart.split('-')
  const hm = timePart.slice(0, 5)
  return `${year}/${month}/${day}${hm ? ` ${hm}` : ''}`
}

/** 记录所属月份，如 2026-11 */
const formatRecordMonth = (value: string) => {
  const datePart = String(value || '').split(' ')[0]
  const [year, month] = datePart.split('-')
  return year && month ? `${year}-${month}` : datePart
}

/** 当月总用量：当前记录各房间有效电表读数 - 最近一次非空电表读数（未抄电表的月份自动跳过） */
const monthUsage = (recordIndex: number): number | null => {
  const current = records.value[recordIndex]
  if (!current) return null
  let total = 0
  let matched = 0
  current.items.forEach((item) => {
    const reading = electricReadingOf(item)
    if (reading === null) return
    const prev = findPreviousElectricDesc(records.value, recordIndex + 1, item.room)
    if (!prev) return
    const diff = reading - prev.reading
    if (!Number.isFinite(diff)) return
    matched++
    if (diff > 0) total += diff
  })
  if (!matched) return null
  return Math.round(total * 100) / 100
}

/** 卡片上的一行预览：展示前几个房间读数（0 也正常显示，未抄电表显示 —） */
const previewText = (record: MeterRecord) => {
  const list = record.items.slice(0, 3)
  const text = list
    .map((item) => {
      const reading = electricReadingOf(item)
      return `${item.room} ${reading === null ? '—' : reading}`
    })
    .join('  ·  ')
  return record.items.length > 3 ? `${text}  …` : text
}

/** 跳转抄表明细页 */
const openDetail = (record: MeterRecord) => {
  uni.navigateTo({ url: `/pages/meter/detail/index?id=${record.id}` })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding calc($commonPadding * 8);
  background: linear-gradient(180deg, $theme-soft 0, $color-bg 220rpx);
  box-sizing: border-box;
}

.list {
  padding-bottom: $commonPadding;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: $smallPadding;
  }

  &__title-wrap {
    display: flex;
    align-items: center;
  }

  &__bar {
    width: 8rpx;
    height: 28rpx;
    border-radius: 4rpx;
    background: $theme-gradient;
    margin-right: 12rpx;
  }

  &__title {
    font-size: 26rpx;
    font-weight: 600;
    color: $text-body;
  }

  &__hint {
    font-size: 22rpx;
    color: $text-weak;
  }
}

.card {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  box-shadow: $card-shadow;
}

.record {
  margin-bottom: 24rpx;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: $smallPadding;
    border-bottom: 1rpx solid $color-border;
  }

  &__date-wrap {
    display: flex;
    align-items: center;
  }

  &__date-dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: $accent-orange;
    margin-right: 16rpx;
    box-shadow: 0 0 0 6rpx rgba(var(--theme-color-rgb), 0.15);
  }

  &__title-wrap {
    display: flex;
    flex-direction: column;
  }

  &__month {
    font-size: 34rpx;
    font-weight: 700;
    color: $text-title;
    letter-spacing: 1rpx;
  }

  &__time {
    margin-top: 4rpx;
    font-size: 21rpx;
    color: $text-muted;
  }

  &__meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8rpx;
  }

  &__count {
    font-size: 22rpx;
    color: $text-secondary;
    background: $color-bg-muted;
    padding: $smallPadding;
    border-radius: 20rpx;
  }

  &__usage {
    font-size: 22rpx;
    font-weight: 600;
    color: $theme-color;
    background: $theme-soft;
    padding: $smallPadding;
    border-radius: 20rpx;

    &--none {
      font-weight: 400;
      color: $text-muted;
      background: $color-bg;
    }
  }

  &__foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: $smallPadding;
  }

  &__preview {
    flex: 1;
    font-size: 23rpx;
    color: $text-muted;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__arrow {
    margin-left: 12rpx;
    font-size: 32rpx;
    color: $text-weak;
    line-height: 1;
  }
}

.empty-wrap {
  padding-top: $commonPadding;
}

.footer-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  padding: $smallPadding $commonPadding calc($smallPadding + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(var(--color-bg-rgb, 245, 246, 248), 0), $color-bg 30%);
}

.add-btn {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  background: $theme-gradient;
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
  border-radius: $smallRadius;
  box-shadow: 0 8rpx 20rpx rgba(var(--theme-color-rgb), 0.28);
}
</style>
