<template>
  <view class="page">
    <view :style="{ height: `${statusBarHeight}px` }" />

    <!-- 历史 / 统计 -->
    <view class="tabs">
      <view class="tabs__item tabs__item--active">
        <text class="tabs__label">历史</text>
        <view class="tabs__line" />
      </view>
      <view class="tabs__item" @click="openPending('统计')">
        <text class="tabs__label">统计</text>
      </view>
    </view>

    <!-- 月份切换 + 月/年报 + 日历设置 -->
    <view class="toolbar">
      <view class="month-nav">
        <text class="month-nav__arrow" @click="shiftMonth(-1)">‹</text>
        <view class="month-nav__center" @click="backToMonth">
          <text class="month-nav__year">{{ cursor.year }}</text>
          <text class="month-nav__month">{{ cursor.month }}月</text>
        </view>
        <text class="month-nav__arrow" @click="shiftMonth(1)">›</text>
      </view>

      <view class="tools">
        <view class="tools__item" @click="openPending('月/年报')">
          <view class="tools__ico tools__ico--report" />
          <text class="tools__label">月/年报</text>
        </view>
        <view class="tools__divider" />
        <view class="tools__item" @click="calendarOpen = true">
          <view class="tools__ico tools__ico--gear" />
          <text class="tools__label">日历设置</text>
        </view>
      </view>
    </view>

    <!-- 星期 -->
    <view class="week">
      <text v-for="item in weeks" :key="item" class="week__day">{{ item }}</text>
    </view>

    <!-- 月历 -->
    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view class="grid">
        <view v-for="(cell, index) in cells" :key="index" class="cell" @click="openDay(cell)">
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

      <view v-if="error && !hasData" class="notice">
        <text class="notice__text">{{ error }}</text>
        <text class="notice__btn" @click="reload">重试</text>
      </view>
      <view v-else-if="loading && !hasData" class="loading">
        <text class="loading__text">加载中…</text>
      </view>
      <view class="tail" />
    </scroll-view>

    <!-- 训练进行中悬浮球 -->
    <view v-if="activeText" class="train-ball" @click="resumeWorkout">
      <view class="train-ball__text">
        <text class="train-ball__label">训练进行中</text>
        <text class="train-ball__time">{{ activeText }}</text>
      </view>
      <view class="train-ball__arrow"><text>←</text></view>
    </view>

    <!-- 日历设置 -->
    <view v-if="calendarOpen" class="sheet-mask" @click="calendarOpen = false">
      <view class="bottom-sheet" @click.stop>
        <view class="bottom-sheet__item" @click="pull">
          <text>{{ pulling ? '拉取中…' : '从云端拉取（覆盖本地）' }}</text>
        </view>
        <view class="bottom-sheet__item" @click="backup">
          <text>{{ backing ? '备份中…' : '备份到云端' }}</text>
        </view>
        <view class="bottom-sheet__item bottom-sheet__item--muted" @click="backToMonth">
          <text>回到本月</text>
        </view>
        <view class="bottom-sheet__cancel" @click="calendarOpen = false"><text>取消</text></view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  exportHistory,
  getCachedHistory,
  groupByDate,
  loadHistory,
  type HistoryData,
  type HistoryTrain,
} from '@/shared/utils/historySource'
import { getTemplates } from '@/shared/utils/templateStore'
import { formatDuration, getActiveSession } from '@/shared/utils/workoutSession'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const weeks = ['一', '二', '三', '四', '五', '六', '日']

const now = new Date()
const cursor = ref({ year: now.getFullYear(), month: now.getMonth() + 1 })
const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

const data = ref<HistoryData | null>(null)
const loading = ref(false)
const error = ref('')
const pulling = ref(false)
const backing = ref(false)
const calendarOpen = ref(false)
const activeText = ref('')

const hasData = computed(() => !!data.value)
const byDate = computed(() => groupByDate(data.value?.trains || []))

const monthPrefix = computed(() => `${cursor.value.year}-${String(cursor.value.month).padStart(2, '0')}`)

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

const cells = computed<CalendarCell[]>(() => {
  const { year, month } = cursor.value
  const first = new Date(year, month - 1, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month, 0).getDate()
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
    pushDay(new Date(year, month - 1, 1 - (offset - i)), true)
  }
  for (let day = 1; day <= daysInMonth; day++) {
    pushDay(new Date(year, month - 1, day), false)
  }
  let next = 1
  while (list.length % 7 !== 0) {
    pushDay(new Date(year, month, next), true)
    next += 1
  }
  return list
})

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

const shiftMonth = (delta: number) => {
  const date = new Date(cursor.value.year, cursor.value.month - 1 + delta, 1)
  cursor.value = { year: date.getFullYear(), month: date.getMonth() + 1 }
}

const backToMonth = () => {
  const current = new Date()
  cursor.value = { year: current.getFullYear(), month: current.getMonth() + 1 }
  calendarOpen.value = false
}

const openDay = (cell: CalendarCell) => {
  if (!cell.trains.length) return
  uni.navigateTo({ url: `/pages/history/detail/index?date=${cell.date}` })
}

const openPending = (label: string) => {
  uni.showToast({ title: `「${label}」暂未开放`, icon: 'none' })
}

/** 拉取：以仓库里的 willpower-fit.json 为准覆盖本地 */
const pull = async () => {
  if (pulling.value) return
  pulling.value = true
  try {
    const result = await loadHistory(true)
    data.value = result
    error.value = ''
    calendarOpen.value = false
    uni.showToast({ title: `已拉取 ${result.count} 次训练`, icon: 'none' })
  } catch (err) {
    const message = err instanceof Error ? err.message : '拉取失败'
    uni.showToast({ title: message, icon: 'none' })
  } finally {
    pulling.value = false
  }
}

/** 备份：把本地历史整份上传覆盖仓库 willpower-fit.json */
const backup = async () => {
  if (backing.value) return
  backing.value = true
  try {
    const result = await exportHistory()
    calendarOpen.value = false
    uni.showToast({ title: `已备份 ${result.count} 次训练`, icon: 'none' })
  } catch (err) {
    uni.showToast({ title: err instanceof Error ? err.message : '备份失败', icon: 'none' })
  } finally {
    backing.value = false
  }
}

const reload = async () => {
  loading.value = true
  error.value = ''
  try {
    data.value = await loadHistory(true)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '历史数据加载失败，可到「日历设置」里从云端拉取'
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
    error.value = err instanceof Error ? err.message : '历史数据加载失败，可到「日历设置」里从云端拉取'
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

/* ===== 顶部 tab ===== */
.tabs {
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
  padding: 18rpx 0 0;

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 96rpx;
    justify-content: flex-end;
  }

  &__label {
    font-size: 46rpx;
    font-weight: 700;
    line-height: 1.15;
    color: $text-weak;
  }

  &__item--active &__label {
    color: $text-main;
  }

  &__line {
    width: 64rpx;
    height: 8rpx;
    margin-top: 10rpx;
    border-radius: 4rpx;
    background: $blue;
  }
}

/* ===== 工具栏 ===== */
.toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 24rpx 10rpx;
}

.month-nav {
  display: flex;
  align-items: center;

  &__arrow {
    width: 56rpx;
    height: 88rpx;
    line-height: 84rpx;
    text-align: center;
    font-size: 50rpx;
    font-weight: 300;
    color: #9a9a9e;
  }

  &__center {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 122rpx;
  }

  &__year {
    font-size: 46rpx;
    font-weight: 700;
    color: $text-main;
    line-height: 1.15;
  }

  &__month {
    margin-top: 4rpx;
    font-size: 28rpx;
    color: #3a3a3c;
  }
}

.tools {
  display: flex;
  align-items: center;

  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 110rpx;
  }

  &__divider {
    width: 2rpx;
    height: 62rpx;
    background: #e2e2e6;
    margin: 0 14rpx;
  }

  &__ico {
    width: 48rpx;
    height: 48rpx;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;

    &--report {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect x='4' y='4' width='40' height='40' rx='9' fill='%2334c759'/%3E%3Cpath d='M12 31l9-9 6 6 9-11' fill='none' stroke='%23ffffff' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    }

    &--gear {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%238e8e93'%3E%3Cpath fill-rule='evenodd' d='M11.078 2.25c-.917 0-1.687.69-1.792 1.604l-.09.786a.75.75 0 0 1-.533.635 7.5 7.5 0 0 0-.978.566.75.75 0 0 1-.81-.057l-.64-.46c-.747-.536-1.79-.32-2.27.47l-.85 1.473c-.48.83-.2 1.88.62 2.37l.7.416a.75.75 0 0 1 .37.65c-.01.34-.01.68 0 1.02a.75.75 0 0 1-.37.65l-.7.416c-.82.49-1.1 1.54-.62 2.37l.85 1.473c.48.79 1.523 1.006 2.27.47l.64-.46a.75.75 0 0 1 .81-.057c.32.2.646.39.978.566a.75.75 0 0 1 .533.635l.09.786c.105.914.875 1.604 1.792 1.604h1.704c.917 0 1.687-.69 1.792-1.604l.09-.786a.75.75 0 0 1 .533-.635c.332-.176.658-.366.978-.566a.75.75 0 0 1 .81.057l.64.46c.747.536 1.79.32 2.27-.47l.85-1.473c.48-.83.2-1.88-.62-2.37l-.7-.416a.75.75 0 0 1-.37-.65c.01-.34.01-.68 0-1.02a.75.75 0 0 1 .37-.65l.7-.416c.82-.49 1.1-1.54.62-2.37l-.85-1.473c-.48-.79-1.523-1.006-2.27-.47l-.64.46a.75.75 0 0 1-.81.057 7.5 7.5 0 0 0-.978-.566.75.75 0 0 1-.533-.635l-.09-.786c-.105-.914-.875-1.604-1.792-1.604h-1.704ZM12 15.75a3.75 3.75 0 1 1 0-7.5 3.75 3.75 0 0 1 0 7.5Z' clip-rule='evenodd'/%3E%3C/svg%3E");
    }
  }

  &__label {
    margin-top: 6rpx;
    font-size: 24rpx;
    color: $blue;
  }
}

/* ===== 星期行 ===== */
.week {
  flex-shrink: 0;
  display: flex;
  padding: 14rpx 8rpx 12rpx;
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
.body {
  flex: 1;
  min-height: 0;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding: 10rpx 8rpx 0;
}

.cell {
  width: 14.2857%;
  min-height: 176rpx;
  padding: 10rpx 4rpx 8rpx;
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
  margin-bottom: 6rpx;
  padding: 3rpx 6rpx;
  border-radius: 8rpx;
  font-size: 20rpx;
  line-height: 1.4;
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
  padding: 18rpx 24rpx;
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
    padding: 8rpx 24rpx;
    border-radius: 999rpx;
    background: #ff9500;
    color: #ffffff;
    font-size: 24rpx;
  }
}

.loading {
  padding: 60rpx 0;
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
  padding: 18rpx 22rpx 18rpx 34rpx;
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

/* ===== 底部弹层 ===== */
.sheet-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 70;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.bottom-sheet {
  border-radius: 36rpx 36rpx 0 0;
  background: #ffffff;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom);

  &__item {
    height: 112rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34rpx;
    color: $text-main;
    border-bottom: 1rpx solid #ededed;

    &:active {
      background: #f6f6f6;
    }

    &--muted {
      color: $text-gray;
    }
  }

  &__cancel {
    height: 112rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34rpx;
    color: $text-gray;
    background: #f6f6f6;
  }
}
</style>