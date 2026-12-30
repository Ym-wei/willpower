<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="header">
      <view class="header__back" @click="goBack">‹</view>
      <view class="header__titles">
        <view class="header__title">统计报表</view>
        <view class="header__sub">看见坚持的轨迹</view>
      </view>
    </view>

    <view class="overview">
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.recordCount }}</text>
        <text class="stat-card__label">记录次数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.recordDays }}</text>
        <text class="stat-card__label">记录天数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.checkinDays }}</text>
        <text class="stat-card__label">打卡天数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.noteCount }}</text>
        <text class="stat-card__label">备注条数</text>
      </view>
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">各选项次数</text>
        <view class="month-switch">
          <text class="month-switch__btn" @click="changeMonth(-1)">‹</text>
          <text class="month-switch__text">{{ monthTitle }}</text>
          <text class="month-switch__btn" @click="changeMonth(1)">›</text>
        </view>
      </view>

      <view v-if="counts.length" class="count-list">
        <view v-for="item in counts" :key="item.option.id" class="count-item">
          <view class="count-item__head">
            <view class="count-item__name">
              <text class="iconfont icon" :class="item.option.icon" :style="{ color: item.option.color }" />
              <text>{{ item.option.name }}</text>
            </view>
            <text class="count-item__value">{{ item.count }} 次</text>
          </view>
          <view class="count-item__track">
            <view
              class="count-item__fill"
              :style="{ width: countWidth(item.count), backgroundColor: item.option.color }"
            />
          </view>
        </view>
      </view>
      <common-empty v-else title="本月还没有记录" small />
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">单项记录</text>
        <text class="card__tip">{{ monthTitle }}</text>
      </view>

      <view v-if="optionRecordRows.length" class="single-list">
        <view v-for="row in optionRecordRows" :key="row.option.id" class="single-row">
          <view class="single-row__head">
            <text class="iconfont icon" :class="row.option.icon" :style="{ color: row.option.color }" />
            <text class="single-row__name">{{ row.option.name }}</text>
            <text class="single-row__count">{{ row.dates.length }} 次</text>
          </view>
          <view class="single-row__dates">
            <text v-for="date in row.dates" :key="date" class="single-row__date">{{ shortDate(date) }}</text>
          </view>
        </view>
      </view>
      <common-empty v-else title="本月还没有记录" small />
    </view>

    <!-- 单项热力图 -->
    <view class="card">
      <view class="card__head">
        <text class="card__title">单项热力图</text>
        <text class="card__tip">近 3 个月</text>
      </view>

      <view v-if="optionList.length" class="heat-tabs">
        <text
          v-for="option in optionList"
          :key="option.id"
          class="heat-tabs__item"
          :class="{ 'heat-tabs__item--on': option.id === heatOptionId }"
          :style="option.id === heatOptionId ? { backgroundColor: option.color, borderColor: option.color } : {}"
          @click="heatOptionId = option.id"
        >
          {{ option.name }}
        </text>
      </view>

      <view v-for="grid in heatGrids" :key="grid.month" class="heat-month">
        <text class="heat-month__title">{{ grid.title }}</text>
        <view class="heat-grid">
          <view
            v-for="cell in grid.cells"
            :key="cell.key"
            class="heat-cell"
            :class="{
              'heat-cell--empty': !cell.date,
              'heat-cell--zero': cell.date && !cell.style.backgroundColor,
            }"
            :style="cell.style"
            @click="cell.date && showHeatCell(cell.date)"
          >
            <text v-if="cell.date" class="heat-cell__day">{{ cell.day }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 近 6 个月堆叠柱 -->
    <view class="card">
      <view class="card__head">
        <text class="card__title">近 6 个月对比</text>
        <text class="card__tip">按选项堆叠</text>
      </view>

      <view class="stack">
        <view v-for="item in stackedMonths" :key="item.month" class="stack__col">
          <text class="stack__total">{{ item.total || '' }}</text>
          <view class="stack__bar">
            <view
              v-for="seg in item.segments"
              :key="seg.id"
              class="stack__seg"
              :style="{ height: seg.height, backgroundColor: seg.color }"
            />
          </view>
          <text class="stack__label">{{ item.label }}</text>
        </view>
      </view>

      <view class="stack-legend">
        <view v-for="option in optionList" :key="option.id" class="stack-legend__item">
          <view class="stack-legend__dot" :style="{ backgroundColor: option.color }" />
          <text class="stack-legend__name">{{ option.name }}</text>
        </view>
      </view>
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">连续天数 / 戒断</text>
        <text class="card__tip">截至今天</text>
      </view>

      <view v-if="streaks.length" class="streak-list">
        <view v-for="item in streaks" :key="item.option.id" class="streak-item">
          <view class="streak-item__name">
            <text class="iconfont icon" :class="item.option.icon" :style="{ color: item.option.color }" />
            <text>{{ item.option.name }}</text>
          </view>
          <view class="streak-item__nums">
            <view class="streak-item__num">
              <text class="streak-item__value">{{ item.currentDays === null ? '—' : item.currentDays }}</text>
              <text class="streak-item__unit">天未记录</text>
            </view>
            <view class="streak-item__num">
              <text class="streak-item__value">{{ item.longestDays }}</text>
              <text class="streak-item__unit">最长戒断</text>
            </view>
          </view>
        </view>
      </view>
      <common-empty v-else title="暂无选项" small />
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">近 30 天趋势</text>
        <text class="card__tip">每日记录次数</text>
      </view>

      <view class="chart">
        <view v-for="item in trend" :key="item.date" class="chart__col">
          <view class="chart__bar" :style="barStyle(item.count)" />
        </view>
      </view>
      <view class="chart__labels">
        <text>{{ trendStart }}</text>
        <text>{{ trendEnd }}</text>
      </view>
    </view>

    <view class="card notes-entry" @click="goNotes">
      <view class="card__head">
        <text class="card__title">历史备注</text>
        <text class="card__tip">{{ notes.length }} 条 · 查看全部 ›</text>
      </view>

      <view v-if="notePreview.length" class="note-preview">
        <view v-for="item in notePreview" :key="item.date" class="note-preview__item">
          <view class="note-preview__head">
            <text class="note-preview__date">{{ getDateTitle(item.date) }}</text>
            <text v-if="item.checked" class="note-preview__checked">✓</text>
          </view>
          <text class="note-preview__text">{{ item.note }}</text>
        </view>
      </view>
      <common-empty v-else title="还没有备注" small />
    </view>

  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  addMonth,
  buildMonthCells,
  getDateTitle,
  getMonthKey,
  getMonthTitle,
  getStatusBarHeight,
  getToday,
} from '@/shared'
import {
  getDailyTotals,
  getDayNotes,
  getMonthCounts,
  getMonthDayMarks,
  getMonthRecords,
  getOptions,
  getStreaks,
  type CheckOption,
  type DailyTotal,
  type DayMark,
  type OptionCount,
  type OptionStreak,
} from '@/shared/db'

const statusBarHeight = getStatusBarHeight()

const month = ref(getMonthKey(new Date()))
const counts = ref<OptionCount[]>([])
const monthRecords = ref<Record<string, number[]>>({})
const streaks = ref<OptionStreak[]>([])
const trend = ref<DailyTotal[]>([])
const notes = ref<DayMark[]>([])
const overview = ref({ recordCount: 0, recordDays: 0, checkinDays: 0, noteCount: 0 })

/** 热力图与堆叠柱所需数据 */
const optionList = ref<CheckOption[]>([])
const heatOptionId = ref<number | null>(null)
const heatMonthKeys = ref<string[]>([])
const heatRecords = ref<Record<string, number[]>>({})
const stackedMonths = ref<StackMonth[]>([])

interface StackSegment {
  id: number
  color: string
  count: number
  height: string
}

interface StackMonth {
  month: string
  label: string
  total: number
  segments: StackSegment[]
}

const monthTitle = computed(() => getMonthTitle(month.value))
const trendStart = computed(() => (trend.value.length ? trend.value[0].date.slice(5) : ''))
const trendEnd = computed(() =>
  trend.value.length ? trend.value[trend.value.length - 1].date.slice(5) : '',
)
const notePreview = computed(() => notes.value.slice(0, 2))

const WEEK_CHARS = ['日', '一', '二', '三', '四', '五', '六']

/** 单项记录：每个选项在本月的具体日期 */
const optionRecordRows = computed(() => {
  const byOption = new Map<number, string[]>()
  Object.entries(monthRecords.value).forEach(([date, ids]) => {
    ;(ids || []).forEach((id) => {
      const list = byOption.get(id) || []
      list.push(date)
      byOption.set(id, list)
    })
  })
  return counts.value
    .map((item) => ({
      option: item.option,
      dates: (byOption.get(item.option.id) || []).sort().reverse(),
    }))
    .filter((row) => row.dates.length)
})

const shortDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  const week = new Date(year, (month || 1) - 1, day || 1).getDay()
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} 周${WEEK_CHARS[week]}`
}

/** 十六进制颜色 → 带透明度的 rgba，用于热力图深浅 */
const tint = (color: string, alpha: number) => {
  const hex = String(color || '').replace('#', '')
  const full = hex.length === 3 ? hex.split('').map((char) => char + char).join('') : hex
  const num = parseInt(full, 16)
  if (!Number.isFinite(num)) return `rgba(0, 0, 0, ${alpha})`
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`
}

const heatOption = computed(
  () => optionList.value.find((option) => option.id === heatOptionId.value) || null
)

const heatCountOf = (date: string) => {
  const ids = heatRecords.value[date] || []
  if (!heatOption.value) return 0
  return ids.filter((id) => id === heatOption.value?.id).length
}

const heatGrids = computed(() =>
  heatMonthKeys.value.map((key) => ({
    month: key,
    title: getMonthTitle(key),
    cells: buildMonthCells(key).map((cell, index) => {
      if (!cell) {
        return { key: `empty-${index}`, date: '', day: '', style: {} as Record<string, string> }
      }
      const count = heatCountOf(cell.date)
      return {
        key: cell.date,
        date: cell.date,
        day: String(cell.day),
        style: count
          ? { backgroundColor: tint(heatOption.value?.color || '#10ac84', Math.min(1, 0.18 + count * 0.22)) }
          : ({} as Record<string, string>),
      }
    }),
  }))
)

const showHeatCell = (date: string) => {
  uni.showToast({ title: `${date.slice(5)} · ${heatCountOf(date)} 次`, icon: 'none' })
}

const countWidth = (count: number) => {
  const max = Math.max(...counts.value.map((item) => item.count), 1)
  return `${Math.max(4, Math.round((count / max) * 100))}%`
}

const barStyle = (count: number) => {
  const max = Math.max(...trend.value.map((item) => item.count), 1)
  return {
    height: `${Math.max(4, Math.round((count / max) * 160))}rpx`,
    backgroundColor: count ? 'var(--color-primary)' : 'var(--color-bg-muted)',
  }
}

const load = async () => {
  const [recordsByDate, monthMarks, monthCounts, streakList, dailyTotals, noteList, options] = await Promise.all([
    getMonthRecords(month.value),
    getMonthDayMarks(month.value),
    getMonthCounts(month.value),
    getStreaks(),
    getDailyTotals(getToday(), 30),
    getDayNotes(),
    getOptions(),
  ])
  const marks = Object.values(monthMarks)
  overview.value = {
    recordCount: Object.values(recordsByDate).reduce((total, ids) => total + ids.length, 0),
    recordDays: Object.keys(recordsByDate).length,
    checkinDays: marks.filter((mark) => mark.checked).length,
    noteCount: noteList.length,
  }
  counts.value = monthCounts
  monthRecords.value = recordsByDate
  streaks.value = streakList
  trend.value = dailyTotals
  notes.value = noteList

  // 热力图：选项 + 近 3 个月逐日记录
  optionList.value = options
  if (!heatOptionId.value || !options.some((option) => option.id === heatOptionId.value)) {
    heatOptionId.value = options[0]?.id ?? null
  }
  const heatKeys = [addMonth(month.value, -2), addMonth(month.value, -1), month.value]
  const heatLists = await Promise.all(heatKeys.map((key) => getMonthRecords(key)))
  const merged: Record<string, number[]> = {}
  heatLists.forEach((list) => {
    Object.entries(list).forEach(([date, ids]) => {
      merged[date] = ids
    })
  })
  heatMonthKeys.value = heatKeys
  heatRecords.value = merged

  // 堆叠柱：近 6 个月各选项次数
  const stackKeys = [-5, -4, -3, -2, -1, 0].map((delta) => addMonth(month.value, delta))
  const stackCounts = await Promise.all(stackKeys.map((key) => getMonthCounts(key)))
  const maxTotal = Math.max(
    1,
    ...stackCounts.map((list) => list.reduce((sum, item) => sum + item.count, 0))
  )
  stackedMonths.value = stackKeys.map((key, index) => {
    const list = stackCounts[index]
    return {
      month: key,
      label: `${Number(key.slice(5))}月`,
      total: list.reduce((sum, item) => sum + item.count, 0),
      segments: list.map((item) => ({
        id: item.option.id,
        color: item.option.color,
        count: item.count,
        height: `${Math.round((item.count / maxTotal) * 100)}%`,
      })),
    }
  })
}

onShow(() => {
  load()
})

const goBack = () => {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.reLaunch({ url: '/pages/mine/index' })
  }
}

const changeMonth = async (delta: number) => {
  month.value = addMonth(month.value, delta)
  await load()
}

const goNotes = () => {
  uni.navigateTo({ url: '/pages/notes/index' })
}

</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding calc($commonPadding * 2 + $smallPadding);
  background: $color-bg;
  box-sizing: border-box;
}

.header {
  display: flex;
  align-items: center;
  padding: $commonPadding $smallPadding;

  &__back {
    width: 64rpx;
    height: 64rpx;
    margin-right: 8rpx;
    line-height: 60rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-surface;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
  }

  &__title {
    font-size: 48rpx;
    font-weight: 700;
    color: $text-title;
    letter-spacing: 2rpx;
  }

  &__sub {
    margin-top: 10rpx;
    font-size: 24rpx;
    color: $text-muted;
  }
}

.overview {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.stat-card {
  width: calc(50% - 8rpx);
  margin-bottom: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $commonPadding 0;
  background: $color-surface;
  border-radius: $smallRadius;
  box-shadow: $card-shadow;

  &__value {
    font-size: 44rpx;
    font-weight: 700;
    color: $theme-color;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 22rpx;
    color: $text-muted;
  }
}

.card {
  margin-bottom: 24rpx;
  padding: $commonPadding;
  background: $color-surface;
  border-radius: $smallRadius;
  box-shadow: $card-shadow;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__tip {
    font-size: 22rpx;
    color: $text-weak;
  }
}

.month-switch {
  display: flex;
  align-items: center;

  &__btn {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-bg;
    color: $text-secondary;
    font-size: 30rpx;
  }

  &__text {
    margin: 0 16rpx;
    font-size: 24rpx;
    color: $text-secondary;
  }
}

.icon {
  margin-right: 10rpx;
  font-size: 32rpx;
}

.count-item {
  & + & {
    margin-top: 24rpx;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__name {
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: $text-body;
  }

  &__value {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__track {
    height: 16rpx;
    border-radius: 999rpx;
    background: $color-bg-muted;
    overflow: hidden;
  }

  &__fill {
    height: 100%;
    border-radius: 999rpx;
    transition: width 0.3s ease;
  }
}

.streak-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $commonPadding 0;

  & + & {
    border-top: 1rpx solid $color-border;
  }

  &__name {
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: $text-body;
  }

  &__nums {
    display: flex;
  }

  &__num {
    display: flex;
    align-items: baseline;
    margin-left: 32rpx;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 700;
    color: $text-title;
  }

  &__unit {
    margin-left: 6rpx;
    font-size: 20rpx;
    color: $text-muted;
  }
}

.single-row {
  padding: $smallPadding 0;
  border-bottom: 1rpx solid $color-border;

  &:last-child {
    border-bottom: none;
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__name {
    flex: 1;
    font-size: 26rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__count {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__dates {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
    margin-top: 12rpx;
  }

  &__date {
    font-size: 22rpx;
    color: $text-muted;
    background: $color-bg-muted;
    padding: $smallPadding;
    border-radius: 8rpx;
  }
}

.heat-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;

  &__item {
    padding: $smallPadding $commonPadding;
    font-size: 22rpx;
    color: $text-muted;
    border: 2rpx solid $color-border;
    border-radius: 999rpx;

    &--on {
      color: #ffffff;
    }
  }
}

.heat-month {
  margin-top: 20rpx;

  &__title {
    display: block;
    margin-bottom: 10rpx;
    font-size: 22rpx;
    color: $text-muted;
  }
}

.heat-grid {
  display: flex;
  flex-wrap: wrap;
}

.heat-cell {
  width: 14.2857%;
  height: 46rpx;
  padding: $smallPadding;
  box-sizing: border-box;
  border-radius: 8rpx;
  background-clip: content-box;
  display: flex;
  align-items: center;
  justify-content: center;

  &--zero {
    background-color: $color-bg-muted;
  }

  &--empty {
    background-color: transparent;
  }

  &__day {
    font-size: 18rpx;
    color: rgba(0, 0, 0, 0.55);
  }
}

.stack {
  display: flex;
  align-items: flex-end;
  gap: 14rpx;
  padding-top: $smallPadding;

  &__col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
  }

  &__total {
    font-size: 18rpx;
    color: $text-muted;
  }

  &__bar {
    width: 36rpx;
    height: 180rpx;
    display: flex;
    flex-direction: column-reverse;
    border-radius: 8rpx;
    overflow: hidden;
    background: $color-bg-muted;
  }

  &__seg {
    width: 100%;
  }

  &__label {
    font-size: 20rpx;
    color: $text-muted;
  }
}

.stack-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 18rpx;
  margin-top: 20rpx;

  &__item {
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  &__dot {
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
  }

  &__name {
    font-size: 20rpx;
    color: $text-muted;
  }
}

.chart {
  display: flex;
  align-items: flex-end;
  height: 180rpx;

  &__col {
    flex: 1;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: 100%;
  }

  &__bar {
    width: 10rpx;
    border-radius: 999rpx;
    transition: height 0.3s ease;
  }

  &__labels {
    display: flex;
    justify-content: space-between;
    margin-top: 12rpx;
    font-size: 20rpx;
    color: $text-weak;
  }
}

.notes-entry {
  padding-bottom: $smallPadding;
}

.note-preview {
  &__item {
    padding: $smallPadding 0;

    & + & {
      border-top: 1rpx solid $color-border;
    }
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__date {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__checked {
    font-size: 22rpx;
    font-weight: 700;
    color: $success-color;
  }

  &__text {
    display: block;
    margin-top: 8rpx;
    font-size: 26rpx;
    line-height: 38rpx;
    color: $text-body;
  }
}
</style>
