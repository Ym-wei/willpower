<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">{{ record ? `${formatRecordMonth(record.date)} 抄表明细` : '抄表明细' }}</view>
      <view v-if="record" class="nav__delete" @click="onDelete">删除</view>
      <view v-else class="nav__space" />
    </view>

    <template v-if="record">
      <view class="detail">
        <view class="detail__meta">
          <view class="detail__date-dot" />
          <text class="detail__time">{{ formatRecordTime(record.date) }}</text>
        </view>
        <swiper
          v-if="record.items.length"
          class="detail__swiper"
          circular
          :current="activeIndex"
          @change="onSwiperChange"
        >
          <swiper-item v-for="item in record.items" :key="item.room">
            <view class="room-card">
              <view class="room-card__head">
                <view class="room-cell" :style="roomStyle(item.room)">{{ item.room }}</view>
                <text class="room-card__sub">房号</text>
              </view>

              <view class="room-card__readings">
                <view class="reading">
                  <text class="reading__label">{{ currentMonthLabel }}</text>
                  <text class="reading__value">{{ item.value }}</text>
                </view>
                <view class="reading">
                  <text class="reading__label">{{ prevMonthLabel }}</text>
                  <text class="reading__value">{{ prevValue(item) }}</text>
                </view>
                <view class="reading reading--diff">
                  <text class="reading__label">差额</text>
                  <text class="reading__value" :class="diffClass(item)">{{ diffText(item) }}</text>
                </view>
              </view>

              <view class="water-info" :class="{ 'water-info--none': !feesOf(item).waterCopied }">
                <text class="water-info__text">{{ waterInfoText(item) }}</text>
              </view>

              <view class="fee-list">
                <view v-for="fee in feeRows(item)" :key="fee.label" class="fee-row">
                  <text class="fee-row__label">{{ fee.label }}</text>
                  <text class="fee-row__value" :class="fee.className">{{ fee.text }}</text>
                </view>
              </view>

              <view class="fee-total">
                <text class="fee-total__label">合计</text>
                <text class="fee-total__value">¥{{ formatAmount(feesOf(item).total) }}</text>
              </view>
            </view>
          </swiper-item>
        </swiper>
      </view>
    </template>

    <view v-else-if="!loading" class="empty-wrap">
      <common-empty title="找不到这条抄表记录" small />
    </view>

  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { roomStyle } from '@/shared/utils/roomColors'
import {
  deleteMeterRecord,
  getMeterRecords,
  getMeterTemplate,
  type MeterItem,
  type MeterRecord,
  type MeterTemplateItem,
} from '@/shared/db'

const statusBarHeight = getStatusBarHeight()
const recordId = ref(0)
const record = ref<MeterRecord | null>(null)
const prevRecord = ref<MeterRecord | null>(null)
const template = ref<MeterTemplateItem[]>([])
const loading = ref(true)
const activeIndex = ref(0)

onLoad(async (query: any) => {
  recordId.value = Number(query?.id || 0)
  await load()
})

const load = async () => {
  loading.value = true
  try {
    const [list, tpl] = await Promise.all([getMeterRecords(), getMeterTemplate()])
    template.value = tpl
    const index = list.findIndex((item) => Number(item.id) === recordId.value)
    record.value = index > -1 ? list[index] : null
    prevRecord.value = index > -1 ? list[index + 1] || null : null
  } finally {
    loading.value = false
  }
}

const onSwiperChange = (event: any) => {
  const current = Number(event?.detail?.current)
  if (Number.isFinite(current)) activeIndex.value = current
}

const round2 = (value: number) => Math.round((Number(value) || 0) * 100) / 100

const formatAmount = (value: number) => round2(value).toFixed(2)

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
  const diff = round2(item.value - prevItem.value)
  return Number.isFinite(diff) ? diff : null
}

const diffText = (item: MeterItem) => {
  const diff = diffValue(item)
  if (diff === null) return '—'
  return diff > 0 ? `+${diff}` : String(diff)
}

const diffClass = (item: MeterItem) => {
  const diff = diffValue(item)
  if (diff === null) return 'diff--none'
  if (diff > 0) return 'diff--up'
  if (diff < 0) return 'diff--down'
  return 'diff--flat'
}

/** 房间对应模板配置 */
const roomTemplate = (room: string) => template.value.find((item) => item.room === room)

/** 本月是否抄了水表（未填写 / 0 视为未抄） */
const hasWaterMeter = (item: MeterItem) => {
  const water = Number(item.water)
  return item.water !== undefined && item.water !== null && Number.isFinite(water) && water > 0
}

/** 水表读数说明 */
const waterInfoText = (item: MeterItem) => {
  if (!hasWaterMeter(item)) return '本次未抄水表，不计水费'
  const prevWater = prevRecord.value?.items.find((entry) => entry.room === item.room)?.water
  const prevText = prevWater !== undefined && prevWater !== null ? String(prevWater) : '—'
  return `水表读数 ${item.water} 吨 · 上月 ${prevText} 吨`
}

/** 各房间费用明细：合计 = 基础费用（房租+垃圾费+楼梯灯费+网费+管理费）+ 水费 + 电费 */
const feesOf = (item: MeterItem) => {
  const tpl = roomTemplate(item.room)
  const rent = round2(tpl?.rent || 0)
  const price = Number(tpl?.price || 0)
  const garbage = round2(tpl?.garbage || 0)
  const stairLight = round2(tpl?.stairLight || 0)
  const network = round2(tpl?.network || 0)
  const manage = round2(tpl?.manage || 0)
  const base = round2(rent + garbage + stairLight + network + manage)
  const diff = diffValue(item)
  const usage = diff !== null && diff > 0 ? diff : 0
  const electric = round2(usage * price)
  const waterCopied = hasWaterMeter(item)
  const water = waterCopied ? round2(tpl?.water || 0) : 0
  const total = round2(base + water + electric)
  return { rent, price, usage, electric, water, waterCopied, garbage, stairLight, network, manage, base, total }
}

const feeRows = (item: MeterItem) => {
  const fee = feesOf(item)
  const baseItems = [
    { label: '房租', value: fee.rent },
    { label: '垃圾费', value: fee.garbage },
    { label: '楼梯灯费', value: fee.stairLight },
    { label: '网费', value: fee.network },
    { label: '管理费', value: fee.manage },
  ]
  const rows = baseItems
    .filter((entry) => entry.value > 0)
    .map((entry) => ({ label: entry.label, text: `¥${formatAmount(entry.value)}`, className: '' }))
  // 基础费用均未配置时也保留一行展示
  if (!rows.length) rows.push({ label: '基础费用', text: `¥${formatAmount(0)}`, className: '' })
  rows.push(
    {
      label: '水费',
      text: fee.waterCopied ? `¥${formatAmount(fee.water)}` : '未抄水表，不计费',
      className: fee.waterCopied ? '' : 'fee-row__value--muted',
    },
    { label: '电费', text: `¥${formatAmount(fee.electric)}`, className: '' },
  )
  return rows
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
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0 $commonPadding 20rpx;
  background: $color-bg;
  box-sizing: border-box;
}

.nav {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 0 14rpx;

  &__back {
    width: 56rpx;
    height: 56rpx;
    line-height: 54rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-surface;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
    flex-shrink: 0;
  }

  &__title {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__space {
    width: 56rpx;
  }

  &__delete {
    min-width: 92rpx;
    height: 56rpx;
    line-height: 56rpx;
    padding: 0 18rpx;
    box-sizing: border-box;
    text-align: center;
    border-radius: 28rpx;
    background: $theme-soft;
    color: $theme-color;
    font-size: 28rpx;
    box-shadow: $card-shadow;
    flex-shrink: 0;
  }
}

.detail {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: $color-surface;
  border-radius: 28rpx;
  padding: 24rpx 22rpx;
  box-shadow: $card-shadow;

  &__meta {
    display: flex;
    align-items: center;
    margin-bottom: 16rpx;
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
    font-size: 26rpx;
    color: $text-secondary;
  }

  &__swiper {
    flex: 1;
    min-height: 0;
  }
}

.room-card {
  height: 100%;
  box-sizing: border-box;
  padding: 24rpx;
  border-radius: 24rpx;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;
  display: flex;
  flex-direction: column;
  gap: 18rpx;

  &__head {
    display: flex;
    align-items: center;
    gap: 18rpx;
  }

  &__sub {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__readings {
    display: flex;
    gap: 12rpx;
  }
}

.room-cell {
  min-width: 140rpx;
  height: 70rpx;
  line-height: 70rpx;
  padding: 0 18rpx;
  box-sizing: border-box;
  text-align: center;
  border-radius: 18rpx;
  font-size: 36rpx;
  font-weight: 700;
  flex-shrink: 0;
}

.reading {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: 18rpx 8rpx;
  border-radius: 20rpx;
  background: $color-surface;

  &--diff {
    background: $theme-soft;
  }

  &__label {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__value {
    font-size: 36rpx;
    font-weight: 700;
    color: $text-title;
  }
}

.diff {
  &--up {
    color: $theme-color;
  }

  &--down {
    color: $success-color;
  }

  &--flat {
    color: $text-muted;
  }

  &--none {
    color: $text-weak;
    font-weight: 500;
  }
}

.water-info {
  padding: 18rpx;
  border-radius: 18rpx;
  background: rgba(var(--theme-color-rgb), 0.08);

  &--none {
    background: $color-surface;
  }

  &__text {
    font-size: 26rpx;
    color: $text-secondary;
  }

  &--none &__text {
    color: $text-muted;
  }
}

.fee-list {
  display: flex;
  flex-direction: column;
  border-radius: 20rpx;
  background: $color-surface;
  padding: 8rpx 18rpx;
}

.fee-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 74rpx;
  border-bottom: 1rpx solid $color-border;

  &:last-child {
    border-bottom: none;
  }

  &__label {
    font-size: 30rpx;
    color: $text-body;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 600;
    color: $text-title;

    &--muted {
      font-size: 26rpx;
      font-weight: 500;
      color: $text-muted;
    }
  }
}

.fee-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  border-radius: 20rpx;
  background: $theme-soft;

  &__label {
    font-size: 32rpx;
    font-weight: 600;
    color: $theme-color;
  }

  &__value {
    font-size: 40rpx;
    font-weight: 700;
    color: $theme-color;
  }
}


.empty-wrap {
  padding-top: 80rpx;
}

</style>
