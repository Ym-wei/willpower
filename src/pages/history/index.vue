<template>
  <view class="page">
    <common-nav-bar title="健身历史">
      <template #right>
        <view class="month-trigger" @click="openMonthPicker">
          <text class="month-trigger__text">{{ monthValue }}</text>
          <text class="month-trigger__icon iconfont icon-riqi" />
        </view>
      </template>
    </common-nav-bar>

    <!-- 星期 -->
    <view class="week">
      <text v-for="item in weeks" :key="item" class="week__day">{{ item }}</text>
    </view>

    <!-- 月历：固定 3 个槽位，原生 swiper 左右滑动切换月份 -->
    <swiper
      class="calendar-swiper"
      :current="swiperCurrent"
      :duration="swiperDuration"
      @change="onMonthSwiperChange"
    >
      <swiper-item v-for="slot in TRIPLE_SWIPER_SLOTS" :key="slot" class="calendar-slide">
        <scroll-view class="body" scroll-y :show-scrollbar="false">
          <view class="grid">
            <view v-for="(cell, index) in monthPanels[slot].cells" :key="index" class="cell" @click="openDay(cell)">
              <view class="cell__daywrap">
                <view v-if="cell.isToday" class="cell__today">
                  <text class="cell__day cell__day--today">{{ cell.day }}</text>
                </view>
                <text v-else class="cell__day" :class="{ 'cell__day--other': cell.other }">{{ cell.day }}</text>
              </view>

              <view v-if="cell.trains.length" class="cell__chips">
                <text class="chip chip--vol">{{ cell.amount }}</text>
                <text
                  v-for="train in cell.trains.slice(0, 3)"
                  :key="train.id"
                  class="chip chip--train"
                  :style="chipStyle(train)"
                >
                  {{ train.title || '训练' }}
                </text>
                <text v-if="cell.trains.length > 3" class="cell__more">+{{ cell.trains.length - 3 }}</text>
              </view>
            </view>
          </view>

          <template v-if="slot === 1">
            <view v-if="error && !hasData" class="notice">
              <text class="notice__text">{{ error }}</text>
              <text class="notice__btn" @click="reload">重试</text>
            </view>
            <view v-else-if="loading && !hasData" class="loading">
              <text class="loading__text">加载中…</text>
            </view>
          </template>
          <view class="tail" />
        </scroll-view>
      </swiper-item>
    </swiper>

    <!-- 训练进行中悬浮球 -->
    <view v-if="activeText" class="train-ball" @click="resumeWorkout">
      <view class="train-ball__text">
        <text class="train-ball__label">训练进行中</text>
        <text class="train-ball__time">{{ activeText }}</text>
      </view>
      <view class="train-ball__arrow"><text>←</text></view>
    </view>

    <common-date-picker
      ref="monthPickerRef"
      v-model="monthValue"
      type="month"
      :clearable="false"
      :show-field="false"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  getCachedHistory,
  groupByDate,
  loadHistory,
  type HistoryData,
  type HistoryTrain,
} from '@/shared/utils/historySource'
import { getTemplates } from '@/shared/utils/templateStore'
import { formatDuration, getActiveSession } from '@/shared/utils/workoutSession'
import { addMonth, getMonthKey, getToday } from '@/shared/utils/calendar'
import { TRIPLE_SWIPER_SLOTS, useTripleSwiper } from '@/shared/utils/tripleSwiper'

const weeks = ['一', '二', '三', '四', '五', '六', '日']
const MONTH_OFFSETS = [-1, 0, 1]

const todayKey = getToday()
const monthValue = ref(getMonthKey(new Date()))
const monthPickerRef = ref<any>(null)
const {
  current: swiperCurrent,
  duration: swiperDuration,
  onChange: onMonthSwiperChange,
} = useTripleSwiper((direction) => {
  monthValue.value = addMonth(monthValue.value, direction)
})

const data = ref<HistoryData | null>(null)
const loading = ref(false)
const error = ref('')
const activeText = ref('')

const hasData = computed(() => !!data.value)
const byDate = computed(() => groupByDate(data.value?.trains || []))

/** 容量：整数不带小数；全是时长型训练时用分钟数 */
const amountOf = (trains: HistoryTrain[]) => {
  const volume = trains.reduce((sum, train) => sum + (Number(train.volume) || 0), 0)
  if (volume) return volume % 1 ? volume.toFixed(1) : String(Math.round(volume))
  const seconds = trains.reduce((sum, train) => sum + (Number(train.duration) || 0), 0)
  if (!seconds) return '0'
  return `${Math.max(1, Math.round(seconds / 60))}分`
}

interface CalendarCell {
  day: number
  date: string
  other: boolean
  isToday: boolean
  amount: string
  trains: HistoryTrain[]
}

const buildCells = (month: string): CalendarCell[] => {
  const [year, monthNum] = month.split('-').map(Number)
  const first = new Date(year, monthNum - 1, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, monthNum, 0).getDate()
  const list: CalendarCell[] = []

  const pushDay = (dateObj: Date, other: boolean) => {
    const y = dateObj.getFullYear()
    const m = dateObj.getMonth() + 1
    const d = dateObj.getDate()
    const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const trains = other ? [] : byDate.value.get(date) || []
    list.push({
      day: d,
      date,
      other,
      isToday: date === todayKey,
      amount: trains.length ? amountOf(trains) : '',
      trains,
    })
  }

  for (let i = 0; i < offset; i++) {
    pushDay(new Date(year, monthNum - 1, 1 - (offset - i)), true)
  }
  for (let day = 1; day <= daysInMonth; day++) {
    pushDay(new Date(year, monthNum - 1, day), false)
  }
  let next = 1
  while (list.length % 7 !== 0) {
    pushDay(new Date(year, monthNum, next), true)
    next += 1
  }
  return list
}

/** 左右各预置一个月，供原生 swiper 左右滑动切换 */
const monthPanels = computed(() =>
  MONTH_OFFSETS.map((offset) => {
    const month = addMonth(monthValue.value, offset)
    return {
      month,
      cells: buildCells(month),
    }
  }),
)

/** ===== 训练色块 ===== */
const FALLBACK_COLORS = ['#cbb1f0', '#e7fca8', '#a4ebeb', '#fdc5b2', '#96ace2', '#fcd34d', '#bbf7d0', '#f9a8d4']

const parseHex = (hex: string): [number, number, number] | null => {
  const value = String(hex || '').trim()
  if (/^#[0-9a-fA-F]{6}$/.test(value)) {
    return [parseInt(value.slice(1, 3), 16), parseInt(value.slice(3, 5), 16), parseInt(value.slice(5, 7), 16)]
  }
  if (/^#[0-9a-fA-F]{3}$/.test(value)) {
    return [
      parseInt(value[1] + value[1], 16),
      parseInt(value[2] + value[2], 16),
      parseInt(value[3] + value[3], 16),
    ]
  }
  return null
}

const colorOfTrain = (train: HistoryTrain) => {
  if (train.color) return train.color
  const templates = getTemplates()
  const tpl =
    templates.find((item) => item.id === train.templateId) ||
    templates.find((item) => item.name === train.templateKey || item.name === train.title)
  if (tpl?.color) return tpl.color
  let hash = 0
  const source = train.title || train.templateKey || '训练'
  for (let i = 0; i < source.length; i++) hash = (hash * 31 + source.charCodeAt(i)) >>> 0
  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length]
}

const chipStyle = (train: HistoryTrain) => {
  const color = colorOfTrain(train)
  const rgb = parseHex(color)
  const luma = rgb ? 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] : 255
  return { background: color, color: luma < 140 ? '#ffffff' : '#111111' }
}

const openMonthPicker = () => {
  monthPickerRef.value?.open()
}

const openDay = (cell: CalendarCell) => {
  if (!cell.trains.length) return
  uni.navigateTo({ url: `/pages/history/detail/index?date=${cell.date}` })
}

const reload = async () => {
  loading.value = true
  error.value = ''
  try {
    data.value = await loadHistory(true)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '历史数据加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const refreshActive = () => {
  const active = getActiveSession()
  activeText.value = active ? formatDuration(active.elapsed) : ''
}

const resumeWorkout = () => {
  uni.navigateTo({ url: '/pages/workout/index?resume=1' })
}

onShow(async () => {
  refreshActive()
  const cached = getCachedHistory()
  if (cached) data.value = cached
  error.value = ''
  if (cached) return
  loading.value = true
  try {
    data.value = await loadHistory()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '历史数据加载失败，请稍后重试'
  } finally {
    loading.value = false
    refreshActive()
  }
})
</script>

<style lang="scss" scoped>
$blue: #007aff;
$text-main: #111111;
$text-gray: #8e8e93;
$text-weak: #c2c2c6;

.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #ffffff;
}

/* ===== 右上角月份 ===== */
.month-trigger {
  display: flex;
  align-items: center;
  gap: 8rpx;
  height: 56rpx;
  padding: 0 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);

  &__text {
    font-size: 28rpx;
    font-weight: 500;
    line-height: 1;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
  }

  &__icon {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.9);
  }
}

/* ===== 星期行 ===== */
.week {
  flex-shrink: 0;
  display: flex;
  padding: $smallPadding;
  border-bottom: 2rpx solid #ececef;

  &__day {
    flex: 1;
    text-align: center;
    font-size: 30rpx;
    font-weight: 600;
    color: #6b6b70;
  }
}

/* ===== 月历 ===== */
.calendar-swiper {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.calendar-slide {
  height: 100%;
}

.body {
  height: 100%;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding: $smallPadding $smallPadding 0;
}

.cell {
  width: 14.2857%;
  min-height: 176rpx;
  padding: $smallPadding 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;

  &__daywrap {
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__day {
    font-size: 32rpx;
    color: $text-main;
    line-height: 1;

    &--other {
      color: $text-weak;
    }

    &--today {
      color: #ffffff;
      font-weight: 700;
      font-size: 30rpx;
    }
  }

  &__today {
    width: 54rpx;
    height: 54rpx;
    border-radius: 50%;
    background: $blue;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__chips {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    margin-top: 2rpx;
  }

  &__more {
    font-size: 18rpx;
    color: $text-gray;
    text-align: center;
    margin-top: 2rpx;
  }
}

.chip {
  display: block;
  margin: 0 4rpx 6rpx;
  height: 44rpx;
  line-height: 44rpx;
  border-radius: 8rpx;
  font-size: 20rpx;
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;

  &--vol {
    background: $blue;
    color: #ffffff;
    font-weight: 700;
  }

  &--train {
    font-weight: 600;
  }
}

.notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 20rpx 32rpx 0;
  padding: $smallPadding $commonPadding;
  border-radius: 20rpx;
  background: #fff4e5;

  &__text {
    flex: 1;
    font-size: 24rpx;
    color: #8a5a00;
    line-height: 1.4;
  }

  &__btn {
    flex-shrink: 0;
    margin-left: 16rpx;
    padding: $smallPadding $commonPadding;
    border-radius: 999rpx;
    background: #ff9500;
    color: #ffffff;
    font-size: 24rpx;
  }
}

.loading {
  padding: $commonPadding 0;
  text-align: center;

  &__text {
    font-size: 26rpx;
    color: $text-gray;
  }
}

.tail {
  height: 180rpx;
}

/* ===== 训练进行中悬浮球 ===== */
.train-ball {
  position: fixed;
  right: 30rpx;
  bottom: calc(120rpx + env(safe-area-inset-bottom));
  z-index: 40;
  display: flex;
  align-items: center;
  padding: $smallPadding $commonPadding;
  border-radius: 999rpx;
  background: #ffffff;
  border: 3rpx solid #3d8bfd;
  box-shadow: 0 10rpx 30rpx rgba(0, 122, 255, 0.22);

  &__text {
    display: flex;
    flex-direction: column;
    margin-right: 20rpx;
  }

  &__label {
    font-size: 24rpx;
    color: $blue;
  }

  &__time {
    font-size: 38rpx;
    font-weight: 700;
    color: $blue;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
  }

  &__arrow {
    width: 68rpx;
    height: 68rpx;
    border-radius: 50%;
    background: #e8f2ff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34rpx;
    color: $blue;
  }
}
</style>