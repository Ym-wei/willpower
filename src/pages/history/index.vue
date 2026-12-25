<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar title="健身历史" />

    <view class="head">
      <text class="head__arrow" @click="shiftMonth(-1)">‹</text>
      <view class="head__center">
        <text class="head__year">{{ cursor.year }}</text>
        <text class="head__month">{{ cursor.month }}月</text>
      </view>
      <text class="head__arrow" @click="shiftMonth(1)">›</text>
      <view class="ops">
        <text class="ops__btn" @click="pull">{{ pulling ? '拉取中' : '拉取' }}</text>
        <text class="ops__btn" @click="backup">{{ backing ? '备份中' : '备份' }}</text>
      </view>
    </view>

    <view class="sub">
      <text class="sub__back" @click="backToMonth">回到本月</text>
      <text class="sub__hint">{{ data ? `${data.count} 次训练` : '' }}</text>
    </view>

    <view v-if="error" class="notice">
      <text class="notice__text">{{ error }}</text>
      <text class="notice__btn" @click="reload">重试</text>
    </view>

    <view class="week">
      <text v-for="item in weeks" :key="item" class="week__day">{{ item }}</text>
    </view>

    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view class="grid">
        <view
          v-for="(cell, index) in cells"
          :key="index"
          class="cell"
          :class="{ 'cell--on': !!cell.count }"
          @click="openDay(cell)"
        >
          <text v-if="cell.day" class="cell__day">{{ cell.day }}</text>
          <view v-if="cell.count" class="chips">
            <text class="chip chip--vol" :class="cell.cardio ? 'chip--vol-orange' : ''">{{ cell.amount }}</text>
            <text v-for="(chip, chipIndex) in cell.chips" :key="chipIndex" class="chip chip--part">{{ chip }}</text>
          </view>
        </view>
      </view>

      <view v-if="loading && !data" class="loading">
        <text class="loading__text">加载中…</text>
      </view>

      <view class="footer" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import {
  exportHistory,
  groupByDate,
  loadHistory,
  type HistoryData,
  type HistoryTrain,
} from '@/shared/utils/historySource'

const weeks = ['一', '二', '三', '四', '五', '六', '日']

const data = ref<HistoryData | null>(null)
const loading = ref(false)
const error = ref('')
const pulling = ref(false)
const backing = ref(false)

const today = new Date()
const cursor = ref({ year: today.getFullYear(), month: today.getMonth() + 1 })

const byDate = computed(() => groupByDate(data.value?.trains || []))
const monthPrefix = computed(() => `${cursor.value.year}-${String(cursor.value.month).padStart(2, '0')}`)

const isCurrentMonth = computed(
  () => cursor.value.year === today.getFullYear() && cursor.value.month === today.getMonth() + 1
)

/** 容量：整数就不带小数，有氧无容量时显示时长 */
const amountOf = (trains: HistoryTrain[]) => {
  const volume = trains.reduce((sum, train) => sum + train.volume, 0)
  if (volume) return volume % 1 ? volume.toFixed(1) : String(volume)
  const seconds = trains.reduce((sum, train) => sum + train.duration, 0)
  if (!seconds) return '--'
  const minutes = Math.round(seconds / 60)
  return `${minutes}分`
}

const cells = computed(() => {
  const { year, month } = cursor.value
  const first = new Date(year, month - 1, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month, 0).getDate()
  const list: Array<{
    day: number
    date: string
    count: number
    amount: string
    cardio: boolean
    chips: string[]
  }> = []
  for (let i = 0; i < offset; i++) list.push({ day: 0, date: '', count: 0, amount: '', cardio: false, chips: [] })
  for (let day = 1; day <= daysInMonth; day++) {
    const date = `${monthPrefix.value}-${String(day).padStart(2, '0')}`
    const trains = byDate.value.get(date) || []
    const strength = trains.some((train) => !trainCardio(train))
    list.push({
      day,
      date,
      count: trains.length,
      amount: trains.length ? amountOf(trains) : '',
      cardio: trains.length > 0 && !strength,
      chips: trains.slice(0, 2).map((train) => train.title || '训练'),
    })
  }
  return list
})

const trainCardio = (train: HistoryTrain) =>
  train.movements.length > 0 && train.movements.every((movement) => movement.cardio)

const shiftMonth = (delta: number) => {
  const date = new Date(cursor.value.year, cursor.value.month - 1 + delta, 1)
  cursor.value = { year: date.getFullYear(), month: date.getMonth() + 1 }
}

const backToMonth = () => {
  const now = new Date()
  cursor.value = { year: now.getFullYear(), month: now.getMonth() + 1 }
}

const openDay = (cell: { date?: string; count?: number }) => {
  if (!cell.date || !cell.count) return
  uni.navigateTo({ url: `/pages/history/detail/index?date=${cell.date}` })
}

/** 拉取：以仓库里的 willpower-fit.json 为准覆盖本地 */
const pull = async () => {
  if (pulling.value) return
  pulling.value = true
  try {
    const result = await loadHistory(true)
    data.value = result
    error.value = ''
    const latest = result.trains[result.trains.length - 1]
    if (latest) cursor.value = { year: Number(latest.date.slice(0, 4)), month: Number(latest.date.slice(5, 7)) }
    uni.showToast({ title: `已拉取 ${result.count} 次训练`, icon: 'none' })
  } catch (err) {
    error.value = err instanceof Error ? err.message : '拉取失败'
    uni.showToast({ title: error.value, icon: 'none' })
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
    error.value = err instanceof Error ? err.message : '历史数据加载失败，请先在数据备份里绑定仓库'
  } finally {
    loading.value = false
  }
}

onShow(async () => {
  const cached = data.value
  try {
    data.value = await loadHistory()
    if (!cached) {
      const latest = data.value.trains[data.value.trains.length - 1]
      if (latest) cursor.value = { year: Number(latest.date.slice(0, 4)), month: Number(latest.date.slice(5, 7)) }
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : '历史数据加载失败，请先在数据备份里绑定仓库'
  }
})
</script>

<style lang="scss" scoped>
.wrapper {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $color-bg;
  box-sizing: border-box;
}

.head {
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12rpx 24rpx 0;

  &__arrow {
    width: 64rpx;
    text-align: center;
    font-size: 38rpx;
    color: $text-secondary;
  }

  &__center {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 180rpx;
  }

  &__year {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__month {
    font-size: 44rpx;
    font-weight: 600;
    color: $text-title;
    line-height: 1.2;
  }
}

.ops {
  position: absolute;
  right: 24rpx;
  bottom: 8rpx;
  display: flex;

  &__btn {
    margin-left: 12rpx;
    padding: 8rpx 20rpx;
    border-radius: 999rpx;
    background: $color-surface;
    border: 1rpx solid $color-border;
    font-size: 21rpx;
    color: $text-secondary;
  }
}

.sub {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 28rpx 16rpx;

  &__back {
    padding: 10rpx 28rpx;
    border-radius: 999rpx;
    background: $color-accent;
    font-size: 22rpx;
    color: #ffffff;
  }

  &__hint {
    font-size: 21rpx;
    color: $text-weak;
  }
}

.notice {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 24rpx 12rpx;
  padding: 16rpx 22rpx;
  border-radius: $smallRadius;
  background: rgba(255, 159, 67, 0.12);
  border: 1rpx solid rgba(255, 159, 67, 0.3);

  &__text {
    flex: 1;
    font-size: 22rpx;
    color: $text-secondary;
    line-height: 1.4;
  }

  &__btn {
    flex-shrink: 0;
    margin-left: 16rpx;
    padding: 8rpx 20rpx;
    border-radius: 999rpx;
    background: $color-accent;
    font-size: 22rpx;
    color: #ffffff;
  }
}

.week {
  flex-shrink: 0;
  display: flex;
  padding: 0 12rpx 8rpx;
  border-bottom: 1rpx solid $color-border;

  &__day {
    flex: 1;
    text-align: center;
    font-size: 24rpx;
    color: $text-muted;
  }
}

.body {
  flex: 1;
  min-height: 0;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding: 8rpx 12rpx 0;
}

.cell {
  width: 14.28%;
  min-height: 152rpx;
  padding: 6rpx 4rpx;
  box-sizing: border-box;
  border-bottom: 1rpx solid $color-border;
  overflow: hidden;

  &__day {
    display: block;
    padding-left: 6rpx;
    font-size: 26rpx;
    color: $text-title;
    line-height: 1.3;
  }

  &--on &__day {
    font-weight: 600;
  }
}

.chips {
  display: flex;
  flex-direction: column;
  margin-top: 4rpx;
}

.chip {
  margin-bottom: 4rpx;
  padding: 2rpx 6rpx;
  border-radius: 6rpx;
  font-size: 18rpx;
  line-height: 1.35;
  color: #ffffff;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: center;

  &--vol {
    background: var(--color-primary, #2f8ef2);
  }

  &--vol-orange {
    background: #f59e0b;
  }

  &--part {
    background: rgba(var(--color-primary-rgb, 47, 142, 242), 0.16);
    color: var(--color-primary, #2f8ef2);
  }
}

.loading {
  padding: 60rpx 0;
  text-align: center;

  &__text {
    font-size: 24rpx;
    color: $text-weak;
  }
}

.footer {
  height: 40rpx;
}
</style>
