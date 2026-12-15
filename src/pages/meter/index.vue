<template>
  <view class="page" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">抄电表</view>
      <view class="nav__actions">
        <text class="nav__action" @click="goStats">统计</text>
        <text class="nav__action" @click="goTemplate">模板</text>
      </view>
    </view>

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
        @click="openDetail(index)"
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

    <common-popup
      ref="popupRef"
      :title="popupTitle"
      height="85vh"
      :show-bottom="!!activeRecord"
      @close="onPopupClose"
    >
      <view v-if="activeRecord" class="detail">
        <view class="detail__summary">
          <view class="detail__summary-item">
            <text class="detail__summary-value">{{ activeRecord.items.length }}</text>
            <text class="detail__summary-label">房间数</text>
          </view>
          <view class="detail__summary-item">
            <text
              class="detail__summary-value"
              :class="{ 'detail__summary-value--none': activeUsage === null }"
            >
              {{ activeUsage === null ? '—' : activeUsage }}
            </text>
            <text class="detail__summary-label">当月用量(度)</text>
          </view>
          <view class="detail__summary-item">
            <text class="detail__summary-value">{{ activeRecord.items.length ? totalReading : 0 }}</text>
            <text class="detail__summary-label">读数合计(度)</text>
          </view>
        </view>

        <view class="detail__rows">
          <view v-for="item in activeRecord.items" :key="item.room" class="detail__row">
            <text class="detail__room" :style="roomStyle(item.room)">{{ item.room }}</text>
            <view class="detail__value-wrap">
              <text class="detail__value">{{ item.value }}</text>
              <text class="detail__unit">度</text>
            </view>
            <text
              v-if="rowDiff(item).text"
              class="detail__diff"
              :class="rowDiff(item).className"
            >
              {{ rowDiff(item).text }}
            </text>
            <text v-else class="detail__diff detail__diff--none">—</text>
          </view>
        </view>
      </view>

      <template #bottom>
        <view class="delete-btn" @click="onDeleteRecord">删除该记录</view>
      </template>
    </common-popup>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { deleteMeterRecord, getMeterRecords, type MeterItem, type MeterRecord } from '@/shared/db'

const statusBarHeight = getStatusBarHeight()

const records = ref<MeterRecord[]>([])
const popupRef = ref<any>(null)
const activeIndex = ref(-1)

const activeRecord = computed<MeterRecord | null>(() => {
  if (activeIndex.value < 0) return null
  return records.value[activeIndex.value] || null
})

const popupTitle = computed(() =>
  activeRecord.value ? `${formatRecordMonth(activeRecord.value.date)} 抄表明细` : '抄表明细',
)

const activeUsage = computed<number | null>(() => {
  if (activeIndex.value < 0) return null
  return monthUsage(activeIndex.value)
})

const totalReading = computed(() => {
  if (!activeRecord.value) return 0
  const sum = activeRecord.value.items.reduce((total, item) => total + Number(item.value || 0), 0)
  return Math.round(sum * 100) / 100
})

const ROOM_COLORS = [
  { color: '#ff7a45', bg: '#fff2ea' },
  { color: '#2f80ed', bg: '#eaf3ff' },
  { color: '#27ae60', bg: '#e9f8ef' },
  { color: '#d48806', bg: '#fff7e0' },
  { color: '#8e5cf7', bg: '#f3edff' },
  { color: '#13a8a8', bg: '#e6f7f7' },
  { color: '#eb4f8a', bg: '#ffecf4' },
  { color: '#5b6cff', bg: '#eef1ff' },
  { color: '#d46b08', bg: '#fff4e6' },
  { color: '#7cb305', bg: '#f4fbe6' },
]

/** 同一房间始终使用同一种颜色 */
const roomStyle = (room: string) => {
  let hash = 0
  for (let i = 0; i < room.length; i++) {
    hash = (hash * 31 + room.charCodeAt(i)) >>> 0
  }
  const item = ROOM_COLORS[hash % ROOM_COLORS.length]
  return { color: item.color, background: item.bg }
}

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

/** 当月总用量：当前记录各房间读数 - 上一条记录对应房间读数 */
const monthUsage = (recordIndex: number): number | null => {
  const current = records.value[recordIndex]
  const prev = records.value[recordIndex + 1]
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
}

/** 卡片上的一行预览：展示前几个房间读数 */
const previewText = (record: MeterRecord) => {
  const list = record.items.slice(0, 3)
  const text = list.map((item) => `${item.room} ${item.value}`).join('  ·  ')
  return record.items.length > 3 ? `${text}  …` : text
}

/** 明细中与上一条记录对比的用量变化 */
const rowDiff = (item: MeterItem): { text: string; className: string } => {
  const recordIndex = activeIndex.value
  const prev = recordIndex >= 0 ? records.value[recordIndex + 1] : null
  if (!prev) return { text: '', className: '' }
  const prevItem = prev.items.find((entry) => entry.room === item.room)
  if (!prevItem) return { text: '', className: '' }
  const diff = Math.round((item.value - prevItem.value) * 100) / 100
  if (!Number.isFinite(diff)) return { text: '', className: '' }
  return {
    text: `较上次 ${diff > 0 ? '+' : ''}${diff}`,
    className:
      diff > 0 ? 'detail__diff--up' : diff < 0 ? 'detail__diff--down' : 'detail__diff--flat',
  }
}

const openDetail = (index: number) => {
  activeIndex.value = index
  popupRef.value?.open()
}

const onPopupClose = () => {
  activeIndex.value = -1
}

const onDeleteRecord = () => {
  const record = activeRecord.value
  if (!record) return
  uni.showModal({
    title: '删除记录',
    content: `确定删除 ${formatRecordTime(record.date)} 的抄表记录吗？`,
    success: async (res) => {
      if (!res.confirm) return
      try {
        await deleteMeterRecord(record.id)
        popupRef.value?.close()
        await load()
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
  background: linear-gradient(180deg, #eef3ff 0, #f5f6f8 220rpx);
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
    color: #666666;
    font-size: 40rpx;
    flex-shrink: 0;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: #1f2329;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 12rpx;
    flex-shrink: 0;
  }

  &__action {
    font-size: 24rpx;
    color: #5f6672;
    padding: 10rpx 20rpx;
    background: #ffffff;
    border-radius: 28rpx;
    box-shadow: 0 2rpx 8rpx rgba(17, 24, 39, 0.04);
  }
}

.list {
  padding-bottom: 40rpx;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8rpx 4rpx 20rpx;
  }

  &__title-wrap {
    display: flex;
    align-items: center;
  }

  &__bar {
    width: 8rpx;
    height: 28rpx;
    border-radius: 4rpx;
    background: linear-gradient(180deg, #5b6cff, #8e5cf7);
    margin-right: 12rpx;
  }

  &__title {
    font-size: 26rpx;
    font-weight: 600;
    color: #3a4150;
  }

  &__hint {
    font-size: 22rpx;
    color: #c0c4cc;
  }
}

.card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(17, 24, 39, 0.05);
}

.record {
  margin-bottom: 24rpx;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #f2f4f7;
  }

  &__date-wrap {
    display: flex;
    align-items: center;
  }

  &__date-dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: #ff7a45;
    margin-right: 16rpx;
    box-shadow: 0 0 0 6rpx rgba(255, 122, 69, 0.15);
  }

  &__title-wrap {
    display: flex;
    flex-direction: column;
  }

  &__month {
    font-size: 34rpx;
    font-weight: 700;
    color: #1f2329;
    letter-spacing: 1rpx;
  }

  &__time {
    margin-top: 4rpx;
    font-size: 21rpx;
    color: #9aa0a6;
  }

  &__meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8rpx;
  }

  &__count {
    font-size: 22rpx;
    color: #5b6cff;
    background: #eef1ff;
    padding: 4rpx 16rpx;
    border-radius: 20rpx;
  }

  &__usage {
    font-size: 22rpx;
    font-weight: 600;
    color: #ff5c58;
    background: #fff1f1;
    padding: 4rpx 16rpx;
    border-radius: 20rpx;

    &--none {
      font-weight: 400;
      color: #9aa0a6;
      background: #f5f6f8;
    }
  }

  &__foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 18rpx;
  }

  &__preview {
    flex: 1;
    font-size: 23rpx;
    color: #8a93a0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__arrow {
    margin-left: 12rpx;
    font-size: 32rpx;
    color: #c0c4cc;
    line-height: 1;
  }
}

.detail {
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
    background: #f7f8fb;
  }

  &__summary-value {
    font-size: 34rpx;
    font-weight: 700;
    color: #1f2329;

    &--none {
      color: #c0c4cc;
    }
  }

  &__summary-label {
    margin-top: 6rpx;
    font-size: 20rpx;
    color: #9aa0a6;
  }

  &__rows {
    display: flex;
    flex-direction: column;
  }

  &__row {
    display: flex;
    align-items: center;
    padding: 16rpx 0;
    border-bottom: 1rpx solid #f2f4f7;

    &:last-child {
      border-bottom: none;
    }
  }

  &__room {
    width: 96rpx;
    height: 48rpx;
    line-height: 48rpx;
    text-align: center;
    border-radius: 12rpx;
    font-size: 26rpx;
    font-weight: 600;
    flex-shrink: 0;
  }

  &__value-wrap {
    flex: 1;
    display: flex;
    align-items: baseline;
    margin-left: 20rpx;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 700;
    color: #1f2329;
  }

  &__unit {
    font-size: 20rpx;
    color: #9aa0a6;
    margin-left: 6rpx;
  }

  &__diff {
    font-size: 22rpx;
    padding: 4rpx 14rpx;
    border-radius: 18rpx;
    background: #f5f6f8;
    color: #9aa0a6;

    &--up {
      color: #ff5c58;
      background: #fff1f1;
    }

    &--down {
      color: #27ae60;
      background: #e9f8ef;
    }

    &--flat {
      color: #9aa0a6;
      background: #f5f6f8;
    }

    &--none {
      color: #c0c4cc;
      background: transparent;
      padding-right: 0;
    }
  }
}

.delete-btn {
  height: 84rpx;
  line-height: 84rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 500;
  color: #ff5c58;
  background: #fff1f1;
  border: 1rpx solid #ffd6d4;
  border-radius: 42rpx;
}

.empty-wrap {
  padding-top: 60rpx;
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

.add-btn {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  background: linear-gradient(90deg, #ff7a45, #ff5c58);
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
  border-radius: 44rpx;
  box-shadow: 0 8rpx 20rpx rgba(255, 92, 88, 0.28);
}
</style>
