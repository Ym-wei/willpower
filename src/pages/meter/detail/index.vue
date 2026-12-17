<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">{{ record ? `${formatRecordMonth(record.date)} 抄表明细` : '抄表明细' }}</view>
      <view class="nav__space" />
    </view>

    <template v-if="record">
      <view class="detail">
        <view class="detail__meta">
          <view class="detail__date-dot" />
          <text class="detail__time">{{ formatRecordTime(record.date) }}</text>
        </view>

        <view class="detail__summary">
          <view class="detail__summary-item">
            <text class="detail__summary-value">{{ record.items.length }}</text>
            <text class="detail__summary-label">房间数</text>
          </view>
          <view class="detail__summary-item">
            <text class="detail__summary-value" :class="{ 'detail__summary-value--none': activeUsage === null }">
              {{ activeUsage === null ? '—' : activeUsage }}
            </text>
            <text class="detail__summary-label">当月用量(度)</text>
          </view>
          <view class="detail__summary-item">
            <text class="detail__summary-value">{{ record.items.length ? totalReading : 0 }}</text>
            <text class="detail__summary-label">读数合计(度)</text>
          </view>
        </view>

        <view class="detail__table">
          <view class="detail__tr detail__tr--head">
            <text class="detail__th detail__th--room">房号</text>
            <text class="detail__th detail__th--num">{{ currentMonthLabel }}</text>
            <text class="detail__th detail__th--num">{{ prevMonthLabel }}</text>
            <text class="detail__th detail__th--num">差额</text>
          </view>
          <view v-for="item in record.items" :key="item.room" class="detail__tr">
            <view class="detail__room-cell" :style="roomStyle(item.room)">{{ item.room }}</view>
            <text class="detail__td detail__td--num detail__td--strong">{{ item.value }}</text>
            <text class="detail__td detail__td--num">{{ prevValue(item) }}</text>
            <text
              class="detail__td detail__td--num detail__td--diff"
              :class="diffClass(item)"
            >
              {{ diffText(item) }}
            </text>
          </view>
        </view>
      </view>
    </template>

    <view v-else-if="!loading" class="empty-wrap">
      <common-empty title="找不到这条抄表记录" small />
    </view>

    <view v-if="record" class="footer-bar">
      <view class="delete-btn" @click="onDelete">删除该记录</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { roomStyle } from '@/shared/utils/roomColors'
import { deleteMeterRecord, getMeterRecords, type MeterItem, type MeterRecord } from '@/shared/db'

const statusBarHeight = getStatusBarHeight()
const recordId = ref(0)
const record = ref<MeterRecord | null>(null)
const prevRecord = ref<MeterRecord | null>(null)
const loading = ref(true)

onLoad(async (query: any) => {
  recordId.value = Number(query?.id || 0)
  await load()
})

const load = async () => {
  loading.value = true
  try {
    const list = await getMeterRecords()
    const index = list.findIndex((item) => Number(item.id) === recordId.value)
    record.value = index > -1 ? list[index] : null
    prevRecord.value = index > -1 ? list[index + 1] || null : null
  } finally {
    loading.value = false
  }
}

/** 当月总用量：当前记录各房间读数 - 上一条记录对应房间读数 */
const activeUsage = computed<number | null>(() => {
  const current = record.value
  const prev = prevRecord.value
  if (!current || !prev) return null
  let total = 0
  let matched = 0
  current.items.forEach((item) => {
    const prevItem = prev.items.find((entry) => entry.room === item.room)
    if (!prevItem) return
    const diff = item.value - prevItem.value
    if (!Number.isFinite(diff)) return
    total += diff
    matched++
  })
  if (!matched) return null
  return Math.round(total * 100) / 100
})

const totalReading = computed(() => {
  const current = record.value
  if (!current) return 0
  const sum = current.items.reduce((total, item) => total + Number(item.value || 0), 0)
  return Math.round(sum * 100) / 100
})

/** 记录日期的 YYYY-MM 部分，转成 YY-MM 缩写 */
const toShortMonth = (value: string) => {
  const datePart = String(value || '').split(' ')[0]
  const [year, month] = datePart.split('-')
  return year && month ? `${year.slice(-2)}-${month}` : ''
}

const currentMonthLabel = computed(() => (record.value ? toShortMonth(record.value.date) : '本月'))

// 上月标签取记录日期往前推一个月，如 2026-11 -> 26-10
const prevMonthLabel = computed(() => {
  const datePart = String(record.value?.date || '').split(' ')[0]
  const [year, month] = datePart.split('-')
  if (!year || !month) return '上月'
  let y = Number(year)
  let m = Number(month) - 1
  if (m === 0) {
    m = 12
    y -= 1
  }
  return `${String(y).slice(-2)}-${String(m).padStart(2, '0')}`
})

/** 上月读数（上一条记录中同房间的读数），没有则返回 — */
const prevValue = (item: MeterItem) => {
  const prev = prevRecord.value
  if (!prev) return '—'
  const prevItem = prev.items.find((entry) => entry.room === item.room)
  return prevItem ? prevItem.value : '—'
}

/** 差额：本月读数 - 上月读数 */
const diffValue = (item: MeterItem): number | null => {
  const prev = prevRecord.value
  if (!prev) return null
  const prevItem = prev.items.find((entry) => entry.room === item.room)
  if (!prevItem) return null
  const diff = Math.round((item.value - prevItem.value) * 100) / 100
  return Number.isFinite(diff) ? diff : null
}

const diffText = (item: MeterItem) => {
  const diff = diffValue(item)
  if (diff === null) return '—'
  return diff > 0 ? `+${diff}` : String(diff)
}

const diffClass = (item: MeterItem) => {
  const diff = diffValue(item)
  if (diff === null) return 'detail__td--none'
  if (diff > 0) return 'detail__td--up'
  if (diff < 0) return 'detail__td--down'
  return 'detail__td--flat'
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

const goBack = () => {
  uni.navigateBack()
}

const onDelete = () => {
  const current = record.value
  if (!current) return
  uni.showModal({
    title: '删除记录',
    content: `确定删除 ${formatRecordTime(current.date)} 的抄表记录吗？`,
    success: async (res) => {
      if (!res.confirm) return
      try {
        await deleteMeterRecord(current.id)
        uni.showToast({ title: '已删除', icon: 'none' })
        setTimeout(() => {
          uni.navigateBack()
        }, 400)
      } catch (e) {
        console.error('delete meter record error:', e)
        uni.showToast({ title: '删除失败，请重试', icon: 'none' })
      }
    },
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 200rpx;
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
    flex-shrink: 0;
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

.detail {
  background: $color-surface;
  border-radius: 24rpx;
  padding: 28rpx 24rpx;
  box-shadow: $card-shadow;

  &__meta {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
  }

  &__date-dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: $accent-orange;
    margin-right: 12rpx;
    box-shadow: 0 0 0 6rpx rgba(var(--theme-color-rgb), 0.15);
  }

  &__time {
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__summary {
    display: flex;
    gap: 16rpx;
    margin-bottom: 20rpx;
  }

  &__summary-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20rpx 0;
    border-radius: 20rpx;
    background: $color-surface-soft;
  }

  &__summary-value {
    font-size: 38rpx;
    font-weight: 700;
    color: $text-title;

    &--none {
      color: $text-weak;
    }
  }

  &__summary-label {
    margin-top: 10rpx;
    font-size: 22rpx;
    color: $text-muted;
  }

  &__table {
    border: 1rpx solid $color-border;
    border-radius: 16rpx;
    overflow: hidden;
  }

  &__tr {
    display: flex;
    align-items: center;
    min-height: 92rpx;
    padding: 0 20rpx;
    box-sizing: border-box;

    & + & {
      border-top: 1rpx solid $color-border;
    }

    &:nth-child(even) {
      background: $color-surface-soft;
    }

    &--head {
      min-height: 78rpx;
      background: $color-surface-soft;

      &:nth-child(even) {
        background: $color-surface-soft;
      }
    }
  }

  &__th {
    font-size: 24rpx;
    font-weight: 500;
    color: $text-muted;

    &--room {
      width: 150rpx;
      flex-shrink: 0;
      text-align: center;
    }

    &--num {
      flex: 1;
      min-width: 0;
      text-align: right;
    }
  }

  &__room-cell {
    width: 150rpx;
    height: 54rpx;
    line-height: 54rpx;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 12rpx;
    font-size: 28rpx;
    font-weight: 600;
    flex-shrink: 0;
  }

  &__td {
    font-size: 30rpx;
    color: $text-body;

    &--num {
      flex: 1;
      min-width: 0;
      text-align: right;
    }

    &--strong {
      font-weight: 600;
      color: $text-title;
    }

    &--diff {
      font-weight: 600;
    }

    &--up {
      color: $theme-color;
    }

    &--down {
      color: $success-color;
    }

    &--flat {
      color: $text-muted;
      font-weight: 500;
    }

    &--none {
      color: $text-weak;
      font-weight: 400;
    }
  }
}

.empty-wrap {
  padding-top: 80rpx;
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

.delete-btn {
  height: 84rpx;
  line-height: 84rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 500;
  color: $theme-color;
  background: $theme-soft;
  border: 1rpx solid $theme-line;
  border-radius: 42rpx;
}
</style>
